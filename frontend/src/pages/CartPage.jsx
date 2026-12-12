const CART_PAGE_STYLES = `
  .sb-cart-shell {
    --bg: #f6f7f9;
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
    min-height: 75vh;
    padding: 24px 16px 52px;
    font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  }
  .sb-cart-wrap {
    max-width: 1120px;
    margin: 0 auto;
  }
  .sb-cart-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
    margin-bottom: 18px;
  }
  .sb-cart-kicker {
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--gold);
  }
  .sb-cart-title {
    margin: 2px 0 0;
    font-size: 24px;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: var(--text);
  }
  .sb-cart-sub {
    margin: 3px 0 0;
    font-size: 13px;
    color: var(--text-muted);
  }
  .sb-cart-continue-link {
    height: 36px;
    padding: 0 14px;
    border-radius: 9px;
    border: 1px solid var(--border-strong);
    background: var(--surface);
    color: var(--text);
    font-size: 12.5px;
    font-weight: 700;
    cursor: pointer;
    transition: background 0.15s ease;
  }
  .sb-cart-continue-link:hover {
    background: var(--surface-subtle);
  }
  .sb-cart-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.45fr) minmax(300px, 0.85fr);
    gap: 20px;
    align-items: start;
  }
  @media (max-width: 880px) {
    .sb-cart-grid {
      grid-template-columns: 1fr;
    }
  }
  .sb-cart-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 18px;
    box-shadow: 0 4px 18px rgba(15, 23, 42, 0.035);
  }
  .sb-cart-items-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .sb-cart-row {
    display: grid;
    grid-template-columns: 76px minmax(0, 1fr) auto auto;
    gap: 14px;
    align-items: center;
    padding: 12px;
    border-radius: 12px;
    border: 1px solid var(--border);
    background: var(--surface-warm);
    transition: border-color 0.15s ease, background 0.15s ease;
  }
  .sb-cart-row:hover {
    border-color: var(--border-strong);
    background: #ffffff;
  }
  @media (max-width: 680px) {
    .sb-cart-row {
      grid-template-columns: 64px minmax(0, 1fr);
    }
    .sb-cart-controls-wrap {
      grid-column: 1 / -1;
      justify-content: space-between;
    }
    .sb-cart-subtotal-col {
      grid-column: 1 / -1;
      text-align: right;
    }
  }
  .sb-cart-thumb {
    width: 76px;
    height: 84px;
    border-radius: 10px;
    object-fit: cover;
    border: 1px solid #e4dccb;
    background: #ffffff;
    flex-shrink: 0;
  }
  .sb-cart-thumb-fallback {
    width: 76px;
    height: 84px;
    border-radius: 10px;
    border: 1px solid #e4dccb;
    background: var(--gold-soft);
    color: var(--gold-dark);
    font-size: 11px;
    font-weight: 800;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .sb-cart-info {
    min-width: 0;
  }
  .sb-cart-name-row {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .sb-cart-item-title {
    margin: 0;
    font-size: 14.5px;
    font-weight: 700;
    color: var(--text);
  }
  .sb-cart-badge {
    font-size: 10px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 2px 7px;
    border-radius: 999px;
    background: var(--gold-soft);
    color: var(--gold-dark);
    border: 1px solid var(--gold-border);
  }
  .sb-cart-custom-meta {
    margin: 4px 0 0;
    font-size: 12px;
    color: #475569;
  }
  .sb-cart-unit-price {
    display: inline-block;
    margin-top: 5px;
    font-size: 12.5px;
    font-weight: 600;
    color: var(--text-muted);
  }
  .sb-cart-controls-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .sb-cart-qty-box {
    display: inline-flex;
    align-items: center;
    border: 1px solid var(--border-strong);
    border-radius: 8px;
    background: var(--surface);
    overflow: hidden;
  }
  .sb-cart-qty-btn {
    width: 30px;
    height: 32px;
    border: none;
    background: transparent;
    color: var(--text);
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
    transition: background 0.12s ease;
  }
  .sb-cart-qty-btn:hover {
    background: var(--surface-subtle);
  }
  .sb-cart-qty-val {
    min-width: 28px;
    text-align: center;
    font-size: 13px;
    font-weight: 700;
  }
  .sb-cart-remove-btn {
    height: 32px;
    padding: 0 10px;
    border-radius: 8px;
    border: 1px solid #fecaca;
    background: #fef2f2;
    color: #dc2626;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.12s ease;
  }
  .sb-cart-remove-btn:hover {
    background: #fee2e2;
  }
  .sb-cart-subtotal-col {
    min-width: 78px;
    text-align: right;
  }
  .sb-cart-subtotal {
    font-size: 15.5px;
    font-weight: 800;
    color: var(--text);
  }
  .sb-cart-summary-card {
    position: sticky;
    top: 20px;
  }
  .sb-cart-summary-title {
    margin: 0 0 14px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--border);
    font-size: 16px;
    font-weight: 800;
    color: var(--text);
  }
  .sb-cart-summary-rows {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding-bottom: 14px;
    border-bottom: 1px solid var(--border);
    font-size: 13.5px;
  }
  .sb-cart-summary-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    color: #475569;
  }
  .sb-cart-total-row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    padding: 14px 0 16px;
  }
  .sb-cart-total-row span {
    font-size: 13px;
    font-weight: 700;
    color: #334155;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .sb-cart-total-row strong {
    font-size: 24px;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: var(--text);
  }
  .sb-cart-checkout-btn {
    width: 100%;
    height: 44px;
    border: none;
    border-radius: 10px;
    background: linear-gradient(135deg, var(--gold-dark) 0%, var(--gold) 100%);
    color: #ffffff;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.04em;
    cursor: pointer;
    transition: opacity 0.15s ease, transform 0.12s ease;
  }
  .sb-cart-checkout-btn:hover {
    opacity: 0.94;
  }
  .sb-cart-secondary-btn {
    width: 100%;
    height: 38px;
    margin-top: 8px;
    border-radius: 9px;
    border: 1px solid var(--border-strong);
    background: var(--surface);
    color: var(--text);
    font-size: 12.5px;
    font-weight: 700;
    cursor: pointer;
    transition: background 0.15s ease;
  }
  .sb-cart-secondary-btn:hover {
    background: var(--surface-subtle);
  }
  .sb-cart-policy-box {
    margin-top: 14px;
    padding: 11px 12px;
    border-radius: 10px;
    background: var(--surface-warm);
    border: 1px solid #eadbc0;
  }
  .sb-cart-policy-box strong {
    display: block;
    font-size: 12px;
    font-weight: 800;
    color: var(--gold-dark);
  }
  .sb-cart-policy-box p {
    margin: 4px 0 0;
    font-size: 11.5px;
    line-height: 1.45;
    color: #475569;
  }
  .sb-cart-empty {
    text-align: center;
    padding: 40px 20px;
  }
  .sb-cart-empty h2 {
    margin: 0 0 6px;
    font-size: 19px;
    font-weight: 800;
  }
  .sb-cart-empty p {
    margin: 0 0 18px;
    font-size: 13.5px;
    color: var(--text-muted);
  }
  .sb-cart-empty-actions {
    display: flex;
    justify-content: center;
    gap: 10px;
    flex-wrap: wrap;
  }
  .sb-cart-btn-dark {
    height: 40px;
    padding: 0 18px;
    border-radius: 9px;
    border: none;
    background: var(--text);
    color: #ffffff;
    font-size: 12.5px;
    font-weight: 700;
    cursor: pointer;
  }
  .sb-cart-btn-light {
    height: 40px;
    padding: 0 18px;
    border-radius: 9px;
    border: 1px solid var(--border-strong);
    background: var(--surface);
    color: var(--text);
    font-size: 12.5px;
    font-weight: 700;
    cursor: pointer;
  }
`;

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
  items = [],
  totalAmount = 0,
  onUpdateQty,
  onRemove,
  onContinueShopping,
  onGoCustomize,
  onGoCheckout,
}) {
  const safeItems = Array.isArray(items) ? items : [];
  const totalQty = safeItems.reduce(
    (sum, item) => sum + Math.max(1, Number(item.qty || 1)),
    0
  );

  return (
    <section className="sb-cart-shell">
      <style>{CART_PAGE_STYLES}</style>
      <div className="sb-cart-wrap">
        <div className="sb-cart-head">
          <div>
            <div className="sb-cart-kicker">STYLEBHARAT BAG</div>
            <h1 className="sb-cart-title">Your Shopping Cart</h1>
            <p className="sb-cart-sub">
              {safeItems.length === 0
                ? "No items added yet"
                : `${totalQty} item(s) ready for checkout`}
            </p>
          </div>

          {safeItems.length > 0 && onContinueShopping && (
            <button
              type="button"
              className="sb-cart-continue-link"
              onClick={onContinueShopping}
            >
              ← Continue Shopping
            </button>
          )}
        </div>

        {safeItems.length === 0 ? (
          <div className="sb-cart-card sb-cart-empty">
            <h2>Your cart is empty</h2>
            <p>Explore ready-to-wear catalogue pieces or upload your custom logo.</p>
            <div className="sb-cart-empty-actions">
              <button
                type="button"
                className="sb-cart-btn-dark"
                onClick={onGoCustomize}
              >
                CUSTOMIZE A T-SHIRT
              </button>
              <button
                type="button"
                className="sb-cart-btn-light"
                onClick={onContinueShopping}
              >
                BROWSE DESIGNS
              </button>
            </div>
          </div>
        ) : (
          <div className="sb-cart-grid">
            <div className="sb-cart-card">
              <div className="sb-cart-items-list">
                {safeItems.map((item) => {
                  const showImg = isRenderableImage(item.image);
                  const qty = Math.max(1, Number(item.qty || 1));
                  const unitPrice = Number(item.price || 0);

                  return (
                    <div className="sb-cart-row" key={item.cartKey}>
                      {showImg ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="sb-cart-thumb"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                            const fallback = e.currentTarget.nextElementSibling;
                            if (fallback) fallback.style.display = "flex";
                          }}
                        />
                      ) : null}

                      <div
                        className="sb-cart-thumb-fallback"
                        style={{ display: showImg ? "none" : "flex" }}
                      >
                        <span>{item.isCustom ? "CUSTOM" : "TEE"}</span>
                      </div>

                      <div className="sb-cart-info">
                        <div className="sb-cart-name-row">
                          <h3 className="sb-cart-item-title">{item.name}</h3>
                          {item.isCustom && (
                            <span className="sb-cart-badge">Custom Print</span>
                          )}
                        </div>

                        {item.isCustom && (item.designName || item.printPlacement) && (
                          <p className="sb-cart-custom-meta">
                            {[
                              item.designName ? `Print: ${item.designName}` : "",
                              item.printPlacement || "",
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        )}

                        <span className="sb-cart-unit-price">
                          ₹{unitPrice} each
                        </span>
                      </div>

                      <div className="sb-cart-controls-wrap">
                        <div className="sb-cart-qty-box">
                          <button
                            type="button"
                            className="sb-cart-qty-btn"
                            aria-label="Decrease quantity"
                            onClick={() => onUpdateQty(item.cartKey, -1)}
                          >
                            −
                          </button>
                          <span className="sb-cart-qty-val">{qty}</span>
                          <button
                            type="button"
                            className="sb-cart-qty-btn"
                            aria-label="Increase quantity"
                            onClick={() => onUpdateQty(item.cartKey, 1)}
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          className="sb-cart-remove-btn"
                          onClick={() => onRemove(item.cartKey)}
                        >
                          Remove
                        </button>
                      </div>

                      <div className="sb-cart-subtotal-col">
                        <strong className="sb-cart-subtotal">
                          ₹{unitPrice * qty}
                        </strong>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <aside className="sb-cart-card sb-cart-summary-card">
              <h2 className="sb-cart-summary-title">Order Summary</h2>

              <div className="sb-cart-summary-rows">
                <div className="sb-cart-summary-row">
                  <span>Items ({totalQty})</span>
                  <strong>₹{totalAmount}</strong>
                </div>
                <div className="sb-cart-summary-row">
                  <span>Delivery</span>
                  <span>Calculated at checkout</span>
                </div>
              </div>

              <div className="sb-cart-total-row">
                <span>Total Payable</span>
                <strong>₹{totalAmount}</strong>
              </div>

              <button
                type="button"
                className="sb-cart-checkout-btn"
                onClick={onGoCheckout}
              >
                PROCEED TO CHECKOUT →
              </button>

              {onContinueShopping && (
                <button
                  type="button"
                  className="sb-cart-secondary-btn"
                  onClick={onContinueShopping}
                >
                  ← Continue Shopping
                </button>
              )}

              <div className="sb-cart-policy-box">
                <strong>Replacement &amp; Return Policy</strong>
                <p>
                  Catalogue items: easy replacement/return within 7 days of delivery
                  in unused condition with tags. Custom logo/printed items: free
                  replacement if damaged, misprinted, or wrong size delivered.
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}

export default CartPage;