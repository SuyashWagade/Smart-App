from typing import List, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.db.session import get_db
from app.models.alert import Alert
from app.models.user import User
from app.schemas.alert import AlertResponse, AlertAcknowledgeRequest, FCMTokenRegisterRequest
from app.api.v1.deps import get_current_user

router = APIRouter()

@router.get("", response_model=List[AlertResponse])
async def list_alerts(
    device_id: Optional[str] = None,
    acknowledged: Optional[bool] = Query(None),
    severity: Optional[str] = None,
    limit: int = Query(50, le=200),
    db: AsyncSession = Depends(get_db)
):
    query = select(Alert)
    if device_id:
        query = query.where(Alert.device_id == device_id)
    if acknowledged is not None:
        query = query.where(Alert.acknowledged == acknowledged)
    if severity:
        query = query.where(Alert.severity == severity.upper())

    res = await db.execute(query.order_by(desc(Alert.created_at)).limit(limit))
    return res.scalars().all()

@router.post("/{alert_id}/acknowledge", response_model=AlertResponse)
async def acknowledge_alert(
    alert_id: str,
    req: AlertAcknowledgeRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    res = await db.execute(select(Alert).where(Alert.id == alert_id))
    alert = res.scalar_one_or_none()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")

    alert.acknowledged = True
    alert.acknowledged_by = current_user.username if current_user else "staff"
    alert.acknowledged_at = datetime.now(timezone.utc)
    alert.notes = req.notes or ""

    await db.commit()
    await db.refresh(alert)
    return alert

@router.post("/notifications/fcm-token")
async def register_fcm_token(
    req: FCMTokenRegisterRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user:
        current_user.fcm_token = req.fcm_token
        await db.commit()
    return {"status": "REGISTERED", "fcm_token": req.fcm_token[:12] + "..."}

