import { useMemo, useState } from "react";

const CATALOG_TEES = [
  {
    id: "men-1",
    name: "Classic White Crew Tee",
    category: "MEN",
    price: 499,
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["White", "Black", "Olive"],
    fabric: "220 GSM Combed Cotton",
    inStock: true,
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "men-2",
    name: "Midnight Graphic Street Tee",
    category: "MEN",
    price: 649,
    sizes: ["M", "L", "XL"],
    colors: ["Black", "Charcoal"],
    fabric: "240 GSM Heavyweight Jersey",
    inStock: true,
    image:
      "https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "men-3",
    name: "Terracotta Everyday Tee",
    category: "MEN",
    price: 579,
    sizes: ["S", "M", "L", "XL"],
    colors: ["Coral", "Sand", "Teal"],
    fabric: "Bio-Washed Cotton",
    inStock: true,
    image:
      "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "men-4",
    name: "Urban Minimalist Polo Tee",
    category: "MEN",
    price: 749,
    sizes: ["M", "L", "XL", "XXL"],
    colors: ["Teal", "White", "Navy"],
    fabric: "Pique Knit Cotton",
    inStock: true,
    image:
      "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "women-1",
    name: "Studio Cropped Graphic Tee",
    category: "WOMEN",
    price: 599,
    sizes: ["S", "M", "L"],
    colors: ["Black", "Ivory"],
    fabric: "210 GSM Soft Cotton",
    inStock: true,
    image:
      "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "women-2",
    name: "Sand Relaxed Fit Tee",
    category: "WOMEN",
    price: 549,
    sizes: ["S", "M", "L", "XL"],
    colors: ["Sand", "Coral"],
    fabric: "Bio-Washed Cotton",
    inStock: true,
    image:
      "https://images.unsplash.com/photo-1554568218-0f1715e72254?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "oversized-1",
    name: "Boxy Drop-Shoulder Tee",
    category: "OVERSIZED",
    price: 799,
    sizes: ["M", "L", "XL", "XXL"],
    colors: ["Charcoal", "Teal", "Ivory"],
    fabric: "260 GSM Heavyweight French Terry",
    inStock: true,
    image:
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "oversized-2",
    name: "Street Studio Oversized Tee",
    category: "OVERSIZED",
    price: 849,
    sizes: ["L", "XL", "XXL"],
    colors: ["Black", "Saffron"],
    fabric: "260 GSM Heavyweight Cotton",
    inStock: true,
    image:
      "https://images.unsplash.com/photo-1622445275463-afa2ab738c34?auto=format&fit=crop&w=800&q=80",
  },
];

function CollectionPage({
  category = "MEN",
  onSelectCategory,
  onAddToCart,
  onBackHome,
}) {
  const [sizeFilter, setSizeFilter] = useState("ALL");
  const [selectedSizes, setSelectedSizes] = useState({});

  const normalizedCategory = (category || "ALL").toUpperCase();

  const visibleTees = useMemo(() => {
    return CATALOG_TEES.filter((tee) => {
      const matchesCat =
        normalizedCategory === "ALL" || tee.category === normalizedCategory;
      const matchesSize =
        sizeFilter === "ALL" || tee.sizes.includes(sizeFilter);
      return matchesCat && matchesSize;
    });
  }, [normalizedCategory, sizeFilter]);

  const getChosenSize = (tee) => selectedSizes[tee.id] || tee.sizes[0] || "L";

  return (
    <section className="collection-page-wrap">
      <div className="collection-page-header">
        <div>
          <button
            type="button"
            className="simple-back-link"
            onClick={onBackHome}
          >
            ← Back to Home
          </button>
          <p className="eyebrow">AVAILABLE T-SHIRTS</p>
          <h1>
            {normalizedCategory === "ALL"
              ? "ALL AVAILABLE T-SHIRTS"
              : `${normalizedCategory} T-SHIRTS COLLECTION`}
          </h1>
          <p className="collection-subtitle">
            {visibleTees.length} design(s) available right now. Pick size and add
            directly to cart.
          </p>
        </div>

        <div className="collection-filter-controls">
          <div className="collection-tabs" role="tablist" aria-label="Categories">
            {["ALL", "MEN", "WOMEN", "OVERSIZED"].map((tab) => (
              <button
                key={tab}
                type="button"
                className={`collection-tab-btn ${
                  normalizedCategory === tab ? "active" : ""
                }`}
                onClick={() => onSelectCategory?.(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <label className="collection-size-select">
            Size:
            <select
              value={sizeFilter}
              onChange={(e) => setSizeFilter(e.target.value)}
            >
              {["ALL", "S", "M", "L", "XL", "XXL"].map((sz) => (
                <option key={sz} value={sz}>
                  {sz === "ALL" ? "All Sizes" : sz}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {visibleTees.length === 0 ? (
        <div className="cart-empty-box">
          <p>No T-shirts match this filter right now.</p>
          <button
            type="button"
            className="btn-outline"
            onClick={() => setSizeFilter("ALL")}
          >
            Reset Size Filter
          </button>
        </div>
      ) : (
        <div className="collection-grid">
          {visibleTees.map((tee) => {
            const activeSize = getChosenSize(tee);
            return (
              <article className="collection-tee-card" key={tee.id}>
                <div className="collection-tee-img">
                  <img src={tee.image} alt={tee.name} />
                  <span className="collection-stock-badge">AVAILABLE</span>
                </div>

                <div className="collection-tee-body">
                  <div className="collection-tee-top">
                    <span>{tee.category}</span>
                    <strong>₹{tee.price}</strong>
                  </div>

                  <h3>{tee.name}</h3>
                  <p className="collection-fabric">{tee.fabric}</p>
                  <p className="collection-colors">
                    Colors: {tee.colors.join(", ")}
                  </p>

                  <div className="collection-size-row">
                    {tee.sizes.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        className={`size-chip ${
                          activeSize === sz ? "selected" : ""
                        }`}
                        onClick={() =>
                          setSelectedSizes((prev) => ({
                            ...prev,
                            [tee.id]: sz,
                          }))
                        }
                      >
                        {sz}
                      </button>
                    ))}
                  </div>

                  <div className="collection-card-actions">
                    <button
                      type="button"
                      className="btn-primary collection-add-btn"
                      onClick={() =>
                        onAddToCart?.({
                          ...tee,
                          selectedSize: activeSize,
                        })
                      }
                    >
                      ADD ({activeSize}) TO CART
                    </button>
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

export default CollectionPage;