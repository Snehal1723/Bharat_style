
import os
import uuid

import razorpay
from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

load_dotenv()

KEY_ID = os.getenv("RAZORPAY_KEY_ID")
KEY_SECRET = os.getenv("RAZORPAY_KEY_SECRET")

router = APIRouter(prefix="/api/payment", tags=["Payment"])

if not KEY_ID or not KEY_SECRET:
    raise RuntimeError(
        "Razorpay keys are missing. Check the backend .env file."
    )

client = razorpay.Client(auth=(KEY_ID, KEY_SECRET))

# Temporary storage for this demo.
# Replace this with PostgreSQL order records later.
demo_orders = {}


class CreateOrderRequest(BaseModel):
    amount: int = Field(gt=0, le=500000)


class VerifyPaymentRequest(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str


@router.get("/key")
def get_razorpay_key():
    return {"key": KEY_ID}


@router.post("/create-order")
def create_order(data: CreateOrderRequest):
    try:
        receipt = f"bs_{uuid.uuid4().hex[:20]}"

        order = client.order.create({
            "amount": data.amount,
            "currency": "INR",
            "receipt": receipt
        })

        demo_orders[order["id"]] = {
            "amount": data.amount,
            "status": "CREATED"
        }

        return {
            "success": True,
            "order_id": order["id"],
            "amount": order["amount"],
            "currency": order["currency"],
            "key": KEY_ID
        }

    except Exception as exc:
        print("Razorpay order creation error:", str(exc))
        raise HTTPException(
            status_code=500,
            detail="Unable to create payment order"
        )


@router.post("/verify")
def verify_payment(data: VerifyPaymentRequest):
    saved_order = demo_orders.get(data.razorpay_order_id)

    if not saved_order:
        raise HTTPException(
            status_code=400,
            detail="Order not found or expired"
        )

    try:
        client.utility.verify_payment_signature({
            "razorpay_order_id": data.razorpay_order_id,
            "razorpay_payment_id": data.razorpay_payment_id,
            "razorpay_signature": data.razorpay_signature
        })

        saved_order["status"] = "VERIFIED"

        return {
            "success": True,
            "message": "Payment signature verified successfully",
            "payment_id": data.razorpay_payment_id,
            "order_id": data.razorpay_order_id,
            "status": saved_order["status"]
        }

    except razorpay.errors.SignatureVerificationError:
        raise HTTPException(
            status_code=400,
            detail="Payment signature verification failed"
        )
