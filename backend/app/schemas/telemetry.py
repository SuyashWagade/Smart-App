from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel, Field

class BinTelemetryItem(BaseModel):
    category: str
    level_pct: float = Field(ge=0.0, le=100.0)
    weight_kg: float = Field(ge=0.0)
    status: str = "OK"

class TelemetryPayload(BaseModel):
    device_id: str
    timestamp: datetime
    state: str
    battery_pct: float = Field(ge=0.0, le=100.0)
    lat: float
    lon: float
    current_ward: Optional[str] = "Main Corridor"
    speed_mps: Optional[float] = 0.0
    obstacle_detected: Optional[bool] = False
    bins: List[BinTelemetryItem]

class GPSPoint(BaseModel):
    lat: float
    lon: float
    state: str
    recorded_at: datetime

