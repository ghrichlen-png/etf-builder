import uuid
from datetime import datetime

from sqlalchemy import JSON, Column, DateTime, Float, ForeignKey, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.db.database import Base


def _uuid() -> str:
    return str(uuid.uuid4())


class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=False), primary_key=True, default=_uuid)
    email = Column(String, unique=True, nullable=False, index=True)
    hashed_password = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    funds = relationship("Fund", back_populates="user", cascade="all, delete-orphan")
    screener_rules = relationship(
        "ScreenerRule", back_populates="user", cascade="all, delete-orphan"
    )


class Fund(Base):
    __tablename__ = "funds"

    id = Column(UUID(as_uuid=False), primary_key=True, default=_uuid)
    user_id = Column(UUID(as_uuid=False), ForeignKey("users.id"), nullable=False)
    name = Column(String, nullable=False)
    ticker = Column(String, nullable=False)
    description = Column(Text, default="")
    total_value = Column(Float, default=0.0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="funds")
    holdings = relationship("Holding", back_populates="fund", cascade="all, delete-orphan")
    snapshots = relationship(
        "FundSnapshot", back_populates="fund", cascade="all, delete-orphan"
    )


class Holding(Base):
    __tablename__ = "holdings"

    id = Column(UUID(as_uuid=False), primary_key=True, default=_uuid)
    fund_id = Column(UUID(as_uuid=False), ForeignKey("funds.id"), nullable=False)
    symbol = Column(String, nullable=False)
    name = Column(String, default="")
    weight = Column(Float, nullable=False, default=0.0)
    shares = Column(Float, nullable=True)
    price = Column(Float, nullable=True)
    sector = Column(String, nullable=True)
    market_cap = Column(Float, nullable=True)

    fund = relationship("Fund", back_populates="holdings")


class ScreenerRule(Base):
    __tablename__ = "screener_rules"

    id = Column(UUID(as_uuid=False), primary_key=True, default=_uuid)
    user_id = Column(UUID(as_uuid=False), ForeignKey("users.id"), nullable=False)
    name = Column(String, nullable=False)
    field = Column(String, nullable=False)
    operator = Column(String, nullable=False)  # gt, lt, gte, lte, eq, contains
    value = Column(String, nullable=False)  # stored as string; cast on use
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="screener_rules")


class FundSnapshot(Base):
    __tablename__ = "fund_snapshots"

    id = Column(UUID(as_uuid=False), primary_key=True, default=_uuid)
    fund_id = Column(UUID(as_uuid=False), ForeignKey("funds.id"), nullable=False)
    date = Column(DateTime, nullable=False)
    total_value = Column(Float, nullable=False)
    return_pct = Column(Float, default=0.0)
    holdings_snapshot = Column(JSON, nullable=True)

    fund = relationship("Fund", back_populates="snapshots")
