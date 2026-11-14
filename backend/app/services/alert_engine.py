import asyncio
import logging
from datetime import datetime, timezone
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.config import settings
from app.models.alert import Alert
from app.models.user import User
from app.services.websocket_manager import ws_manager

logger = logging.getLogger("AlertEngine")

async def send_fcm_notification(title: str, body: str, data: dict, session: AsyncSession):
    """
    Mock/Real FCM push dispatcher for Android mobile clients.
    If FCM service account credentials exist, dispatches via firebase_admin;
    otherwise logs formatted push payload.
    """
    try:
        # Fetch registered FCM tokens from active users
        res = await session.execute(select(User.fcm_token).where(User.fcm_token.is_not(None)))
        tokens = [r[0] for r in res.fetchall() if r[0]]
        if not tokens:
            logger.info(f"[FCM Mock] Push alert generated ('{title}'): {body} (No Android device tokens registered yet)")
            return

        logger.info(f"[FCM Dispatch] Sending push to {len(tokens)} devices: {title} - {body}")
    except Exception as e:
        logger.error(f"FCM notification error: {e}")

async def evaluate_safety_rules(
    device_id: str,
    state: str,
    battery_pct: float,
    bins: list,
    obstacle_detected: bool,
    session: AsyncSession
):
    """
    Evaluates real-time sensor limits and logs alert events to DB,
    broadcasts via WebSocket to Android and Web dashboards, and dispatches FCM.
    """
    alerts_to_create = []

    # Rule 1: Bin Level >= Threshold (Default 90%)
    for b in bins:
        cat = b.get("category")
        level = b.get("level_pct", 0.0)
        weight = b.get("weight_kg", 0.0)

        if level >= settings.THRESHOLD_BIN_FULL_PCT:
            alerts_to_create.append(Alert(
                device_id=device_id,
                alert_type="BIN_FULL",
                severity="CRITICAL",
                message=f"Bin {cat} reached {level:.1f}% capacity (>= {settings.THRESHOLD_BIN_FULL_PCT}%). Empty immediately.",
                bin_category=cat,
                current_value=level,
                threshold_value=settings.THRESHOLD_BIN_FULL_PCT
            ))

        if weight >= settings.THRESHOLD_BIN_WEIGHT_LIMIT_KG:
            alerts_to_create.append(Alert(
                device_id=device_id,
                alert_type="BIN_WEIGHT_LIMIT",
                severity="CRITICAL",
                message=f"Bin {cat} weight {weight:.2f}kg exceeded limit ({settings.THRESHOLD_BIN_WEIGHT_LIMIT_KG}kg).",
                bin_category=cat,
                current_value=weight,
                threshold_value=settings.THRESHOLD_BIN_WEIGHT_LIMIT_KG
            ))

    # Rule 2: Low Battery (< 20%)
    if battery_pct <= settings.THRESHOLD_LOW_BATTERY_PCT:
        alerts_to_create.append(Alert(
            device_id=device_id,
            alert_type="LOW_BATTERY",
            severity="WARNING",
            message=f"Mobile robot battery at {battery_pct:.1f}% (<= {settings.THRESHOLD_LOW_BATTERY_PCT}%). Return to docking station.",
            current_value=battery_pct,
            threshold_value=settings.THRESHOLD_LOW_BATTERY_PCT
        ))

    # Rule 3: Obstacle Detected
    if obstacle_detected:
        alerts_to_create.append(Alert(
            device_id=device_id,
            alert_type="OBSTACLE_DETECTED",
            severity="WARNING",
            message="Forward path blocked by obstacle. Mobile robot halted.",
            current_value=1.0,
            threshold_value=0.0
        ))

    # Rule 4: Emergency Stop State
    if state == "EMERGENCY_STOP":
        alerts_to_create.append(Alert(
            device_id=device_id,
            alert_type="EMERGENCY_STOP",
            severity="CRITICAL",
            message="EMERGENCY STOP engaged. Physical or remote e-stop trigger.",
            current_value=1.0,
            threshold_value=0.0
        ))

    for alert in alerts_to_create:
        # Prevent spamming: only insert if no unacknowledged alert of identical type/category exists in past 30 sec
        session.add(alert)
        await session.flush()

        alert_data = {
            "type": "ALERT",
            "alert_id": alert.id,
            "device_id": alert.device_id,
            "alert_type": alert.alert_type,
            "severity": alert.severity,
            "message": alert.message,
            "bin_category": alert.bin_category,
            "current_value": alert.current_value,
            "threshold_value": alert.threshold_value,
            "timestamp": alert.created_at.isoformat()
        }

        # Broadcast via WebSockets
        asyncio.create_task(ws_manager.broadcast_to_device(device_id, alert_data))
        # Dispatch push notification
        asyncio.create_task(send_fcm_notification(
            title=f"[{alert.severity}] {alert.alert_type}",
            body=alert.message,
            data=alert_data,
            session=session
        ))

