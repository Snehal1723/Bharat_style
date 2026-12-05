import { useState } from "react";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(
  /\/+$/,
  ""
);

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
        name: sizeLabel ? `${item.name || "Custom T-Shirt"} (${sizeLabel})` : item.name || "Custom T-Shirt",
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

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [paymentId, setPaymentId] = useState("");
  const [orderId, setOrderId] = useState("");
  const [confirmedAmount, setConfirmedAmount] = useState(payAmount);

  const handleChange = (e) => {
    setCustomer((prev) => ({ ...prev, [e.target.name]: e.target.value }));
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
        customer_name: customer.name.trim(),
        customer_contact: customer.contact.trim(),
        delivery_address: customer.address.trim(),
        amount: amountToCharge,
        items: formattedItems,
      }),
    });

    const verifyData = await verifyResponse.json().catch(() => ({}));
    if (!verifyResponse.ok || !verifyData.verified) {
      throw new Error(verifyData.detail || "Payment verification failed.");
    }

    setPaymentId(verifyData.order?.payment_id || razorpay_payment_id);
    setOrderId(verifyData.order?.id || "");
    setPaymentSuccess(true);
    setMessage("Payment verified and order placed!");
    onPaymentSuccess?.(verifyData.order);
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    setMessage("");

    if (
      !customer.name.trim() ||
      !customer.email.trim() ||
      !customer.contact.trim() ||
      !customer.address.trim()
    ) {
      setMessage("Please fill all customer details.");
      return;
    }

    if (!/^\d{10}$/.test(customer.contact.trim())) {
      setMessage("Please enter a valid 10-digit mobile number.");
      return;
    }

    const amountToCharge = payAmount;
    const formattedItems = normalizeOrderItems(cartItems);
    setConfirmedAmount(amountToCharge);
    setLoading(true);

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
        throw new Error(orderData.detail || "Order creation failed.");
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
          (i) =>
            `${i.name} (Print: ${i.designName || "Standard"}) x${i.qty}`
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
              err.message ||
                "Payment may have succeeded, but verification failed. Please check before retrying."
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
      setMessage(error.message || "Something went wrong.");
      setLoading(false);
    }
  };

  if (paymentSuccess) {
    return (
      <div className="checkout-page">
        <div className="checkout-card success-card">
          <div className="success-icon">✓</div>
          <h1>Payment Successful!</h1>
          <p>Thank you for shopping with StyleBharat.</p>
          {orderId && (
            <p>
              <strong>Order ID:</strong> {orderId}
            </p>
          )}
          <p>
            <strong>Amount:</strong> ₹{confirmedAmount}
          </p>
          <p>
            <strong>Payment ID:</strong> {paymentId}
          </p>
          <a href="/" className="checkout-home-btn">
            Back to Home
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="checkout-card">
        {onBackToCart && (
          <button
            type="button"
            className="simple-back-link"
            onClick={onBackToCart}
          >
            ← Back to Cart
          </button>
        )}

        <h1>STYLEBHARAT</h1>
        <p className="checkout-subtitle">Complete Your Order</p>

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
              <div className="checkout-product" key={item.cartKey}>
                <div className="checkout-item-left">
                  {hasThumb && (
                    <img
                      src={thumb}
                      alt={item.name}
                      className="checkout-item-thumb"
                    />
                  )}
                  <div>
                    <h3>
                      {item.name} × {item.qty}
                    </h3>
                    {sizeLabel && <p>Size: {sizeLabel}</p>}
                    {(item.isCustom || designName || placement) && (
                      <p>
                        {designName ? `Print: ${designName}` : "Custom Print"}
                        {placement ? ` · ${placement}` : ""}
                      </p>
                    )}
                  </div>
                </div>
                <strong>₹{item.price * item.qty}</strong>
              </div>
            );
          })
        ) : (
          <div className="checkout-product">
            <div>
              <h3>Custom T-shirt</h3>
              <p>Default order</p>
            </div>
            <strong>₹{payAmount}</strong>
          </div>
        )}

        <h2>Customer Details</h2>

        <form onSubmit={handlePayment}>
          <label>Full Name</label>
          <input
            name="name"
            value={customer.name}
            onChange={handleChange}
            placeholder="Enter your name"
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            value={customer.email}
            onChange={handleChange}
            placeholder="Enter your email"
            required
          />

          <label>Mobile Number</label>
          <input
            name="contact"
            value={customer.contact}
            onChange={handleChange}
            placeholder="10-digit mobile number"
            maxLength={10}
            required
          />

          <label>Delivery Address</label>
          <textarea
            name="address"
            value={customer.address}
            onChange={handleChange}
            placeholder="Enter your complete address"
            rows={3}
            required
          />

          <div className="checkout-total">
            <span>Total Amount</span>
            <strong>₹{payAmount}</strong>
          </div>

          {message && <p className="error-message">{message}</p>}

          <button type="submit" className="pay-now-btn" disabled={loading}>
            {loading ? "PLEASE WAIT..." : `PAY ₹${payAmount}`}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Checkout;