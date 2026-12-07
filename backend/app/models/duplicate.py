from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database.session import Base

class DuplicateCandidate(Base):
    __tablename__ = "duplicate_candidates"

    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(Integer, ForeignKey("reports.id", ondelete="CASCADE"), nullable=False, index=True)
    candidate_report_id = Column(Integer, ForeignKey("reports.id", ondelete="CASCADE"), nullable=False, index=True)
    text_similarity = Column(Float, nullable=False)
    distance_km = Column(Float, nullable=False)
    time_gap_minutes = Column(Float, nullable=False)
    review_status = Column(String(50), default="Pending") # 'Pending', 'Confirmed Duplicate', 'Dismissed'
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    report = relationship("Report", foreign_keys=[report_id], back_populates="duplicate_candidates")
    candidate_report = relationship("Report", foreign_keys=[candidate_report_id])
