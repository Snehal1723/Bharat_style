from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import OrderModel, serialize_order
from app.shiprocket import (
    ShiprocketError,
    create_shiprocket_order,
    track_shipment_by_awb,
    track_shipment_by_id,
)

ship_router = APIRouter(prefix="/api/shiprocket", tags=["Shiprocket"])


class ShipOrderRequest(BaseModel):
    order_id: str
    city: str = "Pune"
    state: str = "Maharashtra"
    pin_code: str = "411001"
    customer_email: str = ""


@ship_router.post("/create-shipment")
def ship_existing_order(req: ShipOrderRequest, db: Session = Depends(get_db)):
    order = db.query(OrderModel).filter(OrderModel.id == req.order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found.")

    try:
        sr_res = create_shiprocket_order(
            order_id=str(order.id),
            order_date=datetime.now().strftime("%Y-%m-%d %H:%M"),
            customer_name=order.customer_name or "Customer",
            customer_email=req.customer_email or "orders@stylebharat.in",
            customer_phone=order.customer_contact or "9999999999",
            shipping_address=order.delivery_address or "",
            city=req.city,
            state=req.state,
            pin_code=req.pin_code,
            items=order.items or [],
            sub_total=float(order.amount or 0),
            payment_method="Prepaid" if order.payment_id else "COD",
        )
        if sr_res.get("order_id") is not None:
            order.shiprocket_order_id = str(sr_res.get("order_id"))
        if sr_res.get("shipment_id") is not None:
            order.shipment_id = str(sr_res.get("shipment_id"))
        if sr_res.get("awb_code"):
            order.awb_code = str(sr_res.get("awb_code"))
        db.commit()
        db.refresh(order)

        return {
            "success": True,
            "shiprocket_order_id": sr_res.get("order_id"),
            "shipment_id": sr_res.get("shipment_id"),
            "status": sr_res.get("status"),
            "order": serialize_order(order),
        }
    except ShiprocketError as exc:
        print(f"[SHIPROCKET ERROR] Order {order.id}: {exc}")
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@ship_router.get("/track/order/{order_id}")
def track_order_shipment(order_id: str, db: Session = Depends(get_db)):
    order = db.query(OrderModel).filter(OrderModel.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found.")

    try:
        if order.awb_code:
            tracking = track_shipment_by_awb(order.awb_code)
        elif order.shipment_id:
            tracking = track_shipment_by_id(order.shipment_id)
        elif order.shiprocket_order_id:
            tracking = track_shipment_by_id(order.shiprocket_order_id)
        else:
            return {
                "order_id": order.id,
                "tracking": {
                    "current_status": "Shipment not generated yet",
                },
            }

        return {
            "order_id": order.id,
            "awb_code": order.awb_code,
            "shipment_id": order.shipment_id,
            "shiprocket_order_id": order.shiprocket_order_id,
            "tracking": tracking,
        }
    except ShiprocketError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc