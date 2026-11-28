import { useMemo, useState } from "react";
import Hero from "../components/Hero";
import Categories from "../components/Categories";
import Products from "../components/Products";

const FALLBACK_SINGLE_PRODUCTS = [
  {
    id: "single-1",
    name: "Classic White Custom Tee",
    price: 499,
    category: "MEN",
    stock: 20,
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=700",
    description: "Minimal Collection · Single Tee",
    is_combo: false,
    pack_qty: 1,
    pack_label: "",
  },
  {
    id: "single-2",
    name: "Oversized Streetwear Tee",
    price: 699,
    category: "OVERSIZED",
    stock: 20,
    image:
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=700",
    description: "Streetwear · Single Tee",
    is_combo: false,
    pack_qty: 1,
    pack_label: "",
  },
  {
    id: "single-3",
    name: "Creative Graphic Tee",
    price: 599,
    category: "WOMEN",
    stock: 20,
    image:
      "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=700",
    description: "Graphic Collection · Single Tee",
    is_combo: false,
    pack_qty: 1,
    pack_label: "",
  },
];

const FALLBACK_COMBO_PRODUCTS = [
  {
    id: "combo-2",
    name: "Customized Polo T-Shirts Combo",
    price: 1522,
    mrp: 1620,
    category: "COMBO",
    stock: 15,
    image:
      "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=700",
    description: "Team / Bulk Pack · Company Logo Print",
    is_combo: true,
    pack_qty: 2,
    pack_label: "for 2 pcs",
  },
  {
    id: "combo-5",
    name: "Bulk Studio Tees Pack",
    price: 2249,
    mrp: 2650,
    category: "COMBO",
    stock: 12,
    image:
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=700",
    description: "Bulk / Event Pack · 240 GSM Cotton",
    is_combo: true,
    pack_qty: 5,
    pack_label: "for 5 pcs",
  },
];

function isComboItem(item) {
  return (
    Boolean(item?.is_combo) ||
    String(item?.category || "").toUpperCase() === "COMBO"
  );
}

function getDiscountPct(price, mrp) {
  const p = Number(price);
  const m = Number(mrp);
  if (!m || m <= p || p <= 0) return 0;
  return Math.round(((m - p) / m) * 100);
}

function scrollToId(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

function Home({
  products = [],
  onNavigate,
  onOpenCollection,
  onAddProduct,
  onStartCustomize,
  onSelectCombo,
  searchQuery = "",
}) {
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  const { singleProducts, comboProducts } = useMemo(() => {
    const list = Array.isArray(products) ? products : [];
    const singles = list.filter((item) => !isComboItem(item));
    const combos = list.filter((item) => isComboItem(item));

    return {
      singleProducts: singles.length > 0 ? singles : FALLBACK_SINGLE_PRODUCTS,
      comboProducts: combos.length > 0 ? combos : FALLBACK_COMBO_PRODUCTS,
    };
  }, [products]);

  const handleCategorySelect = (cat) => {
    const upper = (cat || "ALL").toUpperCase();
    const slugPath =
      upper === "ALL" ? "/collection" : `/collection/${upper.toLowerCase()}`;

    if (typeof onOpenCollection === "function") {
      onOpenCollection(upper);
      return;
    }

    try {
      window.history.pushState({}, "", slugPath);
      window.dispatchEvent(new PopStateEvent("popstate"));
    } catch {
      window.location.hash = `#${slugPath}`;
    }
  };

  const handleBulkSelect = (combo) => {
    if (onSelectCombo) {
      onSelectCombo(combo);
      return;
    }
    if (onStartCustomize) {
      onStartCustomize({
        ...combo,
        defaultQty: Math.max(2, Number(combo.pack_qty || 5)),
        isBulk: true,
      });
      return;
    }
    onNavigate?.("customize");
  };

  return (
    <div className="home-dual-page home-look-v2">
      <Hero
        onShopClick={() => scrollToId("single-order-section")}
        onCustomizeClick={() => scrollToId("custom-order-section")}
      />

      {/* Quick Jump Cards for the 3 Flows */}
      <div className="mode-jump-bar" aria-label="Order Sections">
        <button
          type="button"
          className="mode-pill"
          onClick={() => scrollToId("single-order-section")}
        >
          <span>01</span>
          <div>
            <strong>SINGLE ORDER</strong>
            <small>1 T-shirt ready or single piece order</small>
          </div>
        </button>

        <button
          type="button"
          className="mode-pill"
          onClick={() => scrollToId("bulk-combo-section")}
        >
          <span>02</span>
          <div>
            <strong>BULK &amp; COMBO ORDER</strong>
            <small>Combo packs (2 / 5+ pcs) &amp; bulk printing</small>
          </div>
        </button>

        <button
          type="button"
          className="mode-pill mode-pill-custom"
          onClick={() => scrollToId("custom-order-section")}
        >
          <span>03</span>
          <div>
            <strong>SWATACHE CUSTOMISED TEE</strong>
            <small>Upload your own design &amp; customize</small>
          </div>
        </button>
      </div>

      {/* 1. SINGLE ORDER */}
      <section
        id="single-order-section"
        className="home-mode-block catalogue-mode-block"
      >
        <div className="mode-banner-header">
          <div>
            <p className="eyebrow">01 · SINGLE ORDER</p>
            <h2>SINGLE T-SHIRTS</h2>
            <p>
              Order a single T-shirt directly or customize one piece with your
              print.
            </p>
          </div>
          <span className="mode-badge">SINGLE PIECE</span>
        </div>

        <Categories
          selectedCategory={selectedCategory}
          onSelectCategory={handleCategorySelect}
        />

        <Products
          products={singleProducts}
          selectedCategory={selectedCategory}
          searchQuery={searchQuery}
          onCustomizeClick={onStartCustomize}
          onQuickAdd={onAddProduct}
          onOpenCustomizePage={() => onNavigate?.("customize")}
        />
      </section>

      {/* 2. BULK & COMBO ORDER */}
      <section
        id="bulk-combo-section"
        className="home-mode-block catalogue-mode-block"
      >
        <div className="mode-banner-header">
          <div>
            <p className="eyebrow">02 · BULK &amp; COMBO ORDER</p>
            <h2>COMBO &amp; BULK PACKS</h2>
            <p>
              Select a combo pack for color, sizes, quantity slabs, and bulk
              printing.
            </p>
          </div>
          <span className="mode-badge">COMBO / BULK</span>
        </div>

        <div className="pinterest-grid">
          {comboProducts.map((combo, idx) => {
            const outOfStock =
              typeof combo.stock === "number" && combo.stock <= 0;
            const discountPct = getDiscountPct(combo.price, combo.mrp);
            const packLabel =
              combo.pack_label ||
              (combo.pack_qty > 1 ? `for ${combo.pack_qty} pcs` : "Combo Pack");
            const heights = ["tall", "short", "medium"];

            return (
              <article
                className="pinterest-card"
                key={combo.id || idx}
                style={{ cursor: "pointer" }}
                onClick={() => onSelectCombo?.(combo)}
              >
                <div
                  className={`product-image ${
                    combo.height || heights[idx % heights.length]
                  }`}
                >
                  <img
                    src={
                      combo.image ||
                      "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=700"
                    }
                    alt={combo.name}
                  />

                  {discountPct > 0 && (
                    <span className="combo-off-badge">{discountPct}% OFF</span>
                  )}

                  <button
                    type="button"
                    className="customize-product"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleBulkSelect(combo);
                    }}
                  >
                    BULK CUSTOMIZE →
                  </button>
                </div>

                <div className="product-info">
                  <div>
                    <span>COMBO PACK</span>
                    <h3>{combo.name}</h3>
                  </div>

                  <div className="product-price-actions">
                    <div>
                      <strong>₹{combo.price}</strong>
                      <small className="pack-label"> {packLabel}</small>
                    </div>
                    {onAddProduct && (
                      <button
                        type="button"
                        className="add-cart"
                        aria-label={`Add ${combo.name} to cart`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onAddProduct({
                            ...combo,
                            qty: 1,
                            isBulk: true,
                          });
                        }}
                        disabled={outOfStock}
                      >
                        {outOfStock ? "×" : "+"}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3. SWATACHE CUSTOMISED T-SHIRT */}
      <section
        id="custom-order-section"
        className="home-mode-block custom-mode-block"
      >
        <div className="custom-showcase-card">
          <div className="custom-showcase-copy">
            <p className="eyebrow">03 · SWATACHE CUSTOMISED T-SHIRT</p>
            <h2>CREATE YOUR OWN CUSTOMISED TEE</h2>
            <p>
              Upload your own design or logo, choose size, color, and print
              placement, preview on the T-shirt, and add straight to cart.
            </p>

            <div className="hero-buttons">
              <button
                type="button"
                className="btn-primary custom-go-btn"
                onClick={() => onNavigate?.("customize")}
              >
                OPEN CUSTOM STUDIO →
              </button>
              <button
                type="button"
                className="btn-outline custom-cart-btn"
                onClick={() => onNavigate?.("cart")}
              >
                GO TO CART
              </button>
            </div>
          </div>

          <div className="custom-showcase-visual">
            <div className="custom-step-card">
              <span>01 · FIT &amp; COLOR</span>
              <strong>Choose Tee &amp; Placement</strong>
              <p>Pick size, shade, and front/back print area.</p>
            </div>
            <div className="custom-step-card">
              <span>02 · ARTWORK</span>
              <strong>Upload Your Design</strong>
              <p>Attach PNG, JPG, WEBP, or PDF up to 5 MB.</p>
            </div>
            <div className="custom-step-card">
              <span>03 · CHECKOUT</span>
              <strong>Add to Cart &amp; Pay</strong>
              <p>Review your custom tee and place your order.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;