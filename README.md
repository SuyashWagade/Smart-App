# Smart Mobile Medical-Waste Collection and Segregation System

![Node.js](https://img.shields.io/badge/Node.js-20.x-green?logo=node.js)
![React Native](https://img.shields.io/badge/React_Native-0.74-blue?logo=react)
![Expo](https://img.shields.io/badge/Expo-51-black?logo=expo)
![C++](https://img.shields.io/badge/C++-17-00599C?logo=c%2B%2B)
![PlatformIO](https://img.shields.io/badge/PlatformIO-ESP32-orange?logo=platformio)
![License](https://img.shields.io/badge/License-MIT-yellow)

> An IoT-driven full-stack platform for real-time medical-waste monitoring, AI-based segregation, and regulatory-compliant collection management in hospitals.

---

## Table of Contents

- [Download Android App (APK)](#-download-android-app-apk)
- [System Overview](#system-overview)
- [System Flow](#system-flow)
- [Monorepo Structure](#monorepo-structure)
- [Quick Start (No Docker)](#quick-start-no-docker)
- [Full Docker Start](#full-docker-start)
- [Hardware Setup](#hardware-setup)
- [Environment Variables](#environment-variables)
- [Default Credentials](#default-credentials)
- [Build & Publish APK](#build--publish-apk)
- [Contributing](#contributing)
- [License](#license)

---

## 📱 Download Android App (APK)

Click the button or link below on your Android phone to download the latest **MedSort** APK directly:

👉 **[Download MedSort Android APK (`app-release.apk`)](https://github.com/SuyashWagade/Smart-App/releases/latest/download/app-release.apk)**

### How to Install on Android
1. Tap the **Download MedSort Android APK** link above on your mobile browser.
2. Once downloaded, open **`app-release.apk`** from your notifications or **Downloads** folder.
3. If prompted, tap **Settings → Allow from this source** (Enable *Install unknown apps*).
4. Tap **Install**, then open **MedSort**.

### Demo Login Credentials
You can sign in offline in demo mode using any of these accounts (or tap a role preset on the login screen):

| Role | Username | Password |
| :--- | :--- | :--- |
| **Admin** *(default)* | `admin` | `admin123` |
| **Supervisor** | `supervisor` | `super123` |
| **Handler** | `handler` | `hand123` |
| **Auditor** | `auditor` | `audit123` |

---

## System Overview

Hospitals generate hazardous biomedical waste that must be segregated, tracked, and disposed of according to CPCB BMW Rules 2016. Manual tracking is error-prone and non-compliant. This system provides:

- **Smart bins** (ESP32) with ultrasonic fill-level sensors, QR scanning, and automatic lid control
- **AI edge nodes** (Raspberry Pi) with YOLOv8 cameras that classify waste objects in real-time and trigger correct bin routing
- **Mobile robots / vehicles** that collect waste on optimised routes with live GPS tracking
- **React Native mobile app** for handlers, supervisors, admins and auditors to monitor, approve, and report
- **Node.js backend** orchestrating REST, WebSocket, MQTT, and database persistence

---

## System Flow

```
Hospital Ward
  │
  ▼
[ESP32 Smart Bin] ──── MQTT: devices/{id}/sensors ────────────────────┐
[ESP32 Smart Bin] ──── MQTT: devices/{id}/status  ────────────────────┤
                                                                       ▼
[Raspberry Pi Edge AI] ─── MQTT: ai/{vehicleId}/detect ──────► [Node.js Backend]
[Mobile Robot GPS]     ─── MQTT: devices/{id}/gps    ──────►        │
                                                                      │  REST / WebSocket
                                                                      ▼
                                                              [React Native App]
                                                              Admin / Supervisor / Handler / Auditor
                                                                      │
                                                                      ▼
                                                        [MQTT: commands/{deviceId}]
                                                                      │
                                                                      ▼
                                                              [ESP32 / Robot]
                                                           (open lid, route command)
```

**Data flow:** Collection request → Edge AI classification → Waste category → Open correct bin → Fill sensor update → Backend alert → App notification → Supervisor approval → Manifest generation → Audit log.

---

## Monorepo Structure

```
Smart-App/
├── mobile-app/        React Native + Expo app (iOS / Android)
├── backend/           Node.js + Express + TypeScript API, Socket.io, MQTT client, Prisma ORM
├── firmware/          ESP32 C++ (PlatformIO) – smart bin controller
├── edge-ai/           Raspberry Pi C++17 (CMake) – YOLOv8 waste classifier
├── docs/              Architecture, API, MQTT topics, role matrix, DB schema
├── mosquitto/         Eclipse Mosquitto MQTT broker config
├── shared/            Cross-module schemas and waste category definitions
└── docker-compose.yml Full stack orchestration (Postgres, Mosquitto, Backend, Adminer)
```

---

## Quick Start (No Docker)

> Requires: Node.js ≥ 20, npm ≥ 10. SQLite is used automatically when no `DATABASE_URL` is set.

**Terminal 1 – Backend**

```bash
cd backend
npm install
npm run generate    # generates Prisma client
npm run seed        # creates DB + default users/bins/vehicles
npm run dev         # starts API on http://localhost:8000
```

**Terminal 2 – Simulator** (fake IoT data via MQTT, optional)

```bash
cd backend
npm run simulate
```

**Terminal 3 – Mobile App**

```bash
cd mobile-app
npm install
npx expo start      # scan QR with Expo Go or press i/a for simulator
```

The Swagger UI is available at **http://localhost:8000/api-docs** once the backend is running.

---

## Full Docker Start

> Requires: Docker ≥ 24, Docker Compose v2.

```bash
# 1. Start infrastructure (Postgres, Mosquitto, Backend, Adminer)
docker-compose up -d

# 2. Seed the database (first run only)
docker exec medwaste-backend npx ts-node prisma/seed.ts

# 3. Run the simulator (separate terminal)
cd backend && npm run simulate

# 4. Start the mobile app
cd mobile-app && npm install && npx expo start
```

| Service   | URL                        | Notes                    |
|-----------|----------------------------|--------------------------|
| Backend   | http://localhost:8000      | REST API + WebSocket     |
| Swagger   | http://localhost:8000/api-docs | OpenAPI docs          |
| Adminer   | http://localhost:8080      | DB admin UI              |
| MQTT      | mqtt://localhost:1883      | IoT broker               |
| MQTT WS   | ws://localhost:9001        | WebSocket MQTT bridge    |

---

## Hardware Setup

- **ESP32 Firmware** → see [`firmware/README.md`](firmware/README.md)  
  Flash with PlatformIO; configure Wi-Fi SSID, MQTT broker IP, and bin ID in `firmware/include/config.h`.

- **Raspberry Pi Edge AI** → see [`edge-ai/README.md`](edge-ai/README.md)  
  Build with CMake; place YOLOv8 ONNX model in `edge-ai/models/`; configure MQTT broker and camera index in `edge-ai/config/config.json`.

---

## Environment Variables

Create a `.env` file in `backend/` (copy from `backend/.env.example`):

| Variable            | Default                        | Description                             |
|---------------------|--------------------------------|-----------------------------------------|
| `DATABASE_URL`      | `file:./dev.db`                | Prisma DB URL (SQLite or PostgreSQL)    |
| `JWT_SECRET`        | `medwaste_dev_secret_2026`     | JWT signing secret – **change in prod** |
| `JWT_EXPIRES_IN`    | `8h`                           | Access token lifetime                   |
| `MQTT_BROKER_URL`   | `mqtt://localhost:1883`        | MQTT broker connection URL              |
| `PORT`              | `8000`                         | HTTP server port                        |
| `FCM_CREDENTIALS`   | *(empty)*                      | Path to Firebase service-account JSON   |
| `NODE_ENV`          | `development`                  | `development` / `production`            |

---

## Default Credentials

| Username     | Password    | Role       | Permissions                                      |
|--------------|-------------|------------|--------------------------------------------------|
| `admin`      | `admin123`  | Admin      | Full access – users, config, all data            |
| `supervisor` | `super123`  | Supervisor | Approve tasks, view all wards, generate manifests|
| `handler`    | `hand123`   | Handler    | View assigned tasks, update collection status    |
| `auditor`    | `audit123`  | Auditor    | Read-only access to records, audit logs, reports |

See [`docs/role-permissions.md`](docs/role-permissions.md) for the full permission matrix.

---

## Build & Publish APK

### 1. Build the Release APK (One Command)
```bash
cd mobile-app/android && ./gradlew assembleRelease
```
The compiled APK will be generated at:
`mobile-app/android/app/build/outputs/apk/release/app-release.apk`

### 2. Publish to GitHub Releases (Activates the Download Link)
Using GitHub CLI:
```bash
gh release create v1.0-demo \
  mobile-app/android/app/build/outputs/apk/release/app-release.apk \
  --title "MedSort Demo v1.0" \
  --notes "Android Demo APK. Login: admin / admin123"
```
Or upload `app-release.apk` manually at `https://github.com/SuyashWagade/Smart-App/releases/new`. Once published, the [Download MedSort Android APK](https://github.com/SuyashWagade/Smart-App/releases/latest/download/app-release.apk) link at the top of this README will automatically download it.

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes with conventional commits: `git commit -m "feat: add manifest PDF export"`
4. Push and open a Pull Request

Please follow the existing code style (ESLint + Prettier for TypeScript, `clang-format` for C++).

---

## License

This project is licensed under the **MIT License**. See [LICENSE](LICENSE) for details.
