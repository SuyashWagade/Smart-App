# REST API & WebSocket Gateway Specification

Base URL: `http://localhost:8000/api/v1`  
WebSocket URL: `ws://localhost:8000/ws`  
Security: Bearer JWT (`Authorization: Bearer <token>`)

---

## 1. Authentication & User Management

| Method | Endpoint | Role | Request Payload | Response Payload | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/auth/login` | Public | `{"username": "str", "password": "str"}` | `{"access_token": "jwt", "token_type": "bearer", "role": "admin\|operator", "user": UserSchema}` | Authenticates user and returns JWT token with role claims. |
| `POST` | `/auth/register` | Admin | `{"username": "str", "email": "str", "password": "str", "role": "admin\|operator"}` | `UserSchema` | Onboards new hospital operator or biomedical waste supervisor. |
| `GET` | `/auth/me` | Authenticated | None | `UserSchema` | Fetches authenticated profile, assigned wards, and permissions. |

---

## 2. Device Management & Telemetry

| Method | Endpoint | Role | Request Payload | Response Payload | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/devices` | Authenticated | Query: `?status=ONLINE` | `List[DeviceSummarySchema]` | Lists all registered mobile collection robots and current state. |
| `POST` | `/devices` | Admin | `{"device_id": "str", "name": "str", "ward_assignment": "str"}` | `DeviceSchema` | Registers a new mobile robot unit into the hospital fleet. |
| `GET` | `/devices/{device_id}` | Authenticated | None | `DeviceDetailSchema` | Returns hardware specs, active telemetry, bin levels, and battery. |
| `GET` | `/devices/{device_id}/telemetry/latest` | Authenticated | None | `TelemetryPayload` | Returns most recent telemetry snapshot received via MQTT. |
| `GET` | `/devices/{device_id}/telemetry/history` | Authenticated | Query: `?start_time=&end_time=&limit=100` | `List[TelemetryRecord]` | Historical time-series sensor data for battery, bin levels, and location. |
| `GET` | `/devices/{device_id}/gps-route` | Authenticated | Query: `?date=YYYY-MM-DD` | `List[GPSPointSchema]` | Returns chronological coordinates for map trajectory rendering. |

---

## 3. Remote Commands & Teleoperation

| Method | Endpoint | Role | Request Payload | Response Payload | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/devices/{device_id}/commands` | Operator, Admin | `CommandRequestSchema` (action: START, STOP, RETURN, ESTOP, MANUAL_SEGREGATE) | `CommandAckResponse` | Dispatches action command to robot via MQTT topic `medwaste/v1/{id}/command`. |
| `POST` | `/devices/{device_id}/manual-override` | Operator, Admin | `{"event_id": "uuid", "category": "YELLOW\|RED\|WHITE\|BLUE"}` | `{"status": "OVERRIDDEN"}` | Resolves low-confidence detection held in manual review state. |

---

## 4. Waste Logs & Digital Chain of Custody

| Method | Endpoint | Role | Request Payload | Response Payload | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/waste-logs` | Authenticated | Query: `?device_id=&category=&ward=&start_date=&end_date=&limit=50&offset=0` | `PaginatedWasteLogsSchema` | Queries historical waste collection logs with multi-parameter filtering. |
| `POST` | `/waste-logs` | Internal/Edge | `WasteLogCreateSchema` | `WasteLogSchema` | Ingests new waste segregation record (called by edge AI or MQTT listener). |
| `GET` | `/waste-logs/summary` | Authenticated | Query: `?timeframe=daily\|weekly\|monthly` | `WasteSummaryAnalyticsSchema` | Aggregated metrics: total weight (kg) per category (Yellow, Red, White, Blue), event counts. |
| `GET` | `/waste-logs/export/csv` | Admin | Query: `?start_date=&end_date=` | CSV File Stream | Exports compliance audit log for Biomedical Waste Management (BMWM) authorities. |
| `GET` | `/waste-logs/export/pdf` | Admin | Query: `?start_date=&end_date=` | PDF Document | Generates formal hospital compliance report with charts and sign-off blocks. |

---

## 5. Alerts & Notifications

| Method | Endpoint | Role | Request Payload | Response Payload | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/alerts` | Authenticated | Query: `?acknowledged=false&severity=CRITICAL` | `List[AlertSchema]` | Retrieves active, unacknowledged critical and warning alarms. |
| `POST` | `/alerts/{alert_id}/acknowledge` | Authenticated | `{"notes": "Emptied Sharps bin at disposal point"}` | `AlertSchema` | Marks alert as reviewed and resolved by nurse/supervisor. |
| `POST` | `/notifications/fcm-token` | Authenticated | `{"fcm_token": "str", "device_model": "str"}` | `{"status": "REGISTERED"}` | Registers Android device FCM push token for urgent push broadcasts. |

---

## 6. WebSocket Real-Time Endpoints

| Endpoint | Protocol | Auth | Description |
| :--- | :--- | :--- | :--- |
| `/ws/live/{device_id}` | WSS | JWT in Query Param `?token=jwt` | Bi-directional streaming: pushes live telemetry every 1s, bin levels, robot state changes, and instant alert events to Android client. |
| `/ws/fleet` | WSS | JWT in Query Param `?token=jwt` | Fleet-wide overview streaming status for all hospital robots simultaneously. |

