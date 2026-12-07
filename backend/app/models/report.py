from sqlalchemy import Column, Integer, String, Float, Text, DateTime, ForeignKey, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database.session import Base

class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(String(32), unique=True, index=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    description = Column(Text, nullable=False)
    user_category = Column(String(50), nullable=False) # 'Flood', 'Fire', 'Landslide', 'Storm', 'Other'
    predicted_category = Column(String(50), nullable=True)
    model_score = Column(Float, nullable=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    location_text = Column(String(255), nullable=True)
    image_path = Column(String(255), nullable=True)
    extracted_entities = Column(JSON, nullable=True) # {"locations": [...], "disaster": ..., "key_phrases": [...]}
    assistance_needs = Column(JSON, nullable=True) # {"medical": true, "shelter": false, "rescue": true, "fire": false, "police": false, "road_access": false}
    status = Column(String(50), nullable=False, default="Pending Review")
    priority = Column(String(20), nullable=True) # 'Low', 'Medium', 'High', 'Critical'
    admin_notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())

    # Relationships
    user = relationship("User", back_populates="reports")
    status_history = relationship("StatusHistory", back_populates="report", cascade="all, delete-orphan", order_by="StatusHistory.changed_at.desc()")
    duplicate_candidates = relationship("DuplicateCandidate", foreign_keys="DuplicateCandidate.report_id", back_populates="report", cascade="all, delete-orphan")
    model_runs = relationship("ModelRun", back_populates="report", cascade="all, delete-orphan")
