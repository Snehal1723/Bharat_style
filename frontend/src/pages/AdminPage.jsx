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

const STATUSES = ["Pending", "Printing", "Shipped", "Delivered", "Cancelled"];

const EMPTY_PRODUCT = {
  name: "",
  category: "MEN",
  price: "",
  mrp: "",
  stock: "20",
  image: "",
  description: "",
  is_combo: false,
  pack_qty: "1",
  pack_label: "",
};

const EMPTY_ORDER = {
  customerName: "",
  customerContact: "",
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

function statusClass(status = "") {
  const s = status.toLowerCase();
  if (s === "delivered") return "is-delivered";
  if (s === "shipped") return "is-shipped";
  if (s === "printing") return "is-printing";
  if (s === "cancelled") return "is-cancelled";
  return "is-pending";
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
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);

  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [orderForm, setOrderForm] = useState(EMPTY_ORDER);
  const [showAddOrder, setShowAddOrder] = useState(false);

  const [syncing, setSyncing] = useState(false);
  const [toast, setToast] = useState("");

  const productImageRef = useRef(null);
  const orderImageRef = useRef(null);

  const notify = (msg) => setToast(msg);

  const syncWithApi = async (tok = adminToken) => {
    setSyncing(true);
    try {
      const [ordRes, prodRes] = await Promise.all([
        fetchAdminOrders(tok.trim()),
        fetchAdminProducts(tok.trim()),
      ]);
      setOrders(Array.isArray(ordRes) ? ordRes : ordRes.orders || []);
      setProducts(Array.isArray(prodRes) ? prodRes : prodRes.products || []);
      notify("Synced with PostgreSQL.");
    } catch (err) {
      const msg = err.message || "Could not sync with backend API.";
      if (
        msg.toLowerCase().includes("401") ||
        msg.toLowerCase().includes("token")
      ) {
        setAuthError("Invalid admin token. Please sign in again.");
        setUnlocked(false);
      } else {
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

  const readFileAsDataUrl = (file, onDone) => {
    if (!file || !file.type.startsWith("image/")) {
      notify("Please select a PNG, JPG, or WEBP image.");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      notify("Image size must be under 3 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") onDone(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    const price = Number(productForm.price);
    const mrpVal = productForm.mrp ? Number(productForm.mrp) : null;
    const stock = Math.max(0, Number(productForm.stock || 0));
    const isCombo = Boolean(productForm.is_combo);
    const packQty = isCombo ? Math.max(2, Number(productForm.pack_qty || 2)) : 1;
    const packLabel = isCombo
      ? productForm.pack_label.trim() || `for ${packQty} pcs`
      : "";

    if (!productForm.name.trim() || Number.isNaN(price) || price <= 0) {
      notify("Enter product name and valid price.");
      return;
    }

    const payload = {
      name: productForm.name.trim(),
      category: productForm.category,
      price,
      mrp: mrpVal && mrpVal > price ? mrpVal : null,
      stock,
      image: productForm.image.trim(),
      description: productForm.description.trim(),
      is_combo: isCombo,
      pack_qty: packQty,
      pack_label: packLabel,
    };

    try {
      const data = await createAdminProduct(payload, adminToken.trim());
      const created = data.product || { id: `prod-${Date.now()}`, ...payload };
      setProducts((prev) => [created, ...prev]);
      setProductForm(EMPTY_PRODUCT);
      if (productImageRef.current) productImageRef.current.value = "";
      notify(
        `Added ${created.is_combo ? "Combo Pack" : "Product"} "${created.name}".`
      );
    } catch (err) {
      notify(err.message || "Error adding product.");
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      await deleteAdminProduct(id, adminToken.trim());
      setProducts((prev) => prev.filter((p) => (p.id ?? p._id) !== id));
      notify("Deleted from catalogue.");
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
      const idStr = String(o.id ?? o.order_id ?? idx).toLowerCase();
      const nameStr = String(
        o.customer_name || o.customer?.name || ""
      ).toLowerCase();
      return idStr.includes(q) || nameStr.includes(q);
    });
  }, [orders, statusFilter, search]);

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
            Catalogue ({products.length})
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
                <span className="adm-tag">CATALOGUE &amp; COMBOS</span>
                <h2>Catalogue &amp; Combo Packs</h2>
                <p>
                  Add single T-shirts or multi-piece combo packs (e.g. Pack of 2
                  or 5) with pricing and stock.
                </p>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setView("catalogue")}
                >
                  Open Catalogue →
                </button>
              </div>

              <div className="adm-card">
                <span className="adm-tag">ORDERS</span>
                <h2>Order Management Page</h2>
                <p>View orders, check print specs, and update fulfillment status.</p>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setView("orders")}
                >
                  Open Orders →
                </button>
              </div>
            </div>
          </>
        )}

        {view === "catalogue" && (
          <div className="adm-two-cards">
            <form className="adm-card adm-stack" onSubmit={handleAddProduct}>
              <h2>Add Product or Combo Pack</h2>

              <label className="adm-field">
                <span>Title</span>
                <input
                  value={productForm.name}
                  onChange={(e) =>
                    setProductForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="e.g. Customized Polo T-Shirts Combo"
                  required
                />
              </label>

              <div className="adm-grid-2">
                <label className="adm-field">
                  <span>Category</span>
                  <select
                    value={productForm.category}
                    onChange={(e) =>
                      setProductForm((p) => ({ ...p, category: e.target.value }))
                    }
                  >
                    <option value="MEN">MEN</option>
                    <option value="WOMEN">WOMEN</option>
                    <option value="OVERSIZED">OVERSIZED</option>
                    <option value="COMBO">COMBO</option>
                  </select>
                </label>

                <label className="adm-field">
                  <span>Pack / Combo Price (₹)</span>
                  <input
                    type="number"
                    min="1"
                    value={productForm.price}
                    onChange={(e) =>
                      setProductForm((p) => ({ ...p, price: e.target.value }))
                    }
                    placeholder="1522"
                    required
                  />
                </label>
              </div>

              <div className="adm-grid-2">
                <label className="adm-field">
                  <span>MRP (₹ Optional, for % OFF badge)</span>
                  <input
                    type="number"
                    min="1"
                    value={productForm.mrp}
                    onChange={(e) =>
                      setProductForm((p) => ({ ...p, mrp: e.target.value }))
                    }
                    placeholder="1620"
                  />
                </label>

                <label className="adm-field">
                  <span>Stock (Packs / Units)</span>
                  <input
                    type="number"
                    min="0"
                    value={productForm.stock}
                    onChange={(e) =>
                      setProductForm((p) => ({ ...p, stock: e.target.value }))
                    }
                  />
                </label>
              </div>

              <label className="adm-field">
                <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <input
                    type="checkbox"
                    checked={Boolean(productForm.is_combo)}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setProductForm((p) => ({
                        ...p,
                        is_combo: checked,
                        category: checked && p.category === "MEN" ? "COMBO" : p.category,
                        pack_qty: checked ? p.pack_qty || "2" : "1",
                        pack_label: checked
                          ? p.pack_label || `for ${Math.max(2, Number(p.pack_qty || 2))} pcs`
                          : "",
                      }));
                    }}
                  />
                  <strong>This is a Combo Pack (multi-piece bundle)</strong>
                </span>
              </label>

              {productForm.is_combo && (
                <div className="adm-grid-2">
                  <label className="adm-field">
                    <span>Pieces in Combo</span>
                    <input
                      type="number"
                      min="2"
                      value={productForm.pack_qty}
                      onChange={(e) => {
                        const qtyVal = e.target.value;
                        const numQty = Math.max(2, Number(qtyVal || 2));
                        setProductForm((p) => ({
                          ...p,
                          pack_qty: qtyVal,
                          pack_label: `for ${numQty} pcs`,
                        }));
                      }}
                    />
                  </label>

                  <label className="adm-field">
                    <span>Pack Label (shown next to price)</span>
                    <input
                      value={productForm.pack_label}
                      onChange={(e) =>
                        setProductForm((p) => ({
                          ...p,
                          pack_label: e.target.value,
                        }))
                      }
                      placeholder="for 2 pcs / for 5 pcs"
                    />
                  </label>
                </div>
              )}

              <div className="adm-grid-2">
                <label className="adm-field">
                  <span>Photo File</span>
                  <input
                    ref={productImageRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) =>
                      readFileAsDataUrl(e.target.files?.[0], (url) =>
                        setProductForm((p) => ({ ...p, image: url }))
                      )
                    }
                  />
                </label>

                <label className="adm-field">
                  <span>Or Image URL</span>
                  <input
                    value={productForm.image}
                    onChange={(e) =>
                      setProductForm((p) => ({ ...p, image: e.target.value }))
                    }
                    placeholder="https://... or /images/combo.jpg"
                  />
                </label>
              </div>

              {hasImageSrc(productForm.image) && (
                <div className="adm-preview-strip">
                  <img
                    src={productForm.image}
                    alt="Preview"
                    className="adm-thumb"
                  />
                  <span>Photo selected</span>
                  <button
                    type="button"
                    className="adm-del"
                    onClick={() => {
                      setProductForm((p) => ({ ...p, image: "" }));
                      if (productImageRef.current)
                        productImageRef.current.value = "";
                    }}
                  >
                    Clear
                  </button>
                </div>
              )}

              <label className="adm-field">
                <span>Notes / Specs</span>
                <textarea
                  rows={2}
                  value={productForm.description}
                  onChange={(e) =>
                    setProductForm((p) => ({
                      ...p,
                      description: e.target.value,
                    }))
                  }
                  placeholder="240 GSM combed cotton · Custom logo print"
                />
              </label>

              <button type="submit" className="btn-primary">
                {productForm.is_combo ? "+ Add Combo Pack" : "+ Add Product"}
              </button>
            </form>

            <div className="adm-card adm-stack">
              <h2>Catalogue Items ({products.length})</h2>
              {products.length === 0 ? (
                <p className="adm-muted">No products in database yet.</p>
              ) : (
                products.map((prod, idx) => {
                  const pid = prod.id ?? prod._id ?? idx;
                  const stock = Number(prod.stock || 0);
                  const label =
                    prod.pack_label ||
                    (prod.is_combo && prod.pack_qty > 1
                      ? `for ${prod.pack_qty} pcs`
                      : "");
                  return (
                    <div className="adm-list-row" key={pid}>
                      <div className="adm-item-info">
                        {hasImageSrc(prod.image) ? (
                          <img
                            src={prod.image}
                            alt={prod.name}
                            className="adm-thumb"
                          />
                        ) : (
                          <div className="adm-thumb is-badge">
                            {prod.is_combo ? "COMBO" : "TEE"}
                          </div>
                        )}
                        <div>
                          <strong>{prod.name}</strong>
                          <small>
                            {prod.category} · ₹{prod.price}{" "}
                            {label ? `(${label})` : ""} ·{" "}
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
                <div className="adm-grid-2">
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

                <div className="adm-grid-3">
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

                <div className="adm-grid-2">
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
                      placeholder="City, area"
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
                placeholder="Search ID or name..."
              />
            </div>

            {visibleOrders.length === 0 ? (
              <p className="adm-muted">No matching orders.</p>
            ) : (
              visibleOrders.map((order, idx) => {
                const oid = order.id ?? order.order_id ?? `ORD-${idx + 1}`;
                const st = order.status || "Pending";
                const items = Array.isArray(order.items) ? order.items : [];

                return (
                  <article className="adm-order" key={oid}>
                    <div className="adm-order-top">
                      <div>
                        <div className="adm-row">
                          <span className="adm-oid">#{oid}</span>
                          <span className={`adm-pill ${statusClass(st)}`}>
                            {st}
                          </span>
                        </div>
                        <h3>
                          {order.customer_name || order.customer?.name || "Customer"}
                        </h3>
                        {(order.customer_contact || order.customer?.contact) && (
                          <small>
                            {order.customer_contact || order.customer?.contact}
                          </small>
                        )}
                      </div>

                      <div className="adm-order-right">
                        <strong>₹{order.amount ?? order.total_amount ?? 0}</strong>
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
                          const src = it.image || it.preview || it.design_url;
                          return (
                            <div className="adm-item-info" key={it.cartKey || i}>
                              {hasImageSrc(src) ? (
                                <img src={src} alt={it.name} className="adm-thumb" />
                              ) : (
                                <div className="adm-thumb is-badge">
                                  {it.designName ? "ART" : "TEE"}
                                </div>
                              )}
                              <div>
                                <strong>
                                  {it.name} × {it.qty || 1}
                                </strong>
                                {(it.designName || it.printPlacement) && (
                                  <small>
                                    {[it.designName, it.printPlacement]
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
    </section>
  );
}

export default AdminPage;