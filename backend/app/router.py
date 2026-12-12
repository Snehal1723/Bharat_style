import hashlib
import hmac
import os
from datetime import datetime
from typing import Optional
from uuid import uuid4

import razorpay
from fastapi import APIRouter, Depends, Header, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import (
    ALLOWED_STATUSES,
    CreatePaymentOrderRequest,
    OrderCreate,
    OrderModel,
    OrderStatusPatch,
    ProductCreate,
    ProductModel,
    VerifyPaymentRequest,
    serialize_order,
    serialize_product,
)
from app.shiprocket import (
    ShiprocketError,
    create_shiprocket_order,
    normalize_payment_method,
)

router = APIRouter(prefix="/api", tags=["Bharat Style"])

APP_ENV = os.getenv("APP_ENV", "development").lower()
ADMIN_TOKEN = os.getenv("ADMIN_TOKEN", "bharat123")


def require_admin(authorization: Optional[str] = Header(default=None)) -> str:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid Bearer token.",
        )
    token = authorization.removeprefix("Bearer ").strip()
    if not hmac.compare_digest(token, ADMIN_TOKEN):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid admin access token.",
        )
    return token


# ---------------------------------------------------------------------------
# Public Catalogue
# ---------------------------------------------------------------------------

@router.get("/products")
def list_public_products(db: Session = Depends(get_db)):
    rows = db.query(ProductModel).order_by(ProductModel.created_at.desc()).all()
    return {"products": [serialize_product(r) for r in rows]}


# ---------------------------------------------------------------------------
# Admin Catalogue Routes
# ---------------------------------------------------------------------------

@router.get("/admin/products", dependencies=[Depends(require_admin)])
def admin_get_products(db: Session = Depends(get_db)):
    rows = db.query(ProductModel).order_by(ProductModel.created_at.desc()).all()
    return {"products": [serialize_product(r) for r in rows]}


@router.post(
    "/admin/products",
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_admin)],
)
def admin_create_product(payload: ProductCreate, db: Session = Depends(get_db)):
    is_combo_int = 1 if payload.is_combo or payload.category.upper() == "COMBO" else 0
    pack_qty_val = max(2, payload.pack_qty) if is_combo_int else 1
    pack_label_val = (
        payload.pack_label.strip()
        or (f"for {pack_qty_val} pcs" if is_combo_int else "")
    )
    category_val = "COMBO" if is_combo_int else payload.category.upper()

    gallery = []
    for src in payload.images or []:
        cleaned = (src or "").strip()
        if cleaned and cleaned not in gallery:
            gallery.append(cleaned)
    primary = (payload.image or "").strip()
    if primary and primary not in gallery:
        gallery.insert(0, primary)
    primary = primary or (gallery[0] if gallery else "")

    row = ProductModel(
        id=payload.id or f"prod-{uuid4().hex[:8]}",
        name=payload.name.strip(),
        category=category_val,
        price=payload.price,
        mrp=payload.mrp,
        stock=payload.stock,
        image=primary,
        images=gallery,
        description=payload.description.strip(),
        is_combo=is_combo_int,
        pack_qty=pack_qty_val,
        pack_label=pack_label_val,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return {"product": serialize_product(row)}


@router.delete("/admin/products/{product_id}", dependencies=[Depends(require_admin)])
def admin_delete_product(product_id: str, db: Session = Depends(get_db)):
    row = db.query(ProductModel).filter(ProductModel.id == product_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Product not found.")
    db.delete(row)
    db.commit()
    return {"deleted": True, "id": product_id}


# ---------------------------------------------------------------------------
# Admin Order Routes
# ---------------------------------------------------------------------------

@router.get("/admin/orders", dependencies=[Depends(require_admin)])
def admin_get_orders(db: Session = Depends(get_db)):
    rows = db.query(OrderModel).order_by(OrderModel.created_at.desc()).all()
    return {"orders": [serialize_order(r) for r in rows]}


@router.post(
    "/admin/orders",
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_admin)],
)
def admin_create_order(payload: OrderCreate, db: Session = Depends(get_db)):
    if payload.status not in ALLOWED_STATUSES:
        raise HTTPException(status_code=400, detail="Invalid order status.")

    raw_method = getattr(payload, "payment_method", None)
    if not raw_method and (payload.payment_id or "").strip().lower() == "cod":
        raw_method = "COD"
    payment_method = normalize_payment_method(raw_method)

    items_data = [item.model_dump() for item in payload.items] or [
        {
            "cartKey": f"item-{uuid4().hex[:6]}",
            "name": "Custom T-Shirt",
            "qty": 1,
            "isCustom": False,
            "designName": "",
            "printPlacement": "",
            "image": "",
        }
    ]

    row_kwargs = dict(
        id=payload.id or f"ORD-{uuid4().hex[:6].upper()}",
        customer_name=payload.customer_name,
        customer_contact=payload.customer_contact,
        delivery_address=payload.delivery_address,
        amount=payload.amount,
        status=payload.status,
        payment_id=payload.payment_id,
        items=items_data,
    )
    if hasattr(OrderModel, "payment_method"):
        row_kwargs["payment_method"] = payment_method

    row = OrderModel(**row_kwargs)
    db.add(row)
    db.commit()
    db.refresh(row)
    return {"order": serialize_order(row)}


@router.patch("/admin/orders/{order_id}", dependencies=[Depends(require_admin)])
def admin_update_order_status(
    order_id: str, payload: OrderStatusPatch, db: Session = Depends(get_db)
):
    if payload.status not in ALLOWED_STATUSES:
        raise HTTPException(
            status_code=400,
            detail=f"Status must be one of: {', '.join(ALLOWED_STATUSES)}",
        )

    row = db.query(OrderModel).filter(OrderModel.id == order_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Order not found.")

    row.status = payload.status
    db.commit()
    db.refresh(row)
    return {"order": serialize_order(row)}


# ---------------------------------------------------------------------------
# Storefront COD Order Routes
# ---------------------------------------------------------------------------

def _create_cod_order_record(payload: OrderCreate, db: Session) -> dict:
    order_status = payload.status if payload.status in ALLOWED_STATUSES else "Pending"
    items_payload = [item.model_dump() for item in payload.items] or [
        {
            "cartKey": f"item-{uuid4().hex[:6]}",
            "name": "Custom T-Shirt",
            "qty": 1,
            "isCustom": False,
            "designName": "",
            "printPlacement": "",
            "image": "",
        }
    ]

    row_kwargs = dict(
        id=f"ORD-{uuid4().hex[:6].upper()}",
        customer_name=payload.customer_name,
        customer_contact=payload.customer_contact,
        delivery_address=payload.delivery_address,
        amount=payload.amount,
        status=order_status,
        payment_id="cod",
        items=items_payload,
    )
    if hasattr(OrderModel, "payment_method"):
        row_kwargs["payment_method"] = "COD"

    row = OrderModel(**row_kwargs)
    db.add(row)
    db.commit()
    db.refresh(row)

    shiprocket_error = None
    try:
        sr_res = create_shiprocket_order(
            order_id=str(row.id),
            order_date=datetime.now().strftime("%Y-%m-%d %H:%M"),
            customer_name=payload.customer_name,
            customer_email=payload.customer_email or "orders@stylebharat.in",
            customer_phone=payload.customer_contact,
            shipping_address=payload.delivery_address,
            items=items_payload,
            sub_total=float(payload.amount),
            payment_method="COD",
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
    if hasattr(OrderModel, "payment_method"):
        order_record["payment_method"] = "COD"
    if shiprocket_error:
        order_record["shiprocket_error"] = shiprocket_error
    return order_record


@router.post("/orders", status_code=status.HTTP_201_CREATED)
def create_storefront_cod_order(payload: OrderCreate, db: Session = Depends(get_db)):
    order_record = _create_cod_order_record(payload, db)
    return {"success": True, "order": order_record}


@router.post("/payment/cod", status_code=status.HTTP_201_CREATED)
def create_payment_cod_order(payload: OrderCreate, db: Session = Depends(get_db)):
    order_record = _create_cod_order_record(payload, db)
    return {"success": True, "order": order_record}


# ---------------------------------------------------------------------------
# Razorpay Payment & Order Verification Routes
# ---------------------------------------------------------------------------

@router.post("/payment/create-order")
def create_razorpay_order(payload: CreatePaymentOrderRequest):
    key_id = (os.getenv("RAZORPAY_KEY_ID") or "").strip()
    key_secret = (os.getenv("RAZORPAY_KEY_SECRET") or "").strip()
    amount_paise = int(round(payload.amount * 100))
    receipt = payload.receipt or f"rcpt_{uuid4().hex[:10]}"

    if not key_id or not key_secret:
        if APP_ENV == "production":
            raise HTTPException(
                status_code=500,
                detail="Razorpay credentials are not configured on the server.",
            )
        return {
            "id": f"order_dev_{uuid4().hex[:12]}",
            "amount": amount_paise,
            "currency": payload.currency,
            "receipt": receipt,
            "key_id": "rzp_test_placeholder",
            "dev_mode": True,
        }

    try:
        client = razorpay.Client(auth=(key_id, key_secret))
        rp_order = client.order.create(
            {
                "amount": amount_paise,
                "currency": payload.currency,
                "receipt": receipt,
            }
        )
        return {
            "id": rp_order["id"],
            "amount": rp_order["amount"],
            "currency": rp_order["currency"],
            "receipt": rp_order.get("receipt", receipt),
            "key_id": key_id,
        }
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@router.post("/payment/verify")
def verify_razorpay_payment(
    payload: VerifyPaymentRequest, db: Session = Depends(get_db)
):
    key_secret = (os.getenv("RAZORPAY_KEY_SECRET") or "").strip()
    is_dev_payment = APP_ENV != "production" and (
        not key_secret or payload.razorpay_order_id.startswith("order_dev_")
    )

    if not is_dev_payment:
        if not key_secret:
            raise HTTPException(
                status_code=500,
                detail="RAZORPAY_KEY_SECRET is not configured.",
            )
        message = f"{payload.razorpay_order_id}|{payload.razorpay_payment_id}".encode()
        expected_sig = hmac.new(
            key_secret.encode(),
            message,
            hashlib.sha256,
        ).hexdigest()
        if not hmac.compare_digest(expected_sig, payload.razorpay_signature):
            raise HTTPException(
                status_code=400,
                detail="Invalid Razorpay payment signature.",
            )

    items_payload = [item.model_dump() for item in payload.items]
    row_kwargs = dict(
        id=f"ORD-{uuid4().hex[:6].upper()}",
        customer_name=payload.customer_name,
        customer_contact=payload.customer_contact,
        delivery_address=payload.delivery_address,
        amount=payload.amount,
        status="Pending",
        payment_id=payload.razorpay_payment_id,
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
            customer_name=payload.customer_name,
            customer_email="orders@stylebharat.in",
            customer_phone=payload.customer_contact,
            shipping_address=payload.delivery_address,
            items=items_payload,
            sub_total=float(payload.amount),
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
    if shiprocket_error:
        order_record["shiprocket_error"] = shiprocket_error

    return {
        "verified": True,
        "order": order_record,
    }
