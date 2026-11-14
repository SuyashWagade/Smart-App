import uuid
from datetime import datetime, timezone
from sqlalchemy import String, Float, DateTime, ForeignKey, Boolean, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.db.session import Base

class WasteLog(Base):
    __tablename__ = "waste_logs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    device_id: Mapped[str] = mapped_column(String(64), ForeignKey("devices.id"), nullable=False, index=True)
    category: Mapped[str] = mapped_column(String(16), nullable=False, index=True)  # YELLOW, RED, WHITE, BLUE
    source_ward: Mapped[str] = mapped_column(String(64), default="General Ward", index=True)
    destination_storage: Mapped[str] = mapped_column(String(128), default="Central Bio-Hazard Holding Area")
    weight_kg: Mapped[float] = mapped_column(Float, default=0.0)
    confidence: Mapped[float] = mapped_column(Float, default=1.0)
    detected_labels: Mapped[str] = mapped_column(Text, default="[]")  # JSON encoded list of labels
    image_snapshot_url: Mapped[str] = mapped_column(String(512), nullable=True)
    was_manual_override: Mapped[bool] = mapped_column(Boolean, default=False)
    operator_id: Mapped[str] = mapped_column(String(64), nullable=True)
    collection_time: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

