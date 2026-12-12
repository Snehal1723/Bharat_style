import os
import uuid
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import razorpay
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import OrderModel, serialize_order
from app.shiprocket import ShiprocketError, create_shiprocket_order

ENV_FILE = Path(__file__).resolve().parents[1] / ".env"
load_dotenv(ENV_FILE, override=False)
load_dotenv(override=False)

router = APIRouter(prefix="/api/payment", tags=["Payment"])
demo_orders: Dict[str, Any] = {}


def _get_razorpay_keys() -> Tuple[str, str]:
    load_dotenv(ENV_FILE, override=False)
    key_id = (os.getenv("RAZORPAY_KEY_ID") or "").strip()
    key_secret = (os.getenv("RAZORPAY_KEY_SECRET") or "").strip()
    return key_id, key_secret


class CreateOrderRequest(BaseModel):
    amount: float = Field(gt=0, le=500000)
    currency: str = "INR"
    receipt: Optional[str] = None


class OrderItemIn(BaseModel):
    cartKey: Optional[str] = None
    name: str
    qty: int = 1
    isCustom: bool = False
    designName: str = ""
    printPlacement: str = ""
    image: str = ""


class VerifyPaymentRequest(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
    customer_name: str = "Customer"
    customer_contact: str = ""
    delivery_address: str = ""
    amount: float = 0
    items: List[OrderItemIn] = Field(default_factory=list)


@router.get("/key")
def get_razorpay_key():
    key_id, _ = _get_razorpay_keys()
    if not key_id:
        raise HTTPException(
            status_code=500,
            detail="RAZORPAY_KEY_ID is not configured.",
        )
    return {"key": key_id, "key_id": key_id}


@router.post("/create-order")
def create_order(data: CreateOrderRequest):
    key_id, key_secret = _get_razorpay_keys()
    if not key_id or not key_secret:
        raise HTTPException(
            status_code=500,
            detail="Razorpay credentials are not configured.",
        )

    try:
        client = razorpay.Client(auth=(key_id, key_secret))
        amount_in_paise = int(round(float(data.amount) * 100))
        receipt = data.receipt or f"bs_{uuid.uuid4().hex[:20]}"

        order = client.order.create({
            "amount": amount_in_paise,
            "currency": data.currency or "INR",
            "receipt": receipt,
        })

        demo_orders[order["id"]] = {
            "amount": data.amount,
            "amount_paise": order["amount"],
            "status": "CREATED",
        }

        return {
            "success": True,
            "id": order["id"],
            "order_id": order["id"],
            "amount": order["amount"],
            "currency": order["currency"],
            "key": key_id,
            "key_id": key_id,
            "dev_mode": False,
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@router.post("/verify")
def verify_payment(data: VerifyPaymentRequest, db: Session = Depends(get_db)):
    key_id, key_secret = _get_razorpay_keys()
    if not key_id or not key_secret:
        raise HTTPException(
            status_code=500,
            detail="Razorpay credentials are not configured.",
        )

    saved_order = demo_orders.get(data.razorpay_order_id)
    if not saved_order:
        raise HTTPException(
            status_code=400,
            detail="Order not found or expired",
        )

    try:
        client = razorpay.Client(auth=(key_id, key_secret))
        client.utility.verify_payment_signature({
            "razorpay_order_id": data.razorpay_order_id,
            "razorpay_payment_id": data.razorpay_payment_id,
            "razorpay_signature": data.razorpay_signature,
        })

        saved_order["status"] = "VERIFIED"
        order_amount = data.amount or saved_order["amount"]
        items_payload = [item.model_dump() for item in data.items]

        row_kwargs = dict(
            id=f"ORD-{uuid.uuid4().hex[:8].upper()}",
            customer_name=data.customer_name,
            customer_contact=data.customer_contact,
            delivery_address=data.delivery_address,
            amount=order_amount,
            status="Pending",
            payment_id=data.razorpay_payment_id,
            items=items_payload,
        )
        if hasattr(OrderModel, "payment_method"):
            row_kwargs["payment_method"] = "Prepaid"

        row = OrderModel(**row_kwargs)
        db.add(row)
        db.commit()
        db.refresh(row)

        shiprocket_error = None
        try:
            sr_res = create_shiprocket_order(
                order_id=str(row.id),
                order_date=datetime.now().strftime("%Y-%m-%d %H:%M"),
                customer_name=data.customer_name,
                customer_email="orders@stylebharat.in",
                customer_phone=data.customer_contact,
                shipping_address=data.delivery_address,
                items=items_payload,
                sub_total=float(order_amount),
                payment_method="Prepaid",
            )
            if sr_res.get("order_id") is not None:
                row.shiprocket_order_id = str(sr_res.get("order_id"))
            if sr_res.get("shipment_id") is not None:
                row.shipment_id = str(sr_res.get("shipment_id"))
            if sr_res.get("awb_code"):
                row.awb_code = str(sr_res.get("awb_code"))
            db.commit()
            db.refresh(row)
        except ShiprocketError as sr_err:
            shiprocket_error = str(sr_err)

        order_record = serialize_order(row)
        order_record["razorpay_order_id"] = data.razorpay_order_id
        if shiprocket_error:
            order_record["shiprocket_error"] = shiprocket_error

        return {
            "success": True,
            "verified": True,
            "message": "Payment signature verified successfully",
            "payment_id": data.razorpay_payment_id,
            "order_id": data.razorpay_order_id,
            "status": saved_order["status"],
            "order": order_record,
        }
    except razorpay.errors.SignatureVerificationError:
        raise HTTPException(
            status_code=400,
            detail="Payment signature verification failed",
        )