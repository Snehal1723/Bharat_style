import { useState } from "react";

const API_URL = "http://localhost:8000";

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
  const [confirmedAmount, setConfirmedAmount] = useState(payAmount);

  const handleChange = (e) => {
    setCustomer((prev) => ({ ...prev, [e.target.name]: e.target.value }));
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

    if (!/^\d{10}$/.test(customer.contact)) {
      setMessage("Please enter a valid 10-digit mobile number.");
      return;
    }

    const amountToCharge = payAmount;
    setConfirmedAmount(amountToCharge);
    setLoading(true);

    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        throw new Error("Unable to load Razorpay Checkout.");
      }

      const orderResponse = await fetch(`${API_URL}/api/payment/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Math.round(amountToCharge * 100),
        }),
      });

      const orderData = await orderResponse.json();
      if (!orderResponse.ok) {
        throw new Error(orderData.detail || "Order creation failed.");
      }

      const itemsSummary =
        cartItems.length > 0
          ? cartItems
              .map(
                (i) =>
                  `${i.name} (Print: ${i.designName || "Standard"}) x${i.qty}`
              )
              .join(" | ")
          : "Custom T-shirt (Demo product)";

      const options = {
        key: orderData.key,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "BHARAT STYLE",
        description:
          cartItems.length > 0
            ? `Order (${cartItems.length} item(s))`
            : "Custom T-shirt Purchase",
        order_id: orderData.order_id,
        prefill: {
          name: customer.name,
          email: customer.email,
          contact: customer.contact,
        },
        notes: {
          delivery_address: customer.address,
          items: itemsSummary,
        },
        theme: { color: "#d95d39" },
        handler: async function (response) {
          try {
            setMessage("Verifying payment...");
            const verifyResponse = await fetch(`${API_URL}/api/payment/verify`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verifyData = await verifyResponse.json();
            if (!verifyResponse.ok || !verifyData.success) {
              throw new Error(verifyData.detail || "Payment verification failed.");
            }

            setPaymentId(verifyData.payment_id);
            setPaymentSuccess(true);
            setMessage("Payment verified successfully!");
            onPaymentSuccess?.();
          } catch {
            setMessage(
              "Payment may have succeeded, but verification failed. Please check the Razorpay dashboard before retrying."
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
          <p>Thank you for shopping with Bharat Style.</p>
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

        <h1>BHARAT STYLE</h1>
        <p className="checkout-subtitle">Complete Your Order</p>

        {cartItems.length > 0 ? (
          cartItems.map((item) => {
            const hasThumb = isRenderableImage(item.image);
            return (
              <div className="checkout-product" key={item.cartKey}>
                <div className="checkout-item-left">
                  {hasThumb && (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="checkout-item-thumb"
                    />
                  )}
                  <div>
                    <h3>
                      {item.name} × {item.qty}
                    </h3>
                    {item.isCustom && (
                      <p>
                        Print: {item.designName} · {item.printPlacement}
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
