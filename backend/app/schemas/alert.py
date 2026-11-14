from typing import Optional
from datetime import datetime
from pydantic import BaseModel

class AlertResponse(BaseModel):
    id: str
    device_id: str
    alert_type: str
    severity: str
    message: str
    bin_category: Optional[str]
    current_value: Optional[float]
    threshold_value: Optional[float]
    acknowledged: bool
    acknowledged_by: Optional[str]
    acknowledged_at: Optional[datetime]
    notes: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True

class AlertAcknowledgeRequest(BaseModel):
    notes: Optional[str] = "Acknowledged by staff"

class FCMTokenRegisterRequest(BaseModel):
    fcm_token: str
    device_model: Optional[str] = "Android Device"

