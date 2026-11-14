# Database Architecture & Entity-Relationship Model

The persistent data layer is implemented in **PostgreSQL 15** with an abstraction layer powered by **SQLAlchemy 2.0 (Async/Sync)** and Pydantic v2. For development and zero-dependency local testing, SQLite is supported out of the box via `.env` toggle.

---

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ COMMAND_LOGS : issues
    USERS ||--o{ ALERT_REVIEWS : acknowledges
    DEVICES ||--o{ TELEMETRY_RECORDS : generates
    DEVICES ||--o{ BIN_STATES : contains
    DEVICES ||--o{ WASTE_LOGS : collects
    DEVICES ||--o{ ALERTS : triggers
    DEVICES ||--o{ COMMAND_LOGS : receives

    USERS {
        uuid id PK
        string username UK
        string email UK
        string hashed_password
        string role "ADMIN | OPERATOR"
        string full_name
        string fcm_token
        boolean is_active
        datetime created_at
    }

    DEVICES {
        string id PK "ROBOT-MED-01"
        string name
        string model_revision
        string assigned_ward
        string current_state "IDLE | NAVIGATING | DETECTING | SEGREGATING | RETURNING | FULL | ERROR | EMERGENCY_STOP"
        float battery_pct
        float current_lat
        float current_lon
        string connection_status "ONLINE | OFFLINE"
        datetime last_seen_at
        datetime created_at
    }

    BIN_STATES {
        uuid id PK
        string device_id FK
        string category "YELLOW | RED | WHITE | BLUE"
        float level_pct
        float weight_kg
        float max_weight_kg "Default 15.0kg"
        float max_level_pct "Default 90.0%"
        string status "OK | WARNING | FULL"
        datetime updated_at
    }

    WASTE_LOGS {
        uuid id PK
        string device_id FK
        string category "YELLOW | RED | WHITE | BLUE"
        string source_ward "ICU | OT-1 | Ward-C"
        string destination_storage "Bio-Incineration Unit | Autoclave Dept"
        float weight_kg
        float confidence
        string detected_labels "JSON Array"
        string image_snapshot_url
        boolean was_manual_override
        string operator_id FK
        datetime collection_time
        datetime created_at
    }

    TELEMETRY_RECORDS {
        uuid id PK
        string device_id FK
        string state
        float battery_pct
        float lat
        float lon
        float speed_mps
        boolean obstacle_detected
        jsonb bins_snapshot "Array of 4 bin objects"
        datetime recorded_at
    }

    ALERTS {
        uuid id PK
        string device_id FK
        string alert_type "BIN_FULL | BIN_WEIGHT_LIMIT | LOW_BATTERY | DEVICE_OFFLINE | OBSTACLE_DETECTED | EMERGENCY_STOP | LOW_CONFIDENCE_DETECTION"
        string severity "INFO | WARNING | CRITICAL"
        string message
        string bin_category "YELLOW | RED | WHITE | BLUE"
        float current_value
        float threshold_value
        boolean acknowledged
        uuid acknowledged_by FK
        datetime acknowledged_at
        datetime created_at
    }

    COMMAND_LOGS {
        uuid id PK
        string device_id FK
        uuid issued_by FK
        string action "START | STOP | RETURN_TO_BASE | EMERGENCY_STOP | RECALIBRATE | MANUAL_SEGREGATE"
        jsonb payload
        string status "SENT | ACKNOWLEDGED | FAILED"
        string error_reason
        datetime created_at
    }
```

---

## 2. Table Specifications & Index Strategy

1. **`users`**:
   - `id`: UUID (Primary Key, default: `gen_random_uuid()`)
   - `username`: VARCHAR(64) UNIQUE, Indexed
   - `email`: VARCHAR(128) UNIQUE, Indexed
   - `hashed_password`: VARCHAR(256) (Argon2id / bcrypt)
   - `role`: VARCHAR(20) (`ADMIN`, `OPERATOR`)
   - `fcm_token`: VARCHAR(512) nullable (for Android push notifications)
   - `created_at`: TIMESTAMPTZ, default: `now()`

2. **`devices`**:
   - `id`: VARCHAR(64) Primary Key (`ROBOT-MED-01`)
   - `name`: VARCHAR(128)
   - `assigned_ward`: VARCHAR(64)
   - `current_state`: VARCHAR(32) (Indexed)
   - `battery_pct`: FLOAT (0.0 to 100.0)
   - `current_lat`: DOUBLE PRECISION
   - `current_lon`: DOUBLE PRECISION
   - `connection_status`: VARCHAR(16) (`ONLINE`, `OFFLINE`)
   - `last_seen_at`: TIMESTAMPTZ

3. **`bin_states`**:
   - `id`: UUID Primary Key
   - `device_id`: VARCHAR(64) FOREIGN KEY -> `devices(id)` ON DELETE CASCADE
   - `category`: VARCHAR(16) (`YELLOW`, `RED`, `WHITE`, `BLUE`)
   - `level_pct`: FLOAT
   - `weight_kg`: FLOAT
   - Composite Unique Index: `(device_id, category)`

4. **`waste_logs`** (Legal Chain-of-Custody Records):
   - `id`: UUID Primary Key
   - `device_id`: VARCHAR(64) FOREIGN KEY -> `devices(id)`
   - `category`: VARCHAR(16) Indexed
   - `source_ward`: VARCHAR(64) Indexed
   - `weight_kg`: FLOAT
   - `confidence`: FLOAT
   - `detected_labels`: JSONB / Text
   - `was_manual_override`: BOOLEAN DEFAULT FALSE
   - `collection_time`: TIMESTAMPTZ Indexed (Enables fast range query for daily/weekly reports)

5. **`telemetry_records`** (Time-Series Table):
   - `id`: UUID Primary Key
   - `device_id`: VARCHAR(64) FOREIGN KEY -> `devices(id)`
   - `recorded_at`: TIMESTAMPTZ Indexed
   - `bins_snapshot`: JSONB
   - Composite Index: `(device_id, recorded_at DESC)`

6. **`alerts`**:
   - `id`: UUID Primary Key
   - `device_id`: VARCHAR(64) FOREIGN KEY -> `devices(id)`
   - `alert_type`: VARCHAR(32) Indexed
   - `severity`: VARCHAR(16) Indexed (`INFO`, `WARNING`, `CRITICAL`)
   - `acknowledged`: BOOLEAN DEFAULT FALSE Indexed
   - `created_at`: TIMESTAMPTZ Indexed

