from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel

class BinSummary(BaseModel):
    category: str
    level_pct: float
    weight_kg: float
    status: str

    class Config:
        from_attributes = True

class DeviceSummary(BaseModel):
    id: str
    name: str
    assigned_ward: str
    current_state: str
    battery_pct: float
    connection_status: str
    last_seen_at: datetime

    class Config:
        from_attributes = True

class DeviceDetail(BaseModel):
    id: str
    name: str
    model_revision: str
    assigned_ward: str
    current_state: str
    battery_pct: float
    current_lat: float
    current_lon: float
    connection_status: str
    last_seen_at: datetime
    created_at: datetime
    bins: List[BinSummary] = []

    class Config:
        from_attributes = True

class DeviceRegisterRequest(BaseModel):
    device_id: str
    name: Optional[str] = "Mobile Waste Collector"
    model_revision: Optional[str] = "v1.0-ESP32"
    assigned_ward: Optional[str] = "Main Corridor"

