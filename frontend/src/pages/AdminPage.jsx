import { useEffect, useMemo, useRef, useState } from "react";
import {
  createAdminOrder,
  createAdminProduct,
  deleteAdminProduct,
  fetchAdminOrders,
  fetchAdminProducts,
  updateAdminOrderStatus,
} from "../api/client";

const TOKEN_KEY = "bharat_style_admin_token_v1";
const ADMIN_MEDIA_KEY = "stylebharat_admin_media_v1";
const MEDIA_UPDATED_EVENT = "stylebharat:media-updated";
const MERCHANT_UPI_ID = "stylebharat@upi";
const MERCHANT_NAME = "STYLEBHARAT";
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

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

function createInitialComboForm() {
  const defaultMinPcs = 2;
  const defaultBaseRate = 761;
  const slabs = buildCalculatedSlabs(defaultBaseRate, INITIAL_SLAB_CONFIG);
  return {
    name: "",
    base_rate: String(defaultBaseRate),
    price: String(defaultBaseRate * defaultMinPcs),
    mrp: "1620",
    stock: "15",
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
  category: "MEN",
  price: "",
  mrp: "",
  stock: "20",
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
    (Array.isArray(apiList) ? apiList : []).map((p) => String(p?.id ?? p?._id ?? ""))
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
            @page {
              size: A4 portrait;
              margin: 14mm;
            }
            * {
              box-sizing: border-box;
            }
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
              setTimeout(function () {
                window.print();
              }, 250);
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
        background: "rgba(24, 20, 15, 0.65)",
        backdropFilter: "blur(3px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: "18px",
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
          boxShadow: "0 24px 60px rgba(0, 0, 0, 0.35)",
          maxHeight: "92vh",
          overflowY: "auto",
          padding: "24px",
        }}
      >
        <div
          id="stylebharat-po-slip"
          style={{
            background: "#fffdf9",
            color: "#1e1b18",
          }}
        >
          <div
            style={{
              height: "4px",
              background: "linear-gradient(90deg, #946b27, #c89d54, #946b27)",
              borderRadius: "2px",
              marginBottom: "20px",
            }}
          />

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              flexWrap: "wrap",
              gap: "16px",
              paddingBottom: "18px",
              borderBottom: "1px solid #e7decb",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: "26px",
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  color: "#1e1b18",
                  lineHeight: 1.1,
                }}
              >
                STYLEBHARAT
              </div>
              <div
                style={{
                  fontSize: "11px",
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: "#946b27",
                  fontWeight: 700,
                  marginTop: "6px",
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
                padding: "12px 16px",
                minWidth: "230px",
                fontSize: "13px",
                lineHeight: 1.65,
              }}
            >
              <div>
                <span style={{ color: "#6e655a" }}>PO No: </span>
                <strong style={{ color: "#1e1b18" }}>{poNumber}</strong>
              </div>
              <div>
                <span style={{ color: "#6e655a" }}>Order ID: </span>
                <strong>#{orderId}</strong>
              </div>
              <div>
                <span style={{ color: "#6e655a" }}>Issue Date: </span>
                <strong>{orderDate}</strong>
              </div>
              {(order.shiprocket_order_id ||
                order.shipment_id ||
                order.awb_code) && (
                <div
                  style={{
                    marginTop: "6px",
                    paddingTop: "6px",
                    borderTop: "1px dashed #dfd5c3",
                    fontSize: "12px",
                  }}
                >
                  {order.shiprocket_order_id && (
                    <div>
                      <span style={{ color: "#6e655a" }}>SR Order: </span>
                      <strong>{order.shiprocket_order_id}</strong>
                    </div>
                  )}
                  {order.shipment_id && (
                    <div>
                      <span style={{ color: "#6e655a" }}>Shipment ID: </span>
                      <strong>{order.shipment_id}</strong>
                    </div>
                  )}
                  {order.awb_code && (
                    <div>
                      <span style={{ color: "#6e655a" }}>AWB: </span>
                      <strong>{order.awb_code}</strong>
                    </div>
                  )}
                </div>
              )}
              <div style={{ marginTop: "4px" }}>
                <span
                  style={{
                    display: "inline-block",
                    padding: "2px 10px",
                    borderRadius: "999px",
                    fontSize: "11px",
                    fontWeight: 700,
                    letterSpacing: "0.04em",
                    background: "#f3ead8",
                    color: "#7c5618",
                    border: "1px solid #dec696",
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
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: "16px",
              marginTop: "20px",
              marginBottom: "22px",
            }}
          >
            <div
              style={{
                background: "#faf6ee",
                border: "1px solid #e7decb",
                borderLeft: "3px solid #946b27",
                borderRadius: "8px",
                padding: "14px 16px",
                fontSize: "13px",
                lineHeight: 1.6,
              }}
            >
              <div
                style={{
                  fontSize: "10px",
                  fontWeight: 700,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  color: "#946b27",
                  marginBottom: "6px",
                }}
              >
                Issued By
              </div>
              <div style={{ fontSize: "15px", fontWeight: 700 }}>
                StyleBharat Studio
              </div>
              <div style={{ color: "#575046" }}>
                Custom Printed Apparel &amp; Merch Operations
              </div>
              {order.payment_id && (
                <div
                  style={{
                    marginTop: "8px",
                    paddingTop: "8px",
                    borderTop: "1px dashed #dfd5c3",
                    fontSize: "12px",
                    color: "#3b352d",
                  }}
                >
                  <strong>Payment Ref:</strong> {order.payment_id}
                </div>
              )}
            </div>

            <div
              style={{
                background: "#faf6ee",
                border: "1px solid #e7decb",
                borderLeft: "3px solid #1e1b18",
                borderRadius: "8px",
                padding: "14px 16px",
                fontSize: "13px",
                lineHeight: 1.6,
              }}
            >
              <div
                style={{
                  fontSize: "10px",
                  fontWeight: 700,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  color: "#6e655a",
                  marginBottom: "6px",
                }}
              >
                Customer &amp; Dispatch Details
              </div>
              <div style={{ fontSize: "15px", fontWeight: 700 }}>
                {customer.name}
              </div>
              {customer.contact && (
                <div style={{ color: "#3b352d" }}>Phone: {customer.contact}</div>
              )}
              {customer.email && (
                <div style={{ color: "#3b352d" }}>Email: {customer.email}</div>
              )}
              {customer.address && (
                <div style={{ color: "#575046", marginTop: "4px" }}>
                  Address: {customer.address}
                </div>
              )}
            </div>
          </div>

          <div
            style={{
              border: "1px solid #e7decb",
              borderRadius: "8px",
              overflow: "hidden",
            }}
          >
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "13px",
              }}
            >
              <thead>
                <tr
                  style={{
                    background: "#1e1b18",
                    color: "#fffdf9",
                  }}
                >
                  <th
                    style={{
                      padding: "11px 14px",
                      textAlign: "left",
                      fontSize: "11px",
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      width: "44px",
                    }}
                  >
                    #
                  </th>
                  <th
                    style={{
                      padding: "11px 14px",
                      textAlign: "left",
                      fontSize: "11px",
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                    }}
                  >
                    Item &amp; Print Specification
                  </th>
                  <th
                    style={{
                      padding: "11px 14px",
                      textAlign: "right",
                      fontSize: "11px",
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      width: "70px",
                    }}
                  >
                    Qty
                  </th>
                  <th
                    style={{
                      padding: "11px 14px",
                      textAlign: "right",
                      fontSize: "11px",
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      width: "110px",
                    }}
                  >
                    Rate
                  </th>
                  <th
                    style={{
                      padding: "11px 14px",
                      textAlign: "right",
                      fontSize: "11px",
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      width: "120px",
                    }}
                  >
                    Amount
                  </th>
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
                    const artLabel =
                      item.designName || item.customDesign?.fileName || "";
                    const spotLabel = item.printPlacement || item.placement || "";

                    return (
                      <tr
                        key={item.cartKey || idx}
                        style={{
                          background: idx % 2 === 1 ? "#faf6ee" : "#fffdf9",
                          borderBottom: "1px solid #ece3d2",
                        }}
                      >
                        <td
                          style={{
                            padding: "12px 14px",
                            color: "#6e655a",
                            fontWeight: 600,
                          }}
                        >
                          {idx + 1}
                        </td>
                        <td style={{ padding: "12px 14px" }}>
                          <div style={{ fontWeight: 700, color: "#1e1b18" }}>
                            {item.name || "Custom Printed T-Shirt"}
                          </div>
                          {(item.isCustom || artLabel || spotLabel) && (
                            <div
                              style={{
                                fontSize: "12px",
                                color: "#6e655a",
                                marginTop: "3px",
                              }}
                            >
                              {artLabel
                                ? `Artwork: ${artLabel}`
                                : "Custom Print"}
                              {spotLabel ? ` · Placement: ${spotLabel}` : ""}
                            </div>
                          )}
                        </td>
                        <td
                          style={{
                            padding: "12px 14px",
                            textAlign: "right",
                            fontWeight: 600,
                          }}
                        >
                          {qty}
                        </td>
                        <td
                          style={{
                            padding: "12px 14px",
                            textAlign: "right",
                            color: "#3b352d",
                          }}
                        >
                          {formatINR(unitPrice)}
                        </td>
                        <td
                          style={{
                            padding: "12px 14px",
                            textAlign: "right",
                            fontWeight: 700,
                            color: "#1e1b18",
                          }}
                        >
                          {formatINR(lineTotal)}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr style={{ background: "#fffdf9" }}>
                    <td style={{ padding: "12px 14px", color: "#6e655a" }}>
                      1
                    </td>
                    <td style={{ padding: "12px 14px", fontWeight: 700 }}>
                      Custom Apparel Order
                    </td>
                    <td style={{ padding: "12px 14px", textAlign: "right" }}>
                      1
                    </td>
                    <td style={{ padding: "12px 14px", textAlign: "right" }}>
                      {formatINR(totalAmount)}
                    </td>
                    <td
                      style={{
                        padding: "12px 14px",
                        textAlign: "right",
                        fontWeight: 700,
                      }}
                    >
                      {formatINR(totalAmount)}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "stretch",
              flexWrap: "wrap",
              gap: "16px",
              marginTop: "18px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "14px",
                background: "#faf6ee",
                border: "1px solid #e7decb",
                borderRadius: "8px",
                padding: "12px 14px",
                flex: "1 1 320px",
              }}
            >
              {!qrError ? (
                <img
                  src={qrImageUrl}
                  alt={`UPI Payment QR for ${poNumber}`}
                  width={116}
                  height={116}
                  onError={() => setQrError(true)}
                  style={{
                    width: "116px",
                    height: "116px",
                    background: "#ffffff",
                    border: "1px solid #dfd5c3",
                    borderRadius: "6px",
                    padding: "4px",
                    flexShrink: 0,
                  }}
                />
              ) : (
                <div
                  style={{
                    width: "116px",
                    height: "116px",
                    background: "#fffdf9",
                    border: "1px dashed #946b27",
                    borderRadius: "6px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    textAlign: "center",
                    fontSize: "11px",
                    padding: "8px",
                    color: "#6e655a",
                    flexShrink: 0,
                  }}
                >
                  Scan / Pay via UPI ID
                </div>
              )}

              <div style={{ fontSize: "12px", lineHeight: 1.55 }}>
                <div
                  style={{
                    fontSize: "10px",
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "#946b27",
                    marginBottom: "4px",
                  }}
                >
                  Scan to Pay via UPI (GPay / PhonePe / Paytm)
                </div>
                <div>
                  <strong>UPI ID:</strong> {MERCHANT_UPI_ID}
                </div>
                <div>
                  <strong>Payable Amount:</strong> {formatINR(totalAmount)}
                </div>
                <div>
                  <strong>Reference:</strong> {poNumber}
                </div>
              </div>
            </div>

            <div
              style={{
                minWidth: "240px",
                background: "#faf6ee",
                border: "1px solid #dec696",
                borderRadius: "8px",
                padding: "14px 18px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "#6e655a",
                }}
              >
                Total PO Value
              </span>
              <span
                style={{
                  fontSize: "20px",
                  fontWeight: 700,
                  color: "#946b27",
                }}
              >
                {formatINR(totalAmount)}
              </span>
            </div>
          </div>

          <div
            style={{
              marginTop: "22px",
              paddingTop: "12px",
              borderTop: "1px solid #e7decb",
              display: "flex",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "8px",
              fontSize: "11px",
              color: "#6e655a",
            }}
          >
            <span>
              StyleBharat · Internal Purchase Order &amp; UPI Payment QR slip.
            </span>
            <span>Document Ref: {poNumber}</span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "12px",
            marginTop: "22px",
            paddingTop: "16px",
            borderTop: "1px solid #ece3d2",
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: "10px 18px",
              borderRadius: "7px",
              border: "1px solid #d6cbb7",
              background: "#ffffff",
              color: "#1e1b18",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleSavePdf}
            style={{
              padding: "10px 20px",
              borderRadius: "7px",
              border: "none",
              background: "#946b27",
              color: "#ffffff",
              fontWeight: 700,
              letterSpacing: "0.03em",
              cursor: "pointer",
            }}
          >
            Save as PDF / Print
          </button>
        </div>
      </div>
    </div>
  );
}

function PhotoGalleryPicker({
  inputRef,
  images = [],
  onFilesSelected,
  onRemoveAt,
  onClearAll,
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        width: "100%",
        minWidth: 0,
        boxSizing: "border-box",
      }}
    >
      <label
        className="adm-field"
        style={{ width: "100%", minWidth: 0, boxSizing: "border-box" }}
      >
        <span>Upload Multiple Photos (Front, Back, Fit — PNG, JPG, WEBP)</span>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => onFilesSelected(e.target.files)}
          style={{ width: "100%", minWidth: 0, boxSizing: "border-box" }}
        />
      </label>

      {images.length > 0 && (
        <div
          className="adm-preview-strip"
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "10px",
            width: "100%",
            minWidth: 0,
            boxSizing: "border-box",
          }}
        >
          {images.map((src, idx) => (
            <div
              key={`${idx}-${src.slice(0, 24)}`}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "4px",
              }}
            >
              <img
                src={src}
                alt={`Angle ${idx + 1}`}
                className="adm-thumb"
              />
              <span style={{ fontSize: "11px" }}>
                {idx === 0 ? "Cover" : `Photo ${idx + 1}`}
              </span>
              <button
                type="button"
                className="adm-del"
                onClick={() => onRemoveAt(idx)}
              >
                ✕
              </button>
            </div>
          ))}
          <button
            type="button"
            className="adm-del"
            onClick={onClearAll}
            style={{ marginLeft: "auto" }}
          >
            Clear All ({images.length})
          </button>
        </div>
      )}
    </div>
  );
}

function AdminPage({ onGoHome }) {
  const [tokenInput, setTokenInput] = useState(
    () =>
      sessionStorage.getItem(TOKEN_KEY) || import.meta.env.VITE_ADMIN_TOKEN || ""
  );
  const [adminToken, setAdminToken] = useState(
    () => sessionStorage.getItem(TOKEN_KEY) || ""
  );
  const [unlocked, setUnlocked] = useState(
    () => Boolean(sessionStorage.getItem(TOKEN_KEY))
  );
  const [authError, setAuthError] = useState("");

  const [view, setView] = useState("overview");
  const [catalogueAddMode, setCatalogueAddMode] = useState("BOTH");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState(() => mergeProductsWithCache([]));

  const [singleForm, setSingleForm] = useState(EMPTY_SINGLE_PRODUCT);
  const [comboForm, setComboForm] = useState(() => createInitialComboForm());
  const [orderForm, setOrderForm] = useState(EMPTY_ORDER);
  const [showAddOrder, setShowAddOrder] = useState(false);

  const [selectedPoOrder, setSelectedPoOrder] = useState(null);
  const [selectedPoFallbackId, setSelectedPoFallbackId] = useState("");

  const [shippingOrderId, setShippingOrderId] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [toast, setToast] = useState("");

  const singleImageRef = useRef(null);
  const comboImageRef = useRef(null);
  const orderImageRef = useRef(null);

  const notify = (msg) => setToast(msg);

  const syncWithApi = async (tok = adminToken) => {
    setSyncing(true);
    try {
      const [ordRes, prodRes] = await Promise.all([
        fetchAdminOrders(tok.trim()),
        fetchAdminProducts(tok.trim()),
      ]);
      const apiOrders = Array.isArray(ordRes) ? ordRes : ordRes.orders || [];
      const apiProducts = Array.isArray(prodRes)
        ? prodRes
        : prodRes.products || [];

      setOrders(apiOrders);
      setProducts(mergeProductsWithCache(apiProducts));
      notify("Synced with PostgreSQL & Home display.");
    } catch (err) {
      const msg = err.message || "Could not sync with backend API.";
      if (
        msg.toLowerCase().includes("401") ||
        msg.toLowerCase().includes("token")
      ) {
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
    setToast("");
  };

  const handleShipViaShiprocket = async (orderId) => {
    setShippingOrderId(orderId);
    try {
      const res = await fetch(`${API_BASE_URL}/api/shiprocket/create-shipment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken.trim()}`,
        },
        body: JSON.stringify({ order_id: orderId }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.detail || "Could not create Shiprocket shipment.");
        return;
      }

      setOrders((prev) =>
        prev.map((o) => {
          const oid = o.id ?? o.order_id;
          if (oid !== orderId) return o;
          return (
            data.order || {
              ...o,
              shiprocket_order_id: data.shiprocket_order_id,
              shipment_id: data.shipment_id,
              awb_code: data.awb_code ?? o.awb_code,
              shiprocket_error: null,
            }
          );
        })
      );
      notify(
        `Shiprocket Order #${data.shiprocket_order_id} created for ${orderId}.`
      );
    } catch {
      notify("Network error while creating Shiprocket shipment.");
    } finally {
      setShippingOrderId("");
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
      reader.onload = () => {
        resolve(typeof reader.result === "string" ? reader.result : "");
      };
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
      return {
        ...prev,
        images: merged,
      };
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
      const exists = current.includes(value);
      const next = exists
        ? current.filter((item) => item !== value)
        : [...current, value];
      return {
        ...prev,
        [fieldName]: next,
      };
    });
  };

  const handleComboMinPcsChange = (rawVal) => {
    const minVal = Math.max(2, Number(rawVal || 2));
    setComboForm((prev) => {
      const baseRate = Math.max(
        1,
        Number(prev.base_rate || prev.bulk_slabs?.[0]?.rate || 1)
      );
      const updatedSlabs = prev.bulk_slabs.map((s, idx) =>
        idx === 0 ? { ...s, label: `${minVal} pcs`, minQty: minVal } : s
      );
      const nextSlabs = buildCalculatedSlabs(baseRate, updatedSlabs);
      return {
        ...prev,
        min_pcs: String(minVal),
        pack_qty: String(minVal),
        pack_label: `for ${minVal} pcs`,
        base_rate: String(baseRate),
        price: String(baseRate * minVal),
        bulk_slabs: nextSlabs,
      };
    });
  };

  const handleComboTotalPriceChange = (rawTotal) => {
    const totalVal = Math.max(1, Number(rawTotal || 1));
    setComboForm((prev) => {
      const minVal = Math.max(2, Number(prev.min_pcs || 2));
      const derivedBaseRate = Math.max(1, Math.round(totalVal / minVal));
      const nextSlabs = buildCalculatedSlabs(derivedBaseRate, prev.bulk_slabs);
      return {
        ...prev,
        price: rawTotal,
        base_rate: String(derivedBaseRate),
        bulk_slabs: nextSlabs,
      };
    });
  };

  const handleSlabRateChange = (idx, val) => {
    const numRate = Math.max(1, Number(val || 1));
    setComboForm((prev) => {
      const minVal = Math.max(2, Number(prev.min_pcs || 2));
      if (idx === 0) {
        const nextSlabs = buildCalculatedSlabs(numRate, prev.bulk_slabs);
        return {
          ...prev,
          base_rate: String(numRate),
          price: String(numRate * minVal),
          bulk_slabs: nextSlabs,
        };
      }
      const nextSlabs = prev.bulk_slabs.map((slab, i) =>
        i === idx ? { ...slab, rate: numRate, manual: true } : slab
      );
      return { ...prev, bulk_slabs: nextSlabs };
    });
  };

  const handleSlabDiscountChange = (idx, rawPct) => {
    const pct = Math.min(99, Math.max(0, Number(rawPct || 0)));
    setComboForm((prev) => {
      const baseRate = Math.max(
        1,
        Number(prev.base_rate || prev.bulk_slabs?.[0]?.rate || 1)
      );
      const nextSlabs = prev.bulk_slabs.map((slab, i) => {
        if (i !== idx) return slab;
        const calcRate = idx === 0 ? baseRate : computeSlabRate(baseRate, pct);
        return {
          ...slab,
          discountPct: pct,
          rate: calcRate,
          discountText: pct > 0 ? `${pct}% less` : "Pack rate",
          manual: false,
        };
      });
      return { ...prev, bulk_slabs: nextSlabs };
    });
  };

  const handleResetAutoSlabs = () => {
    setComboForm((prev) => {
      const minVal = Math.max(2, Number(prev.min_pcs || 2));
      const baseRate = Math.max(
        1,
        Number(prev.base_rate || prev.bulk_slabs?.[0]?.rate || 1)
      );
      const resetSlabs = buildCalculatedSlabs(baseRate, prev.bulk_slabs, true);
      return {
        ...prev,
        base_rate: String(baseRate),
        price: String(baseRate * minVal),
        bulk_slabs: resetSlabs,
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

    notify(
      `${successPrefix} "${finalCreated.name}" (${finalImages.length} photo(s)) — live on Home.`
    );
  };

  const handleAddSingleProduct = async (e) => {
    e.preventDefault();
    const price = Number(singleForm.price);
    const mrpVal = singleForm.mrp ? Number(singleForm.mrp) : null;
    const stock = Math.max(0, Number(singleForm.stock || 0));

    if (!singleForm.name.trim() || Number.isNaN(price) || price <= 0) {
      notify("Enter single T-shirt name and valid price.");
      return;
    }

    const gallery = [...singleForm.images];

    const payload = {
      name: singleForm.name.trim(),
      category: singleForm.category,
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
      await persistCreatedItem(payload, "Saved Single Catalogue Item");
      setSingleForm(EMPTY_SINGLE_PRODUCT);
      if (singleImageRef.current) singleImageRef.current.value = "";
    } catch (err) {
      notify(err.message || "Error adding single catalogue item.");
    }
  };

  const handleAddComboPack = async (e) => {
    e.preventDefault();
    const minPcs = Math.max(2, Number(comboForm.min_pcs || comboForm.pack_qty || 2));
    const computedDefaultPrice =
      Number(comboForm.bulk_slabs?.[0]?.rate || 1) * minPcs;
    const price = Number(comboForm.price || computedDefaultPrice);
    const mrpVal = comboForm.mrp ? Number(comboForm.mrp) : null;
    const stock = Math.max(0, Number(comboForm.stock || 0));
    const packLabel = comboForm.pack_label.trim() || `for ${minPcs} pcs`;

    if (!comboForm.name.trim() || Number.isNaN(price) || price <= 0) {
      notify("Enter combo pack name and valid price.");
      return;
    }

    const gallery = [...comboForm.images];

    const payload = {
      name: comboForm.name.trim(),
      category: "COMBO",
      price,
      mrp: mrpVal && mrpVal > price ? mrpVal : null,
      stock,
      image: gallery[0] || "",
      images: gallery,
      description:
        comboForm.description.trim() || "Combo Pack · Team & Logo Print",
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
      const updatedCache = getCachedAdminPhotos().filter(
        (item) => (item.id ?? item._id) !== id
      );
      setCachedAdminPhotos(updatedCache);
      notify("Deleted from catalogue & Home page.");
    } catch (err) {
      notify(err.message || "Error deleting product.");
    }
  };

  const handleStatusUpdate = async (orderId, nextStatus) => {
    try {
      const data = await updateAdminOrderStatus(
        orderId,
        nextStatus,
        adminToken.trim()
      );
      const updatedOrder = data.order;
      setOrders((prev) =>
        prev.map((o) => {
          const oid = o.id ?? o.order_id;
          return oid === orderId
            ? updatedOrder || { ...o, status: nextStatus }
            : o;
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

    const payload = {
      customer_name: orderForm.customerName.trim(),
      customer_contact: orderForm.customerContact.trim(),
      customer_email: orderForm.customerEmail.trim(),
      delivery_address: orderForm.deliveryAddress.trim(),
      amount,
      status: orderForm.status,
      payment_id: "manual_entry",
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
      notify(`Order #${created.id} saved to PostgreSQL.`);
    } catch (err) {
      notify(err.message || "Error creating order.");
    }
  };

  const singleItems = useMemo(
    () => products.filter((p) => !isComboItem(p)),
    [products]
  );

  const comboItems = useMemo(
    () => products.filter((p) => isComboItem(p)),
    [products]
  );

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
      if (
        statusFilter !== "ALL" &&
        st.toLowerCase() !== statusFilter.toLowerCase()
      ) {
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

  const formGrid2Style = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
    gap: "12px",
    width: "100%",
    boxSizing: "border-box",
  };

  const formGrid3Style = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
    gap: "12px",
    width: "100%",
    boxSizing: "border-box",
  };

  const chipToggleStyle = (active) => ({
    padding: "5px 10px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: 600,
    cursor: "pointer",
    border: active ? "1.5px solid #946b27" : "1px solid #d6cbb7",
    background: active ? "#f7edd9" : "#ffffff",
    color: active ? "#6b4710" : "#3b352d",
  });

  if (!unlocked) {
    return (
      <section className="adm-wrap">
        <div className="adm-auth-box">
          <span className="adm-tag">BHARAT STYLE</span>
          <h1>Admin Sign In</h1>
          <p>Enter your admin access key to continue.</p>
          <form onSubmit={handleUnlock} className="adm-stack">
            <input
              type="password"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="Access key (e.g. bharat123)"
              required
            />
            {authError && <span className="adm-err">{authError}</span>}
            <div className="adm-row">
              <button type="submit" className="btn-primary">
                Unlock →
              </button>
              {onGoHome && (
                <button type="button" className="btn-outline" onClick={onGoHome}>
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
    <section className="adm-wrap">
      <div className="adm-container">
        <header className="adm-top">
          <div>
            <span className="adm-tag">BHARAT STYLE · ADMIN</span>
            <h1>Dashboard</h1>
          </div>

          <div className="adm-row">
            <button
              type="button"
              className="btn-outline"
              onClick={() => syncWithApi(adminToken)}
              disabled={syncing}
            >
              {syncing ? "Syncing..." : "↻ Sync"}
            </button>
            <button type="button" className="btn-outline" onClick={handleLock}>
              Lock
            </button>
            {onGoHome && (
              <button type="button" className="btn-primary" onClick={onGoHome}>
                Store →
              </button>
            )}
          </div>
        </header>

        <nav className="adm-tabs" aria-label="Admin sections">
          <button
            type="button"
            className={`adm-tab ${view === "overview" ? "is-active" : ""}`}
            onClick={() => setView("overview")}
          >
            Overview
          </button>
          <button
            type="button"
            className={`adm-tab ${view === "catalogue" ? "is-active" : ""}`}
            onClick={() => setView("catalogue")}
          >
            Catalogue ({singleItems.length}) &amp; Combos ({comboItems.length})
          </button>
          <button
            type="button"
            className={`adm-tab ${view === "orders" ? "is-active" : ""}`}
            onClick={() => setView("orders")}
          >
            Orders ({orders.length})
          </button>
        </nav>

        {toast && (
          <div className="adm-toast" role="status">
            <span>{toast}</span>
            <button
              type="button"
              onClick={() => setToast("")}
              aria-label="Dismiss"
            >
              ✕
            </button>
          </div>
        )}

        {view === "overview" && (
          <>
            <div className="adm-kpis">
              <div className="adm-kpi">
                <span>Orders</span>
                <strong>{summary.totalOrders}</strong>
              </div>
              <div className="adm-kpi">
                <span>Active</span>
                <strong>{summary.activeOrders}</strong>
              </div>
              <div className="adm-kpi">
                <span>In Stock</span>
                <strong>
                  {summary.inStock}/{summary.totalProducts}
                </strong>
              </div>
              <div className="adm-kpi is-gold">
                <span>Revenue</span>
                <strong>₹{summary.revenue}</strong>
              </div>
            </div>

            <div className="adm-two-cards">
              <div className="adm-card">
                <span className="adm-tag">SINGLE CATALOGUE</span>
                <h2>Add Single T-Shirt</h2>
                <p>
                  Add single pieces for MEN, WOMEN, or OVERSIZED with multiple
                  photos and stock.
                </p>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    setCatalogueAddMode("SINGLE");
                    setView("catalogue");
                  }}
                >
                  Single Catalogue →
                </button>
              </div>

              <div className="adm-card">
                <span className="adm-tag">COMBO PACK</span>
                <h2>Add Combo Pack</h2>
                <p>
                  Configure combo pieces, bulk slabs, colours, sizes, logo
                  positions, logo/text options &amp; multiple photos.
                </p>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    setCatalogueAddMode("COMBO");
                    setView("catalogue");
                  }}
                >
                  Combo Packs →
                </button>
              </div>
            </div>
          </>
        )}

        {view === "catalogue" && (
          <div className="adm-stack">
            <div className="adm-chips">
              {[
                { key: "BOTH", label: "Both Forms" },
                { key: "SINGLE", label: `Single Catalogue (${singleItems.length})` },
                { key: "COMBO", label: `Combo Packs (${comboItems.length})` },
              ].map((m) => (
                <button
                  key={m.key}
                  type="button"
                  className={`adm-chip ${catalogueAddMode === m.key ? "is-active" : ""}`}
                  onClick={() => setCatalogueAddMode(m.key)}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="adm-two-cards">
              {(catalogueAddMode === "BOTH" || catalogueAddMode === "SINGLE") && (
                <form
                  className="adm-card adm-stack"
                  onSubmit={handleAddSingleProduct}
                  style={{ minWidth: 0, boxSizing: "border-box" }}
                >
                  <div>
                    <span className="adm-tag">SINGLE ITEM</span>
                    <h2>Add Single Catalogue Tee</h2>
                  </div>

                  <label className="adm-field" style={{ minWidth: 0 }}>
                    <span>Single T-Shirt Title</span>
                    <input
                      value={singleForm.name}
                      onChange={(e) =>
                        setSingleForm((p) => ({ ...p, name: e.target.value }))
                      }
                      placeholder="e.g. Classic Crew Tee"
                      required
                      style={{ width: "100%", boxSizing: "border-box" }}
                    />
                  </label>

                  <div style={formGrid2Style}>
                    <label className="adm-field" style={{ minWidth: 0 }}>
                      <span>Category</span>
                      <select
                        value={singleForm.category}
                        onChange={(e) =>
                          setSingleForm((p) => ({
                            ...p,
                            category: e.target.value,
                          }))
                        }
                        style={{ width: "100%", boxSizing: "border-box" }}
                      >
                        <option value="MEN">MEN</option>
                        <option value="WOMEN">WOMEN</option>
                        <option value="OVERSIZED">OVERSIZED</option>
                      </select>
                    </label>

                    <label className="adm-field" style={{ minWidth: 0 }}>
                      <span>Single Price (₹)</span>
                      <input
                        type="number"
                        min="1"
                        value={singleForm.price}
                        onChange={(e) =>
                          setSingleForm((p) => ({ ...p, price: e.target.value }))
                        }
                        placeholder="599"
                        required
                        style={{ width: "100%", boxSizing: "border-box" }}
                      />
                    </label>
                  </div>

                  <div style={formGrid2Style}>
                    <label className="adm-field" style={{ minWidth: 0 }}>
                      <span>MRP (₹ Optional)</span>
                      <input
                        type="number"
                        min="1"
                        value={singleForm.mrp}
                        onChange={(e) =>
                          setSingleForm((p) => ({ ...p, mrp: e.target.value }))
                        }
                        placeholder="799"
                        style={{ width: "100%", boxSizing: "border-box" }}
                      />
                    </label>

                    <label className="adm-field" style={{ minWidth: 0 }}>
                      <span>Stock (Units)</span>
                      <input
                        type="number"
                        min="0"
                        value={singleForm.stock}
                        onChange={(e) =>
                          setSingleForm((p) => ({ ...p, stock: e.target.value }))
                        }
                        style={{ width: "100%", boxSizing: "border-box" }}
                      />
                    </label>
                  </div>

                  <PhotoGalleryPicker
                    inputRef={singleImageRef}
                    images={singleForm.images}
                    onFilesSelected={(files) =>
                      appendFilesToForm(files, setSingleForm)
                    }
                    onRemoveAt={(idx) =>
                      removeDraftPhotoFromForm(setSingleForm, idx)
                    }
                    onClearAll={() => {
                      setSingleForm((p) => ({ ...p, images: [] }));
                      if (singleImageRef.current)
                        singleImageRef.current.value = "";
                    }}
                  />

                  <label className="adm-field" style={{ minWidth: 0 }}>
                    <span>Fabric / Specs</span>
                    <textarea
                      rows={2}
                      value={singleForm.description}
                      onChange={(e) =>
                        setSingleForm((p) => ({
                          ...p,
                          description: e.target.value,
                        }))
                      }
                      placeholder="240 GSM combed cotton · Single piece"
                      style={{ width: "100%", boxSizing: "border-box" }}
                    />
                  </label>

                  <button type="submit" className="btn-primary">
                    + Add Single Catalogue Item
                  </button>
                </form>
              )}

              {(catalogueAddMode === "BOTH" || catalogueAddMode === "COMBO") && (
                <form
                  className="adm-card adm-stack"
                  onSubmit={handleAddComboPack}
                  style={{ minWidth: 0, boxSizing: "border-box" }}
                >
                  <div>
                    <span className="adm-tag">COMBO CUSTOMIZER SETUP</span>
                    <h2>Add Combo Pack</h2>
                  </div>

                  <label className="adm-field" style={{ minWidth: 0 }}>
                    <span>Combo Pack Title</span>
                    <input
                      value={comboForm.name}
                      onChange={(e) =>
                        setComboForm((p) => ({ ...p, name: e.target.value }))
                      }
                      placeholder="e.g. Customized Polo T-Shirts Combo"
                      required
                      style={{ width: "100%", boxSizing: "border-box" }}
                    />
                  </label>

                  <label className="adm-field" style={{ minWidth: 0 }}>
                    <span>Combo Subtitle / Tagline (shown below mockup)</span>
                    <input
                      value={comboForm.description}
                      onChange={(e) =>
                        setComboForm((p) => ({
                          ...p,
                          description: e.target.value,
                        }))
                      }
                      placeholder="Combo Pack · Team & Logo Print"
                      style={{ width: "100%", boxSizing: "border-box" }}
                    />
                  </label>

                  <div style={formGrid3Style}>
                    <label className="adm-field" style={{ minWidth: 0 }}>
                      <span>Min Pieces (Min 2 pcs)</span>
                      <input
                        type="number"
                        min="2"
                        value={comboForm.min_pcs}
                        onChange={(e) => handleComboMinPcsChange(e.target.value)}
                        style={{ width: "100%", boxSizing: "border-box" }}
                      />
                    </label>

                    <label className="adm-field" style={{ minWidth: 0 }}>
                      <span>Pack Label</span>
                      <input
                        value={comboForm.pack_label}
                        onChange={(e) =>
                          setComboForm((p) => ({
                            ...p,
                            pack_label: e.target.value,
                          }))
                        }
                        placeholder="for 2 pcs"
                        style={{ width: "100%", boxSizing: "border-box" }}
                      />
                    </label>

                    <label className="adm-field" style={{ minWidth: 0 }}>
                      <span>Combo Stock (Packs)</span>
                      <input
                        type="number"
                        min="0"
                        value={comboForm.stock}
                        onChange={(e) =>
                          setComboForm((p) => ({ ...p, stock: e.target.value }))
                        }
                        style={{ width: "100%", boxSizing: "border-box" }}
                      />
                    </label>
                  </div>

                  <div style={formGrid2Style}>
                    <label className="adm-field" style={{ minWidth: 0 }}>
                      <span>Base Combo Total (₹)</span>
                      <input
                        type="number"
                        min="1"
                        value={comboForm.price}
                        onChange={(e) =>
                          handleComboTotalPriceChange(e.target.value)
                        }
                        placeholder="1522"
                        required
                        style={{ width: "100%", boxSizing: "border-box" }}
                      />
                    </label>

                    <label className="adm-field" style={{ minWidth: 0 }}>
                      <span>MRP (₹ Optional)</span>
                      <input
                        type="number"
                        min="1"
                        value={comboForm.mrp}
                        onChange={(e) =>
                          setComboForm((p) => ({ ...p, mrp: e.target.value }))
                        }
                        placeholder="1620"
                        style={{ width: "100%", boxSizing: "border-box" }}
                      />
                    </label>
                  </div>

                  <div className="adm-field" style={{ minWidth: 0 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      <span>Bulk Slab Rates (Calculated from User Input)</span>
                      <button
                        type="button"
                        onClick={handleResetAutoSlabs}
                        style={{
                          padding: "3px 8px",
                          fontSize: "11px",
                          borderRadius: "6px",
                          border: "1px solid #d6cbb7",
                          background: "#faf6ee",
                          cursor: "pointer",
                        }}
                      >
                        ↻ Auto-Recalc
                      </button>
                    </div>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(125px, 1fr))",
                        gap: "8px",
                        marginTop: "6px",
                      }}
                    >
                      {comboForm.bulk_slabs.map((slab, idx) => (
                        <div
                          key={slab.label}
                          style={{
                            border: "1px solid #dfd5c3",
                            borderRadius: "8px",
                            padding: "8px",
                            background: "#faf6ee",
                            display: "flex",
                            flexDirection: "column",
                            gap: "5px",
                          }}
                        >
                          <strong style={{ fontSize: "12px" }}>{slab.label}</strong>

                          <label style={{ fontSize: "11px", color: "#6e655a" }}>
                            Rate (₹/pc)
                            <input
                              type="number"
                              min="1"
                              value={slab.rate}
                              onChange={(e) =>
                                handleSlabRateChange(idx, e.target.value)
                              }
                              style={{
                                width: "100%",
                                boxSizing: "border-box",
                                padding: "4px 6px",
                                fontSize: "12px",
                                marginTop: "2px",
                              }}
                            />
                          </label>

                          {idx > 0 && (
                            <label style={{ fontSize: "11px", color: "#6e655a" }}>
                              Off (%)
                              <input
                                type="number"
                                min="0"
                                max="99"
                                value={slab.discountPct}
                                onChange={(e) =>
                                  handleSlabDiscountChange(idx, e.target.value)
                                }
                                style={{
                                  width: "100%",
                                  boxSizing: "border-box",
                                  padding: "4px 6px",
                                  fontSize: "12px",
                                  marginTop: "2px",
                                }}
                              />
                            </label>
                          )}

                          <small style={{ fontSize: "11px", color: "#6e655a" }}>
                            {slab.manual ? "Custom rate" : slab.discountText}
                          </small>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="adm-field" style={{ minWidth: 0 }}>
                    <span>Select Colours ({comboForm.colors.length})</span>
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "6px",
                        marginTop: "6px",
                      }}
                    >
                      {ALL_COLORS.map((col) => {
                        const active = comboForm.colors.includes(col);
                        return (
                          <button
                            key={col}
                            type="button"
                            onClick={() => toggleArrayValue("colors", col)}
                            style={chipToggleStyle(active)}
                          >
                            {col}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="adm-field" style={{ minWidth: 0 }}>
                    <span>Size Distribution Sizes ({comboForm.sizes.length})</span>
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "6px",
                        marginTop: "6px",
                      }}
                    >
                      {ALL_SIZES.map((sz) => {
                        const active = comboForm.sizes.includes(sz);
                        return (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => toggleArrayValue("sizes", sz)}
                            style={chipToggleStyle(active)}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="adm-field" style={{ minWidth: 0 }}>
                    <span>
                      Logo Positions ({comboForm.logo_positions.length})
                    </span>
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "6px",
                        marginTop: "6px",
                      }}
                    >
                      {ALL_LOGO_POSITIONS.map((pos) => {
                        const active = comboForm.logo_positions.includes(pos);
                        return (
                          <button
                            key={pos}
                            type="button"
                            onClick={() =>
                              toggleArrayValue("logo_positions", pos)
                            }
                            style={chipToggleStyle(active)}
                          >
                            {pos}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "14px",
                      padding: "8px 10px",
                      borderRadius: "8px",
                      background: "#faf6ee",
                      border: "1px solid #e7decb",
                      fontSize: "12.5px",
                    }}
                  >
                    <label style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <input
                        type="checkbox"
                        checked={Boolean(comboForm.allow_logo_upload)}
                        onChange={(e) =>
                          setComboForm((p) => ({
                            ...p,
                            allow_logo_upload: e.target.checked,
                          }))
                        }
                      />
                      Upload Logo / Design
                    </label>
                    <label style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <input
                        type="checkbox"
                        checked={Boolean(comboForm.allow_custom_text)}
                        onChange={(e) =>
                          setComboForm((p) => ({
                            ...p,
                            allow_custom_text: e.target.checked,
                          }))
                        }
                      />
                      Optional Text &amp; Colour
                    </label>
                    <label style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <input
                        type="checkbox"
                        checked={Boolean(comboForm.allow_print_notes)}
                        onChange={(e) =>
                          setComboForm((p) => ({
                            ...p,
                            allow_print_notes: e.target.checked,
                          }))
                        }
                      />
                      Printing / Logo Notes
                    </label>
                  </div>

                  <PhotoGalleryPicker
                    inputRef={comboImageRef}
                    images={comboForm.images}
                    onFilesSelected={(files) =>
                      appendFilesToForm(files, setComboForm)
                    }
                    onRemoveAt={(idx) =>
                      removeDraftPhotoFromForm(setComboForm, idx)
                    }
                    onClearAll={() => {
                      setComboForm((p) => ({ ...p, images: [] }));
                      if (comboImageRef.current)
                        comboImageRef.current.value = "";
                    }}
                  />

                  <button type="submit" className="btn-primary">
                    + Add Combo Pack
                  </button>
                </form>
              )}
            </div>

            <div className="adm-two-cards">
              <div className="adm-card adm-stack">
                <h2>Single Catalogue Items ({singleItems.length})</h2>
                {singleItems.length === 0 ? (
                  <p className="adm-muted">No single catalogue items yet.</p>
                ) : (
                  singleItems.map((prod, idx) => {
                    const pid = prod.id ?? prod._id ?? `s-${idx}`;
                    const stock = Number(prod.stock || 0);
                    const imgs = normalizeImages(prod);
                    return (
                      <div className="adm-list-row" key={pid}>
                        <div className="adm-item-info">
                          {imgs.length > 0 ? (
                            <img
                              src={imgs[0]}
                              alt={prod.name}
                              className="adm-thumb"
                            />
                          ) : (
                            <div className="adm-thumb is-badge">TEE</div>
                          )}
                          <div>
                            <strong>{prod.name}</strong>
                            <small>
                              {prod.category} · ₹{prod.price} ·{" "}
                              {imgs.length > 0 ? `${imgs.length} photo(s) · ` : ""}
                              {stock > 0 ? `${stock} in stock` : "Out of stock"}
                            </small>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="adm-del"
                          onClick={() => handleDeleteProduct(pid)}
                        >
                          Delete
                        </button>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="adm-card adm-stack">
                <h2>Combo Packs ({comboItems.length})</h2>
                {comboItems.length === 0 ? (
                  <p className="adm-muted">No combo packs yet.</p>
                ) : (
                  comboItems.map((prod, idx) => {
                    const pid = prod.id ?? prod._id ?? `c-${idx}`;
                    const stock = Number(prod.stock || 0);
                    const imgs = normalizeImages(prod);
                    const label =
                      prod.pack_label ||
                      (prod.pack_qty > 1 ? `for ${prod.pack_qty} pcs` : "");
                    return (
                      <div className="adm-list-row" key={pid}>
                        <div className="adm-item-info">
                          {imgs.length > 0 ? (
                            <img
                              src={imgs[0]}
                              alt={prod.name}
                              className="adm-thumb"
                            />
                          ) : (
                            <div className="adm-thumb is-badge">COMBO</div>
                          )}
                          <div>
                            <strong>{prod.name}</strong>
                            <small>
                              COMBO · ₹{prod.price}{" "}
                              {label ? `(${label})` : ""} ·{" "}
                              {prod.colors?.length || 0} colours ·{" "}
                              {prod.logo_positions?.length || 0} positions ·{" "}
                              {imgs.length > 0 ? `${imgs.length} photo(s) · ` : ""}
                              {stock > 0 ? `${stock} packs` : "Out of stock"}
                            </small>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="adm-del"
                          onClick={() => handleDeleteProduct(pid)}
                        >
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
          <div className="adm-card adm-stack">
            <div className="adm-card-header">
              <h2>Orders</h2>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setShowAddOrder((v) => !v)}
              >
                {showAddOrder ? "Close" : "+ New Order"}
              </button>
            </div>

            {showAddOrder && (
              <form className="adm-drawer adm-stack" onSubmit={handleCreateOrder}>
                <div style={formGrid2Style}>
                  <label className="adm-field">
                    <span>Customer Name</span>
                    <input
                      value={orderForm.customerName}
                      onChange={(e) =>
                        setOrderForm((o) => ({
                          ...o,
                          customerName: e.target.value,
                        }))
                      }
                      placeholder="Customer name"
                      required
                    />
                  </label>
                  <label className="adm-field">
                    <span>Mobile</span>
                    <input
                      value={orderForm.customerContact}
                      onChange={(e) =>
                        setOrderForm((o) => ({
                          ...o,
                          customerContact: e.target.value,
                        }))
                      }
                      placeholder="10-digit number"
                      maxLength={10}
                    />
                  </label>
                </div>

                <div style={formGrid2Style}>
                  <label className="adm-field">
                    <span>Email</span>
                    <input
                      type="email"
                      value={orderForm.customerEmail}
                      onChange={(e) =>
                        setOrderForm((o) => ({
                          ...o,
                          customerEmail: e.target.value,
                        }))
                      }
                      placeholder="customer@example.com"
                    />
                  </label>
                  <label className="adm-field">
                    <span>Address</span>
                    <input
                      value={orderForm.deliveryAddress}
                      onChange={(e) =>
                        setOrderForm((o) => ({
                          ...o,
                          deliveryAddress: e.target.value,
                        }))
                      }
                      placeholder="Full delivery address"
                    />
                  </label>
                </div>

                <div style={formGrid3Style}>
                  <label className="adm-field">
                    <span>Item</span>
                    <input
                      value={orderForm.itemName}
                      onChange={(e) =>
                        setOrderForm((o) => ({ ...o, itemName: e.target.value }))
                      }
                      required
                    />
                  </label>
                  <label className="adm-field">
                    <span>Amount (₹)</span>
                    <input
                      type="number"
                      min="1"
                      value={orderForm.amount}
                      onChange={(e) =>
                        setOrderForm((o) => ({ ...o, amount: e.target.value }))
                      }
                      required
                    />
                  </label>
                  <label className="adm-field">
                    <span>Status</span>
                    <select
                      value={orderForm.status}
                      onChange={(e) =>
                        setOrderForm((o) => ({ ...o, status: e.target.value }))
                      }
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div style={formGrid2Style}>
                  <label className="adm-field">
                    <span>Design Name / Placement</span>
                    <input
                      value={orderForm.designName}
                      onChange={(e) =>
                        setOrderForm((o) => ({
                          ...o,
                          designName: e.target.value,
                        }))
                      }
                      placeholder="e.g. crest.png"
                    />
                  </label>
                  <label className="adm-field">
                    <span>Design Image</span>
                    <input
                      ref={orderImageRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) =>
                        readFileAsDataUrl(e.target.files?.[0], (url) =>
                          setOrderForm((o) => ({ ...o, image: url }))
                        )
                      }
                    />
                  </label>
                </div>

                <button type="submit" className="btn-primary">
                  Save Order
                </button>
              </form>
            )}

            <div className="adm-toolbar">
              <div className="adm-chips">
                {["ALL", ...STATUSES].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`adm-chip ${statusFilter === st ? "is-active" : ""}`}
                    onClick={() => setStatusFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <input
                type="search"
                className="adm-search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ID, SR ID, AWB, name, phone, email..."
              />
            </div>

            {visibleOrders.length === 0 ? (
              <p className="adm-muted">No matching orders.</p>
            ) : (
              visibleOrders.map((order, idx) => {
                const oid = order.id ?? order.order_id ?? `ORD-${idx + 1}`;
                const st = order.status || "Pending";
                const items = Array.isArray(order.items) ? order.items : [];
                const cust = getCustomerInfo(order);
                const hasShipment = Boolean(
                  order.shiprocket_order_id ||
                    order.shipment_id ||
                    order.awb_code
                );

                return (
                  <article className="adm-order" key={oid}>
                    <div className="adm-order-top">
                      <div style={{ flex: 1, minWidth: "240px" }}>
                        <div className="adm-row">
                          <span className="adm-oid">#{oid}</span>
                          <span className={`adm-pill ${statusClass(st)}`}>
                            {st}
                          </span>
                          {order.payment_id && (
                            <small style={{ color: "#6e655a" }}>
                              Ref: {order.payment_id}
                            </small>
                          )}
                        </div>

                        <h3 style={{ marginTop: "6px" }}>{cust.name}</h3>

                        <div
                          style={{
                            marginTop: "6px",
                            padding: "8px 12px",
                            borderRadius: "6px",
                            background: "#faf6ee",
                            border: "1px solid #e7decb",
                            fontSize: "12.5px",
                            lineHeight: 1.55,
                            color: "#2c2620",
                          }}
                        >
                          <div>
                            <strong>Mobile:</strong> {cust.contact || "—"}
                            {"  ·  "}
                            <strong>Email:</strong> {cust.email || "—"}
                          </div>
                          <div>
                            <strong>Address:</strong> {cust.address || "—"}
                          </div>
                        </div>

                        <div
                          style={{
                            marginTop: "8px",
                            padding: "8px 12px",
                            borderRadius: "6px",
                            background: hasShipment ? "#f4f8f2" : "#fffaf2",
                            border: hasShipment
                              ? "1px solid #c9dec2"
                              : "1px solid #e7decb",
                            fontSize: "12px",
                            lineHeight: 1.55,
                            color: "#2c2620",
                          }}
                        >
                          <div
                            style={{
                              fontWeight: 700,
                              fontSize: "11px",
                              letterSpacing: "0.06em",
                              textTransform: "uppercase",
                              color: hasShipment ? "#2b6428" : "#946b27",
                              marginBottom: "2px",
                            }}
                          >
                            Shiprocket Shipment
                          </div>

                          {hasShipment ? (
                            <div
                              style={{
                                display: "flex",
                                flexWrap: "wrap",
                                gap: "12px",
                              }}
                            >
                              {order.shiprocket_order_id && (
                                <span>
                                  <strong>SR Order ID:</strong>{" "}
                                  {order.shiprocket_order_id}
                                </span>
                              )}
                              {order.shipment_id && (
                                <span>
                                  <strong>Shipment ID:</strong>{" "}
                                  {order.shipment_id}
                                </span>
                              )}
                              <span>
                                <strong>AWB:</strong>{" "}
                                {order.awb_code || "Pending courier assignment"}
                              </span>
                            </div>
                          ) : (
                            <div
                              style={{
                                display: "flex",
                                flexWrap: "wrap",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "8px",
                              }}
                            >
                              <span style={{ color: "#6e655a" }}>
                                {order.shiprocket_error
                                  ? `Not synced: ${order.shiprocket_error}`
                                  : "Shipment not created on Shiprocket yet."}
                              </span>
                              <button
                                type="button"
                                className="btn-outline"
                                disabled={shippingOrderId === oid}
                                onClick={() => handleShipViaShiprocket(oid)}
                              >
                                {shippingOrderId === oid
                                  ? "Shipping..."
                                  : "Ship via Shiprocket"}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="adm-order-right">
                        <strong>₹{order.amount ?? order.total_amount ?? 0}</strong>
                        <button
                          type="button"
                          className="btn-outline"
                          onClick={() => {
                            setSelectedPoOrder(order);
                            setSelectedPoFallbackId(oid);
                          }}
                        >
                          Generate PO
                        </button>
                        <select
                          aria-label={`Status for order ${oid}`}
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

                    {items.length > 0 && (
                      <div className="adm-order-items">
                        {items.map((it, i) => {
                          const src =
                            it.image ||
                            it.customDesign?.previewUrl ||
                            it.preview ||
                            it.design_url;
                          const artName =
                            it.designName || it.customDesign?.fileName || "";
                          const spotName =
                            it.printPlacement || it.placement || "";
                          return (
                            <div className="adm-item-info" key={it.cartKey || i}>
                              {hasImageSrc(src) ? (
                                <img src={src} alt={it.name} className="adm-thumb" />
                              ) : (
                                <div className="adm-thumb is-badge">
                                  {artName ? "ART" : "TEE"}
                                </div>
                              )}
                              <div>
                                <strong>
                                  {it.name} × {it.qty || 1}
                                </strong>
                                {(artName || spotName) && (
                                  <small>
                                    {[artName, spotName]
                                      .filter(Boolean)
                                      .join(" · ")}
                                  </small>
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
