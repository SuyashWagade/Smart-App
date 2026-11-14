import json
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, Response
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from app.db.session import get_db
from app.models.waste_log import WasteLog
from app.schemas.waste_log import (
    WasteLogCreate, WasteLogResponse, PaginatedWasteLogs,
    WasteSummaryAnalytics, WasteCategorySummary
)
from app.services.report_generator import generate_waste_csv, generate_waste_pdf

router = APIRouter()

@router.get("", response_model=PaginatedWasteLogs)
async def list_waste_logs(
    device_id: Optional[str] = None,
    category: Optional[str] = None,
    ward: Optional[str] = None,
    limit: int = Query(50, le=500),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db)
):
    query = select(WasteLog)
    count_query = select(func.count(WasteLog.id))

    if device_id:
        query = query.where(WasteLog.device_id == device_id)
        count_query = count_query.where(WasteLog.device_id == device_id)
    if category:
        query = query.where(WasteLog.category == category.upper())
        count_query = count_query.where(WasteLog.category == category.upper())
    if ward:
        query = query.where(WasteLog.source_ward == ward)
        count_query = count_query.where(WasteLog.source_ward == ward)

    total_res = await db.execute(count_query)
    total = total_res.scalar() or 0

    res = await db.execute(query.order_by(desc(WasteLog.collection_time)).limit(limit).offset(offset))
    items = res.scalars().all()

    return PaginatedWasteLogs(total=total, items=items)

@router.post("", response_model=WasteLogResponse)
async def create_waste_log(
    req: WasteLogCreate,
    db: AsyncSession = Depends(get_db)
):
    cat = req.category.upper()
    if cat not in ["YELLOW", "RED", "WHITE", "BLUE"]:
        raise HTTPException(status_code=400, detail="Invalid biomedical waste category")

    log = WasteLog(
        device_id=req.device_id,
        category=cat,
        source_ward=req.source_ward or "General Ward",
        destination_storage=req.destination_storage or "Central Holding Area",
        weight_kg=req.weight_kg,
        confidence=req.confidence or 1.0,
        detected_labels=json.dumps(req.detected_labels or []),
        image_snapshot_url=req.image_snapshot_url,
        was_manual_override=req.was_manual_override or False,
        collection_time=req.collection_time or datetime.utcnow()
    )
    db.add(log)
    await db.commit()
    await db.refresh(log)
    return log

@router.get("/summary", response_model=WasteSummaryAnalytics)
async def get_waste_summary(
    device_id: Optional[str] = None,
    db: AsyncSession = Depends(get_db)
):
    query = select(
        WasteLog.category,
        func.sum(WasteLog.weight_kg).label("total_weight"),
        func.count(WasteLog.id).label("total_count")
    ).group_by(WasteLog.category)

    if device_id:
        query = query.where(WasteLog.device_id == device_id)

    res = await db.execute(query)
    rows = res.fetchall()

    category_map = {row[0]: (float(row[1] or 0.0), int(row[2] or 0)) for row in rows}
    
    categories = ["YELLOW", "RED", "WHITE", "BLUE"]
    by_category = []
    total_wt = 0.0
    total_ev = 0

    for c in categories:
        wt, ev = category_map.get(c, (0.0, 0))
        by_category.append(WasteCategorySummary(category=c, total_weight_kg=wt, event_count=ev))
        total_wt += wt
        total_ev += ev

    return WasteSummaryAnalytics(
        total_weight_kg=round(total_wt, 3),
        total_events=total_ev,
        by_category=by_category
    )

@router.get("/export/csv")
async def export_csv(
    device_id: Optional[str] = None,
    db: AsyncSession = Depends(get_db)
):
    query = select(WasteLog).order_by(desc(WasteLog.collection_time))
    if device_id:
        query = query.where(WasteLog.device_id == device_id)
    res = await db.execute(query)
    logs = res.scalars().all()

    csv_stream = generate_waste_csv(logs)
    return StreamingResponse(
        iter([csv_stream.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=biomedical_waste_log.csv"}
    )

@router.get("/export/pdf")
async def export_pdf(
    device_id: Optional[str] = None,
    db: AsyncSession = Depends(get_db)
):
    query = select(WasteLog).order_by(desc(WasteLog.collection_time))
    if device_id:
        query = query.where(WasteLog.device_id == device_id)
    res = await db.execute(query)
    logs = res.scalars().all()

    start_date = logs[-1].collection_time.strftime("%Y-%m-%d") if logs else "N/A"
    end_date = logs[0].collection_time.strftime("%Y-%m-%d") if logs else "N/A"

    pdf_buffer = generate_waste_pdf(logs, start_date, end_date)
    return Response(
        content=pdf_buffer.getvalue(),
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=biomedical_waste_audit_report.pdf"}
    )

