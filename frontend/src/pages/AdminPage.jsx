import { useEffect, useMemo, useRef, useState } from "react";
import {
  createAdminOrder,
  createAdminProduct,
  createShiprocketShipment,
  deleteAdminProduct,
  fetchAdminOrders,
  fetchAdminProducts,
  trackShiprocketByOrderId,
  updateAdminOrderStatus,
} from "../api/client";

const TOKEN_KEY = "bharat_style_admin_token_v1";
const ADMIN_MEDIA_KEY = "stylebharat_admin_media_v1";
const ADMIN_CATEGORIES_KEY = "stylebharat_admin_categories_v1";
const MEDIA_UPDATED_EVENT = "stylebharat:media-updated";
const CATEGORIES_UPDATED_EVENT = "stylebharat:categories-updated";
const MERCHANT_UPI_ID = "stylebharat@upi";
const MERCHANT_NAME = "STYLEBHARAT";

const STATUSES = ["Pending", "Printing", "Shipped", "Delivered", "Cancelled"];

const ALL_COLORS = [
  "Black",
  "Navy",
  "Red",
  "White",
  "Maroon",
  "Royal Blue",
  "Orange",
  "Purple",
  "Pink",
  "Yellow",
  "Sky Blue",
  "Olive",
];

const ALL_SIZES = ["S", "M", "L", "XL", "XXL"];

const ALL_LOGO_POSITIONS = [
  "Left chest",
  "Right chest",
  "Centre chest",
  "Full front",
  "Big logo",
  "Small logo",
];

const INITIAL_SLAB_CONFIG = [
  { label: "2 pcs", minQty: 2, maxQty: 5, discountPct: 0, manual: false },
  { label: "6–10 pcs", minQty: 6, maxQty: 10, discountPct: 6, manual: false },
  { label: "11–20 pcs", minQty: 11, maxQty: 20, discountPct: 12, manual: false },
  { label: "21–50 pcs", minQty: 21, maxQty: 50, discountPct: 18, manual: false },
  { label: "51+ pcs", minQty: 51, maxQty: 9999, discountPct: 25, manual: false },
];

const ERP_STYLES = `
  .erp-shell {
    --bg: #f4f6f9;
    --surface: #ffffff;
    --surface-subtle: #f8fafc;
    --surface-warm: #fbf9f5;
    --border: #e2e8f0;
    --border-strong: #cbd5e1;
    --text: #0f172a;
    --text-muted: #64748b;
    --accent: #0f172a;
    --gold: #946b27;
    --gold-soft: #fdf8ee;
    --gold-border: #e6cfa2;
    background: var(--bg);
    color: var(--text);
    min-height: 100vh;
    padding: 18px 16px 40px;
    font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    font-size: 13px;
  }
  .erp-wrap {
    max-width: 1180px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .erp-topbar {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 12px 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  }
  .erp-brand-row {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .erp-brand-mark {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: var(--accent);
    color: #f8fafc;
    display: grid;
    place-items: center;
    font-weight: 700;
    font-size: 12px;
    letter-spacing: 0.04em;
  }
  .erp-title {
    margin: 0;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: -0.015em;
    line-height: 1.2;
  }
  .erp-sub {
    font-size: 11px;
    color: var(--text-muted);
    font-weight: 500;
  }
  .erp-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .erp-btn {
    height: 32px;
    padding: 0 12px;
    border-radius: 7px;
    font-size: 12px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    cursor: pointer;
    border: 1px solid var(--border-strong);
    background: var(--surface);
    color: var(--text);
    transition: background 0.14s ease, border-color 0.14s ease;
    white-space: nowrap;
  }
  .erp-btn:hover:not(:disabled) {
    background: var(--surface-subtle);
    border-color: #94a3b8;
  }
  .erp-btn:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
  .erp-btn-primary {
    background: var(--accent);
    color: #ffffff;
    border-color: var(--accent);
  }
  .erp-btn-primary:hover:not(:disabled) {
    background: #1e293b;
    border-color: #1e293b;
  }
  .erp-btn-gold {
    background: var(--gold-soft);
    color: #7c5618;
    border-color: var(--gold-border);
  }
  .erp-btn-gold:hover:not(:disabled) {
    background: #faefd8;
  }
  .erp-btn-sm {
    height: 28px;
    padding: 0 10px;
    font-size: 11.5px;
    border-radius: 6px;
  }
  .erp-nav-strip {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 6px 10px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
  }
  .erp-tabs {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-wrap: wrap;
  }
  .erp-tab {
    height: 30px;
    padding: 0 12px;
    border-radius: 6px;
    border: none;
    background: transparent;
    color: var(--text-muted);
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }
  .erp-tab:hover {
    color: var(--text);
    background: var(--surface-subtle);
  }
  .erp-tab.is-active {
    background: var(--accent);
    color: #ffffff;
  }
  .erp-toast {
    background: var(--surface);
    border: 1px solid var(--border);
    border-left: 3.5px solid var(--gold);
    border-radius: 8px;
    padding: 9px 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    font-size: 12px;
    font-weight: 500;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  }
  .erp-toast button {
    border: none;
    background: transparent;
    color: var(--text-muted);
    cursor: pointer;
    font-size: 13px;
    padding: 2px 6px;
  }
  .erp-kpis {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
    gap: 10px;
  }
  .erp-kpi {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 9px;
    padding: 11px 14px;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }
  .erp-kpi span {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-muted);
  }
  .erp-kpi strong {
    font-size: 18px;
    font-weight: 700;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
  }
  .erp-kpi.is-gold {
    background: var(--gold-soft);
    border-color: var(--gold-border);
  }
  .erp-kpi.is-gold strong {
    color: #7c5618;
  }
  .erp-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 14px 16px;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
  }
  .erp-grid-2 {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
    gap: 12px;
  }
  .erp-stack {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .erp-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--border);
  }
  .erp-chips {
    display: flex;
    align-items: center;
    gap: 5px;
    flex-wrap: wrap;
  }
  .erp-chip {
    height: 26px;
    padding: 0 10px;
    border-radius: 999px;
    border: 1px solid var(--border);
    background: var(--surface-subtle);
    color: var(--text-muted);
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
  }
  .erp-chip.is-active {
    background: var(--accent);
    color: #ffffff;
    border-color: var(--accent);
  }
  .erp-search {
    height: 30px;
    min-width: 220px;
    padding: 0 10px;
    border-radius: 7px;
    border: 1px solid var(--border-strong);
    background: var(--surface);
    color: var(--text);
    font-size: 12px;
  }
  .erp-order-card {
    border: 1px solid var(--border);
    border-radius: 9px;
    background: var(--surface);
    padding: 12px 14px;
    display: flex;
    flex-direction: column;
    gap: 9px;
    transition: border-color 0.14s ease;
  }
  .erp-order-card:hover {
    border-color: var(--border-strong);
  }
  .erp-order-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }
  .erp-order-meta {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }
  .erp-oid {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 12px;
    font-weight: 700;
    color: var(--gold);
  }
  .erp-pill {
    font-size: 11px;
    font-weight: 700;
    padding: 2px 8px;
    border-radius: 999px;
    line-height: 1.3;
  }
  .erp-pill.is-pending { background: #fef3c7; color: #92400e; }
  .erp-pill.is-printing { background: #e0e7ff; color: #3730a3; }
  .erp-pill.is-shipped { background: #dbeafe; color: #1d4ed8; }
  .erp-pill.is-delivered { background: #dcfce7; color: #166534; }
  .erp-pill.is-cancelled { background: #fee2e2; color: #991b1b; }
  .erp-pay-badge {
    font-size: 10.5px;
    font-weight: 700;
    padding: 2px 7px;
    border-radius: 5px;
    letter-spacing: 0.03em;
  }
  .erp-pay-cod { background: #ffedd5; color: #9a3412; border: 1px solid #fed7aa; }
  .erp-pay-prepaid { background: #e0f2fe; color: #075985; border: 1px solid #bae6fd; }
  .erp-customer-strip {
    background: var(--surface-warm);
    border: 1px solid #ece4d4;
    border-radius: 7px;
    padding: 7px 10px;
    font-size: 11.5px;
    color: #334155;
    display: flex;
    flex-wrap: wrap;
    gap: 6px 14px;
  }
  .erp-sr-box {
    background: var(--surface-subtle);
    border: 1px solid var(--border);
    border-radius: 7px;
    padding: 8px 10px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .erp-sr-box.is-linked {
    background: #f3faf5;
    border-color: #bbf7d0;
  }
  .erp-sr-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
  }
  .erp-sr-ids {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
    font-size: 11.5px;
    color: #1e293b;
  }
  .erp-track-drawer {
    background: #ffffff;
    border: 1px solid #d1fae5;
    border-radius: 6px;
    padding: 8px 10px;
    font-size: 11.5px;
    color: #1e293b;
  }
  .erp-right-cluster {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 6px;
  }
  .erp-amount {
    font-size: 15px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--text);
  }
  .erp-right-btns {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }
  .erp-select-sm {
    height: 28px;
    padding: 0 8px;
    border-radius: 6px;
    border: 1px solid var(--border-strong);
    background: var(--surface);
    color: var(--text);
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
  }
  .erp-items-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    padding-top: 8px;
    border-top: 1px solid var(--border);
  }
  .erp-item-chip {
    background: var(--surface-subtle);
    border: 1px solid var(--border);
    border-radius: 6px;
    padding: 5px 8px;
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 11.5px;
  }
  .erp-thumb {
    width: 30px;
    height: 30px;
    border-radius: 5px;
    object-fit: cover;
    border: 1px solid var(--border);
    flex-shrink: 0;
  }
  .erp-thumb-badge {
    width: 30px;
    height: 30px;
    border-radius: 5px;
    background: #e2e8f0;
    color: #334155;
    font-size: 10px;
    font-weight: 700;
    display: grid;
    place-items: center;
    flex-shrink: 0;
  }
  .erp-auth-box {
    max-width: 380px;
    margin: 48px auto;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 22px;
    box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
  }
`;

function computeSlabRate(baseRate, discountPct) {
  const cleanBase = Math.max(1, Number(baseRate || 1));
  const pct = Math.min(99, Math.max(0, Number(discountPct || 0)));
  return Math.max(1, Math.round(cleanBase * (1 - pct / 100)));
}

function buildCalculatedSlabs(baseRate, slabs, forceAll = false) {
  const cleanBase = Math.max(1, Number(baseRate || 1));
  return slabs.map((slab, idx) => {
    const pct = Math.min(99, Math.max(0, Number(slab.discountPct || 0)));
    const rate =
      !forceAll && slab.manual && slab.rate
        ? Math.max(1, Number(slab.rate))
        : idx === 0
        ? cleanBase
        : computeSlabRate(cleanBase, pct);

    return {
      ...slab,
      discountPct: pct,
      rate,
      discountText: pct > 0 ? `${pct}% less` : "Pack rate",
      manual: !forceAll && Boolean(slab.manual),
    };
  });
}

function getSavedCategories() {
  try {
    const raw = localStorage.getItem(ADMIN_CATEGORIES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.map((c) => String(c || "").trim().toUpperCase()).filter(Boolean)
      : [];
  } catch {
    return [];
  }
}

function saveCategories(list) {
  const normalized = Array.from(
    new Set(
      (Array.isArray(list) ? list : [])
        .map((c) => String(c || "").trim().toUpperCase())
        .filter(Boolean)
    )
  );
  try {
    localStorage.setItem(ADMIN_CATEGORIES_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore storage quota errors
  }
  window.dispatchEvent(
    new CustomEvent(CATEGORIES_UPDATED_EVENT, { detail: normalized })
  );
  return normalized;
}

function createInitialComboForm() {
  const defaultMinPcs = 2;
  const defaultBaseRate = 761;
  const slabs = buildCalculatedSlabs(defaultBaseRate, INITIAL_SLAB_CONFIG);
  return {
    name: "",
    category: "",
    base_rate: String(defaultBaseRate),
    price: String(defaultBaseRate * defaultMinPcs),
    mrp: "1620",
    stock: "",
    pack_qty: String(defaultMinPcs),
    pack_label: `for ${defaultMinPcs} pcs`,
    min_pcs: String(defaultMinPcs),
    colors: [...ALL_COLORS],
    sizes: [...ALL_SIZES],
    logo_positions: [...ALL_LOGO_POSITIONS],
    bulk_slabs: slabs,
    allow_logo_upload: true,
    allow_custom_text: true,
    allow_print_notes: true,
    images: [],
    description: "Combo Pack · Team & Logo Print",
  };
}

const EMPTY_SINGLE_PRODUCT = {
  name: "",
  category: "",
  price: "",
  mrp: "",
  stock: "",
  images: [],
  description: "",
};

const EMPTY_ORDER = {
  customerName: "",
  customerContact: "",
  customerEmail: "",
  deliveryAddress: "",
  itemName: "Classic White Custom Tee (Black, L)",
  qty: "1",
  amount: "648",
  status: "Pending",
  paymentMethod: "COD",
  designName: "",
  printPlacement: "Front Chest Print",
  image: "",
};

function hasImageSrc(src = "") {
  if (!src || typeof src !== "string") return false;
  return (
    src.startsWith("data:image/") ||
    src.startsWith("http://") ||
    src.startsWith("https://") ||
    src.startsWith("/")
  );
}

function normalizeImages(product = {}) {
  const list = [];
  if (Array.isArray(product.images)) {
    for (const src of product.images) {
      if (hasImageSrc(src) && !list.includes(src)) {
        list.push(src);
      }
    }
  }
  if (hasImageSrc(product.image) && !list.includes(product.image)) {
    list.unshift(product.image);
  }
  return list;
}

function isComboItem(item = {}) {
  return (
    Boolean(item?.is_combo) ||
    String(item?.category || "").toUpperCase() === "COMBO"
  );
}

function getCachedAdminPhotos() {
  try {
    const raw = localStorage.getItem(ADMIN_MEDIA_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function setCachedAdminPhotos(list) {
  try {
    localStorage.setItem(ADMIN_MEDIA_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors for large data URLs
  }
  window.dispatchEvent(
    new CustomEvent(MEDIA_UPDATED_EVENT, { detail: list })
  );
}

function mergeProductsWithCache(apiList = []) {
  const cached = getCachedAdminPhotos().filter(
    (item) => normalizeImages(item).length > 0
  );
  const apiIds = new Set(
    (Array.isArray(apiList) ? apiList : []).map((p) =>
      String(p?.id ?? p?._id ?? "")
    )
  );
  const uniqueCached = cached.filter(
    (c) => !apiIds.has(String(c?.id ?? c?._id ?? ""))
  );
  return [...uniqueCached, ...(Array.isArray(apiList) ? apiList : [])];
}

function statusClass(status = "") {
  const s = status.toLowerCase();
  if (s === "delivered") return "is-delivered";
  if (s === "shipped") return "is-shipped";
  if (s === "printing") return "is-printing";
  if (s === "cancelled") return "is-cancelled";
  return "is-pending";
}

function formatINR(value) {
  const num = Number(value || 0);
  return `₹${num.toLocaleString("en-IN")}`;
}

function getCustomerInfo(order = {}) {
  return {
    name: order.customer_name || order.customer?.name || "Customer",
    contact:
      order.customer_contact ||
      order.customer?.contact ||
      order.customer?.phone ||
      order.phone ||
      "",
    email:
      order.customer_email ||
      order.customer?.email ||
      order.email ||
      "",
    address:
      order.delivery_address ||
      order.customer?.address ||
      order.address ||
      "",
  };
}

function getPaymentMethodLabel(order = {}) {
  const raw = String(order.payment_method || "").trim().toUpperCase();
  if (raw === "COD" || raw === "CASH_ON_DELIVERY") return "COD";
  if (String(order.payment_id || "").trim().toLowerCase() === "cod") {
    return "COD";
  }
  return "Prepaid";
}

function extractTrackingSummary(trackingResp = {}) {
  const payload = trackingResp?.tracking || trackingResp || {};
  const td =
    payload?.tracking_data && typeof payload.tracking_data === "object"
      ? payload.tracking_data
      : payload;

  const trackArray = Array.isArray(td?.shipment_track)
    ? td.shipment_track
    : Array.isArray(payload?.shipment_track)
    ? payload.shipment_track
    : [];

  const activities = Array.isArray(td?.shipment_track_activities)
    ? td.shipment_track_activities
    : Array.isArray(payload?.shipment_track_activities)
    ? payload.shipment_track_activities
    : [];

  const firstTrack = trackArray[0] || {};
  const currentStatus =
    payload.current_status ||
    firstTrack.current_status ||
    td.current_status ||
    (activities[0] && (activities[0].activity || activities[0].status)) ||
    "Tracking available";

  const currentLocation =
    firstTrack.location ||
    (activities[0] && activities[0].location) ||
    td.delivered_to ||
    "";

  const courierName =
    firstTrack.courier_name || td.courier_name || payload.courier_name || "";

  const edd = td.edd || firstTrack.edd || "";

  return {
    currentStatus,
    currentLocation,
    courierName,
    edd,
    isMock: Boolean(payload.mock),
    activities,
  };
}

function buildUpiPayload({ upiId, payeeName, amount, poNumber }) {
  const cleanAmount = Math.max(0, Number(amount || 0));
  const params = new URLSearchParams({
    pa: upiId,
    pn: payeeName,
    tr: poNumber,
    tn: `Payment for ${poNumber}`,
    cu: "INR",
  });
  if (cleanAmount > 0) {
    params.set("am", String(cleanAmount));
  }
  return `upi://pay?${params.toString()}`;
}

function PurchaseOrderModal({ order, fallbackId, onClose }) {
  const [qrError, setQrError] = useState(false);

  useEffect(() => {
    setQrError(false);
  }, [order, fallbackId]);

  if (!order) return null;

  const orderId = order.id ?? order.order_id ?? fallbackId ?? "ORDER";
  const poNumber = `PO-${orderId}`;
  const orderDate = order.created_at
    ? new Date(order.created_at).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });

  const customer = getCustomerInfo(order);
  const statusText = order.status || "Pending";
  const payMethod = getPaymentMethodLabel(order);
  const totalAmount = Number(order.amount ?? order.total_amount ?? 0);
  const items = Array.isArray(order.items) ? order.items : [];

  const upiUri = buildUpiPayload({
    upiId: MERCHANT_UPI_ID,
    payeeName: MERCHANT_NAME,
    amount: totalAmount,
    poNumber,
  });
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=6&data=${encodeURIComponent(
    upiUri
  )}`;

  const handleSavePdf = () => {
    const slip = document.getElementById("stylebharat-po-slip");
    if (!slip) return;

    const printWindow = window.open("", "_blank", "width=900,height=760");
    if (!printWindow) return;

    printWindow.document.write(`
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>${poNumber} — STYLEBHARAT</title>
          <style>
            @page { size: A4 portrait; margin: 14mm; }
            * { box-sizing: border-box; }
            body {
              margin: 0;
              padding: 0;
              background: #f5f1ea;
              color: #1e1b18;
              font-family: "Georgia", "Times New Roman", serif;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .sheet {
              max-width: 780px;
              margin: 0 auto;
              background: #fffdf9;
              border: 1px solid #dfd5c3;
              border-top: 5px solid #946b27;
              padding: 28px 32px;
            }
          </style>
        </head>
        <body>
          <div class="sheet">${slip.innerHTML}</div>
          <script>
            window.onload = function () {
              setTimeout(function () { window.print(); }, 250);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15, 23, 42, 0.58)",
        backdropFilter: "blur(2px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: "16px",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#fffdf9",
          color: "#1e1b18",
          width: "100%",
          maxWidth: "780px",
          borderRadius: "12px",
          border: "1px solid #dfd5c3",
          boxShadow: "0 24px 60px rgba(0, 0, 0, 0.3)",
          maxHeight: "92vh",
          overflowY: "auto",
          padding: "22px",
        }}
      >
        <div id="stylebharat-po-slip">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              flexWrap: "wrap",
              gap: "14px",
              paddingBottom: "14px",
              borderBottom: "1px solid #e7decb",
            }}
          >
            <div>
              <div style={{ fontSize: "24px", fontWeight: 700, letterSpacing: "0.12em" }}>
                STYLEBHARAT
              </div>
              <div
                style={{
                  fontSize: "10.5px",
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: "#946b27",
                  fontWeight: 700,
                  marginTop: "4px",
                }}
              >
                PURCHASE ORDER · PRODUCTION &amp; PAYMENT QR
              </div>
            </div>

            <div
              style={{
                background: "#faf6ee",
                border: "1px solid #e7decb",
                borderRadius: "8px",
                padding: "10px 14px",
                minWidth: "220px",
                fontSize: "12.5px",
                lineHeight: 1.6,
              }}
            >
              <div><span style={{ color: "#6e655a" }}>PO No: </span><strong>{poNumber}</strong></div>
              <div><span style={{ color: "#6e655a" }}>Order ID: </span><strong>#{orderId}</strong></div>
              <div><span style={{ color: "#6e655a" }}>Date: </span><strong>{orderDate}</strong></div>
              <div><span style={{ color: "#6e655a" }}>Mode: </span><strong>{payMethod}</strong></div>
              {(order.shiprocket_order_id || order.shipment_id || order.awb_code) && (
                <div style={{ marginTop: "4px", paddingTop: "4px", borderTop: "1px dashed #dfd5c3", fontSize: "11.5px" }}>
                  {order.shiprocket_order_id && <div>SR: <strong>{order.shiprocket_order_id}</strong></div>}
                  {order.shipment_id && <div>Shipment: <strong>{order.shipment_id}</strong></div>}
                  {order.awb_code && <div>AWB: <strong>{order.awb_code}</strong></div>}
                </div>
              )}
              <div style={{ marginTop: "4px" }}>
                <span
                  style={{
                    display: "inline-block",
                    padding: "2px 9px",
                    borderRadius: "999px",
                    fontSize: "10.5px",
                    fontWeight: 700,
                    background: "#f3ead8",
                    color: "#7c5618",
                  }}
                >
                  {statusText}
                </span>
              </div>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: "12px",
              marginTop: "14px",
              marginBottom: "16px",
              fontSize: "12.5px",
            }}
          >
            <div style={{ background: "#faf6ee", border: "1px solid #e7decb", borderRadius: "8px", padding: "12px" }}>
              <div style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", color: "#946b27", marginBottom: "4px" }}>
                Issued By
              </div>
              <div style={{ fontWeight: 700 }}>StyleBharat Studio</div>
              <div style={{ color: "#575046" }}>Custom Printed Apparel &amp; Merch Operations</div>
              {order.payment_id && (
                <div style={{ marginTop: "6px", fontSize: "11.5px" }}>
                  <strong>Ref:</strong> {order.payment_id}
                </div>
              )}
            </div>

            <div style={{ background: "#faf6ee", border: "1px solid #e7decb", borderRadius: "8px", padding: "12px" }}>
              <div style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", color: "#6e655a", marginBottom: "4px" }}>
                Customer &amp; Dispatch
              </div>
              <div style={{ fontWeight: 700 }}>{customer.name}</div>
              {customer.contact && <div>Phone: {customer.contact}</div>}
              {customer.email && <div>Email: {customer.email}</div>}
              {customer.address && <div style={{ color: "#575046" }}>Address: {customer.address}</div>}
            </div>
          </div>

          <div style={{ border: "1px solid #e7decb", borderRadius: "8px", overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12.5px" }}>
              <thead>
                <tr style={{ background: "#1e1b18", color: "#fffdf9" }}>
                  <th style={{ padding: "9px 12px", textAlign: "left", width: "38px" }}>#</th>
                  <th style={{ padding: "9px 12px", textAlign: "left" }}>Item &amp; Print Spec</th>
                  <th style={{ padding: "9px 12px", textAlign: "right", width: "60px" }}>Qty</th>
                  <th style={{ padding: "9px 12px", textAlign: "right", width: "100px" }}>Rate</th>
                  <th style={{ padding: "9px 12px", textAlign: "right", width: "110px" }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {items.length > 0 ? (
                  items.map((item, idx) => {
                    const qty = Math.max(1, Number(item.qty || 1));
                    const lineTotal =
                      item.price !== undefined
                        ? Number(item.price) * qty
                        : idx === 0
                        ? totalAmount
                        : 0;
                    const unitPrice =
                      item.price !== undefined
                        ? Number(item.price)
                        : Math.round(lineTotal / qty);
                    const artLabel = item.designName || item.customDesign?.fileName || "";
                    const spotLabel = item.printPlacement || item.placement || "";
                    return (
                      <tr key={item.cartKey || idx} style={{ borderBottom: "1px solid #ece3d2" }}>
                        <td style={{ padding: "10px 12px", color: "#6e655a" }}>{idx + 1}</td>
                        <td style={{ padding: "10px 12px" }}>
                          <div style={{ fontWeight: 700 }}>{item.name || "Custom Printed T-Shirt"}</div>
                          {(item.isCustom || artLabel || spotLabel) && (
                            <div style={{ fontSize: "11.5px", color: "#6e655a" }}>
                              {artLabel ? `Artwork: ${artLabel}` : "Custom Print"}
                              {spotLabel ? ` · ${spotLabel}` : ""}
                            </div>
                          )}
                        </td>
                        <td style={{ padding: "10px 12px", textAlign: "right" }}>{qty}</td>
                        <td style={{ padding: "10px 12px", textAlign: "right" }}>{formatINR(unitPrice)}</td>
                        <td style={{ padding: "10px 12px", textAlign: "right", fontWeight: 700 }}>{formatINR(lineTotal)}</td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td style={{ padding: "10px 12px" }}>1</td>
                    <td style={{ padding: "10px 12px", fontWeight: 700 }}>Custom Apparel Order</td>
                    <td style={{ padding: "10px 12px", textAlign: "right" }}>1</td>
                    <td style={{ padding: "10px 12px", textAlign: "right" }}>{formatINR(totalAmount)}</td>
                    <td style={{ padding: "10px 12px", textAlign: "right", fontWeight: 700 }}>{formatINR(totalAmount)}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "14px",
              marginTop: "14px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                background: "#faf6ee",
                border: "1px solid #e7decb",
                borderRadius: "8px",
                padding: "10px 12px",
              }}
            >
              {!qrError && (
                <img
                  src={qrImageUrl}
                  alt={`UPI QR for ${poNumber}`}
                  width={92}
                  height={92}
                  onError={() => setQrError(true)}
                  style={{ width: "92px", height: "92px", background: "#fff", borderRadius: "6px", padding: "3px" }}
                />
              )}
              <div style={{ fontSize: "12px", lineHeight: 1.5 }}>
                <div style={{ fontWeight: 700, color: "#946b27", fontSize: "10px", textTransform: "uppercase" }}>
                  UPI Payment QR
                </div>
                <div><strong>UPI:</strong> {MERCHANT_UPI_ID}</div>
                <div><strong>Payable:</strong> {formatINR(totalAmount)}</div>
              </div>
            </div>

            <div
              style={{
                background: "#faf6ee",
                border: "1px solid #dec696",
                borderRadius: "8px",
                padding: "12px 16px",
                minWidth: "210px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", color: "#6e655a" }}>
                Total PO Value
              </span>
              <span style={{ fontSize: "18px", fontWeight: 700, color: "#946b27" }}>
                {formatINR(totalAmount)}
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "18px" }}>
          <button type="button" onClick={onClose} className="erp-btn">
            Close
          </button>
          <button type="button" onClick={handleSavePdf} className="erp-btn erp-btn-primary">
            Save PDF / Print
          </button>
        </div>
      </div>
    </div>
  );
}

function PhotoGalleryPicker({ inputRef, images = [], onFilesSelected, onRemoveAt, onClearAll }) {
  return (
    <div className="erp-stack">
      <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px", fontWeight: 600 }}>
        <span>Upload Photos (Front, Back, Fit)</span>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => onFilesSelected(e.target.files)}
        />
      </label>

      {images.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px" }}>
          {images.map((src, idx) => (
            <div key={`${idx}-${src.slice(0, 20)}`} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "3px" }}>
              <img src={src} alt={`Photo ${idx + 1}`} className="erp-thumb" />
              <button type="button" className="erp-btn erp-btn-sm" onClick={() => onRemoveAt(idx)}>
                ✕
              </button>
            </div>
          ))}
          <button type="button" className="erp-btn erp-btn-sm" onClick={onClearAll}>
            Clear ({images.length})
          </button>
        </div>
      )}
    </div>
  );
}

function CategorySelectWithAdd({
  value,
  onChange,
  categories,
  onAddCategory,
  placeholder = "Add new category & press +",
}) {
  const [draftCat, setDraftCat] = useState("");

  const handleAdd = () => {
    const cleaned = String(draftCat || "").trim().toUpperCase();
    if (!cleaned) return;
    onAddCategory(cleaned);
    onChange(cleaned);
    setDraftCat("");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          height: "32px",
          padding: "0 8px",
          borderRadius: "6px",
          border: "1px solid #cbd5e1",
          background: "#ffffff",
        }}
      >
        <option value="">Select category</option>
        {categories.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
      </select>

      <div style={{ display: "flex", gap: "6px" }}>
        <input
          value={draftCat}
          onChange={(e) => setDraftCat(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAdd();
            }
          }}
          placeholder={placeholder}
          style={{
            flex: 1,
            height: "30px",
            padding: "0 8px",
            borderRadius: "6px",
            border: "1px solid #cbd5e1",
            fontSize: "12px",
          }}
        />
        <button
          type="button"
          className="erp-btn erp-btn-sm erp-btn-gold"
          onClick={handleAdd}
        >
          + Add
        </button>
      </div>
    </div>
  );
}

function AdminPage({ onGoHome }) {
  const [tokenInput, setTokenInput] = useState(
    () => sessionStorage.getItem(TOKEN_KEY) || import.meta.env.VITE_ADMIN_TOKEN || ""
  );
  const [adminToken, setAdminToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) || "");
  const [unlocked, setUnlocked] = useState(() => Boolean(sessionStorage.getItem(TOKEN_KEY)));
  const [authError, setAuthError] = useState("");

  const [view, setView] = useState("orders");
  const [catalogueAddMode, setCatalogueAddMode] = useState("BOTH");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState(() => mergeProductsWithCache([]));
  const [categories, setCategories] = useState(() => getSavedCategories());

  const [singleForm, setSingleForm] = useState(EMPTY_SINGLE_PRODUCT);
  const [comboForm, setComboForm] = useState(() => createInitialComboForm());
  const [orderForm, setOrderForm] = useState(EMPTY_ORDER);
  const [showAddOrder, setShowAddOrder] = useState(false);

  const [selectedPoOrder, setSelectedPoOrder] = useState(null);
  const [selectedPoFallbackId, setSelectedPoFallbackId] = useState("");

  const [shippingOrderId, setShippingOrderId] = useState("");
  const [trackingOrderId, setTrackingOrderId] = useState("");
  const [trackingByOrder, setTrackingByOrder] = useState({});
  const [syncing, setSyncing] = useState(false);
  const [toast, setToast] = useState("");

  const singleImageRef = useRef(null);
  const comboImageRef = useRef(null);
  const orderImageRef = useRef(null);

  const notify = (msg) => setToast(msg);

  const handleAddCategory = (rawCategory) => {
    const cleaned = String(rawCategory || "").trim().toUpperCase();
    if (!cleaned) return;
    const updated = saveCategories([...categories, cleaned]);
    setCategories(updated);
    notify(`Category "${cleaned}" added.`);
  };

  const syncWithApi = async (tok = adminToken) => {
    setSyncing(true);
    try {
      const [ordRes, prodRes] = await Promise.all([
        fetchAdminOrders(tok.trim()),
        fetchAdminProducts(tok.trim()),
      ]);
      const apiOrders = Array.isArray(ordRes) ? ordRes : ordRes.orders || [];
      const apiProducts = Array.isArray(prodRes) ? prodRes : prodRes.products || [];

      const derivedCats = apiProducts
        .map((p) => String(p?.category || "").trim().toUpperCase())
        .filter((c) => c && c !== "COMBO");
      if (derivedCats.length > 0) {
        setCategories((prev) => saveCategories([...prev, ...derivedCats]));
      }

      setOrders(apiOrders);
      setProducts(mergeProductsWithCache(apiProducts));
      notify("Synced with PostgreSQL.");
    } catch (err) {
      const msg = err.message || "Could not sync with backend API.";
      if (msg.toLowerCase().includes("401") || msg.toLowerCase().includes("token")) {
        setAuthError("Invalid admin token. Please sign in again.");
        setUnlocked(false);
      } else {
        setProducts(mergeProductsWithCache([]));
        notify(msg);
      }
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    if (unlocked) syncWithApi(adminToken);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unlocked]);

  const handleUnlock = (e) => {
    e.preventDefault();
    const cleaned = tokenInput.trim();
    if (cleaned.length < 4) {
      setAuthError("Enter at least 4 characters.");
      return;
    }
    setAuthError("");
    sessionStorage.setItem(TOKEN_KEY, cleaned);
    setAdminToken(cleaned);
    setUnlocked(true);
  };

  const handleLock = () => {
    sessionStorage.removeItem(TOKEN_KEY);
    setAdminToken("");
    setTokenInput("");
    setUnlocked(false);
    setTrackingByOrder({});
    setToast("");
  };

  const handleShipViaShiprocket = async (order) => {
    const orderId = order.id ?? order.order_id;
    const payMethod = getPaymentMethodLabel(order);
    setShippingOrderId(orderId);
    try {
      const data = await createShiprocketShipment(
        { order_id: orderId, payment_method: payMethod },
        adminToken.trim()
      );
      setOrders((prev) =>
        prev.map((o) => {
          const oid = o.id ?? o.order_id;
          if (oid !== orderId) return o;
          return (
            data.order || {
              ...o,
              payment_method: payMethod,
              shiprocket_order_id: data.shiprocket_order_id,
              shipment_id: data.shipment_id,
              awb_code: data.awb_code ?? o.awb_code,
              shiprocket_error: null,
            }
          );
        })
      );
      notify(`Shiprocket (${payMethod}) shipment created for ${orderId}.`);
    } catch (err) {
      notify(err.message || "Could not create Shiprocket shipment.");
    } finally {
      setShippingOrderId("");
    }
  };

  const handleTrackShipment = async (orderId) => {
    if (trackingByOrder[orderId]?.open) {
      setTrackingByOrder((prev) => ({
        ...prev,
        [orderId]: { ...prev[orderId], open: false },
      }));
      return;
    }

    setTrackingOrderId(orderId);
    try {
      const data = await trackShiprocketByOrderId(orderId);
      const summary = extractTrackingSummary(data);
      setTrackingByOrder((prev) => ({
        ...prev,
        [orderId]: { open: true, loading: false, error: "", summary },
      }));
      notify(`Tracking loaded for ${orderId}: ${summary.currentStatus}`);
    } catch (err) {
      const msg = err.message || "Could not fetch shipment tracking.";
      setTrackingByOrder((prev) => ({
        ...prev,
        [orderId]: { open: true, loading: false, error: msg, summary: null },
      }));
      notify(msg);
    } finally {
      setTrackingOrderId("");
    }
  };

  const readSingleFileAsDataUrl = (file) =>
    new Promise((resolve) => {
      if (!file || !file.type.startsWith("image/")) {
        notify("Skipped non-image file. Use PNG, JPG, or WEBP.");
        resolve("");
        return;
      }
      if (file.size > 3 * 1024 * 1024) {
        notify(`"${file.name}" exceeds 3 MB limit.`);
        resolve("");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
      reader.onerror = () => resolve("");
      reader.readAsDataURL(file);
    });

  const appendFilesToForm = async (fileList, setter) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;
    const results = await Promise.all(files.map(readSingleFileAsDataUrl));
    const validUrls = results.filter((u) => hasImageSrc(u));
    if (validUrls.length === 0) return;

    setter((prev) => {
      const merged = [...prev.images];
      for (const url of validUrls) {
        if (!merged.includes(url)) merged.push(url);
      }
      return { ...prev, images: merged };
    });
  };

  const removeDraftPhotoFromForm = (setter, idxToRemove) => {
    setter((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== idxToRemove),
    }));
  };

  const toggleArrayValue = (fieldName, value) => {
    setComboForm((prev) => {
      const current = Array.isArray(prev[fieldName]) ? prev[fieldName] : [];
      const next = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value];
      return { ...prev, [fieldName]: next };
    });
  };

  const handleComboMinPcsChange = (rawVal) => {
    const minVal = Math.max(2, Number(rawVal || 2));
    setComboForm((prev) => {
      const baseRate = Math.max(1, Number(prev.base_rate || prev.bulk_slabs?.[0]?.rate || 1));
      const updatedSlabs = prev.bulk_slabs.map((s, idx) =>
        idx === 0 ? { ...s, label: `${minVal} pcs`, minQty: minVal } : s
      );
      return {
        ...prev,
        min_pcs: String(minVal),
        pack_qty: String(minVal),
        pack_label: `for ${minVal} pcs`,
        base_rate: String(baseRate),
        price: String(baseRate * minVal),
        bulk_slabs: buildCalculatedSlabs(baseRate, updatedSlabs),
      };
    });
  };

  const handleComboTotalPriceChange = (rawTotal) => {
    const totalVal = Math.max(1, Number(rawTotal || 1));
    setComboForm((prev) => {
      const minVal = Math.max(2, Number(prev.min_pcs || 2));
      const derivedBaseRate = Math.max(1, Math.round(totalVal / minVal));
      return {
        ...prev,
        price: rawTotal,
        base_rate: String(derivedBaseRate),
        bulk_slabs: buildCalculatedSlabs(derivedBaseRate, prev.bulk_slabs),
      };
    });
  };

  const handleResetAutoSlabs = () => {
    setComboForm((prev) => {
      const minVal = Math.max(2, Number(prev.min_pcs || 2));
      const baseRate = Math.max(1, Number(prev.base_rate || prev.bulk_slabs?.[0]?.rate || 1));
      return {
        ...prev,
        base_rate: String(baseRate),
        price: String(baseRate * minVal),
        bulk_slabs: buildCalculatedSlabs(baseRate, prev.bulk_slabs, true),
      };
    });
  };

  const readFileAsDataUrl = async (file, onDone) => {
    const url = await readSingleFileAsDataUrl(file);
    if (url) onDone(url);
  };

  const persistCreatedItem = async (payload, successPrefix) => {
    const data = await createAdminProduct(payload, adminToken.trim());
    const created = data.product || { id: `prod-${Date.now()}`, ...payload };
    const finalImages =
      Array.isArray(created.images) && created.images.length > 0
        ? created.images
        : payload.images || [];
    const finalCreated = {
      ...created,
      image: created.image || finalImages[0] || "",
      images: finalImages,
    };

    setProducts((prev) => [finalCreated, ...prev]);

    if (finalImages.length > 0) {
      const existingCache = getCachedAdminPhotos().filter(
        (item) => String(item.id) !== String(finalCreated.id)
      );
      setCachedAdminPhotos([finalCreated, ...existingCache]);
    }

    notify(`${successPrefix} "${finalCreated.name}" — live on Home.`);
  };

  const handleAddSingleProduct = async (e) => {
    e.preventDefault();
    const price = Number(singleForm.price);
    const mrpVal = singleForm.mrp ? Number(singleForm.mrp) : null;
    const stock = Math.max(0, Number(singleForm.stock === "" ? 0 : singleForm.stock));
    const categoryVal = String(singleForm.category || "").trim().toUpperCase();

    if (!singleForm.name.trim() || !categoryVal || Number.isNaN(price) || price <= 0) {
      notify("Enter single T-shirt name, category, and valid price.");
      return;
    }

    const updatedCats = saveCategories([...categories, categoryVal]);
    setCategories(updatedCats);

    const gallery = [...singleForm.images];
    const payload = {
      name: singleForm.name.trim(),
      category: categoryVal,
      price,
      mrp: mrpVal && mrpVal > price ? mrpVal : null,
      stock,
      image: gallery[0] || "",
      images: gallery,
      description: singleForm.description.trim(),
      is_combo: false,
      pack_qty: 1,
      pack_label: "",
    };

    try {
      await persistCreatedItem(payload, "Saved Single Item");
      setSingleForm({ ...EMPTY_SINGLE_PRODUCT, category: categoryVal });
      if (singleImageRef.current) singleImageRef.current.value = "";
    } catch (err) {
      notify(err.message || "Error adding single catalogue item.");
    }
  };

  const handleAddComboPack = async (e) => {
    e.preventDefault();
    const minPcs = Math.max(2, Number(comboForm.min_pcs || comboForm.pack_qty || 2));
    const computedDefaultPrice = Number(comboForm.bulk_slabs?.[0]?.rate || 1) * minPcs;
    const price = Number(comboForm.price || computedDefaultPrice);
    const mrpVal = comboForm.mrp ? Number(comboForm.mrp) : null;
    const stock = Math.max(0, Number(comboForm.stock === "" ? 0 : comboForm.stock));
    const packLabel = comboForm.pack_label.trim() || `for ${minPcs} pcs`;
    const comboCategory = String(comboForm.category || "COMBO").trim().toUpperCase() || "COMBO";

    if (!comboForm.name.trim() || Number.isNaN(price) || price <= 0) {
      notify("Enter combo pack name and valid price.");
      return;
    }

    if (comboCategory !== "COMBO") {
      setCategories((prev) => saveCategories([...prev, comboCategory]));
    }

    const gallery = [...comboForm.images];
    const payload = {
      name: comboForm.name.trim(),
      category: comboCategory,
      price,
      mrp: mrpVal && mrpVal > price ? mrpVal : null,
      stock,
      image: gallery[0] || "",
      images: gallery,
      description: comboForm.description.trim() || "Combo Pack · Team & Logo Print",
      is_combo: true,
      pack_qty: minPcs,
      pack_label: packLabel,
      min_pcs: minPcs,
      bulk_slabs: comboForm.bulk_slabs,
      colors: comboForm.colors.length > 0 ? comboForm.colors : [...ALL_COLORS],
      sizes: comboForm.sizes.length > 0 ? comboForm.sizes : [...ALL_SIZES],
      logo_positions:
        comboForm.logo_positions.length > 0
          ? comboForm.logo_positions
          : [...ALL_LOGO_POSITIONS],
      allow_logo_upload: Boolean(comboForm.allow_logo_upload),
      allow_custom_text: Boolean(comboForm.allow_custom_text),
      allow_print_notes: Boolean(comboForm.allow_print_notes),
    };

    try {
      await persistCreatedItem(payload, "Saved Combo Pack");
      setComboForm(createInitialComboForm());
      if (comboImageRef.current) comboImageRef.current.value = "";
    } catch (err) {
      notify(err.message || "Error adding combo pack.");
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      await deleteAdminProduct(id, adminToken.trim());
      setProducts((prev) => prev.filter((p) => (p.id ?? p._id) !== id));
      const updatedCache = getCachedAdminPhotos().filter((item) => (item.id ?? item._id) !== id);
      setCachedAdminPhotos(updatedCache);
      notify("Deleted from catalogue.");
    } catch (err) {
      notify(err.message || "Error deleting product.");
    }
  };

  const handleStatusUpdate = async (orderId, nextStatus) => {
    try {
      const data = await updateAdminOrderStatus(orderId, nextStatus, adminToken.trim());
      const updatedOrder = data.order;
      setOrders((prev) =>
        prev.map((o) => {
          const oid = o.id ?? o.order_id;
          return oid === orderId ? updatedOrder || { ...o, status: nextStatus } : o;
        })
      );
      notify(`Order #${orderId} → ${nextStatus}`);
    } catch (err) {
      notify(err.message || "Error updating status.");
    }
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    const amount = Number(orderForm.amount);
    const qty = Math.max(1, Number(orderForm.qty || 1));
    if (!orderForm.customerName.trim() || Number.isNaN(amount) || amount <= 0) {
      notify("Enter customer name and valid amount.");
      return;
    }

    const paymentMethod = orderForm.paymentMethod === "COD" ? "COD" : "Prepaid";
    const payload = {
      customer_name: orderForm.customerName.trim(),
      customer_contact: orderForm.customerContact.trim(),
      customer_email: orderForm.customerEmail.trim(),
      delivery_address: orderForm.deliveryAddress.trim(),
      amount,
      status: orderForm.status,
      payment_id: paymentMethod === "COD" ? "cod" : "manual_entry",
      payment_method: paymentMethod,
      items: [
        {
          cartKey: `ord-item-${Date.now()}`,
          name: orderForm.itemName.trim(),
          qty,
          isCustom: Boolean(orderForm.designName || orderForm.image),
          designName: orderForm.designName.trim(),
          printPlacement: orderForm.printPlacement.trim(),
          image: orderForm.image.trim(),
        },
      ],
    };

    try {
      const data = await createAdminOrder(payload, adminToken.trim());
      const created = data.order || { id: `ORD-${Date.now()}`, ...payload };
      setOrders((prev) => [created, ...prev]);
      setOrderForm(EMPTY_ORDER);
      if (orderImageRef.current) orderImageRef.current.value = "";
      setShowAddOrder(false);
      notify(`Order #${created.id} (${paymentMethod}) created.`);
    } catch (err) {
      notify(err.message || "Error creating order.");
    }
  };

  const singleItems = useMemo(() => products.filter((p) => !isComboItem(p)), [products]);
  const comboItems = useMemo(() => products.filter((p) => isComboItem(p)), [products]);

  const summary = useMemo(() => {
    const revenue = orders.reduce(
      (sum, o) => sum + (Number(o.amount ?? o.total_amount ?? 0) || 0),
      0
    );
    const activeOrders = orders.filter(
      (o) => (o.status || "Pending").toLowerCase() !== "cancelled"
    ).length;
    const inStock = products.filter((p) => Number(p.stock || 0) > 0).length;

    return {
      totalOrders: orders.length,
      activeOrders,
      inStock,
      totalProducts: products.length,
      revenue,
    };
  }, [orders, products]);

  const visibleOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o, idx) => {
      const st = o.status || "Pending";
      if (statusFilter !== "ALL" && st.toLowerCase() !== statusFilter.toLowerCase()) {
        return false;
      }
      if (!q) return true;
      const cust = getCustomerInfo(o);
      const idStr = String(o.id ?? o.order_id ?? idx).toLowerCase();
      const srIdStr = String(o.shiprocket_order_id ?? "").toLowerCase();
      const awbStr = String(o.awb_code ?? "").toLowerCase();
      return (
        idStr.includes(q) ||
        srIdStr.includes(q) ||
        awbStr.includes(q) ||
        cust.name.toLowerCase().includes(q) ||
        cust.contact.toLowerCase().includes(q) ||
        cust.email.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, search]);

  if (!unlocked) {
    return (
      <section className="erp-shell">
        <style>{ERP_STYLES}</style>
        <div className="erp-auth-box">
          <div className="erp-sub" style={{ color: "#946b27", fontWeight: 700, letterSpacing: "0.08em" }}>
            STYLE BHARAT ERP
          </div>
          <h1 className="erp-title" style={{ marginTop: "4px", fontSize: "19px" }}>
            Admin Sign In
          </h1>
          <p className="erp-sub" style={{ marginTop: "4px" }}>
            Enter your admin access token to manage orders, catalogue &amp; shipments.
          </p>
          <form onSubmit={handleUnlock} className="erp-stack" style={{ marginTop: "14px" }}>
            <input
              type="password"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="Access token"
              required
              style={{ height: "34px", padding: "0 10px", borderRadius: "7px", border: "1px solid #cbd5e1" }}
            />
            {authError && <span style={{ color: "#b91c1c", fontSize: "12px" }}>{authError}</span>}
            <div className="erp-actions">
              <button type="submit" className="erp-btn erp-btn-primary">
                Unlock Console →
              </button>
              {onGoHome && (
                <button type="button" className="erp-btn" onClick={onGoHome}>
                  Storefront
                </button>
              )}
            </div>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="erp-shell">
      <style>{ERP_STYLES}</style>
      <div className="erp-wrap">
        <header className="erp-topbar">
          <div className="erp-brand-row">
            <div className="erp-brand-mark">BS</div>
            <div>
              <h1 className="erp-title">Style Bharat· ERP Workbench</h1>
              <div className="erp-sub">Orders · Shiprocket COD &amp; Tracking · Catalogue</div>
            </div>
          </div>

          <div className="erp-actions">
            <button
              type="button"
              className="erp-btn"
              onClick={() => syncWithApi(adminToken)}
              disabled={syncing}
            >
              {syncing ? "Syncing..." : "↻ Sync DB"}
            </button>
            <button type="button" className="erp-btn" onClick={handleLock}>
              Lock
            </button>
            {onGoHome && (
              <button type="button" className="erp-btn erp-btn-primary" onClick={onGoHome}>
                Storefront →
              </button>
            )}
          </div>
        </header>

        <div className="erp-nav-strip">
          <nav className="erp-tabs" aria-label="ERP modules">
            <button
              type="button"
              className={`erp-tab ${view === "orders" ? "is-active" : ""}`}
              onClick={() => setView("orders")}
            >
              Orders ({orders.length})
            </button>
            <button
              type="button"
              className={`erp-tab ${view === "catalogue" ? "is-active" : ""}`}
              onClick={() => setView("catalogue")}
            >
              Catalogue ({singleItems.length}) &amp; Combos ({comboItems.length})
            </button>
            <button
              type="button"
              className={`erp-tab ${view === "overview" ? "is-active" : ""}`}
              onClick={() => setView("overview")}
            >
              Summary
            </button>
          </nav>

          {view === "orders" && (
            <button
              type="button"
              className="erp-btn erp-btn-primary erp-btn-sm"
              onClick={() => setShowAddOrder((v) => !v)}
            >
              {showAddOrder ? "✕ Close Entry" : "+ New Order"}
            </button>
          )}
        </div>

        {toast && (
          <div className="erp-toast" role="status">
            <span>{toast}</span>
            <button type="button" onClick={() => setToast("")} aria-label="Dismiss">
              ✕
            </button>
          </div>
        )}

        <div className="erp-kpis">
          <div className="erp-kpi">
            <span>Total Orders</span>
            <strong>{summary.totalOrders}</strong>
          </div>
          <div className="erp-kpi">
            <span>Active Orders</span>
            <strong>{summary.activeOrders}</strong>
          </div>
          <div className="erp-kpi">
            <span>Catalogue Stock</span>
            <strong>
              {summary.inStock}/{summary.totalProducts}
            </strong>
          </div>
          <div className="erp-kpi is-gold">
            <span>Gross Value</span>
            <strong>{formatINR(summary.revenue)}</strong>
          </div>
        </div>

        {view === "overview" && (
          <div className="erp-grid-2">
            <div className="erp-card erp-stack">
              <div style={{ fontWeight: 700, fontSize: "14px" }}>Orders &amp; COD Dispatch</div>
              <p className="erp-sub" style={{ margin: 0 }}>
                Create COD/Prepaid orders, generate Shiprocket shipments, and inspect live AWB tracking.
              </p>
              <div>
                <button type="button" className="erp-btn erp-btn-primary" onClick={() => setView("orders")}>
                  Open Orders →
                </button>
              </div>
            </div>

            <div className="erp-card erp-stack">
              <div style={{ fontWeight: 700, fontSize: "14px" }}>Single &amp; Combo Catalogue</div>
              <p className="erp-sub" style={{ margin: 0 }}>
                Manage single tees, bulk slab rates, sizes, colours, and product photos.
              </p>
              <div>
                <button type="button" className="erp-btn erp-btn-primary" onClick={() => setView("catalogue")}>
                  Open Catalogue →
                </button>
              </div>
            </div>
          </div>
        )}

        {view === "catalogue" && (
          <div className="erp-stack">
            <div className="erp-chips">
              {[
                { key: "BOTH", label: "Both Forms" },
                { key: "SINGLE", label: `Single (${singleItems.length})` },
                { key: "COMBO", label: `Combos (${comboItems.length})` },
              ].map((m) => (
                <button
                  key={m.key}
                  type="button"
                  className={`erp-chip ${catalogueAddMode === m.key ? "is-active" : ""}`}
                  onClick={() => setCatalogueAddMode(m.key)}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="erp-grid-2">
              {(catalogueAddMode === "BOTH" || catalogueAddMode === "SINGLE") && (
                <form className="erp-card erp-stack" onSubmit={handleAddSingleProduct}>
                  <div style={{ fontWeight: 700, fontSize: "14px" }}>Add Single Tee</div>
                  <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px", fontWeight: 600 }}>
                    <span>Title</span>
                    <input
                      value={singleForm.name}
                      onChange={(e) => setSingleForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Product title"
                      required
                      style={{ height: "32px", padding: "0 9px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                    />
                  </label>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "8px" }}>
                    <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px", fontWeight: 600 }}>
                      <span>Category</span>
                      <CategorySelectWithAdd
                        value={singleForm.category}
                        onChange={(cat) => setSingleForm((p) => ({ ...p, category: cat }))}
                        categories={categories}
                        onAddCategory={handleAddCategory}
                      />
                    </label>
                    <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px", fontWeight: 600 }}>
                      <span>Price (₹)</span>
                      <input
                        type="number"
                        min="1"
                        value={singleForm.price}
                        onChange={(e) => setSingleForm((p) => ({ ...p, price: e.target.value }))}
                        placeholder="Price"
                        required
                        style={{ height: "32px", padding: "0 9px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                      />
                    </label>
                    <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px", fontWeight: 600 }}>
                      <span>Stock (Manual)</span>
                      <input
                        type="number"
                        min="0"
                        value={singleForm.stock}
                        onChange={(e) => setSingleForm((p) => ({ ...p, stock: e.target.value }))}
                        placeholder="Enter stock qty"
                        style={{ height: "32px", padding: "0 9px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                      />
                    </label>
                  </div>

                  <PhotoGalleryPicker
                    inputRef={singleImageRef}
                    images={singleForm.images}
                    onFilesSelected={(files) => appendFilesToForm(files, setSingleForm)}
                    onRemoveAt={(idx) => removeDraftPhotoFromForm(setSingleForm, idx)}
                    onClearAll={() => {
                      setSingleForm((p) => ({ ...p, images: [] }));
                      if (singleImageRef.current) singleImageRef.current.value = "";
                    }}
                  />

                  <button type="submit" className="erp-btn erp-btn-primary">
                    + Save Single Item
                  </button>
                </form>
              )}

              {(catalogueAddMode === "BOTH" || catalogueAddMode === "COMBO") && (
                <form className="erp-card erp-stack" onSubmit={handleAddComboPack}>
                  <div style={{ fontWeight: 700, fontSize: "14px" }}>Add Combo Pack</div>
                  <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px", fontWeight: 600 }}>
                    <span>Combo Title</span>
                    <input
                      value={comboForm.name}
                      onChange={(e) => setComboForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Combo title"
                      required
                      style={{ height: "32px", padding: "0 9px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                    />
                  </label>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "8px" }}>
                    <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px", fontWeight: 600 }}>
                      <span>Category</span>
                      <CategorySelectWithAdd
                        value={comboForm.category}
                        onChange={(cat) => setComboForm((p) => ({ ...p, category: cat }))}
                        categories={categories}
                        onAddCategory={handleAddCategory}
                      />
                    </label>
                    <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px", fontWeight: 600 }}>
                      <span>Min Pcs</span>
                      <input
                        type="number"
                        min="2"
                        value={comboForm.min_pcs}
                        onChange={(e) => handleComboMinPcsChange(e.target.value)}
                        style={{ height: "32px", padding: "0 9px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                      />
                    </label>
                    <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px", fontWeight: 600 }}>
                      <span>Total (₹)</span>
                      <input
                        type="number"
                        min="1"
                        value={comboForm.price}
                        onChange={(e) => handleComboTotalPriceChange(e.target.value)}
                        required
                        style={{ height: "32px", padding: "0 9px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                      />
                    </label>
                    <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px", fontWeight: 600 }}>
                      <span>Stock (Manual)</span>
                      <input
                        type="number"
                        min="0"
                        value={comboForm.stock}
                        onChange={(e) => setComboForm((p) => ({ ...p, stock: e.target.value }))}
                        placeholder="Enter stock qty"
                        style={{ height: "32px", padding: "0 9px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                      />
                    </label>
                  </div>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
                    {ALL_COLORS.slice(0, 6).map((col) => {
                      const active = comboForm.colors.includes(col);
                      return (
                        <button
                          key={col}
                          type="button"
                          onClick={() => toggleArrayValue("colors", col)}
                          className={`erp-chip ${active ? "is-active" : ""}`}
                        >
                          {col}
                        </button>
                      );
                    })}
                    <button type="button" onClick={handleResetAutoSlabs} className="erp-btn erp-btn-sm">
                      ↻ Slabs
                    </button>
                  </div>

                  <PhotoGalleryPicker
                    inputRef={comboImageRef}
                    images={comboForm.images}
                    onFilesSelected={(files) => appendFilesToForm(files, setComboForm)}
                    onRemoveAt={(idx) => removeDraftPhotoFromForm(setComboForm, idx)}
                    onClearAll={() => {
                      setComboForm((p) => ({ ...p, images: [] }));
                      if (comboImageRef.current) comboImageRef.current.value = "";
                    }}
                  />

                  <button type="submit" className="erp-btn erp-btn-primary">
                    + Save Combo Pack
                  </button>
                </form>
              )}
            </div>

            <div className="erp-grid-2">
              <div className="erp-card erp-stack">
                <div style={{ fontWeight: 700, fontSize: "13px" }}>Single Items ({singleItems.length})</div>
                {singleItems.length === 0 ? (
                  <div className="erp-sub">No single items yet.</div>
                ) : (
                  singleItems.map((prod, idx) => {
                    const pid = prod.id ?? prod._id ?? `s-${idx}`;
                    const imgs = normalizeImages(prod);
                    return (
                      <div
                        key={pid}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "8px",
                          padding: "7px 9px",
                          border: "1px solid #e2e8f0",
                          borderRadius: "7px",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          {imgs[0] ? (
                            <img src={imgs[0]} alt={prod.name} className="erp-thumb" />
                          ) : (
                            <div className="erp-thumb-badge">TEE</div>
                          )}
                          <div>
                            <div style={{ fontWeight: 600 }}>{prod.name}</div>
                            <div className="erp-sub">
                              {prod.category} · {formatINR(prod.price)} · Stock: {prod.stock ?? 0}
                            </div>
                          </div>
                        </div>
                        <button type="button" className="erp-btn erp-btn-sm" onClick={() => handleDeleteProduct(pid)}>
                          Delete
                        </button>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="erp-card erp-stack">
                <div style={{ fontWeight: 700, fontSize: "13px" }}>Combo Packs ({comboItems.length})</div>
                {comboItems.length === 0 ? (
                  <div className="erp-sub">No combo packs yet.</div>
                ) : (
                  comboItems.map((prod, idx) => {
                    const pid = prod.id ?? prod._id ?? `c-${idx}`;
                    const imgs = normalizeImages(prod);
                    return (
                      <div
                        key={pid}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "8px",
                          padding: "7px 9px",
                          border: "1px solid #e2e8f0",
                          borderRadius: "7px",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          {imgs[0] ? (
                            <img src={imgs[0]} alt={prod.name} className="erp-thumb" />
                          ) : (
                            <div className="erp-thumb-badge">COMBO</div>
                          )}
                          <div>
                            <div style={{ fontWeight: 600 }}>{prod.name}</div>
                            <div className="erp-sub">
                              {prod.category} · {formatINR(prod.price)} · Stock: {prod.stock ?? 0}
                            </div>
                          </div>
                        </div>
                        <button type="button" className="erp-btn erp-btn-sm" onClick={() => handleDeleteProduct(pid)}>
                          Delete
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {view === "orders" && (
          <div className="erp-card erp-stack">
            {showAddOrder && (
              <form
                onSubmit={handleCreateOrder}
                className="erp-stack"
                style={{
                  background: "#f8fafc",
                  border: "1px solid #cbd5e1",
                  borderRadius: "8px",
                  padding: "12px",
                }}
              >
                <div style={{ fontWeight: 700, fontSize: "13px" }}>Create Manual Order</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "8px" }}>
                  <input
                    value={orderForm.customerName}
                    onChange={(e) => setOrderForm((o) => ({ ...o, customerName: e.target.value }))}
                    placeholder="Customer name"
                    required
                    style={{ height: "32px", padding: "0 9px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                  />
                  <input
                    value={orderForm.customerContact}
                    onChange={(e) => setOrderForm((o) => ({ ...o, customerContact: e.target.value }))}
                    placeholder="10-digit mobile"
                    maxLength={10}
                    style={{ height: "32px", padding: "0 9px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                  />
                  <input
                    value={orderForm.deliveryAddress}
                    onChange={(e) => setOrderForm((o) => ({ ...o, deliveryAddress: e.target.value }))}
                    placeholder="Delivery address & pin"
                    style={{ height: "32px", padding: "0 9px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                  />
                  <input
                    type="number"
                    min="1"
                    value={orderForm.amount}
                    onChange={(e) => setOrderForm((o) => ({ ...o, amount: e.target.value }))}
                    placeholder="Amount ₹"
                    required
                    style={{ height: "32px", padding: "0 9px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                  />
                  <select
                    value={orderForm.paymentMethod}
                    onChange={(e) => setOrderForm((o) => ({ ...o, paymentMethod: e.target.value }))}
                    style={{ height: "32px", padding: "0 8px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                  >
                    <option value="COD">COD</option>
                    <option value="Prepaid">Prepaid</option>
                  </select>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "8px" }}>
                  <input
                    value={orderForm.itemName}
                    onChange={(e) => setOrderForm((o) => ({ ...o, itemName: e.target.value }))}
                    placeholder="Item description"
                    required
                    style={{ height: "32px", padding: "0 9px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                  />
                  <input
                    type="file"
                    ref={orderImageRef}
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) =>
                      readFileAsDataUrl(e.target.files?.[0], (url) =>
                        setOrderForm((o) => ({ ...o, image: url }))
                      )
                    }
                  />
                  <button type="submit" className="erp-btn erp-btn-primary">
                    Save Order
                  </button>
                </div>
              </form>
            )}

            <div className="erp-toolbar">
              <div className="erp-chips">
                {["ALL", ...STATUSES].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`erp-chip ${statusFilter === st ? "is-active" : ""}`}
                    onClick={() => setStatusFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <input
                type="search"
                className="erp-search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Order ID, SR ID, AWB, name, phone..."
              />
            </div>

            {visibleOrders.length === 0 ? (
              <div className="erp-sub">No matching orders.</div>
            ) : (
              visibleOrders.map((order, idx) => {
                const oid = order.id ?? order.order_id ?? `ORD-${idx + 1}`;
                const st = order.status || "Pending";
                const payMethod = getPaymentMethodLabel(order);
                const items = Array.isArray(order.items) ? order.items : [];
                const cust = getCustomerInfo(order);
                const hasShipment = Boolean(
                  order.shiprocket_order_id || order.shipment_id || order.awb_code
                );
                const trackState = trackingByOrder[oid];

                return (
                  <article className="erp-order-card" key={oid}>
                    <div className="erp-order-head">
                      <div style={{ flex: 1, minWidth: "250px" }}>
                        <div className="erp-order-meta">
                          <span className="erp-oid">#{oid}</span>
                          <span className={`erp-pill ${statusClass(st)}`}>{st}</span>
                          <span
                            className={`erp-pay-badge ${
                              payMethod === "COD" ? "erp-pay-cod" : "erp-pay-prepaid"
                            }`}
                          >
                            {payMethod}
                          </span>
                          {order.payment_id && (
                            <span className="erp-sub">Ref: {order.payment_id}</span>
                          )}
                        </div>

                        <div style={{ fontSize: "14px", fontWeight: 700, marginTop: "4px" }}>
                          {cust.name}
                        </div>

                        <div className="erp-customer-strip" style={{ marginTop: "6px" }}>
                          <span><strong>Mobile:</strong> {cust.contact || "—"}</span>
                          <span><strong>Email:</strong> {cust.email || "—"}</span>
                          <span><strong>Address:</strong> {cust.address || "—"}</span>
                        </div>
                      </div>

                      <div className="erp-right-cluster">
                        <div className="erp-amount">
                          {formatINR(order.amount ?? order.total_amount ?? 0)}
                        </div>
                        <div className="erp-right-btns">
                          <button
                            type="button"
                            className="erp-btn erp-btn-sm"
                            onClick={() => {
                              setSelectedPoOrder(order);
                              setSelectedPoFallbackId(oid);
                            }}
                          >
                            Generate PO
                          </button>
                          <select
                            aria-label={`Status for order ${oid}`}
                            className="erp-select-sm"
                            value={st}
                            onChange={(e) => handleStatusUpdate(oid, e.target.value)}
                          >
                            {STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className={`erp-sr-box ${hasShipment ? "is-linked" : ""}`}>
                      <div className="erp-sr-top">
                        <div className="erp-sr-ids">
                          <strong style={{ fontSize: "11px", textTransform: "uppercase", color: hasShipment ? "#166534" : "#946b27" }}>
                            Shiprocket ({payMethod})
                          </strong>
                          {hasShipment ? (
                            <>
                              {order.shiprocket_order_id && (
                                <span>SR Order: <strong>{order.shiprocket_order_id}</strong></span>
                              )}
                              {order.shipment_id && (
                                <span>Shipment: <strong>{order.shipment_id}</strong></span>
                              )}
                              <span>
                                AWB: <strong>{order.awb_code || "Pending courier"}</strong>
                              </span>
                            </>
                          ) : (
                            <span className="erp-sub">
                              {order.shiprocket_error
                                ? `Not synced: ${order.shiprocket_error}`
                                : "Shipment not created yet."}
                            </span>
                          )}
                        </div>

                        <div style={{ display: "flex", gap: "6px" }}>
                          {hasShipment ? (
                            <button
                              type="button"
                              className="erp-btn erp-btn-gold erp-btn-sm"
                              disabled={trackingOrderId === oid}
                              onClick={() => handleTrackShipment(oid)}
                            >
                              {trackingOrderId === oid
                                ? "Tracking..."
                                : trackState?.open
                                ? "Hide Tracking"
                                : "Track Shipment"}
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="erp-btn erp-btn-primary erp-btn-sm"
                              disabled={shippingOrderId === oid}
                              onClick={() => handleShipViaShiprocket(order)}
                            >
                              {shippingOrderId === oid ? "Shipping..." : "Ship via Shiprocket"}
                            </button>
                          )}
                        </div>
                      </div>

                      {trackState?.open && (
                        <div className="erp-track-drawer">
                          {trackState.error ? (
                            <div style={{ color: "#991b1b" }}>
                              Tracking error: {trackState.error}
                            </div>
                          ) : (
                            trackState.summary && (
                              <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                                <div>
                                  <strong>Status:</strong> {trackState.summary.currentStatus}
                                  {trackState.summary.isMock ? " (Mock)" : ""}
                                  {trackState.summary.currentLocation
                                    ? ` · Location: ${trackState.summary.currentLocation}`
                                    : ""}
                                  {trackState.summary.courierName
                                    ? ` · Courier: ${trackState.summary.courierName}`
                                    : ""}
                                  {trackState.summary.edd ? ` · EDD: ${trackState.summary.edd}` : ""}
                                </div>
                                {trackState.summary.activities.length > 0 && (
                                  <ul style={{ margin: "3px 0 0 16px", padding: 0 }}>
                                    {trackState.summary.activities.slice(0, 4).map((act, aIdx) => (
                                      <li key={aIdx}>
                                        {[act.date || act.timestamp, act.activity || act.status, act.location]
                                          .filter(Boolean)
                                          .join(" · ")}
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            )
                          )}
                        </div>
                      )}
                    </div>

                    {items.length > 0 && (
                      <div className="erp-items-bar">
                        {items.map((it, i) => {
                          const src =
                            it.image ||
                            it.customDesign?.previewUrl ||
                            it.preview ||
                            it.design_url;
                          const artName = it.designName || it.customDesign?.fileName || "";
                          const spotName = it.printPlacement || it.placement || "";
                          return (
                            <div className="erp-item-chip" key={it.cartKey || i}>
                              {hasImageSrc(src) ? (
                                <img src={src} alt={it.name} className="erp-thumb" />
                              ) : (
                                <div className="erp-thumb-badge">{artName ? "ART" : "TEE"}</div>
                              )}
                              <div>
                                <strong>{it.name}</strong> × {it.qty || 1}
                                {(artName || spotName) && (
                                  <div className="erp-sub">
                                    {[artName, spotName].filter(Boolean).join(" · ")}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>
        )}
      </div>

      <PurchaseOrderModal
        order={selectedPoOrder}
        fallbackId={selectedPoFallbackId}
        onClose={() => {
          setSelectedPoOrder(null);
          setSelectedPoFallbackId("");
        }}
      />
    </section>
  );
}

export default AdminPage;