from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from app.schemas.auth import UserResponse

class ReportCreate(BaseModel):
    description: str = Field(..., min_length=10, max_length=2000)
    user_category: str = Field(..., description="Flood, Fire, Landslide, Storm, Other")
    latitude: float = Field(..., ge=-90.0, le=90.0)
    longitude: float = Field(..., ge=-180.0, le=180.0)
    location_text: Optional[str] = None

class ReportReview(BaseModel):
    action: str = Field(..., description="verify, reject, request_info, mark_duplicate")
    reason: Optional[str] = None
    priority: Optional[str] = Field(None, description="Low, Medium, High, Critical")
    admin_notes: Optional[str] = None
    new_status: Optional[str] = None

class ReportStatusUpdate(BaseModel):
    status: str
    note: Optional[str] = None

class StatusHistoryItem(BaseModel):
    id: int
    old_status: Optional[str]
    new_status: str
    note: Optional[str]
    changed_by_name: Optional[str] = None
    changed_at: datetime

    class Config:
        from_attributes = True

class DuplicateCandidateItem(BaseModel):
    id: int
    candidate_report_id: int
    candidate_report_code: Optional[str] = None
    candidate_description: Optional[str] = None
    candidate_category: Optional[str] = None
    candidate_status: Optional[str] = None
    text_similarity: float
    distance_km: float
    time_gap_minutes: float
    review_status: str

class ReportResponse(BaseModel):
    id: int
    report_id: str
    user_id: int
    user_name: Optional[str] = None
    description: str
    user_category: str
    predicted_category: Optional[str] = None
    model_score: Optional[float] = None
    latitude: float
    longitude: float
    location_text: Optional[str] = None
    image_path: Optional[str] = None
    extracted_entities: Optional[Dict[str, Any]] = None
    assistance_needs: Optional[Dict[str, Any]] = None
    status: str
    priority: Optional[str] = None
    admin_notes: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    status_history: Optional[List[StatusHistoryItem]] = None
    duplicate_candidates: Optional[List[DuplicateCandidateItem]] = None

    class Config:
        from_attributes = True

class ReportListResponse(BaseModel):
    total: int
    page: int
    limit: int
    reports: List[ReportResponse]
