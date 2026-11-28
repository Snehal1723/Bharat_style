import { useEffect, useMemo, useState } from "react";
import { API_URL } from "../api/client";

const DEFAULT_SIZES = ["S", "M", "L", "XL", "XXL"];
const DEFAULT_COLORS = ["Black", "White", "Indigo Slate"];

const STARTER_TEES = [
  {
    id: "men-1",
    name: "Classic White Crew Tee",
    category: "MEN",
    price: 499,
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["White", "Black", "Olive"],
    fabric: "220 GSM Combed Cotton",
    stock: 20,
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
    stock: 15,
    image:
      "https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "women-1",
    name: "Studio Cropped Graphic Tee",
    category: "WOMEN",
    price: 599,
    sizes: ["S", "M", "L"],
    colors: ["Black", "Ivory"],
    fabric: "210 GSM Soft Cotton",
    stock: 18,
    image:
      "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "oversized-1",
    name: "Boxy Drop-Shoulder Tee",
    category: "OVERSIZED",
    price: 799,
    sizes: ["M", "L", "XL", "XXL"],
    colors: ["Charcoal", "Teal", "Ivory"],
    fabric: "260 GSM Heavyweight French Terry",
    stock: 20,
    image:
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80",
  },
];

function normalizeBackendProduct(row) {
  const rawCat = String(row.category || "MEN").toUpperCase();
  const category = ["MEN", "WOMEN", "OVERSIZED"].includes(rawCat)
    ? rawCat
    : "MEN";

  return {
    id: row.id,
    name: row.name,
    category,
    price: Number(row.price) || 499,
    sizes: Array.isArray(row.sizes) && row.sizes.length ? row.sizes : DEFAULT_SIZES,
    colors:
      Array.isArray(row.colors) && row.colors.length ? row.colors : DEFAULT_COLORS,
    fabric: row.description || "240 GSM Combed Cotton",
    stock: Number(row.stock ?? 20),
    image:
      row.image ||
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
  };
}

function CollectionPage({
  products = [],
  category = "MEN",
  onSelectCategory,
  onAddToCart,
  onBackHome,
}) {
  const [sizeFilter, setSizeFilter] = useState("ALL");
  const [selectedSizes, setSelectedSizes] = useState({});
  const [fetchedTees, setFetchedTees] = useState(STARTER_TEES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (Array.isArray(products) && products.length > 0) {
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    fetch(`${API_URL}/api/products`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data?.products) ? data.products : [];
        setFetchedTees(
          list.length > 0 ? list.map(normalizeBackendProduct) : STARTER_TEES
        );
      })
      .catch(() => {
        if (active) setFetchedTees(STARTER_TEES);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [products]);

  const sourceTees = useMemo(() => {
    if (Array.isArray(products) && products.length > 0) {
      return products.map(normalizeBackendProduct);
    }
    return fetchedTees;
  }, [products, fetchedTees]);

  const normalizedCategory = (category || "ALL").toUpperCase();

  const visibleTees = useMemo(() => {
    return sourceTees.filter((tee) => {
      const matchesCat =
        normalizedCategory === "ALL" || tee.category === normalizedCategory;
      const matchesSize =
        sizeFilter === "ALL" || tee.sizes.includes(sizeFilter);
      return matchesCat && matchesSize;
    });
  }, [sourceTees, normalizedCategory, sizeFilter]);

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
            {loading
              ? "Loading catalogue..."
              : `${visibleTees.length} design(s) available right now. Pick size and add directly to cart.`}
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
            const inStock = Number(tee.stock ?? 20) > 0;
            return (
              <article className="collection-tee-card" key={tee.id}>
                <div className="collection-tee-img">
                  <img src={tee.image} alt={tee.name} />
                  <span className="collection-stock-badge">
                    {inStock ? "AVAILABLE" : "OUT OF STOCK"}
                  </span>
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
                      disabled={!inStock}
                      onClick={() =>
                        onAddToCart?.({
                          ...tee,
                          selectedSize: activeSize,
                        })
                      }
                    >
                      {inStock ? `ADD (${activeSize}) TO CART` : "OUT OF STOCK"}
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