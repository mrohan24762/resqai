from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import List, Dict, Any
from app.database.session import get_db
from app.models.user import User
from app.models.report import Report
from app.models.facility import Facility
from app.api.deps import require_authority_or_admin
from app.geospatial.facility_matcher import facility_matcher

router = APIRouter(prefix="/authority", tags=["Simulated Emergency Authority"])

@router.get("/dashboard")
def get_authority_dashboard(
    current_user: User = Depends(require_authority_or_admin),
    db: Session = Depends(get_db)
):
    """
    Simulated coordination view for emergency responder authority.
    Clearly designated as an academic demonstration prototype.
    """
    verified_query = db.query(Report).filter(Report.status.in_(["Verified", "Assistance Identified", "Response In Progress"]))
    total_active = verified_query.count()
    critical_active = verified_query.filter(Report.priority == "Critical").count()
    high_active = verified_query.filter(Report.priority == "High").count()

    incidents = verified_query.order_by(desc(Report.created_at)).limit(20).all()
    
    # Pre-load facilities
    all_facilities = db.query(Facility).all()
    fac_dicts = [{"id": f.id, "name": f.name, "category": f.category, "address": f.address, "latitude": f.latitude, "longitude": f.longitude, "source": f.source} for f in all_facilities]

    incident_list = []
    for inc in incidents:
        # Match nearest recommended facilities
        recommended_cats = facility_matcher.get_category_recommendations(inc.user_category, inc.assistance_needs)
        nearby = facility_matcher.recommend_facilities(
            latitude=inc.latitude,
            longitude=inc.longitude,
            all_facilities=fac_dicts,
            max_radius_km=20.0,
            limit=3
        )

        incident_list.append({
            "id": inc.id,
            "report_id": inc.report_id,
            "category": inc.user_category,
            "predicted_category": inc.predicted_category,
            "description": inc.description,
            "latitude": inc.latitude,
            "longitude": inc.longitude,
            "location_text": inc.location_text,
            "priority": inc.priority or "Medium",
            "status": inc.status,
            "created_at": inc.created_at,
            "assistance_needs": inc.assistance_needs,
            "recommended_facilities": nearby,
            "coordination_notes": inc.admin_notes or "Awaiting tactical dispatch assignment."
        })

    return {
        "disclaimer": "Simulated Emergency Authority Coordination Interface. Decision-support prototype only.",
        "active_incidents_count": total_active,
        "critical_count": critical_active,
        "high_priority_count": high_active,
        "verified_incidents": incident_list
    }
