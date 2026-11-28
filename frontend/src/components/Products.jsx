import { useMemo } from "react";

const products = [
  {
    id: 1,
    name: "Classic White Custom Tee",
    price: 499,
    category: "Minimal Collection",
    fitGroup: "MEN",
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=700",
    height: "tall",
  },
  {
    id: 2,
    name: "Oversized Streetwear Tee",
    price: 699,
    category: "Streetwear",
    fitGroup: "OVERSIZED",
    image:
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=700",
    height: "short",
  },
  {
    id: 3,
    name: "Creative Graphic Tee",
    price: 599,
    category: "Graphic Collection",
    fitGroup: "WOMEN",
    image:
      "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=700",
    height: "medium",
  },
  {
    id: 4,
    name: "Everyday Black Tee",
    price: 549,
    category: "Essential Collection",
    fitGroup: "MEN",
    image:
      "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=700",
    height: "tall",
  },
  {
    id: 5,
    name: "Urban Fashion Tee",
    price: 649,
    category: "Trending Designs",
    fitGroup: "WOMEN",
    image:
      "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=700",
    height: "medium",
  },
  {
    id: 6,
    name: "Design Your Own Tee",
    price: 499,
    category: "Customize Collection",
    fitGroup: "OVERSIZED",
    image:
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=700",
    height: "short",
  },
];

function Products({
  selectedCategory = "ALL",
  searchQuery = "",
  onCustomizeClick,
  onQuickAdd,
  onOpenCustomizePage,
}) {
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const cat = (selectedCategory || "ALL").toUpperCase();

    return products.filter((item) => {
      const matchesCat =
        cat === "ALL" ||
        item.fitGroup === cat ||
        item.category.toUpperCase().includes(cat);

      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.fitGroup.toLowerCase().includes(q);

      return matchesCat && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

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
          {filteredProducts.map((product) => (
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
                    >
                      +
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default Products;

