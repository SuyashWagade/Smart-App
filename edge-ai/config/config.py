import os
from pathlib import Path

# Paths
BASE_DIR = Path(__file__).resolve().parent.parent
MODELS_DIR = BASE_DIR / "models"
SHARED_DIR = BASE_DIR.parent / "shared"
WASTE_CATEGORIES_FILE = SHARED_DIR / "waste_categories.json"

# Edge Device Identification
DEVICE_ID = os.getenv("EDGE_DEVICE_ID", "ROBOT-MED-01")

# Camera Source Configuration
# Supports:
# 1. ESP32-CAM HTTP Snapshot URL: "http://192.168.1.150/capture"
# 2. ESP32-CAM MJPEG Stream URL:  "http://192.168.1.150:81/stream"
# 3. Local USB Webcam index:      0, 1, etc.
# 4. Video file or image for demo: "test_clip.mp4"
CAMERA_SOURCE = os.getenv("CAMERA_SOURCE", "http://192.168.1.150/capture")
CAMERA_FRAME_WIDTH = int(os.getenv("CAMERA_FRAME_WIDTH", 640))
CAMERA_FRAME_HEIGHT = int(os.getenv("CAMERA_FRAME_HEIGHT", 480))
CAMERA_TIMEOUT_SEC = float(os.getenv("CAMERA_TIMEOUT_SEC", 3.0))

# YOLO11 Model Configuration
# Uses Ultralytics YOLO11n (Nano architecture - https://github.com/omvoyager8/Medical-Waste-using-YoLo11n)
MODEL_BASE = os.getenv("EDGE_MODEL_BASE", "yolo11n.pt")
MODEL_PATH = os.getenv("EDGE_MODEL_PATH", str(MODELS_DIR / "best.onnx"))
CONFIDENCE_THRESHOLD = float(os.getenv("AI_CONFIDENCE_THRESHOLD", 0.60))
IOU_THRESHOLD = 0.45

# Serial Hardware Bridge (ESP32 UART Comm)
SERIAL_PORT = os.getenv("EDGE_SERIAL_PORT", "/dev/ttyUSB0")
SERIAL_BAUD = int(os.getenv("EDGE_SERIAL_BAUD", 115200))
SERIAL_TIMEOUT = 1.0
USE_MOCK_SERIAL = os.getenv("USE_MOCK_SERIAL", "true").lower() in ("true", "1", "yes")

# MQTT Synchronization
MQTT_BROKER_HOST = os.getenv("MQTT_BROKER_HOST", "localhost")
MQTT_BROKER_PORT = int(os.getenv("MQTT_BROKER_PORT", 1883))
MQTT_TOPIC_CLASSIFICATION = f"medwaste/v1/{DEVICE_ID}/classification"
MQTT_TOPIC_COMMAND = f"medwaste/v1/{DEVICE_ID}/command"
MQTT_TOPIC_ALERT = f"medwaste/v1/{DEVICE_ID}/alert"

# Cloud Backend REST Gateway
BACKEND_API_URL = os.getenv("BACKEND_API_URL", "http://localhost:8000/api/v1")

