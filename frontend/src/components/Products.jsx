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
  },
  {
    id: "fallback-2",
    name: "Oversized Streetwear Tee",
    price: 699,
    category: "OVERSIZED",
    stock: 20,
    image:
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=700",
    description: "Streetwear",
  },
  {
    id: "fallback-3",
    name: "Creative Graphic Tee",
    price: 599,
    category: "WOMEN",
    stock: 20,
    image:
      "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=700",
    description: "Graphic Collection",
  },
];

const CARD_HEIGHTS = ["tall", "short", "medium"];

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
        const matchesCat =
          cat === "ALL" ||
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
          <h2>DISCOVER OUR DESIGNS</h2>
          <p>Explore designs or create something that is uniquely yours.</p>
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
          {filteredProducts.map((product) => {
            const outOfStock =
              typeof product.stock === "number" && product.stock <= 0;
            return (
              <article className="pinterest-card" key={product.id}>
                <div className={`product-image ${product.height}`}>
                  <img src={product.image} alt={product.name} />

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
                    <span>{product.category}</span>
                    <h3>{product.name}</h3>
                  </div>

                  <div className="product-price-actions">
                    <strong>₹{product.price}</strong>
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