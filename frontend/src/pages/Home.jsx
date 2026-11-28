import { useMemo, useState } from "react";
import Hero from "../components/Hero";
import Categories from "../components/Categories";
import Products from "../components/Products";

function Home({
  onNavigate,
  onOpenCollection,
  onAddProduct,
  onStartCustomize,
  searchQuery = "",
}) {
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  const filterLabel = useMemo(() => {
    if (selectedCategory === "ALL") return "All Featured Designs";
    return `${selectedCategory} Collection`;
  }, [selectedCategory]);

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

  return (
    <div className="home-dual-page home-look-v2">
      <div className="hero-frame-wrap">
        <Hero
          onShopClick={() =>
            document
              .getElementById("ready-catalogue-section")
              ?.scrollIntoView({ behavior: "smooth" })
          }
          onCustomizeClick={() =>
            document
              .getElementById("custom-tee-section")
              ?.scrollIntoView({ behavior: "smooth" })
          }
        />

        <div className="hero-perks-strip">
          <span>✦ 240+ GSM Combed Cotton</span>
          <span>✦ PNG / JPG / WEBP / PDF Print</span>
          <span>✦ Fast Pan-India Delivery</span>
        </div>
      </div>

      {/* Quick jump bar for Ready Catalogue vs Custom T-Shirt */}
      <div className="mode-jump-bar" aria-label="Choose Shopping Mode">
        <a href="#ready-catalogue-section" className="mode-pill">
          <span>01</span>
          <div>
            <strong>READY CATALOGUE</strong>
            <small>Pick from pre-made designs</small>
          </div>
        </a>

        <a href="#custom-tee-section" className="mode-pill mode-pill-custom">
          <span>02</span>
          <div>
            <strong>CUSTOM T-SHIRT</strong>
            <small>Upload your own print &amp; customize</small>
          </div>
        </a>
      </div>

      {/* SECTION 1: READY CATALOGUE */}
      <section
        id="ready-catalogue-section"
        className="home-mode-block catalogue-mode-block"
      >
        <div className="mode-banner-header">
          <div>
            <p className="eyebrow">SECTION 01 · READY TO WEAR</p>
            <h2>READY CATALOGUE</h2>
            <p>
              Browse our existing T-shirt designs — add directly to cart or
              send any design to the customizer.
            </p>
          </div>
          <span className="mode-badge">PRE-MADE DESIGNS</span>
        </div>

        <Categories
          selectedCategory={selectedCategory}
          onSelectCategory={handleCategorySelect}
        />

        {/* Subtle Fabric & Shade Strip */}
        <div
          className="fabric-swatch-strip"
          aria-label="Signature Shades & Fabric"
        >
          <div className="swatch-dots">
            <span className="dot-teal" title="Midnight Teal" />
            <span className="dot-coral" title="Terracotta Coral" />
            <span className="dot-gold" title="Golden Saffron" />
            <span className="dot-charcoal" title="Charcoal Black" />
            <span className="dot-ivory" title="Raw Ivory" />
          </div>
          <p>
            <strong>Active Filter:</strong> {filterLabel}
            {searchQuery.trim() ? ` · Search: "${searchQuery.trim()}"` : ""}
          </p>
          {selectedCategory !== "ALL" && (
            <button
              type="button"
              className="reset-filter-btn"
              onClick={() => setSelectedCategory("ALL")}
            >
              Show All
            </button>
          )}
        </div>

        <Products
          selectedCategory={selectedCategory}
          searchQuery={searchQuery}
          onCustomizeClick={onStartCustomize}
          onQuickAdd={onAddProduct}
          onOpenCustomizePage={() => onNavigate?.("customize")}
        />
      </section>

      {/* SECTION 2: CUSTOM T-SHIRT (CLIENT / USER DESIGN) */}
      <section
        id="custom-tee-section"
        className="home-mode-block custom-mode-block"
      >
        <div className="custom-showcase-card">
          <div className="custom-showcase-copy">
            <p className="eyebrow">SECTION 02 · MADE FOR CLIENT / USER</p>
            <h2>CUSTOM T-SHIRT STUDIO</h2>
            <p>
              Have your own brand logo, artwork, or client requirement? Choose
              T-shirt model, size, color, and print placement, upload your
              design file (PNG, JPG, WEBP, PDF up to 5 MB), add to cart, and
              pay securely.
            </p>

            <ul className="custom-feature-list">
              <li>Select fit, color &amp; print placement</li>
              <li>Upload custom print file with instant preview</li>
              <li>Add directly to cart &amp; complete Razorpay checkout</li>
            </ul>

            <div className="hero-buttons">
              <button
                type="button"
                className="btn-primary custom-go-btn"
                onClick={() => onNavigate("customize")}
              >
                CUSTOMIZE YOUR T-SHIRT →
              </button>
              <button
                type="button"
                className="btn-outline custom-cart-btn"
                onClick={() => onNavigate("cart")}
              >
                GO TO CART
              </button>
            </div>
          </div>

          <div className="custom-showcase-visual">
            <div className="custom-step-card">
              <span>STEP 1</span>
              <strong>Select Tee &amp; Fit</strong>
              <p>Classic or oversized fit with size &amp; color options.</p>
            </div>
            <div className="custom-step-card">
              <span>STEP 2</span>
              <strong>Upload Print File</strong>
              <p>PNG, JPG, WEBP, or PDF artwork up to 5 MB.</p>
            </div>
            <div className="custom-step-card">
              <span>STEP 3</span>
              <strong>Cart &amp; Payment</strong>
              <p>Review in cart and pay via Razorpay checkout.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;