import { useState } from "react";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(
  /\/+$/,
  ""
);

const CHECKOUT_STYLES = `
  .sb-co-shell {
    --bg: #f4f6f9;
    --surface: #ffffff;
    --surface-subtle: #f8fafc;
    --surface-warm: #fbf9f5;
    --border: #e2e8f0;
    --border-strong: #cbd5e1;
    --text: #0f172a;
    --text-muted: #64748b;
    --gold: #946b27;
    --gold-dark: #78541c;
    --gold-soft: #fdf8ee;
    --gold-border: #e6cfa2;
    background: var(--bg);
    color: var(--text);
    min-height: 78vh;
    padding: 24px 16px 48px;
    font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  }
  .sb-co-wrap {
    max-width: 1040px;
    margin: 0 auto;
  }
  .sb-co-topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 16px;
    flex-wrap: wrap;
  }
  .sb-co-brand-head {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .sb-co-kicker {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--gold);
  }
  .sb-co-title {
    margin: 2px 0 0;
    font-size: 22px;
    font-weight: 800;
    letter-spacing: -0.02em;
    line-height: 1.15;
  }
  .sb-co-sub {
    margin: 2px 0 0;
    font-size: 12.5px;
    color: var(--text-muted);
  }
  .sb-co-back-btn {
    height: 34px;
    padding: 0 13px;
    border-radius: 8px;
    border: 1px solid var(--gold-border);
    background: var(--gold-soft);
    color: var(--gold-dark);
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.15s ease;
  }
  .sb-co-back-btn:hover {
    background: #faefd8;
  }
  .sb-co-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.35fr) minmax(300px, 0.9fr);
    gap: 18px;
    align-items: start;
  }
  @media (max-width: 840px) {
    .sb-co-grid {
      grid-template-columns: 1fr;
    }
  }
  .sb-co-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 20px;
    box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);
  }
  .sb-co-section-title {
    margin: 0 0 14px;
    font-size: 15px;
    font-weight: 700;
    letter-spacing: -0.01em;
    color: var(--text);
  }
  .sb-co-fields {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
  @media (max-width: 560px) {
    .sb-co-fields {
      grid-template-columns: 1fr;
    }
  }
  .sb-co-field {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  .sb-co-field.is-full {
    grid-column: 1 / -1;
  }
  .sb-co-field label {
    font-size: 12px;
    font-weight: 600;
    color: #334155;
  }
  .sb-co-input,
  .sb-co-textarea {
    width: 100%;
    box-sizing: border-box;
    border: 1px solid var(--border-strong);
    border-radius: 9px;
    background: var(--surface-subtle);
    color: var(--text);
    font-size: 13.5px;
    font-family: inherit;
    transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
  }
  .sb-co-input {
    height: 40px;
    padding: 0 12px;
  }
  .sb-co-textarea {
    padding: 10px 12px;
    resize: vertical;
    min-height: 76px;
  }
  .sb-co-input:focus,
  .sb-co-textarea:focus {
    outline: none;
    background: var(--surface);
    border-color: var(--gold);
    box-shadow: 0 0 0 3px rgba(148, 107, 39, 0.14);
  }
  .sb-co-pay-group {
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px solid var(--border);
  }
  .sb-co-pay-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin-top: 8px;
  }
  @media (max-width: 520px) {
    .sb-co-pay-grid {
      grid-template-columns: 1fr;
    }
  }
  .sb-co-pay-option {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 3px;
    padding: 12px 14px;
    border-radius: 10px;
    border: 1.5px solid var(--border);
    background: var(--surface);
    text-align: left;
    cursor: pointer;
    transition: all 0.15s ease;
  }
  .sb-co-pay-option:hover {
    border-color: var(--border-strong);
    background: var(--surface-subtle);
  }
  .sb-co-pay-option.is-selected {
    border-color: var(--gold);
    background: var(--gold-soft);
    box-shadow: 0 0 0 3px rgba(148, 107, 39, 0.12);
  }
  .sb-co-pay-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 13px;
    font-weight: 700;
    color: var(--text);
  }
  .sb-co-pay-badge {
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 2px 7px;
    border-radius: 999px;
    background: #e2e8f0;
    color: #334155;
  }
  .sb-co-pay-option.is-selected .sb-co-pay-badge {
    background: var(--gold);
    color: #ffffff;
  }
  .sb-co-pay-desc {
    font-size: 11.5px;
    color: var(--text-muted);
  }
  .sb-co-items {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding-bottom: 14px;
    border-bottom: 1px solid var(--border);
  }
  .sb-co-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 10px;
    background: var(--surface-warm);
    border: 1px solid #ece4d4;
  }
  .sb-co-item-left {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }
  .sb-co-thumb {
    width: 44px;
    height: 44px;
    border-radius: 8px;
    object-fit: cover;
    border: 1px solid #dfd5c3;
    background: #ffffff;
    flex-shrink: 0;
  }
  .sb-co-item-title {
    margin: 0;
    font-size: 13px;
    font-weight: 700;
    color: var(--text);
  }
  .sb-co-item-meta {
    margin: 2px 0 0;
    font-size: 11.5px;
    color: var(--text-muted);
  }
  .sb-co-item-price {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--text);
    white-space: nowrap;
  }
  .sb-co-summary-rows {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 14px 0;
    border-bottom: 1px solid var(--border);
    font-size: 13px;
  }
  .sb-co-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    color: #475569;
  }
  .sb-co-total {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    padding: 14px 0 4px;
  }
  .sb-co-total span {
    font-size: 13px;
    font-weight: 700;
    color: #334155;
  }
  .sb-co-total strong {
    font-size: 22px;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: var(--text);
  }
  .sb-co-submit {
    width: 100%;
    height: 44px;
    margin-top: 12px;
    border: none;
    border-radius: 10px;
    background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
    color: #ffffff;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.04em;
    cursor: pointer;
    transition: transform 0.12s ease, opacity 0.15s ease, background 0.15s ease;
  }
  .sb-co-submit:hover:not(:disabled) {
    background: linear-gradient(135deg, var(--gold-dark) 0%, var(--gold) 100%);
  }
  .sb-co-submit:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
  .sb-co-error {
    margin: 10px 0 0;
    padding: 9px 12px;
    border-radius: 8px;
    background: #fef2f2;
    border: 1px solid #fecaca;
    color: #b91c1c;
    font-size: 12.5px;
    font-weight: 500;
  }
  .sb-co-success {
    max-width: 460px;
    margin: 24px auto;
    text-align: center;
    padding: 28px 24px;
  }
  .sb-co-check {
    width: 48px;
    height: 48px;
    margin: 0 auto 12px;
    border-radius: 999px;
    background: #dcfce7;
    color: #15803d;
    display: grid;
    place-items: center;
    font-size: 22px;
    font-weight: 800;
  }
  .sb-co-home-link {
    display: inline-block;
    margin-top: 16px;
    padding: 10px 18px;
    border-radius: 9px;
    background: var(--text);
    color: #ffffff;
    text-decoration: none;
    font-size: 13px;
    font-weight: 600;
  }
`;

function formatApiError(data, fallback = "Unable to process request.") {
  if (!data) return fallback;
  if (typeof data === "string") return data;

  const detail = data.detail ?? data.message ?? data.error;
  if (typeof detail === "string" && detail.trim()) {
    return detail.trim();
  }

  if (Array.isArray(detail) && detail.length > 0) {
    const msgs = detail
      .map((item) => {
        if (typeof item === "string") return item;
        if (item && typeof item === "object") {
          const field = Array.isArray(item.loc)
            ? item.loc[item.loc.length - 1]
            : "";
          const msg = item.msg || item.message || JSON.stringify(item);
          return field ? `${field}: ${msg}` : msg;
        }
        return "";
      })
      .filter(Boolean);
    if (msgs.length > 0) return msgs.join(" · ");
  }

  if (detail && typeof detail === "object") {
    return detail.msg || detail.message || fallback;
  }

  return fallback;
}

function isRenderableImage(src = "") {
  if (!src || typeof src !== "string") return false;
  return (
    src.startsWith("data:image/") ||
    src.startsWith("http://") ||
    src.startsWith("https://") ||
    src.startsWith("/")
  );
}

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function normalizeOrderItems(cartItems) {
  if (Array.isArray(cartItems) && cartItems.length > 0) {
    return cartItems.map((item, idx) => {
      const thumb = item.image || item.customDesign?.previewUrl || "";
      const designName =
        item.designName ||
        item.customDesign?.fileName ||
        item.customText ||
        "";
      const printPlacement = item.printPlacement || item.placement || "";
      const sizeLabel = item.size || item.selectedSize || "";

      return {
        cartKey: item.cartKey || `item-${idx + 1}`,
        name: sizeLabel
          ? `${item.name || "Custom T-Shirt"} (${sizeLabel})`
          : item.name || "Custom T-Shirt",
        price: Number(item.price || 0),
        qty: Math.max(1, Number(item.qty || 1)),
        size: sizeLabel,
        isCustom: Boolean(item.isCustom || designName || printPlacement),
        designName,
        printPlacement,
        image: isRenderableImage(thumb) ? thumb : "",
      };
    });
  }
  return [
    {
      cartKey: "item-default",
      name: "Custom T-shirt",
      price: 499,
      qty: 1,
      size: "",
      isCustom: false,
      designName: "",
      printPlacement: "",
      image: "",
    },
  ];
}

function Checkout({
  cartItems = [],
  totalAmount = 499,
  onBackToCart,
  onPaymentSuccess,
}) {
  const payAmount = totalAmount > 0 ? totalAmount : 499;

  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    contact: "",
    address: "",
  });

  const [paymentMethod, setPaymentMethod] = useState("Prepaid");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [paymentId, setPaymentId] = useState("");
  const [orderId, setOrderId] = useState("");
  const [confirmedMethod, setConfirmedMethod] = useState("Prepaid");
  const [confirmedAmount, setConfirmedAmount] = useState(payAmount);

  const isCod = paymentMethod === "COD";

  const handleChange = (e) => {
    setCustomer((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const validateCustomerForm = () => {
    if (
      !customer.name.trim() ||
      !customer.email.trim() ||
      !customer.contact.trim() ||
      !customer.address.trim()
    ) {
      setMessage("Please fill all customer details.");
      return false;
    }

    if (!/^\d{10}$/.test(customer.contact.trim())) {
      setMessage("Please enter a valid 10-digit mobile number.");
      return false;
    }

    return true;
  };

  const completeOrderVerification = async (
    { razorpay_order_id, razorpay_payment_id, razorpay_signature },
    amountToCharge,
    formattedItems
  ) => {
    setMessage("Verifying payment & creating order...");
    const verifyResponse = await fetch(`${API_URL}/api/payment/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        payment_method: "Prepaid",
        customer_name: customer.name.trim(),
        customer_email: customer.email.trim(),
        customer_contact: customer.contact.trim(),
        delivery_address: customer.address.trim(),
        amount: amountToCharge,
        items: formattedItems,
      }),
    });

    const verifyData = await verifyResponse.json().catch(() => ({}));
    if (!verifyResponse.ok || !verifyData.verified) {
      throw new Error(formatApiError(verifyData, "Payment verification failed."));
    }

    const createdOrder = verifyData.order || {
      id: `ORD-${Date.now()}`,
      payment_id: razorpay_payment_id,
      payment_method: "Prepaid",
      amount: amountToCharge,
      items: formattedItems,
    };

    setPaymentId(createdOrder.payment_id || razorpay_payment_id);
    setOrderId(createdOrder.id || "");
    setConfirmedMethod("Prepaid");
    setPaymentSuccess(true);
    setMessage("Payment verified and order placed!");
    onPaymentSuccess?.(createdOrder);
  };

  const handleCodOrder = async (amountToCharge, formattedItems) => {
    setMessage("Placing Cash on Delivery order...");

    const payload = {
      customer_name: customer.name.trim(),
      customer_email: customer.email.trim(),
      customer_contact: customer.contact.trim(),
      delivery_address: customer.address.trim(),
      amount: amountToCharge,
      status: "Pending",
      payment_method: "COD",
      payment_id: "cod",
      items: formattedItems,
    };

    const candidateEndpoints = [
      `${API_URL}/api/orders`,
      `${API_URL}/api/payment/cod`,
      `${API_URL}/api/payment/verify`,
    ];

    let createdOrder = null;
    let lastErrorMsg = "Unable to place COD order.";

    for (const endpoint of candidateEndpoints) {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        createdOrder = data.order || (data.id ? data : null);
        break;
      }

      if (res.status === 404 || res.status === 405) {
        lastErrorMsg =
          "Backend COD/order endpoint (/api/orders or /api/payment/cod) is not configured yet.";
        continue;
      }

      throw new Error(formatApiError(data, "Unable to place COD order."));
    }

    if (!createdOrder) {
      throw new Error(lastErrorMsg);
    }

    setOrderId(createdOrder.id || createdOrder.order_id || "");
    setPaymentId(createdOrder.payment_id || "cod");
    setConfirmedMethod("COD");
    setPaymentSuccess(true);
    setMessage("COD order placed successfully!");
    onPaymentSuccess?.(createdOrder);
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!validateCustomerForm()) {
      return;
    }

    const amountToCharge = payAmount;
    const formattedItems = normalizeOrderItems(cartItems);
    setConfirmedAmount(amountToCharge);
    setLoading(true);

    if (isCod) {
      try {
        await handleCodOrder(amountToCharge, formattedItems);
      } catch (error) {
        setMessage(formatApiError(error, "Could not place COD order."));
      } finally {
        setLoading(false);
      }
      return;
    }

    try {
      const orderResponse = await fetch(`${API_URL}/api/payment/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: amountToCharge,
          currency: "INR",
        }),
      });

      const orderData = await orderResponse.json().catch(() => ({}));
      if (!orderResponse.ok) {
        throw new Error(formatApiError(orderData, "Order creation failed."));
      }

      if (orderData.dev_mode) {
        throw new Error(
          "Payment gateway is running in dev bypass mode. Configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET."
        );
      }

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        throw new Error("Unable to load Razorpay Checkout.");
      }

      const itemsSummary = formattedItems
        .map(
          (i) => `${i.name} (Print: ${i.designName || "Standard"}) x${i.qty}`
        )
        .join(" | ");

      const options = {
        key: orderData.key_id,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "STYLEBHARAT",
        description:
          formattedItems.length > 0
            ? `Order (${formattedItems.length} item(s))`
            : "Custom T-shirt Purchase",
        order_id: orderData.id,
        method: {
          upi: true,
          card: true,
          netbanking: true,
          wallet: true,
        },
        prefill: {
          name: customer.name.trim(),
          email: customer.email.trim(),
          contact: customer.contact.trim(),
        },
        notes: {
          delivery_address: customer.address.trim(),
          items: itemsSummary,
        },
        theme: { color: "#946b27" },
        handler: async function (response) {
          try {
            await completeOrderVerification(
              response,
              amountToCharge,
              formattedItems
            );
          } catch (err) {
            setMessage(
              formatApiError(
                err,
                "Payment may have succeeded, but verification failed. Please check before retrying."
              )
            );
          } finally {
            setLoading(false);
          }
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
            setMessage("Payment window closed. You can try again.");
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on("payment.failed", function (response) {
        setLoading(false);
        setMessage(
          response.error?.description || "Payment failed. Please try again."
        );
      });
      razorpay.open();
    } catch (error) {
      setMessage(formatApiError(error, "Something went wrong."));
      setLoading(false);
    }
  };

  if (paymentSuccess) {
    const isConfirmedCod = confirmedMethod === "COD";

    return (
      <section className="sb-co-shell">
        <style>{CHECKOUT_STYLES}</style>
        <div className="sb-co-wrap">
          <div className="sb-co-card sb-co-success">
            <div className="sb-co-check">✓</div>
            <h1 className="sb-co-title">
              {isConfirmedCod
                ? "Order Placed (Cash on Delivery)!"
                : "Payment Successful!"}
            </h1>
            <p className="sb-co-sub">Thank you for shopping with StyleBharat.</p>
            {orderId && (
              <p style={{ margin: "12px 0 4px", fontSize: "13px" }}>
                <strong>Order ID:</strong> {orderId}
              </p>
            )}
            <p style={{ margin: "4px 0", fontSize: "13px" }}>
              <strong>Payment Mode:</strong>{" "}
              {isConfirmedCod ? "Cash on Delivery (COD)" : "Online Prepaid"}
            </p>
            <p style={{ margin: "4px 0", fontSize: "13px" }}>
              <strong>
                {isConfirmedCod ? "Payable on Delivery:" : "Amount:"}
              </strong>{" "}
              ₹{confirmedAmount}
            </p>
            {paymentId && (
              <p style={{ margin: "4px 0", fontSize: "13px" }}>
                <strong>Payment Ref:</strong> {paymentId}
              </p>
            )}
            <a href="/" className="sb-co-home-link">
              Back to Home
            </a>
          </div>
        </div>
      </section>
    );
  }

  const totalQty =
    cartItems.length > 0
      ? cartItems.reduce((sum, item) => sum + Math.max(1, Number(item.qty || 1)), 0)
      : 1;

  return (
    <section className="sb-co-shell">
      <style>{CHECKOUT_STYLES}</style>
      <div className="sb-co-wrap">
        <div className="sb-co-topbar">
          <div className="sb-co-brand-head">
            <div>
              <div className="sb-co-kicker">STYLEBHARAT EXPRESS CHECKOUT</div>
              <h1 className="sb-co-title">Complete Your Order</h1>
              <p className="sb-co-sub">
                Enter delivery details and choose Prepaid or Cash on Delivery
              </p>
            </div>
          </div>

          {onBackToCart && (
            <button
              type="button"
              className="sb-co-back-btn"
              onClick={onBackToCart}
            >
              ← Back to Cart
            </button>
          )}
        </div>

        <form onSubmit={handlePayment} className="sb-co-grid">
          <div className="sb-co-card">
            <h2 className="sb-co-section-title">Customer &amp; Delivery Details</h2>

            <div className="sb-co-fields">
              <div className="sb-co-field">
                <label htmlFor="co-name">Full Name</label>
                <input
                  id="co-name"
                  className="sb-co-input"
                  name="name"
                  value={customer.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className="sb-co-field">
                <label htmlFor="co-contact">Mobile Number</label>
                <input
                  id="co-contact"
                  className="sb-co-input"
                  name="contact"
                  value={customer.contact}
                  onChange={handleChange}
                  placeholder="10-digit mobile number"
                  maxLength={10}
                  required
                />
              </div>

              <div className="sb-co-field is-full">
                <label htmlFor="co-email">Email Address</label>
                <input
                  id="co-email"
                  className="sb-co-input"
                  type="email"
                  name="email"
                  value={customer.email}
                  onChange={handleChange}
                  placeholder="name@example.com"
                  required
                />
              </div>

              <div className="sb-co-field is-full">
                <label htmlFor="co-address">Delivery Address</label>
                <textarea
                  id="co-address"
                  className="sb-co-textarea"
                  name="address"
                  value={customer.address}
                  onChange={handleChange}
                  placeholder="House/Flat no., street, landmark, city & pincode"
                  rows={3}
                  required
                />
              </div>
            </div>

            <div className="sb-co-pay-group">
              <h2 className="sb-co-section-title" style={{ marginBottom: "6px" }}>
                Payment Method
              </h2>

              <div className="sb-co-pay-grid">
                <button
                  type="button"
                  className={`sb-co-pay-option ${!isCod ? "is-selected" : ""}`}
                  onClick={() => {
                    setPaymentMethod("Prepaid");
                    setMessage("");
                  }}
                >
                  <div className="sb-co-pay-top">
                    <span>Pay Online</span>
                    <span className="sb-co-pay-badge">Prepaid</span>
                  </div>
                  <span className="sb-co-pay-desc">
                    UPI, Cards, Netbanking via Razorpay
                  </span>
                </button>

                <button
                  type="button"
                  className={`sb-co-pay-option ${isCod ? "is-selected" : ""}`}
                  onClick={() => {
                    setPaymentMethod("COD");
                    setMessage("");
                  }}
                >
                  <div className="sb-co-pay-top">
                    <span>Cash on Delivery</span>
                    <span className="sb-co-pay-badge">COD</span>
                  </div>
                  <span className="sb-co-pay-desc">
                    Pay ₹{payAmount} when order arrives
                  </span>
                </button>
              </div>
            </div>
          </div>

          <aside className="sb-co-card">
            <h2 className="sb-co-section-title">Order Summary</h2>

            <div className="sb-co-items">
              {cartItems.length > 0 ? (
                cartItems.map((item) => {
                  const thumb = item.image || item.customDesign?.previewUrl || "";
                  const hasThumb = isRenderableImage(thumb);
                  const designName =
                    item.designName ||
                    item.customDesign?.fileName ||
                    item.customText ||
                    "";
                  const placement = item.printPlacement || item.placement || "";
                  const sizeLabel = item.size || item.selectedSize || "";

                  return (
                    <div className="sb-co-item" key={item.cartKey}>
                      <div className="sb-co-item-left">
                        {hasThumb && (
                          <img
                            src={thumb}
                            alt={item.name}
                            className="sb-co-thumb"
                          />
                        )}
                        <div>
                          <p className="sb-co-item-title">
                            {item.name} × {item.qty}
                          </p>
                          {(sizeLabel || item.isCustom || designName || placement) && (
                            <p className="sb-co-item-meta">
                              {[
                                sizeLabel ? `Size: ${sizeLabel}` : "",
                                designName ? `Print: ${designName}` : "",
                                placement,
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          )}
                        </div>
                      </div>
                      <strong className="sb-co-item-price">
                        ₹{item.price * item.qty}
                      </strong>
                    </div>
                  );
                })
              ) : (
                <div className="sb-co-item">
                  <div>
                    <p className="sb-co-item-title">Custom T-shirt</p>
                    <p className="sb-co-item-meta">Default order</p>
                  </div>
                  <strong className="sb-co-item-price">₹{payAmount}</strong>
                </div>
              )}
            </div>

            <div className="sb-co-summary-rows">
              <div className="sb-co-row">
                <span>Items ({totalQty})</span>
                <span>₹{payAmount}</span>
              </div>
              <div className="sb-co-row">
                <span>Payment Mode</span>
                <strong>{isCod ? "Cash on Delivery (COD)" : "Prepaid"}</strong>
              </div>
            </div>

            <div className="sb-co-total">
              <span>{isCod ? "Payable on Delivery" : "Total Amount"}</span>
              <strong>₹{payAmount}</strong>
            </div>

            {message && <p className="sb-co-error">{message}</p>}

            <button
              type="submit"
              className="sb-co-submit"
              disabled={loading}
            >
              {loading
                ? isCod
                  ? "PLACING COD ORDER..."
                  : "PLEASE WAIT..."
                : isCod
                ? `PLACE COD ORDER · ₹${payAmount}`
                : `PAY ₹${payAmount}`}
            </button>
          </aside>
        </form>
      </div>
    </section>
  );
}

export default Checkout;
