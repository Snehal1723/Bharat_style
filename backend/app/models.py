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
    mrp = Column(Float, nullable=True)
    stock = Column(Integer, nullable=False, default=20)
    image = Column(String, nullable=False, default="")
    images = Column(JSON, nullable=False, default=list)
    description = Column(String, nullable=False, default="")
    is_combo = Column(Integer, nullable=False, default=0)
    pack_qty = Column(Integer, nullable=False, default=1)
    pack_label = Column(String, nullable=False, default="")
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
    payment_method = Column(String(20), nullable=False, default="Prepaid")
    shiprocket_order_id = Column(String, nullable=True)
    shipment_id = Column(String, nullable=True)
    awb_code = Column(String, nullable=True)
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
    mrp: Optional[float] = Field(default=None, gt=0)
    stock: int = Field(default=20, ge=0)
    image: str = ""
    images: List[str] = Field(default_factory=list)
    description: str = ""
    is_combo: bool = False
    pack_qty: int = Field(default=1, ge=1)
    pack_label: str = ""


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
    customer_email:str=""
    customer_contact: str = ""
    delivery_address: str = ""
    amount: float = Field(..., gt=0)
    status: str = "Pending"
    payment_id: str = "manual_entry"
    payment_method: str = "Prepaid"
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
    raw_imgs = list(row.images or [])
    if row.image and row.image not in raw_imgs:
        raw_imgs.insert(0, row.image)
    primary_img = row.image or (raw_imgs[0] if raw_imgs else "")
    return {
        "id": row.id,
        "name": row.name,
        "category": row.category,
        "price": row.price,
        "mrp": row.mrp,
        "stock": row.stock,
        "image": primary_img,
        "images": raw_imgs,
        "description": row.description,
        "is_combo": bool(row.is_combo),
        "pack_qty": row.pack_qty or 1,
        "pack_label": row.pack_label or "",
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
        "payment_method": getattr(row, "payment_method", "Prepaid") or "Prepaid",
        "shiprocket_order_id": row.shiprocket_order_id,
        "shipment_id": row.shipment_id,
        "awb_code": row.awb_code,
        "items": row.items or [],
    }