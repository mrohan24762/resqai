from sqlalchemy import Column, Integer, String, Float, DateTime
from sqlalchemy.sql import func
from app.database.session import Base

class Facility(Base):
    __tablename__ = "facilities"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False, index=True)
    category = Column(String(50), nullable=False, index=True) # 'Hospital', 'Fire Station', 'Police Station', 'Relief Shelter'
    address = Column(String(255), nullable=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    source = Column(String(50), default="Local Verified") # 'OpenStreetMap', 'Local Verified', 'Demo Dataset'
    last_checked_at = Column(DateTime(timezone=True), server_default=func.now())
