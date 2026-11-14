# ESP32-CAM Biomedical Waste Robot Firmware

## 1. Hardware Overview & Wiring Table

The firmware runs on the **AI-Thinker ESP32-CAM** (Dual-Core Xtensa LX6 @ 240MHz, 4MB PSRAM, OV2640 Camera, High-Brightness Flash LED).

```
                      +-----------------------------+
                      |       ESP32-CAM BOARD       |
                      |                             |
  [OV2640 Camera] <---| Ribbon Cable                |
  [Flash LED]     <---| GPIO 4 (Internal)           |
                      |                             |
  [MG996R Servo]  <---| GPIO 12 (PWM Chute 0-270°) |
  [Limit Switch]  --->| GPIO 13 (Active LOW)        |
  [HC-SR04 Trig]  <---| GPIO 14 (Obstacle/Level)    |
  [HC-SR04 Echo]  --->| GPIO 15 (Obstacle/Level)    |
  [L298N PWM-L]   <---| GPIO 2  (Left Motor)        |
  [L298N PWM-R]   <---| GPIO 16 (Right Motor)       |
  [UART TX]       --->| GPIO 1  (To Python Edge/Pi) |
  [UART RX]       <---| GPIO 3  (From Python Edge)  |
  [Power Input]   --->| 5V & GND (Buck from 12V Bat)|
                      +-----------------------------+
```

### Pin Assignment Table

| Periphery / Function | ESP32-CAM Pin | Direction | Description |
| :--- | :--- | :--- | :--- |
| **OV2640 Camera** | D0-D7, XCLK, PCLK, VSYNC, HREF, SIOC, SIOD | Internal | Pre-mapped camera bus using PSRAM |
| **Chute Flash LED** | GPIO 4 | Output | 3W White LED to illuminate waste chute chamber before capture |
| **MG996R Servo Gate**| GPIO 12 | Output (PWM) | Rotates segregation funnel: 0° (Yellow), 90° (Red), 180° (White), 270° (Blue) |
| **Limit Microswitch**| GPIO 13 | Input (Pull-up)| Optical / mechanical feedback verifying chute gate has reached position |
| **Ultrasonic Trigger**| GPIO 14 | Output | Generates 10µs ultrasonic pulse for obstacle avoidance & bin depth |
| **Ultrasonic Echo** | GPIO 15 | Input | Measures pulse width to compute distance (cm) & fill level (%) |
| **Motor Left PWM** | GPIO 2 | Output (PWM) | Controls left wheel speed via L298N driver |
| **Motor Right PWM** | GPIO 16 | Output (PWM) | Controls right wheel speed via L298N driver |
| **Hardware UART TX**| GPIO 1 (U0TXD) | Output | Telemetry & status stream to Edge AI compute |
| **Hardware UART RX**| GPIO 3 (U0RXD) | Input | Real-time classification commands (`CMD:SEGREGATE...`) |
| **5V Power Input** | 5V Pin | Power | Powered from 12V Li-ion battery via 5V 3A step-down buck converter |

---

## 2. Flashing the ESP32-CAM

Because the ESP32-CAM lacks an on-board USB port, use an **FTDI USB-to-TTL Serial Programmer**:

1. **Wiring for Flashing**:
   - FTDI `VCC (5V)` $\rightarrow$ ESP32-CAM `5V`
   - FTDI `GND` $\rightarrow$ ESP32-CAM `GND`
   - FTDI `TX` $\rightarrow$ ESP32-CAM `U0RXD (GPIO 3)`
   - FTDI `RX` $\rightarrow$ ESP32-CAM `U0TXD (GPIO 1)`
   - **Crucial**: Connect **GPIO 0 to GND** (enters flashing bootloader mode).
2. **Flash with PlatformIO**:
   ```bash
   cd firmware
   pio run -t upload
   ```
3. **Run Firmware**:
   - Disconnect **GPIO 0 from GND**.
   - Press the `RST` button on the bottom of the ESP32-CAM.
   - Open serial monitor at 115200 baud:
     ```bash
     pio device monitor -b 115200
     ```

---

## 3. Camera HTTP Endpoints
Once connected to Wi-Fi, the ESP32-CAM prints its IP address:
- **Snapshot Endpoint**: `http://<ESP32_IP>/capture` (returns 640x480 JPEG with synchronized chute flash)
- **Status Topic**: `medwaste/v1/ROBOT-MED-01/status`
- **Telemetry Topic**: `medwaste/v1/ROBOT-MED-01/telemetry`

