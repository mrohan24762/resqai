from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database.session import get_db
from app.models.facility import Facility
from app.schemas.facility import FacilityResponse, FacilityCreate
from app.geospatial.haversine import calculate_haversine_distance
from app.geospatial.facility_matcher import facility_matcher
from app.geospatial.overpass_client import overpass_client

router = APIRouter(prefix="/facilities", tags=["Facilities"])

@router.get("/nearby", response_model=List[FacilityResponse])
def get_nearby_facilities(
    latitude: float = Query(..., ge=-90.0, le=90.0),
    longitude: float = Query(..., ge=-180.0, le=180.0),
    category: Optional[str] = Query(None, description="Hospital, Fire Station, Police Station, Relief Shelter"),
    radius_km: float = Query(25.0, ge=1.0, le=100.0),
    limit: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db)
):
    """
    Geospatial recommendation of nearby emergency facilities.
    Uses Haversine distance, with local verified database primary and fallback.
    """
    # 1. Fetch from local DB
    db_facilities = db.query(Facility).all()
    fac_list = []
    for f in db_facilities:
        fac_list.append({
            "id": f.id,
            "name": f.name,
            "category": f.category,
            "address": f.address,
            "latitude": f.latitude,
            "longitude": f.longitude,
            "source": f.source
        })

    # If DB facilities are empty, load from sample dataset
    if not fac_list:
        fac_list = facility_matcher.load_sample_facilities()

    recommendations = facility_matcher.recommend_facilities(
        latitude=latitude,
        longitude=longitude,
        all_facilities=fac_list,
        filter_category=category,
        max_radius_km=radius_km,
        limit=limit
    )

    return recommendations

@router.get("", response_model=List[FacilityResponse])
def list_facilities(
    category: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(Facility)
    if category:
        query = query.filter(Facility.category == category)
    return query.all()

@router.get("/{facility_id}", response_model=FacilityResponse)
def get_facility(facility_id: int, db: Session = Depends(get_db)):
    fac = db.query(Facility).filter(Facility.id == facility_id).first()
    if not fac:
        raise HTTPException(status_code=404, detail="Facility record not found.")
    return fac
