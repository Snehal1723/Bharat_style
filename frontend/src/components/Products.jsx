import { useMemo } from "react";

const FALLBACK_PRODUCTS = [
  {
    id: "fallback-1",
    name: "Classic White Custom Tee",
    price: 499,
    category: "MEN",
    stock: 20,
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=700",
    description: "Minimal Collection",
    is_combo: false,
    pack_qty: 1,
    pack_label: "",
  },
  {
    id: "fallback-combo-1",
    name: "Customized Polo T-Shirts Combo",
    price: 1522,
    mrp: 1620,
    category: "COMBO",
    stock: 15,
    image:
      "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=700",
    description: "Company Logo Print Combo",
    is_combo: true,
    pack_qty: 2,
    pack_label: "for 2 pcs",
  },
];

const CARD_HEIGHTS = ["tall", "short", "medium"];

function getDiscountPct(price, mrp) {
  const p = Number(price);
  const m = Number(mrp);
  if (!m || m <= p || p <= 0) return 0;
  return Math.round(((m - p) / m) * 100);
}

function Products({
  products = [],
  selectedCategory = "ALL",
  searchQuery = "",
  onCustomizeClick,
  onQuickAdd,
  onOpenCustomizePage,
}) {
  const sourceProducts =
    Array.isArray(products) && products.length > 0 ? products : FALLBACK_PRODUCTS;

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const cat = (selectedCategory || "ALL").toUpperCase();

    return sourceProducts
      .filter((item) => {
        const itemCat = String(item.category || "").toUpperCase();
        const itemDesc = String(item.description || "").toUpperCase();
        const isCombo = Boolean(item.is_combo) || itemCat === "COMBO";
        const matchesCat =
          cat === "ALL" ||
          (cat === "COMBO" && isCombo) ||
          itemCat === cat ||
          itemCat.includes(cat) ||
          itemDesc.includes(cat);

        const matchesSearch =
          !q ||
          String(item.name || "").toLowerCase().includes(q) ||
          itemCat.toLowerCase().includes(q) ||
          itemDesc.toLowerCase().includes(q);

        return matchesCat && matchesSearch;
      })
      .map((item, idx) => ({
        ...item,
        height: item.height || CARD_HEIGHTS[idx % CARD_HEIGHTS.length],
        image:
          item.image ||
          "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=700",
      }));
  }, [sourceProducts, selectedCategory, searchQuery]);

  const handleCustomize = (product) => {
    if (onCustomizeClick) {
      onCustomizeClick(product);
      return;
    }
    onOpenCustomizePage?.();
  };

  return (
    <section className="products-section" id="shop">
      <div className="products-heading">
        <div>
          <p className="eyebrow">FIND YOUR STYLE</p>
          <h2>DISCOVER OUR DESIGNS &amp; COMBOS</h2>
          <p>Explore single tees, combo packs, bulk orders, or create something uniquely yours.</p>
        </div>

        <button
          type="button"
          className="view-all-btn"
          onClick={() =>
            handleCustomize({
              name: "Classic White Custom Tee",
              price: 499,
            })
          }
        >
          CREATE YOUR DESIGN →
        </button>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="cart-empty-box">
          <p>No designs matched your filter/search.</p>
        </div>
      ) : (
        <div className="pinterest-grid">
          {filteredProducts.map((product, idx) => {
            const outOfStock =
              typeof product.stock === "number" && product.stock <= 0;
            const discountPct = getDiscountPct(product.price, product.mrp);
            const packText =
              product.pack_label ||
              (product.is_combo && product.pack_qty > 1
                ? `for ${product.pack_qty} pcs`
                : "");

            return (
              <article
                className="pinterest-card"
                key={`${product.id || product.name}-${idx}`}
              >
                <div className={`product-image ${product.height}`}>
                  <img src={product.image} alt={product.name} loading="lazy" />

                  {discountPct > 0 && (
                    <span className="combo-off-badge">{discountPct}% OFF</span>
                  )}

                  <button
                    className="save-product"
                    type="button"
                    aria-label="Save product"
                    onClick={(e) => {
                      e.currentTarget.classList.toggle("saved");
                    }}
                  >
                    ♡
                  </button>

                  <button
                    type="button"
                    className="customize-product"
                    onClick={() => handleCustomize(product)}
                  >
                    CUSTOMIZE THIS →
                  </button>
                </div>

                <div className="product-info">
                  <div>
                    <span>
                      {product.is_combo ? "COMBO PACK" : product.category}
                    </span>
                    <h3>{product.name}</h3>
                  </div>

                  <div className="product-price-actions">
                    <div>
                      <strong>₹{product.price}</strong>
                      {packText && <small className="pack-label"> {packText}</small>}
                    </div>
                    {onQuickAdd && (
                      <button
                        type="button"
                        className="add-cart"
                        aria-label={`Add ${product.name} to cart`}
                        onClick={() => onQuickAdd(product)}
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
      )}
    </section>
  );
}

export default Products;