import os
import uuid
import shutil
from datetime import datetime, timezone, timedelta
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.database.session import get_db
from app.models.user import User
from app.models.report import Report
from app.models.history import StatusHistory
from app.models.duplicate import DuplicateCandidate
from app.models.model_run import ModelRun
from app.models.facility import Facility
from app.schemas.report import (
    ReportResponse, ReportListResponse, ReportReview, 
    ReportStatusUpdate, StatusHistoryItem, DuplicateCandidateItem
)
from app.api.deps import get_current_user, require_admin
from app.core.config import settings
from app.ml.classifier import classifier_service
from app.ml.extractor import extract_information
from app.ml.duplicate_detector import duplicate_service
from app.geospatial.haversine import calculate_haversine_distance

router = APIRouter(prefix="/reports", tags=["Reports"])

ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024 # 5 MB

def format_report_response(report: Report, current_user: Optional[User] = None) -> dict:
    history_items = []
    for h in report.status_history:
        history_items.append({
            "id": h.id,
            "old_status": h.old_status,
            "new_status": h.new_status,
            "note": h.note,
            "changed_by_name": h.user.full_name if h.user else "System",
            "changed_at": h.changed_at
        })

    duplicate_items = []
    for d in report.duplicate_candidates:
        cand = d.candidate_report
        duplicate_items.append({
            "id": d.id,
            "candidate_report_id": d.candidate_report_id,
            "candidate_report_code": cand.report_id if cand else f"RPT-{d.candidate_report_id}",
            "candidate_description": cand.description if cand else None,
            "candidate_category": cand.user_category if cand else None,
            "candidate_status": cand.status if cand else None,
            "text_similarity": d.text_similarity,
            "distance_km": d.distance_km,
            "time_gap_minutes": d.time_gap_minutes,
            "review_status": d.review_status
        })

    # Citizens should not see private internal admin notes
    admin_notes = report.admin_notes
    if current_user and current_user.role == "citizen" and current_user.id == report.user_id:
        admin_notes = None

    return {
        "id": report.id,
        "report_id": report.report_id,
        "user_id": report.user_id,
        "user_name": report.user.full_name if report.user else "Citizen",
        "description": report.description,
        "user_category": report.user_category,
        "predicted_category": report.predicted_category,
        "model_score": report.model_score,
        "latitude": report.latitude,
        "longitude": report.longitude,
        "location_text": report.location_text,
        "image_path": report.image_path,
        "extracted_entities": report.extracted_entities,
        "assistance_needs": report.assistance_needs,
        "status": report.status,
        "priority": report.priority,
        "admin_notes": admin_notes,
        "created_at": report.created_at,
        "updated_at": report.updated_at,
        "status_history": history_items,
        "duplicate_candidates": duplicate_items
    }

@router.post("", response_model=ReportResponse, status_code=status.HTTP_201_CREATED)
async def submit_report(
    description: str = Form(..., min_length=10, max_length=2000),
    user_category: str = Form(..., description="Flood, Fire, Landslide, Storm, Other"),
    latitude: float = Form(..., ge=-90.0, le=90.0),
    longitude: float = Form(..., ge=-180.0, le=180.0),
    location_text: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Image upload handling
    image_rel_path = None
    if image and image.filename:
        if image.content_type not in ALLOWED_IMAGE_TYPES:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid image format. Allowed formats: JPEG, PNG, WEBP."
            )
        
        file_ext = os.path.splitext(image.filename)[1].lower()
        if not file_ext:
            file_ext = ".jpg"
            
        unique_filename = f"{uuid.uuid4().hex}{file_ext}"
        os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
        dest_path = os.path.join(settings.UPLOAD_DIR, unique_filename)
        
        with open(dest_path, "wb") as buffer:
            shutil.copyfileobj(image.file, buffer)
        image_rel_path = f"/uploads/{unique_filename}"

    # Generate unique report code
    report_code = f"RPT-{datetime.now(timezone.utc).strftime('%Y%m%d')}-{uuid.uuid4().hex[:4].upper()}"

    # AI ML Classification & NLP Extraction
    pred = classifier_service.predict(description)
    extracted = extract_information(description)

    report = Report(
        report_id=report_code,
        user_id=current_user.id,
        description=description,
        user_category=user_category,
        predicted_category=pred.get("predicted_category"),
        model_score=pred.get("model_score"),
        latitude=latitude,
        longitude=longitude,
        location_text=location_text,
        image_path=image_rel_path,
        extracted_entities={"locations": extracted["locations"], "urgency": extracted["urgency_indicators"]},
        assistance_needs=extracted["assistance_needs"],
        status="Pending Review",
        priority=None,
        admin_notes=None
    )
    db.add(report)
    db.commit()
    db.refresh(report)

    # Record model run
    model_run = ModelRun(
        report_id=report.id,
        model_version=pred.get("model_version", "1.0.0"),
        predicted_label=pred.get("predicted_category", "Other"),
        model_score=pred.get("model_score", 0.0)
    )
    db.add(model_run)

    # Initial status history
    history = StatusHistory(
        report_id=report.id,
        changed_by=current_user.id,
        old_status=None,
        new_status="Pending Review",
        note="Initial report submitted by citizen."
    )
    db.add(history)
    db.commit()

    # Duplicate candidate detection against recent reports
    recent_reports = db.query(Report).filter(
        Report.id != report.id,
        Report.created_at >= datetime.now(timezone.utc).replace(tzinfo=None) - timedelta(days=2) if db.bind.name == "sqlite" else Report.created_at >= datetime.now(timezone.utc) - timedelta(days=2)
    ).all()

    recent_dicts = []
    for r in recent_reports:
        recent_dicts.append({
            "id": r.id,
            "report_id": r.report_id,
            "description": r.description,
            "user_category": r.user_category,
            "latitude": r.latitude,
            "longitude": r.longitude,
            "created_at": r.created_at,
            "status": r.status
        })

    dup_candidates = duplicate_service.detect_duplicates(
        new_report={
            "description": description,
            "latitude": latitude,
            "longitude": longitude,
            "user_category": user_category,
            "created_at": report.created_at
        },
        recent_reports=recent_dicts
    )

    for cand in dup_candidates:
        dup_record = DuplicateCandidate(
            report_id=report.id,
            candidate_report_id=cand["candidate_report_id"],
            text_similarity=cand["text_similarity"],
            distance_km=cand["distance_km"],
            time_gap_minutes=cand["time_gap_minutes"],
            review_status="Pending"
        )
        db.add(dup_record)
    db.commit()
    db.refresh(report)

    return format_report_response(report, current_user)

@router.get("", response_model=ReportListResponse)
def list_reports(
    category: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    priority: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Report)

    # Non-admins only see verified reports or their own reports in public listings
    if current_user.role == "citizen":
        query = query.filter((Report.user_id == current_user.id) | (Report.status.in_(["Verified", "Response In Progress", "Resolved"])))
    elif current_user.role == "emergency_authority":
        query = query.filter(Report.status.in_(["Verified", "Assistance Identified", "Response In Progress", "Resolved"]))

    if category:
        query = query.filter(Report.user_category == category)
    if status_filter:
        query = query.filter(Report.status == status_filter)
    if priority:
        query = query.filter(Report.priority == priority)
    if search:
        s = f"%{search.strip()}%"
        query = query.filter((Report.report_id.ilike(s)) | (Report.description.ilike(s)) | (Report.location_text.ilike(s)))

    total = query.count()
    reports = query.order_by(desc(Report.created_at)).offset((page - 1) * limit).limit(limit).all()

    return {
        "total": total,
        "page": page,
        "limit": limit,
        "reports": [format_report_response(r, current_user) for r in reports]
    }

@router.get("/my", response_model=List[ReportResponse])
def get_my_reports(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    reports = db.query(Report).filter(Report.user_id == current_user.id).order_by(desc(Report.created_at)).all()
    return [format_report_response(r, current_user) for r in reports]

@router.get("/{report_id}", response_model=ReportResponse)
def get_report_by_id(
    report_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Lookup by numerical id or string report_id
    if report_id.isdigit():
        report = db.query(Report).filter(Report.id == int(report_id)).first()
    else:
        report = db.query(Report).filter(Report.report_id == report_id).first()

    if not report:
        raise HTTPException(status_code=404, detail="Incident report not found.")

    # Access check: citizens can view their own reports or verified public reports
    if current_user.role == "citizen" and report.user_id != current_user.id and report.status not in ("Verified", "Response In Progress", "Resolved"):
        raise HTTPException(status_code=403, detail="Access denied to unverified report.")

    return format_report_response(report, current_user)

@router.post("/{report_id}/analyse")
def reanalyse_report(
    report_id: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found.")

    pred = classifier_service.predict(report.description)
    extracted = extract_information(report.description)

    report.predicted_category = pred.get("predicted_category")
    report.model_score = pred.get("model_score")
    report.extracted_entities = {"locations": extracted["locations"], "urgency": extracted["urgency_indicators"]}
    report.assistance_needs = extracted["assistance_needs"]
    db.commit()

    run = ModelRun(
        report_id=report.id,
        model_version=pred.get("model_version", "1.0.0"),
        predicted_label=pred.get("predicted_category", "Other"),
        model_score=pred.get("model_score", 0.0)
    )
    db.add(run)
    db.commit()

    return {
        "status": "success",
        "predicted_category": report.predicted_category,
        "model_score": report.model_score,
        "extracted_entities": report.extracted_entities,
        "assistance_needs": report.assistance_needs
    }

@router.patch("/{report_id}/review", response_model=ReportResponse)
def review_report(
    report_id: int,
    review_data: ReportReview,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found.")

    old_status = report.status
    action = review_data.action.lower()

    # Enforce mandatory reasons for reject and request_info
    if action in ("reject", "request_info") and not review_data.reason:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"A specific reason must be provided when choosing '{action}'."
        )

    if action == "verify":
        new_status = "Verified"
    elif action == "reject":
        new_status = "Rejected"
    elif action == "request_info":
        new_status = "Needs More Information"
    elif action == "mark_duplicate":
        new_status = "Potential Duplicate"
    else:
        new_status = review_data.new_status or old_status

    if review_data.priority:
        report.priority = review_data.priority

    report.status = new_status
    if review_data.admin_notes:
        report.admin_notes = review_data.admin_notes

    # Add audit log to status history
    history = StatusHistory(
        report_id=report.id,
        changed_by=current_user.id,
        old_status=old_status,
        new_status=new_status,
        note=review_data.reason or review_data.admin_notes or f"Administrative review action: {action}"
    )
    db.add(history)
    db.commit()
    db.refresh(report)

    return format_report_response(report, current_user)

@router.patch("/{report_id}/status", response_model=ReportResponse)
def update_report_status(
    report_id: int,
    status_update: ReportStatusUpdate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found.")

    old_status = report.status
    report.status = status_update.status

    history = StatusHistory(
        report_id=report.id,
        changed_by=current_user.id,
        old_status=old_status,
        new_status=status_update.status,
        note=status_update.note or f"Status changed from {old_status} to {status_update.status}"
    )
    db.add(history)
    db.commit()
    db.refresh(report)

    return format_report_response(report, current_user)

@router.get("/{report_id}/duplicates", response_model=List[DuplicateCandidateItem])
def get_report_duplicates(
    report_id: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    candidates = db.query(DuplicateCandidate).filter(DuplicateCandidate.report_id == report_id).all()
    results = []
    for c in candidates:
        cand_rpt = c.candidate_report
        results.append({
            "id": c.id,
            "candidate_report_id": c.candidate_report_id,
            "candidate_report_code": cand_rpt.report_id if cand_rpt else f"RPT-{c.candidate_report_id}",
            "candidate_description": cand_rpt.description if cand_rpt else None,
            "candidate_category": cand_rpt.user_category if cand_rpt else None,
            "candidate_status": cand_rpt.status if cand_rpt else None,
            "text_similarity": c.text_similarity,
            "distance_km": c.distance_km,
            "time_gap_minutes": c.time_gap_minutes,
            "review_status": c.review_status
        })
    return results

@router.get("/{report_id}/history", response_model=List[StatusHistoryItem])
def get_report_history(
    report_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found.")

    histories = db.query(StatusHistory).filter(StatusHistory.report_id == report_id).order_by(desc(StatusHistory.changed_at)).all()
    return [
        {
            "id": h.id,
            "old_status": h.old_status,
            "new_status": h.new_status,
            "note": h.note,
            "changed_by_name": h.user.full_name if h.user else "System",
            "changed_at": h.changed_at
        }
        for h in histories
    ]
