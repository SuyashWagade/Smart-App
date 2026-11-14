import time
import logging
from typing import Optional, Callable
from config import config

logger = logging.getLogger("SerialComm")

class ESP32SerialBridge:
    """
    Bi-directional UART communication layer connecting the Edge AI compute
    to the ESP32 embedded controller via physical serial (/dev/ttyUSB0)
    or simulated virtual loopback for rapid testing.
    """

    def __init__(self, port: str = None, baud: int = None, mock: bool = None):
        self.port = port or config.SERIAL_PORT
        self.baud = baud or config.SERIAL_BAUD
        self.is_mock = mock if mock is not None else config.USE_MOCK_SERIAL
        self.ser = None
        self.is_connected = False
        self.on_trigger_callback: Optional[Callable] = None

        self._connect()

    def _connect(self):
        if self.is_mock:
            logger.info(f"[Mock Serial] Virtual serial interface active on {self.port} @ {self.baud} bps")
            self.is_connected = True
            return

        try:
            import serial
            self.ser = serial.Serial(self.port, self.baud, timeout=config.SERIAL_TIMEOUT)
            self.is_connected = True
            logger.info(f"Connected to ESP32 physical serial on {self.port} @ {self.baud}")
        except Exception as e:
            logger.warning(f"Could not open physical serial port {self.port}: {e}. Switching to Mock Serial mode.")
            self.is_mock = True
            self.is_connected = True

    def send_segregation_command(self, category: str, gate_angle: int, event_id: str) -> bool:
        """
        Dispatches gate angle rotation command to the ESP32.
        Command format: CMD:SEGREGATE,CAT:<CATEGORY>,ANG:<ANGLE>,EVT:<UUID>\n
        """
        command_str = f"CMD:SEGREGATE,CAT:{category},ANG:{gate_angle},EVT:{event_id}\n"
        if self.is_mock:
            logger.info(f"[Serial TX -> ESP32] {command_str.strip()}")
            return True

        if self.ser and self.ser.is_open:
            try:
                self.ser.write(command_str.encode("utf-8"))
                self.ser.flush()
                logger.info(f"Dispatched UART to ESP32: {command_str.strip()}")
                return True
            except Exception as e:
                logger.error(f"Error transmitting over serial: {e}")
                return False
        return False

    def send_emergency_halt(self) -> bool:
        """
        Dispatches immediate hardware cutoff command to ESP32.
        """
        command_str = "CMD:ESTOP\n"
        if self.is_mock:
            logger.info(f"[Serial TX -> ESP32] {command_str.strip()}")
            return True
        if self.ser and self.ser.is_open:
            self.ser.write(command_str.encode("utf-8"))
            self.ser.flush()
            return True
        return False

    def check_incoming_trigger(self) -> Optional[str]:
        """
        Checks if ESP32 sent an event trigger (e.g. TRIGGER:WASTE_DEPOSITED or STATUS:READY).
        """
        if self.is_mock:
            return None
        if self.ser and self.ser.is_open and self.ser.in_waiting > 0:
            try:
                line = self.ser.readline().decode("utf-8").strip()
                return line
            except Exception:
                return None
        return None

    def close(self):
        if self.ser and self.ser.is_open:
            self.ser.close()
            logger.info("Serial port closed.")

