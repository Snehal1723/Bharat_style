function isRenderableImage(src = "") {
  if (!src || typeof src !== "string") return false;
  return (
    src.startsWith("data:image/") ||
    src.startsWith("http://") ||
    src.startsWith("https://") ||
    src.startsWith("/")
  );
}

function CartPage({
  items,
  totalAmount,
  onUpdateQty,
  onRemove,
  onContinueShopping,
  onGoCustomize,
  onGoCheckout,
}) {
  return (
    <section className="page-cart">
      <div className="cart-page-box">
        <h1>Your Shopping Cart</h1>

        {items.length === 0 ? (
          <div className="cart-empty-box">
            <p>Your cart is empty.</p>
            <div className="hero-buttons">
              <button
                type="button"
                className="btn-primary"
                onClick={onGoCustomize}
              >
                CUSTOMIZE A T-SHIRT
              </button>
              <button
                type="button"
                className="btn-outline"
                onClick={onContinueShopping}
              >
                BROWSE DESIGNS
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="cart-page-items">
              {items.map((item) => {
                const showImg = isRenderableImage(item.image);

                return (
                  <div className="cart-page-row" key={item.cartKey}>
                    {showImg ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="cart-page-thumb"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                          const fallback = e.currentTarget.nextElementSibling;
                          if (fallback) fallback.style.display = "flex";
                        }}
                      />
                    ) : null}

                    <div
                      className="cart-page-thumb cart-thumb-fallback"
                      style={{ display: showImg ? "none" : "flex" }}
                    >
                      <span>{item.isCustom ? "CUSTOM" : "TEE"}</span>
                    </div>

                    <div className="cart-page-info">
                      <h3>{item.name}</h3>
                      {item.isCustom && (
                        <p>
                          Print File: <strong>{item.designName}</strong> ·{" "}
                          {item.printPlacement}
                        </p>
                      )}
                      <span>₹{item.price} each</span>
                    </div>

                    <div className="cart-page-controls">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartKey, -1)}
                      >
                        −
                      </button>
                      <span>{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.cartKey, 1)}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemove(item.cartKey)}
                      >
                        Remove
                      </button>
                    </div>

                    <strong className="cart-page-subtotal">
                      ₹{item.price * item.qty}
                    </strong>
                  </div>
                );
              })}
            </div>

            <div className="cart-page-footer">
              <div>
                <span>Total Payable</span>
                <h2>₹{totalAmount}</h2>
              </div>
              <div className="cart-page-buttons">
                <button
                  type="button"
                  className="btn-outline"
                  onClick={onContinueShopping}
                >
                  ← Continue Shopping
                </button>
                <button
                  type="button"
                  className="pay-now-btn"
                  onClick={onGoCheckout}
                >
                  PROCEED TO CHECKOUT →
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default CartPage;
