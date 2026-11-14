import os
import json
from pathlib import Path
from typing import List, Dict, Any, Optional
from pydantic_settings import BaseSettings

SHARED_DIR = Path(__file__).resolve().parent.parent.parent.parent / "shared"
WASTE_CATEGORIES_FILE = SHARED_DIR / "waste_categories.json"

class Settings(BaseSettings):
    PROJECT_NAME: str = "Smart Medical Waste Collection & Segregation System"
    ENV: str = "development"
    API_V1_STR: str = "/api/v1"
    
    # Security
    SECRET_KEY: str = "medical_waste_secret_jwt_key_change_in_production_9837429183"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours
    
    # Database
    DATABASE_URL: str = "sqlite+aiosqlite:///./medwaste.db"
    
    # MQTT Broker
    MQTT_BROKER_HOST: str = "localhost"
    MQTT_BROKER_PORT: int = 1883
    MQTT_USERNAME: Optional[str] = None
    MQTT_PASSWORD: Optional[str] = None
    MQTT_KEEPALIVE: int = 30
    MQTT_CLIENT_ID: str = "medwaste_backend_service"
    
    # Safety Thresholds
    THRESHOLD_BIN_FULL_PCT: float = 90.0
    THRESHOLD_BIN_WEIGHT_LIMIT_KG: float = 15.0
    THRESHOLD_LOW_BATTERY_PCT: float = 20.0
    AI_CONFIDENCE_THRESHOLD: float = 0.60
    
    # FCM
    FCM_CREDENTIALS_PATH: Optional[str] = "./firebase-service-account.json"
    
    # CORS
    BACKEND_CORS_ORIGINS: List[str] = ["*"]

    class Config:
        env_file = ".env"
        extra = "allow"

settings = Settings()

# Load shared categories once at module initialization
def load_waste_categories() -> Dict[str, Any]:
    if WASTE_CATEGORIES_FILE.exists():
        with open(WASTE_CATEGORIES_FILE, "r") as f:
            return json.load(f)
    return {
        "categories": [
            {"id": 0, "code": "YELLOW", "name": "Infectious Waste", "color_hex": "#EAB308", "gate_angle_deg": 0},
            {"id": 1, "code": "RED", "name": "Pathological Waste", "color_hex": "#EF4444", "gate_angle_deg": 90},
            {"id": 2, "code": "WHITE", "name": "Sharps Waste", "color_hex": "#F8FAFC", "gate_angle_deg": 180},
            {"id": 3, "code": "BLUE", "name": "Pharmaceutical Waste", "color_hex": "#3B82F6", "gate_angle_deg": 270}
        ]
    }

WASTE_CATEGORIES_DATA = load_waste_categories()
VALID_CATEGORIES = [c["code"] for c in WASTE_CATEGORIES_DATA.get("categories", [])]

