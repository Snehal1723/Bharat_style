from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field
from sqlalchemy import Column, DateTime, Float, Integer, JSON, String

from app.database import Base

ALLOWED_STATUSES = [
    "Pending",
    "Printing",
    "Shipped",
    "Delivered",
    "Cancelled",
]


# ---------------------------------------------------------------------------
# SQLAlchemy ORM Models
# ---------------------------------------------------------------------------

class ProductModel(Base):
    __tablename__ = "products"

    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False)
    category = Column(String, nullable=False, default="MEN")
    price = Column(Float, nullable=False)
    stock = Column(Integer, nullable=False, default=20)
    image = Column(String, nullable=False, default="")
    description = Column(String, nullable=False, default="")
    created_at = Column(DateTime, default=datetime.utcnow)


class OrderModel(Base):
    __tablename__ = "orders"

    id = Column(String, primary_key=True, index=True)
    customer_name = Column(String, nullable=False)
    customer_contact = Column(String, nullable=False, default="")
    delivery_address = Column(String, nullable=False, default="")
    amount = Column(Float, nullable=False)
    status = Column(String, nullable=False, default="Pending")
    payment_id = Column(String, nullable=False, default="manual_entry")
    items = Column(JSON, nullable=False, default=list)
    created_at = Column(DateTime, default=datetime.utcnow)


# ---------------------------------------------------------------------------
# Pydantic Schemas
# ---------------------------------------------------------------------------

class ProductCreate(BaseModel):
    id: Optional[str] = None
    name: str = Field(..., min_length=1)
    category: str = "MEN"
    price: float = Field(..., gt=0)
    stock: int = Field(default=20, ge=0)
    image: str = ""
    description: str = ""


class OrderItemIn(BaseModel):
    cartKey: Optional[str] = None
    name: str
    qty: int = 1
    isCustom: bool = False
    designName: str = ""
    printPlacement: str = ""
    image: str = ""


class OrderCreate(BaseModel):
    id: Optional[str] = None
    customer_name: str = Field(..., min_length=1)
    customer_contact: str = ""
    delivery_address: str = ""
    amount: float = Field(..., gt=0)
    status: str = "Pending"
    payment_id: str = "manual_entry"
    items: List[OrderItemIn] = Field(default_factory=list)


class OrderStatusPatch(BaseModel):
    status: str


class CreatePaymentOrderRequest(BaseModel):
    amount: float = Field(..., gt=0)
    currency: str = "INR"
    receipt: Optional[str] = None


class VerifyPaymentRequest(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
    customer_name: str = "Customer"
    customer_contact: str = ""
    delivery_address: str = ""
    amount: float = 0
    items: List[OrderItemIn] = Field(default_factory=list)


# ---------------------------------------------------------------------------
# Serializers
# ---------------------------------------------------------------------------

def serialize_product(row: ProductModel) -> Dict[str, Any]:
    return {
        "id": row.id,
        "name": row.name,
        "category": row.category,
        "price": row.price,
        "stock": row.stock,
        "image": row.image,
        "description": row.description,
    }


def serialize_order(row: OrderModel) -> Dict[str, Any]:
    return {
        "id": row.id,
        "customer_name": row.customer_name,
        "customer_contact": row.customer_contact,
        "delivery_address": row.delivery_address,
        "amount": row.amount,
        "status": row.status,
        "payment_id": row.payment_id,
        "items": row.items or [],
    }