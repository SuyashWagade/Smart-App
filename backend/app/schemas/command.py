from typing import Optional, Dict, Any
from datetime import datetime
from pydantic import BaseModel

class CommandRequest(BaseModel):
    action: str  # START, STOP, RETURN_TO_BASE, EMERGENCY_STOP, RECALIBRATE, MANUAL_SEGREGATE, SET_TARGET_WARD
    payload: Optional[Dict[str, Any]] = {}

class CommandAckResponse(BaseModel):
    command_id: str
    device_id: str
    action: str
    status: str
    timestamp: datetime

class ManualOverrideRequest(BaseModel):
    event_id: Optional[str] = None
    category: str  # YELLOW, RED, WHITE, BLUE

