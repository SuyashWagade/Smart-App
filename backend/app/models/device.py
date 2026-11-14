from datetime import datetime, timezone
from typing import List
from sqlalchemy import String, Float, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.session import Base

class Device(Base):
    __tablename__ = "devices"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)  # e.g., "ROBOT-MED-01"
    name: Mapped[str] = mapped_column(String(128), default="Mobile Waste Collector")
    model_revision: Mapped[str] = mapped_column(String(32), default="v1.0-ESP32-RPI")
    assigned_ward: Mapped[str] = mapped_column(String(64), default="Main-Corridor")
    current_state: Mapped[str] = mapped_column(String(32), default="IDLE", index=True)
    battery_pct: Mapped[float] = mapped_column(Float, default=100.0)
    current_lat: Mapped[float] = mapped_column(Float, default=12.971598)
    current_lon: Mapped[float] = mapped_column(Float, default=77.594566)
    connection_status: Mapped[str] = mapped_column(String(16), default="OFFLINE")  # ONLINE, OFFLINE
    last_seen_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    # Relationships
    bins: Mapped[List["BinState"]] = relationship("BinState", back_populates="device", cascade="all, delete-orphan", lazy="selectin")

