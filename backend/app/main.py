import os
import asyncio
from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, HTMLResponse
from sqlalchemy import select
from app.core.config import settings
from app.api.v1.api import api_router
from app.db.session import engine, Base, AsyncSessionLocal
from app.models.user import User
from app.models.device import Device
from app.models.bin_state import BinState
from app.core.security import get_password_hash
from app.services.mqtt_service import mqtt_service
from app.services.websocket_manager import ws_manager

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Initialize Database Tables
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    # Seed initial Admin & Demo Device
    async with AsyncSessionLocal() as session:
        # Check Admin
        res = await session.execute(select(User).where(User.username == "admin"))
        if not res.scalar_one_or_none():
            admin_user = User(
                username="admin",
                email="admin@hospital.org",
                hashed_password=get_password_hash("admin123"),
                full_name="Hospital Bio-Safety Officer",
                role="admin"
            )
            session.add(admin_user)

        # Check Default Demo Robot
        dev_res = await session.execute(select(Device).where(Device.id == "ROBOT-MED-01"))
        if not dev_res.scalar_one_or_none():
            demo_robot = Device(
                id="ROBOT-MED-01",
                name="Bio-Carrier Unit 01",
                model_revision="v1.0-ESP32-RPI",
                assigned_ward="ICU Ward B",
                current_state="IDLE",
                battery_pct=95.0,
                current_lat=12.971598,
                current_lon=77.594566,
                connection_status="ONLINE"
            )
            session.add(demo_robot)
            for cat in ["YELLOW", "RED", "WHITE", "BLUE"]:
                session.add(BinState(
                    device_id="ROBOT-MED-01",
                    category=cat,
                    level_pct=15.0 if cat != "WHITE" else 30.0,
                    weight_kg=0.8 if cat != "WHITE" else 1.4,
                    status="OK"
                ))
        await session.commit()

    # Start MQTT background thread
    loop = asyncio.get_running_loop()
    mqtt_service.start(loop)

    yield

    # Shutdown: Stop MQTT
    mqtt_service.stop()
    await engine.dispose()

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# REST API Router
app.include_router(api_router, prefix=settings.API_V1_STR)

# WebSocket Real-Time Endpoint for Android & Web Dashboard
@app.websocket("/ws/live/{device_id}")
async def websocket_device_endpoint(websocket: WebSocket, device_id: str):
    await ws_manager.connect(websocket, device_id)
    try:
        while True:
            # Keep-alive ping/pong and client command reception
            data = await websocket.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket, device_id)

@app.websocket("/ws/fleet")
async def websocket_fleet_endpoint(websocket: WebSocket):
    await ws_manager.connect_fleet(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect_fleet(websocket)

# Mount Web Dashboard Frontend
web_public_dir = Path(__file__).resolve().parent.parent.parent / "frontend" / "web" / "public"
if web_public_dir.exists():
    app.mount("/static", StaticFiles(directory=str(web_public_dir)), name="static")

@app.get("/dashboard", response_class=HTMLResponse)
async def get_dashboard():
    dashboard_file = Path(__file__).resolve().parent.parent.parent / "frontend" / "web" / "index.html"
    if dashboard_file.exists():
        return FileResponse(str(dashboard_file))
    return HTMLResponse("<h1>Smart Medical Waste Dashboard</h1><p>Web dashboard template will be served here.</p>")

@app.get("/")
async def root():
    return {
        "project": settings.PROJECT_NAME,
        "api_docs": f"{settings.API_V1_STR}/docs",
        "dashboard_ui": "/dashboard",
        "websocket_endpoint": "/ws/live/{device_id}",
        "default_device_id": "ROBOT-MED-01",
        "status": "healthy"
    }

