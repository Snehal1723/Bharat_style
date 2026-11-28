import hashlib
import hmac
import os
from typing import Optional
from uuid import uuid4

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

router = APIRouter(prefix="/api", tags=["Bharat Style"])

APP_ENV = os.getenv("APP_ENV", "development").lower()
ADMIN_TOKEN = os.getenv("ADMIN_TOKEN", "bharat123")
RAZORPAY_KEY_ID = os.getenv("RAZORPAY_KEY_ID", "")
RAZORPAY_KEY_SECRET = os.getenv("RAZORPAY_KEY_SECRET", "")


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
    row = ProductModel(
        id=payload.id or f"prod-{uuid4().hex[:8]}",
        name=payload.name,
        category=payload.category,
        price=payload.price,
        stock=payload.stock,
        image=payload.image,
        description=payload.description,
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

    row = OrderModel(
        id=payload.id or f"ORD-{uuid4().hex[:6].upper()}",
        customer_name=payload.customer_name,
        customer_contact=payload.customer_contact,
        delivery_address=payload.delivery_address,
        amount=payload.amount,
        status=payload.status,
        payment_id=payload.payment_id,
        items=items_data,
    )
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
# Razorpay Payment & Order Verification Routes
# ---------------------------------------------------------------------------

@router.post("/payment/create-order")
def create_razorpay_order(payload: CreatePaymentOrderRequest):
    amount_paise = int(round(payload.amount * 100))
    receipt = payload.receipt or f"rcpt_{uuid4().hex[:10]}"

    if not RAZORPAY_KEY_ID or not RAZORPAY_KEY_SECRET:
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
        import razorpay

        client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET))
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
            "key_id": RAZORPAY_KEY_ID,
        }
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@router.post("/payment/verify")
def verify_razorpay_payment(
    payload: VerifyPaymentRequest, db: Session = Depends(get_db)
):
    is_dev_payment = APP_ENV != "production" and (
        not RAZORPAY_KEY_SECRET or payload.razorpay_order_id.startswith("order_dev_")
    )

    if not is_dev_payment:
        if not RAZORPAY_KEY_SECRET:
            raise HTTPException(
                status_code=500,
                detail="RAZORPAY_KEY_SECRET is not configured.",
            )
        message = f"{payload.razorpay_order_id}|{payload.razorpay_payment_id}".encode()
        expected_sig = hmac.new(
            RAZORPAY_KEY_SECRET.encode(),
            message,
            hashlib.sha256,
        ).hexdigest()
        if not hmac.compare_digest(expected_sig, payload.razorpay_signature):
            raise HTTPException(
                status_code=400,
                detail="Invalid Razorpay payment signature.",
            )

    row = OrderModel(
        id=f"ORD-{uuid4().hex[:6].upper()}",
        customer_name=payload.customer_name,
        customer_contact=payload.customer_contact,
        delivery_address=payload.delivery_address,
        amount=payload.amount,
        status="Pending",
        payment_id=payload.razorpay_payment_id,
        items=[item.model_dump() for item in payload.items],
    )
    db.add(row)
    db.commit()
    db.refresh(row)

    return {
        "verified": True,
        "order": serialize_order(row),
    }

@router.post(
    "/admin/products",
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_admin)],
)
def admin_create_product(payload: ProductCreate, db: Session = Depends(get_db)):
    computed_label = payload.pack_label.strip()
    if not computed_label and payload.is_combo and payload.pack_qty > 1:
        computed_label = f"for {payload.pack_qty} pcs"

    row = ProductModel(
        id=payload.id or f"prod-{uuid4().hex[:8]}",
        name=payload.name,
        category=payload.category,
        price=payload.price,
        mrp=payload.mrp,
        stock=payload.stock,
        image=payload.image,
        description=payload.description,
        is_combo=1 if payload.is_combo else 0,
        pack_qty=payload.pack_qty if payload.is_combo else 1,
        pack_label=computed_label,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return {"product": serialize_product(row)}