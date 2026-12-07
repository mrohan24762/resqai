import os
from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    PROJECT_NAME: str = "ResQMap - Disaster Information & Geospatial Recommendation System"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    
    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./disaster_system.db")
    
    # JWT Auth
    SECRET_KEY: str = os.getenv("SECRET_KEY", "super-secret-key-change-in-production-disaster-resqmap-2026")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 # 24 hours
    
    # File Uploads
    UPLOAD_DIR: str = os.getenv("UPLOAD_DIR", os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "uploads"))
    MODEL_DIR: str = os.getenv("MODEL_DIR", os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "trained_models"))
    DATASET_DIR: str = os.getenv("DATASET_DIR", os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "datasets"))
    
    # Similarity thresholds
    DUPLICATE_TEXT_SIMILARITY_THRESHOLD: float = 0.60
    DUPLICATE_DISTANCE_KM_THRESHOLD: float = 5.0
    DUPLICATE_TIME_WINDOW_MINUTES: float = 1440.0 # 24 hours
    
    # Geospatial
    OVERPASS_URL: str = "https://overpass-api.de/api/interpreter"
    FACILITY_SEARCH_RADIUS_KM: float = 15.0

    class Config:
        env_file = ".env"
        extra = "allow"

settings = Settings()
