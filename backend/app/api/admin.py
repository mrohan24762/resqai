import os
import json
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from app.database.session import get_db
from app.models.user import User
from app.models.report import Report
from app.models.facility import Facility
from app.models.duplicate import DuplicateCandidate
from app.api.deps import require_admin
from app.core.config import settings

router = APIRouter(prefix="/admin", tags=["Administrator Dashboard"])

@router.get("/dashboard")
def get_admin_dashboard_metrics(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Real computed metrics for administrator command center."""
    total_reports = db.query(Report).count()
    pending_verification = db.query(Report).filter(Report.status == "Pending Review").count()
    verified_incidents = db.query(Report).filter(Report.status == "Verified").count()
    rejected_reports = db.query(Report).filter(Report.status == "Rejected").count()
    high_priority = db.query(Report).filter(Report.priority.in_(["High", "Critical"])).count()
    resolved_incidents = db.query(Report).filter(Report.status == "Resolved").count()
    total_facilities = db.query(Facility).count()
    total_potential_duplicates = db.query(DuplicateCandidate).filter(DuplicateCandidate.review_status == "Pending").count()

    # Category breakdown
    cat_counts = (
        db.query(Report.user_category, func.count(Report.id))
        .group_by(Report.user_category)
        .all()
    )
    category_distribution = {cat: count for cat, count in cat_counts}

    # Priority breakdown
    priority_counts = (
        db.query(Report.priority, func.count(Report.id))
        .filter(Report.priority.isnot(None))
        .group_by(Report.priority)
        .all()
    )
    priority_distribution = {p: count for p, count in priority_counts}

    # Recent 5 reports
    recent_reports = db.query(Report).order_by(desc(Report.created_at)).limit(5).all()
    recent_list = []
    for r in recent_reports:
        recent_list.append({
            "id": r.id,
            "report_id": r.report_id,
            "user_category": r.user_category,
            "predicted_category": r.predicted_category,
            "status": r.status,
            "priority": r.priority,
            "created_at": r.created_at,
            "location_text": r.location_text
        })

    return {
        "stats": {
            "total_reports": total_reports,
            "pending_verification": pending_verification,
            "verified_incidents": verified_incidents,
            "rejected_reports": rejected_reports,
            "high_priority": high_priority,
            "resolved_incidents": resolved_incidents,
            "total_facilities": total_facilities,
            "potential_duplicates": total_potential_duplicates
        },
        "category_distribution": category_distribution,
        "priority_distribution": priority_distribution,
        "recent_reports": recent_list
    }

@router.get("/evaluation")
def get_model_evaluation_metrics(
    current_user: User = Depends(require_admin)
):
    """
    Provides real empirical evaluation metrics calculated on test datasets.
    No fabricated metrics.
    """
    report_file = os.path.join(settings.MODEL_DIR, "evaluation_report.json")
    if os.path.exists(report_file):
        try:
            with open(report_file, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Failed to read evaluation report: {e}")
    
    raise HTTPException(
        status_code=404,
        detail="Model evaluation report not found. Run 'scripts/evaluate_model.py' to generate."
    )
