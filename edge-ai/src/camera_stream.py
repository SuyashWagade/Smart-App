import time
import logging
import urllib.request
from typing import Optional, Tuple
import numpy as np
import cv2
import requests
from config import config

logger = logging.getLogger("CameraStream")

class CameraStream:
    """
    Unified Camera Interface supporting:
    - ESP32-CAM HTTP Snapshot endpoint ('http://<ip>/capture')
    - ESP32-CAM MJPEG video stream ('http://<ip>:81/stream')
    - Standard USB / PiCam webcam (device index 0, 1)
    - Synthetic test frame generator for offline development
    """

    def __init__(self, source: str = None):
        self.source = source or config.CAMERA_SOURCE
        self.is_esp32_http = str(self.source).startswith("http://") or str(self.source).startswith("https://")
        self.is_snapshot_url = "/capture" in str(self.source)
        self.cap: Optional[cv2.VideoCapture] = None
        self.last_frame: Optional[np.ndarray] = None
        self.is_opened = False

        self._initialize_source()

    def _initialize_source(self):
        if self.is_esp32_http and self.is_snapshot_url:
            logger.info(f"Configured for ESP32-CAM HTTP Snapshot API: {self.source}")
            self.is_opened = True
            return

        # Continuous stream (MJPEG or USB webcam)
        try:
            source_target = int(self.source) if str(self.source).isdigit() else self.source
            self.cap = cv2.VideoCapture(source_target)
            if self.cap.isOpened():
                self.cap.set(cv2.CAP_PROP_FRAME_WIDTH, config.CAMERA_FRAME_WIDTH)
                self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, config.CAMERA_FRAME_HEIGHT)
                self.is_opened = True
                logger.info(f"Video capture opened successfully on source: {self.source}")
            else:
                logger.warning(f"Could not open video capture on {self.source}. Will fallback to synthetic test frames.")
                self.is_opened = False
        except Exception as e:
            logger.warning(f"Failed to initialize camera source {self.source}: {e}")
            self.is_opened = False

    def get_frame(self) -> Tuple[bool, np.ndarray]:
        """
        Retrieves the latest BGR image frame.
        Returns: (success: bool, frame: np.ndarray)
        """
        # Case 1: ESP32-CAM HTTP Snapshot
        if self.is_esp32_http and self.is_snapshot_url:
            try:
                resp = requests.get(self.source, timeout=config.CAMERA_TIMEOUT_SEC)
                if resp.status_code == 200:
                    img_array = np.frombuffer(resp.content, dtype=np.uint8)
                    frame = cv2.imdecode(img_array, cv2.IMREAD_COLOR)
                    if frame is not None:
                        self.last_frame = frame
                        return True, frame
                logger.warning(f"ESP32-CAM snapshot returned HTTP status {resp.status_code}")
            except Exception as e:
                logger.debug(f"ESP32-CAM HTTP connection failed ({e}). Generating test frame.")

        # Case 2: Continuous Stream (OpenCV VideoCapture)
        if self.cap and self.cap.isOpened():
            ret, frame = self.cap.read()
            if ret and frame is not None:
                self.last_frame = frame
                return True, frame

        # Case 3: Offline / Hardware Unavailable Fallback (Synthetic frame)
        return True, self._generate_synthetic_test_frame()

    def _generate_synthetic_test_frame(self) -> np.ndarray:
        """
        Generates a realistic clinical chute frame with simulated biomedical waste items
        for testing the AI detector and rule engine without physical hardware.
        """
        frame = np.full((config.CAMERA_FRAME_HEIGHT, config.CAMERA_FRAME_WIDTH, 3), 40, dtype=np.uint8)
        # Chute tray boundary
        cv2.rectangle(frame, (80, 60), (560, 420), (70, 70, 70), -1)
        cv2.rectangle(frame, (80, 60), (560, 420), (120, 120, 120), 2)

        # Draw a simulated syringe & needle
        cv2.line(frame, (200, 240), (380, 240), (220, 220, 220), 12)  # Plastic syringe barrel
        cv2.line(frame, (380, 240), (460, 240), (180, 180, 180), 3)   # Metal hypodermic needle
        cv2.circle(frame, (380, 240), 8, (0, 140, 255), -1)           # Colored luer lock hub

        # Overlay text
        cv2.putText(
            frame,
            "SIMULATED ESP32-CAM CHUTE FEED",
            (100, 40),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.6,
            (0, 255, 200),
            2
        )
        self.last_frame = frame
        return frame

    def release(self):
        if self.cap:
            self.cap.release()
            logger.info("Camera stream released.")

