import os
import re
import time
import uuid
from pathlib import Path
from typing import Any, Dict, List, Optional

import httpx
from dotenv import load_dotenv

ENV_FILE = Path(__file__).resolve().parents[1] / ".env"
load_dotenv(ENV_FILE, override=False)
load_dotenv(override=False)

SHIPROCKET_BASE_URL = "https://apiv2.shiprocket.in/v1/external"

_TOKEN_CACHE: Dict[str, Any] = {
    "token": "",
    "expires_at": 0.0,
}


class ShiprocketError(Exception):
    pass


def _reload_env_if_needed() -> None:
    load_dotenv(ENV_FILE, override=False)


def _is_mock_enabled() -> bool:
    _reload_env_if_needed()
    val = (os.getenv("SHIPROCKET_MOCK") or "").strip().lower()
    return val in {"1", "true", "yes", "on"}


def _get_credentials() -> tuple[str, str]:
    _reload_env_if_needed()
    email = (os.getenv("SHIPROCKET_EMAIL") or "").strip()
    password = (os.getenv("SHIPROCKET_PASSWORD") or "").strip()
    if not email or not password:
        raise ShiprocketError(
            "SHIPROCKET_EMAIL and SHIPROCKET_PASSWORD must be configured."
        )
    return email, password


def _format_shiprocket_error(data: Dict[str, Any], status_code: int) -> str:
    base_msg = str(
        data.get("message") or f"Shiprocket request failed ({status_code})."
    ).strip()
    errors = data.get("errors")
    if isinstance(errors, dict) and errors:
        parts = [f"{k}: {v}" for k, v in errors.items()]
        return f"{base_msg} ({'; '.join(parts)})"
    if isinstance(errors, list) and errors:
        return f"{base_msg} ({'; '.join(str(x) for x in errors)})"
    return base_msg


def _clean_phone_10(phone: str) -> str:
    digits = re.sub(r"\D", "", phone or "")
    if len(digits) > 10 and digits.startswith("91"):
        digits = digits[-10:]
    return digits[:10] if len(digits) >= 10 else "9999999999"


def _clean_pincode(pin_code: str, address: str = "") -> str:
    pin_digits = re.sub(r"\D", "", pin_code or "")
    if len(pin_digits) == 6:
        return pin_digits
    match = re.search(r"\b\d{6}\b", address or "")
    return match.group(0) if match else "411001"


def normalize_payment_method(payment_method: Optional[str]) -> str:
    cleaned = (payment_method or "").strip().upper()
    return "COD" if cleaned in {"COD", "CASH_ON_DELIVERY", "CASH ON DELIVERY"} else "Prepaid"


def get_shiprocket_token(force_refresh: bool = False) -> str:
    now = time.time()
    if (
        not force_refresh
        and _TOKEN_CACHE["token"]
        and now < float(_TOKEN_CACHE["expires_at"])
    ):
        return str(_TOKEN_CACHE["token"])

    email, password = _get_credentials()
    try:
        with httpx.Client(timeout=20.0) as client:
            res = client.post(
                f"{SHIPROCKET_BASE_URL}/auth/login",
                json={"email": email, "password": password},
            )
    except httpx.HTTPError as exc:
        raise ShiprocketError(f"Shiprocket auth network error: {exc}") from exc

    data = res.json() if res.content else {}
    if res.status_code != 200 or not data.get("token"):
        raise ShiprocketError(
            _format_shiprocket_error(data, res.status_code)
            or "Shiprocket authentication failed."
        )

    _TOKEN_CACHE["token"] = data["token"]
    _TOKEN_CACHE["expires_at"] = now + (9 * 24 * 3600)
    return str(data["token"])


def _request(
    method: str, path: str, payload: Optional[Dict[str, Any]] = None
) -> Dict[str, Any]:
    token = get_shiprocket_token()
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
    }

    try:
        with httpx.Client(timeout=25.0) as client:
            res = client.request(
                method=method,
                url=f"{SHIPROCKET_BASE_URL}{path}",
                headers=headers,
                json=payload,
            )
            if res.status_code == 401:
                token = get_shiprocket_token(force_refresh=True)
                headers["Authorization"] = f"Bearer {token}"
                res = client.request(
                    method=method,
                    url=f"{SHIPROCKET_BASE_URL}{path}",
                    headers=headers,
                    json=payload,
                )
    except httpx.HTTPError as exc:
        raise ShiprocketError(f"Shiprocket API network error: {exc}") from exc

    data = res.json() if res.content else {}
    if res.status_code >= 400:
        raise ShiprocketError(_format_shiprocket_error(data, res.status_code))
    return data


def create_shiprocket_order(
    *,
    order_id: str,
    order_date: str,
    customer_name: str,
    customer_email: str,
    customer_phone: str,
    shipping_address: str,
    city: str = "Pune",
    state: str = "Maharashtra",
    pin_code: str = "411001",
    country: str = "India",
    items: List[Dict[str, Any]],
    sub_total: float,
    weight_kg: float = 0.3,
    payment_method: str = "Prepaid",
) -> Dict[str, Any]:
    _reload_env_if_needed()
    name_parts = (customer_name or "Customer").strip().split(" ", 1)
    first_name = name_parts[0]
    last_name = name_parts[1] if len(name_parts) > 1 else "Bharat"
    pickup_location = (
        os.getenv("SHIPROCKET_PICKUP_LOCATION") or "warehouse"
    ).strip()

    clean_phone = _clean_phone_10(customer_phone)
    clean_pin = _clean_pincode(pin_code, shipping_address)
    sr_payment_method = normalize_payment_method(payment_method)

    sr_items = []
    for idx, item in enumerate(items or []):
        qty = max(1, int(item.get("qty") or 1))
        unit_price = float(item.get("price") or sub_total or 499)
        base_name = str(item.get("name") or "Custom T-Shirt")
        custom_note = []
        if item.get("designName"):
            custom_note.append(f"Logo:{item['designName']}")
        if item.get("printPlacement"):
            custom_note.append(str(item["printPlacement"]))
        sku_suffix = f" ({', '.join(custom_note)})" if custom_note else ""

        sr_items.append(
            {
                "name": f"{base_name}{sku_suffix}"[:120],
                "sku": f"SB-{order_id}-{idx + 1}",
                "units": qty,
                "selling_price": str(round(unit_price, 2)),
            }
        )

    if not sr_items:
        sr_items.append(
            {
                "name": "StyleBharat T-Shirt",
                "sku": f"SB-{order_id}-1",
                "units": 1,
                "selling_price": str(round(float(sub_total or 499), 2)),
            }
        )

    payload = {
        "order_id": str(order_id),
        "order_date": order_date,
        "pickup_location": pickup_location,
        "billing_customer_name": first_name,
        "billing_last_name": last_name,
        "billing_address": (shipping_address or "Address not provided").strip(),
        "billing_city": (city or "Pune").strip(),
        "billing_pincode": clean_pin,
        "billing_state": (state or "Maharashtra").strip(),
        "billing_country": (country or "India").strip(),
        "billing_email": (customer_email or "orders@stylebharat.in").strip(),
        "billing_phone": clean_phone,
        "shipping_is_billing": True,
        "order_items": sr_items,
        "payment_method": sr_payment_method,
        "sub_total": round(float(sub_total or 0), 2),
        "length": 25,
        "breadth": 20,
        "height": 5,
        "weight": float(os.getenv("SHIPROCKET_DEFAULT_WEIGHT_KG") or weight_kg),
    }

    if _is_mock_enabled():
        suffix = uuid.uuid4().hex[:6].upper()
        return {
            "order_id": f"SR-MOCK-{suffix}",
            "shipment_id": f"SHP-MOCK-{suffix}",
            "awb_code": f"AWB{suffix}",
            "payment_method": sr_payment_method,
            "status": "NEW (MOCK)",
            "mock": True,
        }

    return _request("POST", "/orders/create/adhoc", payload)


def track_shipment_by_awb(awb_code: str) -> Dict[str, Any]:
    _reload_env_if_needed()
    clean_awb = (awb_code or "").strip()
    if not clean_awb:
        raise ShiprocketError("AWB code is required for tracking.")

    if _is_mock_enabled():
        return {
            "mock": True,
            "awb_code": clean_awb,
            "current_status": "PICKED UP (MOCK)",
            "tracking_data": {
                "track_status": 1,
                "shipment_status": 6,
                "shipment_track": [
                    {
                        "awb_code": clean_awb,
                        "current_status": "PICKED UP (MOCK)",
                        "location": "Warehouse",
                    }
                ],
            },
        }

    return _request("GET", f"/courier/track/awb/{clean_awb}")


def track_shipment_by_id(shipment_id: str) -> Dict[str, Any]:
    _reload_env_if_needed()
    clean_id = (shipment_id or "").strip()
    if not clean_id:
        raise ShiprocketError("Shipment ID is required for tracking.")

    if _is_mock_enabled():
        return {
            "mock": True,
            "shipment_id": clean_id,
            "current_status": "IN TRANSIT (MOCK)",
            "tracking_data": {
                "track_status": 1,
                "shipment_status": 7,
                "shipment_track": [
                    {
                        "shipment_id": clean_id,
                        "current_status": "IN TRANSIT (MOCK)",
                        "location": "Hub",
                    }
                ],
            },
        }

    return _request("GET", f"/courier/track/shipment/{clean_id}")
