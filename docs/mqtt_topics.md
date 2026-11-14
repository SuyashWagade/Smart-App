# MQTT Communication Architecture & Topic Specifications

## 1. Topic Hierarchy Design
The MQTT hierarchy is designed for multi-tenant hospital environments supporting multiple mobile robot units with strict namespace isolation:
`medwaste/{protocol_version}/{device_id}/{channel}`

- **Broker Default Host**: `localhost:1883` (Unencrypted dev) / `tls://mqtt.medwaste.hospital.org:8883` (Production MQTTS)
- **Keep-Alive**: 30 seconds
- **Client Identifier**: `ESP32_<MAC_ADDR>` for firmware, `EDGE_<SERIAL>` for edge AI node, `SRV_BACKEND` for cloud API.
- **Last Will and Testament (LWT)**: Emitted on topic `medwaste/v1/{device_id}/status` with payload `{"status":"OFFLINE", "reason":"UNEXPECTED_DISCONNECT"}` (QoS 1, Retain: true).

---

## 2. Topic Registry Table

| Topic Pattern | Publisher | Subscriber(s) | QoS | Retained | Payload Structure | Functional Description |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `medwaste/v1/{device_id}/telemetry` | ESP32 Firmware | Backend Service, Live Monitoring Clients | 0 | No | `telemetry.schema.json` | High-frequency telemetry (every 2-5 sec): GPS coordinates, battery percentage, 4-bin levels (%), 4-bin weights (kg), speed, obstacle boolean, robot state enum. |
| `medwaste/v1/{device_id}/command` | Cloud API / Android App | ESP32 Firmware, Edge AI Node | 1 | No | `command.schema.json` | Remote robot actuation commands: `START`, `STOP`, `RETURN_TO_BASE`, `EMERGENCY_STOP`, `RECALIBRATE`, `MANUAL_SEGREGATE`. |
| `medwaste/v1/{device_id}/command/ack` | ESP32 Firmware | Cloud API, Android App | 1 | No | `{"command_id": "uuid", "device_id": "string", "status": "EXECUTED \| REJECTED \| FAILED", "error": "string", "timestamp": "ISO8601"}` | Command execution acknowledgment and error telemetry. |
| `medwaste/v1/{device_id}/classification` | Edge AI Service (RPi/Jetson) | Cloud API, ESP32 Firmware | 1 | No | `classification.schema.json` | Inference classification payload: detected category, model confidence, bounding boxes, rule overrides, gate positioning instruction. |
| `medwaste/v1/{device_id}/waste_event` | ESP32 Firmware | Cloud API Backend | 1 | No | `{"event_id": "uuid", "device_id": "string", "category": "YELLOW\|RED\|WHITE\|BLUE", "delta_weight_kg": 0.35, "ward": "ICU-2", "timestamp": "ISO8601"}` | Physical confirmation of item deposited into bin after gate opening, closure, and differential load-cell weighing. |
| `medwaste/v1/{device_id}/alert` | ESP32 Firmware / Edge AI | Backend Alert Engine, Android FCM Worker | 1 | Yes | `alert.schema.json` | Immediate safety alarms: `BIN_FULL` (>=90%), `BIN_WEIGHT_LIMIT`, `LOW_BATTERY` (<20%), `EMERGENCY_STOP`, `OBSTACLE_DETECTED`, `LOW_CONFIDENCE_DETECTION`. |
| `medwaste/v1/{device_id}/status` | ESP32 (LWT / Startup) | Cloud API Backend | 1 | Yes | `{"device_id": "string", "status": "ONLINE \| OFFLINE", "firmware_version": "1.0.4", "ip_address": "192.168.1.105", "timestamp": "ISO8601"}` | Heartbeat and broker connection status (LWT sets `OFFLINE` on socket termination). |

---

## 3. Serial Protocol (ESP32 <---> Edge AI Node)
For ultra-low latency (<5ms) and local autonomy independent of hospital Wi-Fi outages, the Raspberry Pi / Edge Node communicates with ESP32 via UART serial `/dev/ttyUSB0` (Baud 115200, 8-N-1):

- **Frame Framing**: Newline-delimited JSON or compact ASCII protocol:
  - Classification to ESP32: `CMD:SEGREGATE,CAT:WHITE,ANG:180,EVT:uuid\n`
  - Emergency halt to ESP32: `CMD:ESTOP\n`
  - ESP32 status back to Edge: `STATUS:READY,BIN_W_FULL:0,OBSTACLE:0\n`

