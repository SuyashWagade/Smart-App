import json
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.db.session import get_db
from app.models.device import Device
from app.models.command_log import CommandLog
from app.schemas.command import CommandRequest, CommandAckResponse, ManualOverrideRequest
from app.services.mqtt_service import mqtt_service
from app.api.v1.deps import get_current_user
from app.models.user import User

router = APIRouter()

VALID_ACTIONS = [
    "START", "STOP", "RETURN_TO_BASE", "EMERGENCY_STOP",
    "RECALIBRATE", "MANUAL_SEGREGATE", "SET_TARGET_WARD"
]

@router.post("/{device_id}/commands", response_model=CommandAckResponse)
async def send_command(
    device_id: str,
    req: CommandRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    action = req.action.upper()
    if action not in VALID_ACTIONS:
        raise HTTPException(status_code=400, detail=f"Invalid action. Allowed: {VALID_ACTIONS}")

    res = await db.execute(select(Device).where(Device.id == device_id))
    device = res.scalar_one_or_none()
    if not device:
        raise HTTPException(status_code=404, detail="Device not found")

    cmd_id = mqtt_service.publish_command(
        device_id=device_id,
        action=action,
        payload=req.payload or {},
        issued_by=current_user.username if current_user else "operator"
    )

    log = CommandLog(
        id=cmd_id,
        device_id=device_id,
        issued_by=current_user.username if current_user else "operator",
        action=action,
        payload=json.dumps(req.payload or {}),
        status="SENT"
    )
    db.add(log)
    await db.commit()

    return CommandAckResponse(
        command_id=cmd_id,
        device_id=device_id,
        action=action,
        status="SENT",
        timestamp=datetime.now(timezone.utc)
    )

@router.post("/{device_id}/manual-override")
async def manual_override(
    device_id: str,
    req: ManualOverrideRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    category = req.category.upper()
    if category not in ["YELLOW", "RED", "WHITE", "BLUE"]:
        raise HTTPException(status_code=400, detail="Invalid waste category")

    cmd_id = mqtt_service.publish_command(
        device_id=device_id,
        action="MANUAL_SEGREGATE",
        payload={"category": category, "event_id": req.event_id},
        issued_by=current_user.username if current_user else "operator"
    )

    return {
        "status": "OVERRIDDEN",
        "device_id": device_id,
        "selected_category": category,
        "command_id": cmd_id
    }

