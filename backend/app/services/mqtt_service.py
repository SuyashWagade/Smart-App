import json
import logging
import asyncio
import uuid
from datetime import datetime, timezone
import paho.mqtt.client as mqtt
from app.core.config import settings
from app.db.session import AsyncSessionLocal
from app.models.device import Device
from app.models.bin_state import BinState
from app.models.telemetry_record import TelemetryRecord
from app.models.waste_log import WasteLog
from app.models.alert import Alert
from app.models.command_log import CommandLog
from app.services.websocket_manager import ws_manager
from app.services.alert_engine import evaluate_safety_rules
from sqlalchemy import select

logger = logging.getLogger("MQTTService")

class MQTTService:
    def __init__(self):
        self.client = None
        self.loop = None
        self.is_connected = False

    def start(self, loop: asyncio.AbstractEventLoop):
        self.loop = loop
        try:
            self.client = mqtt.Client(
                client_id=settings.MQTT_CLIENT_ID,
                callback_api_version=mqtt.CallbackAPIVersion.VERSION2
            )
        except Exception:
            # Fallback for older paho-mqtt versions
            self.client = mqtt.Client(client_id=settings.MQTT_CLIENT_ID)

        if settings.MQTT_USERNAME and settings.MQTT_PASSWORD:
            self.client.username_pw_set(settings.MQTT_USERNAME, settings.MQTT_PASSWORD)

        self.client.on_connect = self._on_connect
        self.client.on_disconnect = self._on_disconnect
        self.client.on_message = self._on_message

        try:
            self.client.connect_async(
                settings.MQTT_BROKER_HOST,
                settings.MQTT_BROKER_PORT,
                settings.MQTT_KEEPALIVE
            )
            self.client.loop_start()
            logger.info(f"MQTT client started, connecting to {settings.MQTT_BROKER_HOST}:{settings.MQTT_BROKER_PORT}")
        except Exception as e:
            logger.warning(f"Could not connect to MQTT broker ({e}). Will retry automatically in background.")

    def stop(self):
        if self.client:
            self.client.loop_stop()
            self.client.disconnect()
            logger.info("MQTT client stopped")

    def _on_connect(self, client, userdata, flags, rc, properties=None):
        logger.info(f"Connected to MQTT broker with result code: {rc}")
        self.is_connected = True
        # Subscribe to all medwaste v1 topics
        client.subscribe("medwaste/v1/#", qos=1)
        logger.info("Subscribed to medwaste/v1/#")

    def _on_disconnect(self, client, userdata, rc, properties=None):
        logger.warning(f"Disconnected from MQTT broker with code: {rc}")
        self.is_connected = False

    def _on_message(self, client, userdata, msg):
        try:
            payload_str = msg.payload.decode("utf-8")
            topic = msg.topic
            data = json.loads(payload_str)
            if self.loop and self.loop.is_running():
                asyncio.run_coroutine_threadsafe(self._process_message(topic, data), self.loop)
        except Exception as e:
            logger.error(f"Error processing MQTT message on {msg.topic}: {e}")

    async def _process_message(self, topic: str, data: dict):
        parts = topic.split("/")
        if len(parts) < 4:
            return
        # Topic pattern: medwaste/v1/{device_id}/{channel}
        device_id = parts[2]
        channel = parts[3]

        async with AsyncSessionLocal() as session:
            try:
                # Ensure device exists
                res = await session.execute(select(Device).where(Device.id == device_id))
                device = res.scalar_one_or_none()
                if not device:
                    device = Device(id=device_id, name=f"Robot {device_id}", connection_status="ONLINE")
                    session.add(device)
                    # Initialize 4 bins
                    for code in ["YELLOW", "RED", "WHITE", "BLUE"]:
                        session.add(BinState(device_id=device_id, category=code, level_pct=0.0, weight_kg=0.0))
                    await session.commit()
                    await session.refresh(device)

                if channel == "telemetry":
                    await self._handle_telemetry(session, device, data)
                elif channel == "waste_event":
                    await self._handle_waste_event(session, device, data)
                elif channel == "alert":
                    await self._handle_alert(session, device, data)
                elif channel == "status":
                    status = data.get("status", "ONLINE")
                    device.connection_status = status
                    device.last_seen_at = datetime.now(timezone.utc)
                    await session.commit()
                elif channel == "command" and len(parts) > 4 and parts[4] == "ack":
                    await self._handle_command_ack(session, data)

            except Exception as e:
                logger.error(f"DB Error while processing MQTT topic {topic}: {e}")
                await session.rollback()

    async def _handle_telemetry(self, session, device: Device, data: dict):
        state = data.get("state", device.current_state)
        battery = float(data.get("battery_pct", device.battery_pct))
        lat = float(data.get("lat", device.current_lat))
        lon = float(data.get("lon", device.current_lon))
        speed = float(data.get("speed_mps", 0.0))
        obstacle = bool(data.get("obstacle_detected", False))
        bins = data.get("bins", [])

        # Update Device
        device.current_state = state
        device.battery_pct = battery
        device.current_lat = lat
        device.current_lon = lon
        device.connection_status = "ONLINE"
        device.last_seen_at = datetime.now(timezone.utc)

        # Update Bins
        res = await session.execute(select(BinState).where(BinState.device_id == device.id))
        existing_bins = {b.category: b for b in res.scalars().all()}
        for b_data in bins:
            cat = b_data.get("category")
            lvl = float(b_data.get("level_pct", 0.0))
            wt = float(b_data.get("weight_kg", 0.0))
            if cat in existing_bins:
                existing_bins[cat].level_pct = lvl
                existing_bins[cat].weight_kg = wt
                existing_bins[cat].status = "FULL" if lvl >= 90.0 else ("WARNING" if lvl >= 75.0 else "OK")

        # Record Time-Series Telemetry
        record = TelemetryRecord(
            device_id=device.id,
            state=state,
            battery_pct=battery,
            lat=lat,
            lon=lon,
            speed_mps=speed,
            obstacle_detected=obstacle,
            bins_snapshot=json.dumps(bins)
        )
        session.add(record)
        await session.commit()

        # Run alert rules
        await evaluate_safety_rules(device.id, state, battery, bins, obstacle, session)

        # Broadcast telemetry over WebSocket
        ws_payload = {
            "type": "TELEMETRY",
            "device_id": device.id,
            "state": state,
            "battery_pct": battery,
            "lat": lat,
            "lon": lon,
            "speed_mps": speed,
            "obstacle_detected": obstacle,
            "bins": bins,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
        await ws_manager.broadcast_to_device(device.id, ws_payload)

    async def _handle_waste_event(self, session, device: Device, data: dict):
        cat = data.get("category", "YELLOW")
        wt = float(data.get("delta_weight_kg", 0.1))
        ward = data.get("ward", device.assigned_ward)
        confidence = float(data.get("confidence", 1.0))
        labels = data.get("detected_items", [])

        log = WasteLog(
            device_id=device.id,
            category=cat,
            source_ward=ward,
            weight_kg=wt,
            confidence=confidence,
            detected_labels=json.dumps(labels),
            was_manual_override=bool(data.get("was_manual_override", False))
        )
        session.add(log)
        await session.commit()

        ws_payload = {
            "type": "WASTE_EVENT",
            "device_id": device.id,
            "category": cat,
            "weight_kg": wt,
            "ward": ward,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
        await ws_manager.broadcast_to_device(device.id, ws_payload)

    async def _handle_alert(self, session, device: Device, data: dict):
        alert = Alert(
            device_id=device.id,
            alert_type=data.get("alert_type", "SENSOR_FAULT"),
            severity=data.get("severity", "WARNING"),
            message=data.get("message", "Sensor alert reported"),
            bin_category=data.get("bin_category"),
            current_value=data.get("current_value"),
            threshold_value=data.get("threshold_value")
        )
        session.add(alert)
        await session.commit()

        ws_payload = {
            "type": "ALERT",
            "alert_id": alert.id,
            "device_id": device.id,
            "alert_type": alert.alert_type,
            "severity": alert.severity,
            "message": alert.message,
            "bin_category": alert.bin_category,
            "timestamp": alert.created_at.isoformat()
        }
        await ws_manager.broadcast_to_device(device.id, ws_payload)

    async def _handle_command_ack(self, session, data: dict):
        cmd_id = data.get("command_id")
        if cmd_id:
            res = await session.execute(select(CommandLog).where(CommandLog.id == cmd_id))
            cmd = res.scalar_one_or_none()
            if cmd:
                cmd.status = data.get("status", "ACKNOWLEDGED")
                cmd.error_reason = data.get("error")
                await session.commit()

    def publish_command(self, device_id: str, action: str, payload: dict, issued_by: str = "operator") -> str:
        cmd_id = str(uuid.uuid4())
        packet = {
            "command_id": cmd_id,
            "device_id": device_id,
            "action": action,
            "issued_by": issued_by,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "payload": payload or {}
        }
        topic = f"medwaste/v1/{device_id}/command"
        if self.client and self.is_connected:
            self.client.publish(topic, json.dumps(packet), qos=1)
            logger.info(f"Published command {action} to {topic}")
        else:
            logger.warning(f"MQTT client not connected. Queued or dropped command {action}")
        return cmd_id

mqtt_service = MQTTService()

