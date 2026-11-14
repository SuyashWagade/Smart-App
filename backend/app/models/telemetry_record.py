import uuid
from datetime import datetime, timezone
from sqlalchemy import String, Float, DateTime, ForeignKey, Boolean, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.db.session import Base

class TelemetryRecord(Base):
    __tablename__ = "telemetry_records"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    device_id: Mapped[str] = mapped_column(String(64), ForeignKey("devices.id"), nullable=False, index=True)
    state: Mapped[str] = mapped_column(String(32), default="IDLE")
    battery_pct: Mapped[float] = mapped_column(Float, default=100.0)
    lat: Mapped[float] = mapped_column(Float, default=0.0)
    lon: Mapped[float] = mapped_column(Float, default=0.0)
    speed_mps: Mapped[float] = mapped_column(Float, default=0.0)
    obstacle_detected: Mapped[bool] = mapped_column(Boolean, default=False)
    bins_snapshot: Mapped[str] = mapped_column(Text, default="[]")  # JSON string of bins
    recorded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), index=True)

