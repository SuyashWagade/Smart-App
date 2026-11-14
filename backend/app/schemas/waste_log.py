from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel

class WasteLogCreate(BaseModel):
    device_id: str
    category: str
    source_ward: Optional[str] = "General Ward"
    destination_storage: Optional[str] = "Central Holding Area"
    weight_kg: float
    confidence: Optional[float] = 1.0
    detected_labels: Optional[List[str]] = []
    image_snapshot_url: Optional[str] = None
    was_manual_override: Optional[bool] = False
    collection_time: Optional[datetime] = None

class WasteLogResponse(BaseModel):
    id: str
    device_id: str
    category: str
    source_ward: str
    destination_storage: str
    weight_kg: float
    confidence: float
    detected_labels: str
    image_snapshot_url: Optional[str]
    was_manual_override: bool
    operator_id: Optional[str]
    collection_time: datetime
    created_at: datetime

    class Config:
        from_attributes = True

class PaginatedWasteLogs(BaseModel):
    total: int
    items: List[WasteLogResponse]

class WasteCategorySummary(BaseModel):
    category: str
    total_weight_kg: float
    event_count: int

class WasteSummaryAnalytics(BaseModel):
    total_weight_kg: float
    total_events: int
    by_category: List[WasteCategorySummary]

