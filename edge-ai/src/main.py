#!/usr/bin/env python3
"""
Edge AI Service for Mobile Medical Waste Classification & Segregation.
Captures frames from ESP32-CAM (or USB camera), runs YOLOv8 inference,
enforces clinical biosafety prioritization rules, actuates the ESP32 chute,
and syncs telemetry with Cloud MQTT / REST API.
"""

import sys
import time
import json
import uuid
import logging
from datetime import datetime, timezone
import cv2
import paho.mqtt.client as mqtt

from config import config
from camera_stream import CameraStream
from detector import WasteDetector
from rule_engine import ClinicalRuleEngine
from serial_comm import ESP32SerialBridge

logging.basicConfig(
    level=logging.INFO,
    format="[%(asctime)s] [%(levelname)s] [%(name)s]: %(message)s"
)
logger = logging.getLogger("EdgeAIService")

class EdgeAIService:
    def __init__(self):
        logger.info(f"Initializing Edge AI Service for Unit: {config.DEVICE_ID}")
        
        # 1. Camera Stream (Supports ESP32-CAM snapshot / stream / webcam)
        self.camera = CameraStream()

        # 2. YOLOv8 Object Detector
        self.detector = WasteDetector()

        # 3. Clinical Validation & Priority Rule Engine
        self.rule_engine = ClinicalRuleEngine(confidence_threshold=config.CONFIDENCE_THRESHOLD)

        # 4. Hardware Serial Bridge to ESP32
        self.serial_bridge = ESP32SerialBridge()

        # 5. MQTT Telemetry Client
        self.mqtt_client = self._init_mqtt()

        self.running = True

    def _init_mqtt(self) -> mqtt.Client:
        try:
            client = mqtt.Client(
                client_id=f"EDGE_{config.DEVICE_ID}",
                callback_api_version=mqtt.CallbackAPIVersion.VERSION2
            )
        except Exception:
            client = mqtt.Client(client_id=f"EDGE_{config.DEVICE_ID}")

        def on_connect(c, userdata, flags, rc, properties=None):
            logger.info(f"Connected to MQTT broker at {config.MQTT_BROKER_HOST}:{config.MQTT_BROKER_PORT} (Code: {rc})")

        client.on_connect = on_connect
        try:
            client.connect_async(config.MQTT_BROKER_HOST, config.MQTT_BROKER_PORT, 60)
            client.loop_start()
        except Exception as e:
            logger.warning(f"MQTT connection failed ({e}). Running in offline edge mode.")
        return client

    def run(self, loop_delay_sec: float = 3.0):
        logger.info("=========================================================")
        logger.info("  Edge AI Pipeline Active - Watching for Medical Waste")
        logger.info(f"  Source: {config.CAMERA_SOURCE}")
        logger.info(f"  Confidence Threshold: {config.CONFIDENCE_THRESHOLD}")
        logger.info("=========================================================")

        try:
            while self.running:
                # 1. Grab frame from ESP32-CAM
                success, frame = self.camera.get_frame()
                if not success or frame is None:
                    time.sleep(1.0)
                    continue

                # 2. Check for triggers from ESP32 (e.g. proximity sensor)
                serial_msg = self.serial_bridge.check_incoming_trigger()
                if serial_msg:
                    logger.info(f"[Serial RX] Incoming from ESP32: {serial_msg}")

                # 3. Execute YOLOv8 detection
                detections, latency_ms = self.detector.detect(frame)

                # 4. Apply Clinical Biosafety Priority Rules
                evaluation = self.rule_engine.evaluate(detections)
                category = evaluation["category"]
                confidence = evaluation["confidence"]
                gate_angle = evaluation["gate_angle_deg"]
                overrides = evaluation["rule_overrides"]
                requires_manual = evaluation["requires_manual_review"]

                event_id = str(uuid.uuid4())

                logger.info(
                    f"[INFERENCE] Category: {category} | Conf: {confidence:.2f} | "
                    f"Gate Angle: {gate_angle} deg | Latency: {latency_ms:.1f}ms | Items: {[d['label'] for d in detections]}"
                )
                if overrides:
                    for o in overrides:
                        logger.warning(f"  -> {o}")

                # 5. Actuate ESP32 Chute & Broadcast
                if requires_manual:
                    # Low-confidence (<0.60): Lock chute, raise alarm, DO NOT guess
                    self.serial_bridge.send_segregation_command("LOCK", -1, event_id)
                    self._dispatch_low_confidence_alert(event_id, confidence, detections)
                else:
                    # High confidence: Rotate gate servo to mapped category bin
                    self.serial_bridge.send_segregation_command(category, gate_angle, event_id)
                    self._dispatch_classification_telemetry(event_id, category, confidence, gate_angle, detections, overrides, latency_ms)

                time.sleep(loop_delay_sec)

        except KeyboardInterrupt:
            logger.info("Edge AI Service shutdown requested.")
        finally:
            self.stop()

    def _dispatch_classification_telemetry(self, event_id, category, confidence, gate_angle, detections, overrides, latency_ms):
        payload = {
            "event_id": event_id,
            "device_id": config.DEVICE_ID,
            "detected_category": category,
            "confidence": confidence,
            "gate_angle_deg": gate_angle,
            "requires_manual_review": False,
            "rule_overrides": overrides,
            "detected_items": [
                {"label": d["label"], "confidence": d["confidence"], "box_xywh": d["box"]}
                for d in detections
            ],
            "inference_latency_ms": latency_ms,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
        try:
            self.mqtt_client.publish(config.MQTT_TOPIC_CLASSIFICATION, json.dumps(payload), qos=1)
        except Exception as e:
            logger.error(f"Failed to publish classification telemetry: {e}")

    def _dispatch_low_confidence_alert(self, event_id, confidence, detections):
        alert_payload = {
            "alert_id": str(uuid.uuid4()),
            "device_id": config.DEVICE_ID,
            "alert_type": "LOW_CONFIDENCE_DETECTION",
            "severity": "WARNING",
            "message": f"Low-confidence waste detection ({confidence:.2f} < {config.CONFIDENCE_THRESHOLD}). Chute locked for operator manual review.",
            "current_value": confidence,
            "threshold_value": config.CONFIDENCE_THRESHOLD,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
        try:
            self.mqtt_client.publish(config.MQTT_TOPIC_ALERT, json.dumps(alert_payload), qos=1)
        except Exception as e:
            logger.error(f"Failed to publish alert: {e}")

    def stop(self):
        self.running = False
        self.camera.release()
        self.serial_bridge.close()
        self.mqtt_client.loop_stop()
        logger.info("Edge AI Service terminated safely.")

if __name__ == "__main__":
    service = EdgeAIService()
    service.run(loop_delay_sec=4.0)

