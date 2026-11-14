import uuid
from datetime import datetime, timezone
from sqlalchemy import String, Float, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.session import Base

class BinState(Base):
    __tablename__ = "bin_states"
    __table_args__ = (UniqueConstraint("device_id", "category", name="uq_device_bin_category"),)

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    device_id: Mapped[str] = mapped_column(String(64), ForeignKey("devices.id", ondelete="CASCADE"), nullable=False)
    category: Mapped[str] = mapped_column(String(16), nullable=False)  # YELLOW, RED, WHITE, BLUE
    level_pct: Mapped[float] = mapped_column(Float, default=0.0)
    weight_kg: Mapped[float] = mapped_column(Float, default=0.0)
    max_weight_kg: Mapped[float] = mapped_column(Float, default=15.0)
    max_level_pct: Mapped[float] = mapped_column(Float, default=90.0)
    status: Mapped[str] = mapped_column(String(16), default="OK")  # OK, WARNING, FULL
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    device: Mapped["Device"] = relationship("Device", back_populates="bins")

