# Decoupled System Architecture & Interface Boundary

## 1. Architectural Separation: Backend vs. Frontend

The system enforces a strict **Headless Backend / Multi-Client Frontend** decoupling:

```mermaid
graph TD
    subgraph BackendTier ["BACKEND TIER (Independent Headless Service)"]
        direction TB
        FASTAPI["FastAPI App Gateway (/api/v1)"]
        WS_GATEWAY["WebSocket Real-Time Stream (/ws/live/{id})"]
        MQTT_WORKER["Paho MQTT Background Worker (medwaste/v1/#)"]
        AUTH_SVC["JWT Auth & RBAC (Admin / Operator)"]
        ALERT_ENG["Alert Rule Engine & Safety Interlocks"]
        REPORT_GEN["Audit PDF/CSV Report Engine"]
        DB_LAYER[("PostgreSQL 15 / SQLite DB")]
        
        FASTAPI <--> DB_LAYER
        WS_GATEWAY <--> ALERT_ENG
        MQTT_WORKER <--> ALERT_ENG
        MQTT_WORKER <--> DB_LAYER
        ALERT_ENG <--> DB_LAYER
    end

    subgraph InterfaceContract ["INTERFACE CONTRACT BOUNDARY (Network Decoupled)"]
        direction LR
        REST_SPEC["OpenAPI 3.1 REST Specs (JSON)"]
        WS_SPEC["WebSocket Live Telemetry Protocol"]
        JWT_AUTH["Stateless Bearer JWT Auth"]
    end

    subgraph FrontendTier ["FRONTEND TIER (Client Applications)"]
        direction TB
        subgraph AndroidApp ["1. Mobile Frontend: Android App (/frontend/android)"]
            KT_COMPOSE["Jetpack Compose UI (Material 3)"]
            HILT_DI["Hilt Dependency Injection"]
            VIEWMODELS["MVVM ViewModels & StateFlow"]
            ROOM_DB["Room Database (Offline Cache)"]
            RETROFIT["Retrofit HTTP + OkHttp WebSocket"]
            MAPS_SDK["Google Maps SDK (Vehicle Tracking)"]
            FCM_RECV["Firebase Cloud Messaging (FCM Push)"]
            
            KT_COMPOSE <--> VIEWMODELS
            VIEWMODELS <--> ROOM_DB
            VIEWMODELS <--> RETROFIT
            RETROFIT <--> FCM_RECV
        end

        subgraph WebDashboard ["2. Cloud Web Frontend: Hospital Dashboard (/frontend/web)"]
            WEB_SPA["Responsive Hospital Station Dashboard"]
            WEB_CHARTS["Chart.js Waste Weight & Bin Analytics"]
            WEB_MAP["Leaflet / OpenStreetMap Live GPS Fleet Tracker"]
            WEB_WS["Native Browser WebSocket Client"]
            
            WEB_SPA <--> WEB_CHARTS
            WEB_SPA <--> WEB_MAP
            WEB_SPA <--> WEB_WS
        end
    end

    %% Network decoupling
    FASTAPI --- REST_SPEC
    WS_GATEWAY --- WS_SPEC
    AUTH_SVC --- JWT_AUTH

    REST_SPEC -->|HTTP / HTTPS| RETROFIT
    REST_SPEC -->|HTTP / HTTPS| WEB_SPA
    WS_SPEC -->|WSS Socket| RETROFIT
    WS_SPEC -->|WSS Socket| WEB_WS
    JWT_AUTH -.->|Bearer Tokens| RETROFIT
    JWT_AUTH -.->|Bearer Tokens| WEB_SPA
```

---

## 2. Separation of Concerns Matrix

| Concern | Backend Responsibility (`/backend`) | Frontend Responsibility (`/frontend`) |
| :--- | :--- | :--- |
| **Data Persistence** | Direct async PostgreSQL/SQLite connection via SQLAlchemy ORM. Migrations and relational constraints. | Zero direct DB access. Android uses Room DB strictly as a local offline cache synced via REST. |
| **Hardware & MQTT** | Maintains active persistent connection to Mosquitto MQTT broker (`medwaste/v1/#`), decodes IoT binary/JSON frames. | Zero direct MQTT access. Consumes real-time streams via clean WebSockets (`ws://.../ws/live/{id}`). |
| **Authentication** | Issues, signs, and cryptographically validates JWT tokens using HMAC-SHA256. | Stores JWT securely (Android `EncryptedSharedPreferences` / Web `localStorage`), attaches `Bearer <token>` header. |
| **Business Logic** | Enforces biomedical waste regulations, calculates daily totals, triggers automated alarms (bin level $\ge 90\%$). | Formats numbers for display, maps categories to Material 3 UI theme colors, presents interactive charts. |
| **Alert Dispatch** | Emits WebSocket broadcast events and interacts with Google FCM API to dispatch push notifications. | Receives push notifications (`FirebaseMessagingService`), plays sound, triggers haptics, and displays banners. |
| **Build & Deploy** | Packaged as Python Docker container (`uvicorn`, Python 3.11). Standalone CI testable via `pytest`. | Android built via Gradle/Kotlin compiler (`.apk` / `.aab`). Web dashboard built as static asset bundle. |

---

## 3. Communication Boundary Protocols
1. **REST API**:
   - Standard CRUD operations for authentication, historical waste logs, registered robots, and PDF/CSV export.
   - All payloads are strictly validated against Pydantic models on the backend and Kotlin data classes / TypeScript interfaces on the frontends.
2. **WebSocket Gateway**:
   - URL: `/ws/live/{device_id}?token={jwt}`
   - Pushes high-frequency (1 Hz) telemetry packets:
     ```json
     {
       "type": "TELEMETRY",
       "device_id": "ROBOT-MED-01",
       "state": "NAVIGATING",
       "battery_pct": 87.5,
       "lat": 12.971598,
       "lon": 77.594566,
       "bins": [
         {"category": "YELLOW", "level_pct": 34.0, "weight_kg": 2.1},
         {"category": "RED", "level_pct": 18.0, "weight_kg": 1.2},
         {"category": "WHITE", "level_pct": 91.0, "weight_kg": 4.8},
         {"category": "BLUE", "level_pct": 52.0, "weight_kg": 3.0}
       ]
     }
     ```
   - Sends instantaneous `ALERT` packets whenever safety interlocks trigger.
