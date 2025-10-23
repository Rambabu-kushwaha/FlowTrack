"""
Application Configuration
Loads settings from environment variables
"""

from pydantic_settings import BaseSettings
from typing import List
import os


class Settings(BaseSettings):
    """Application settings"""
    
    # App Info
    APP_NAME: str = "FlowTrack"
    VERSION: str = "1.0.0"
    DEBUG: bool = True
    
    # Database
    DATABASE_URL: str = "sqlite:///./flowtrack.db"
    
    # Security
    SECRET_KEY: str = "your-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # Firebase
    FIREBASE_CREDENTIALS_PATH: str = "./firebase-credentials.json"
    FIREBASE_API_KEY: str = ""
    FIREBASE_AUTH_DOMAIN: str = ""
    FIREBASE_PROJECT_ID: str = ""
    
    # ML Models
    MODEL_PATH: str = "../ml/models/saved"
    ISOLATION_FOREST_PATH: str = "isolation_forest.joblib"
    LSTM_MODEL_PATH: str = "lstm_model.h5"
    SCALER_PATH: str = "scaler.joblib"
    
    # File Upload
    MAX_UPLOAD_SIZE: int = None  # No size limit - handle any dataset size
    UPLOAD_DIR: str = "./uploads"
    ALLOWED_EXTENSIONS: List[str] = [".csv"]
    CHUNK_SIZE: int = 8192  # 8KB chunks for streaming large files
    
    # Reports
    REPORTS_DIR: str = "./reports"
    
    # CORS
    ALLOWED_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://localhost:9000",
        "http://localhost:9001",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:9000",
        "http://127.0.0.1:9001"
    ]
    
    # Anomaly Detection Thresholds
    # Lower values = more sensitive (detects more anomalies but may have more false positives)
    # Higher values = less sensitive (fewer false positives but may miss real anomalies)
    # NOTE: If using rich feature data (FFT, V, I, F), you may need higher thresholds (0.7-0.8)
    # If using basic consumption data only, use lower thresholds (0.2-0.3)
    ANOMALY_THRESHOLD: float = 0.75  # Main threshold - raised for rich feature sets (was 0.25)
    SPIKE_THRESHOLD: float = 1.5     # Spike detection - more sensitive (was 2.0)
    DROP_THRESHOLD: float = 0.5      # Drop detection - balanced (was 0.4)
    
    # Ensemble Weights
    ISOLATION_FOREST_WEIGHT: float = 0.4
    LSTM_WEIGHT: float = 0.6
    
    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
