from fastapi import APIRouter
from app.api.v1.endpoints import auth, devices, commands, waste_logs, alerts

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(devices.router, prefix="/devices", tags=["Devices & Telemetry"])
api_router.include_router(commands.router, prefix="/devices", tags=["Remote Control & Teleoperation"])
api_router.include_router(waste_logs.router, prefix="/waste-logs", tags=["Biomedical Waste Logs"])
api_router.include_router(alerts.router, prefix="/alerts", tags=["Alerts & Notifications"])

