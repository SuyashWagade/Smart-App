from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.db.session import get_db
from app.models.device import Device
from app.models.bin_state import BinState
from app.models.telemetry_record import TelemetryRecord
from app.schemas.device import DeviceSummary, DeviceDetail, DeviceRegisterRequest
from app.schemas.telemetry import GPSPoint

router = APIRouter()

@router.get("", response_model=List[DeviceSummary])
async def list_devices(
    status: Optional[str] = None,
    db: AsyncSession = Depends(get_db)
):
    query = select(Device)
    if status:
        query = query.where(Device.connection_status == status.upper())
    res = await db.execute(query)
    return res.scalars().all()

@router.post("", response_model=DeviceDetail)
async def register_device(
    req: DeviceRegisterRequest,
    db: AsyncSession = Depends(get_db)
):
    res = await db.execute(select(Device).where(Device.id == req.device_id))
    if res.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Device with this ID already registered")

    device = Device(
        id=req.device_id,
        name=req.name,
        model_revision=req.model_revision,
        assigned_ward=req.assigned_ward
    )
    db.add(device)
    # Default 4 bins
    for cat in ["YELLOW", "RED", "WHITE", "BLUE"]:
        db.add(BinState(device_id=req.device_id, category=cat))

    await db.commit()
    await db.refresh(device)
    return device

@router.get("/{device_id}", response_model=DeviceDetail)
async def get_device(device_id: str, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Device).where(Device.id == device_id))
    device = res.scalar_one_or_none()
    if not device:
        raise HTTPException(status_code=404, detail="Device not found")
    return device

@router.get("/{device_id}/gps-route", response_model=List[GPSPoint])
async def get_gps_route(
    device_id: str,
    limit: int = Query(200, le=1000),
    db: AsyncSession = Depends(get_db)
):
    res = await db.execute(
        select(TelemetryRecord)
        .where(TelemetryRecord.device_id == device_id)
        .order_by(desc(TelemetryRecord.recorded_at))
        .limit(limit)
    )
    records = res.scalars().all()
    # Reverse to return chronological order
    points = [
        GPSPoint(lat=r.lat, lon=r.lon, state=r.state, recorded_at=r.recorded_at)
        for r in reversed(records)
    ]
    return points

