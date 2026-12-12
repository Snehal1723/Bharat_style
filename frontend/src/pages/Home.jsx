import { useEffect, useMemo, useRef, useState } from "react";
import Hero from "../components/Hero";
import Categories from "../components/Categories";
import Products from "../components/Products";

const ADMIN_MEDIA_KEY = "stylebharat_admin_media_v1";
const MEDIA_UPDATED_EVENT = "stylebharat:media-updated";

const PIECE_PLACEMENTS = [
  { name: "Left chest", left: "58%", top: "36%", scale: 0.85 },
  { name: "Right chest", left: "42%", top: "36%", scale: 0.85 },
  { name: "Centre chest", left: "50%", top: "42%", scale: 1.0 },
  { name: "Full front", left: "50%", top: "52%", scale: 1.2 },
];

function getProductImages(item = {}) {
  const list = [];
  if (Array.isArray(item.images)) {
    for (const src of item.images) {
      if (typeof src === "string" && src.trim() && !list.includes(src.trim())) {
        list.push(src.trim());
      }
    }
  }
  if (
    typeof item.image === "string" &&
    item.image.trim() &&
    !list.includes(item.image.trim())
  ) {
    list.unshift(item.image.trim());
  }
  return list;
}

function normalizeProductMedia(item = {}) {
  const imgs = getProductImages(item);
  return {
    ...item,
    image: imgs[0] || item.image || "",
    images: imgs,
  };
}

function getSavedAdminPhotos() {
  try {
    const raw = localStorage.getItem(ADMIN_MEDIA_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(normalizeProductMedia) : [];
  } catch {
    return [];
  }
}

function isComboProduct(item) {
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

function scrollToSection(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

function PieceLogoModal({ product, onClose, onAddToCart }) {
  const [size, setSize] = useState("L");
  const [qty, setQty] = useState(1);
  const [placement, setPlacement] = useState(PIECE_PLACEMENTS[0].name);
  const [customText, setCustomText] = useState("");
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState("");

  const fileInputRef = useRef(null);

  useEffect(() => {
    setSize(product?.sizes?.[0] || "L");
    setQty(1);
    setPlacement(PIECE_PLACEMENTS[0].name);
    setCustomText("");
    setLogoFile(null);
    setLogoPreviewUrl("");
  }, [product]);

  useEffect(() => {
    return () => {
      if (logoPreviewUrl) URL.revokeObjectURL(logoPreviewUrl);
    };
  }, [logoPreviewUrl]);

  if (!product) return null;

  const activePlacement =
    PIECE_PLACEMENTS.find((p) => p.name === placement) || PIECE_PLACEMENTS[0];
  const isPdf =
    logoFile &&
    (logoFile.type === "application/pdf" ||
      logoFile.name.toLowerCase().endsWith(".pdf"));
  const unitPrice = Number(product.price || 0);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert("File size must be 5 MB or less.");
      return;
    }
    if (logoPreviewUrl) URL.revokeObjectURL(logoPreviewUrl);
    setLogoFile(file);
    setLogoPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveLogo = () => {
    if (logoPreviewUrl) URL.revokeObjectURL(logoPreviewUrl);
    setLogoFile(null);
    setLogoPreviewUrl("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleAdd = () => {
    const hasCustom = Boolean(logoFile || customText.trim());
    onAddToCart?.({
      ...product,
      id: `${product.id || "piece"}-${Date.now()}`,
      name: product.name,
      image: product.image || "",
      qty,
      size,
      selectedSize: size,
      placement,
      printPlacement: placement,
      customText: customText.trim() || undefined,
      designName: logoFile?.name || customText.trim() || "",
      customDesign: logoFile
        ? {
            fileName: logoFile.name,
            fileSize: logoFile.size,
            fileType: logoFile.type || "image/png",
            previewUrl: logoPreviewUrl,
          }
        : null,
      isCustom: hasCustom,
    });
    onClose?.();
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15, 23, 42, 0.55)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1300,
        padding: "16px",
        overflowY: "auto",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: "740px",
          background: "#ffffff",
          borderRadius: "14px",
          padding: "20px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "20px",
          boxShadow: "0 24px 60px rgba(0,0,0,0.25)",
        }}
      >
        <div
          style={{
            position: "relative",
            borderRadius: "12px",
            background: "#f8f9fa",
            border: "1px solid #e5e7eb",
            aspectRatio: "1 / 1.1",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {product.image && (
            <img
              src={product.image}
              alt={product.name}
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
          )}

          {(logoPreviewUrl || isPdf || customText.trim()) && (
            <div
              style={{
                position: "absolute",
                left: activePlacement.left,
                top: activePlacement.top,
                transform: `translate(-50%, -50%) scale(${activePlacement.scale})`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "4px",
                pointerEvents: "none",
                maxWidth: "110px",
                textAlign: "center",
              }}
            >
              {logoPreviewUrl && !isPdf && (
                <img
                  src={logoPreviewUrl}
                  alt="User logo"
                  style={{ maxWidth: "68px", maxHeight: "68px", objectFit: "contain" }}
                />
              )}
              {isPdf && (
                <span
                  style={{
                    fontSize: "10px",
                    fontWeight: 700,
                    padding: "3px 6px",
                    borderRadius: "4px",
                    background: "rgba(255,255,255,0.92)",
                    color: "#111827",
                  }}
                >
                  {logoFile?.name}
                </span>
              )}
              {customText.trim() && (
                <span
                  style={{
                    fontSize: "12px",
                    fontWeight: 800,
                    color: "#ffffff",
                    textShadow: "0 1px 3px rgba(0,0,0,0.75)",
                    wordBreak: "break-word",
                  }}
                >
                  {customText.trim()}
                </span>
              )}
            </div>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <h3 style={{ margin: 0, fontSize: "17px" }}>{product.name}</h3>
              <small style={{ color: "#64748b" }}>
                ₹{unitPrice.toLocaleString("en-IN")} per piece
              </small>
            </div>
            <button
              type="button"
              onClick={onClose}
              style={{
                border: "none",
                background: "transparent",
                fontSize: "16px",
                cursor: "pointer",
              }}
            >
              ✕
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".png,.jpg,.jpeg,.webp,.pdf"
            onChange={handleFileChange}
            hidden
          />

          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              style={{
                flex: 1,
                padding: "9px 12px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                background: "#f8fafc",
                fontSize: "12.5px",
                fontWeight: 700,
                cursor: "pointer",
                textAlign: "left",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {logoFile ? `Logo: ${logoFile.name}` : "+ Upload Your Logo"}
            </button>
            {logoFile && (
              <button
                type="button"
                onClick={handleRemoveLogo}
                style={{
                  padding: "9px 10px",
                  borderRadius: "8px",
                  border: "1px solid #fecaca",
                  background: "#fef2f2",
                  color: "#dc2626",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Remove
              </button>
            )}
          </div>

          <input
            type="text"
            placeholder="Optional text on T-shirt"
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            style={{
              padding: "8px 10px",
              borderRadius: "8px",
              border: "1px solid #cbd5e1",
              fontSize: "12.5px",
            }}
          />

          <div>
            <div style={{ fontSize: "12px", fontWeight: 700, marginBottom: "6px" }}>
              Logo Position
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {PIECE_PLACEMENTS.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => setPlacement(p.name)}
                  style={{
                    padding: "6px 10px",
                    borderRadius: "7px",
                    border:
                      placement === p.name
                        ? "1.5px solid #ea580c"
                        : "1px solid #e2e8f0",
                    background: placement === p.name ? "#fff7ed" : "#ffffff",
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <select
              value={size}
              onChange={(e) => setSize(e.target.value)}
              style={{
                padding: "8px 10px",
                borderRadius: "7px",
                border: "1px solid #cbd5e1",
              }}
            >
              {(product.sizes || ["S", "M", "L", "XL", "XXL"]).map((sz) => (
                <option key={sz} value={sz}>
                  {sz}
                </option>
              ))}
            </select>

            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                −
              </button>
              <strong>{qty}</strong>
              <button type="button" onClick={() => setQty((q) => q + 1)}>
                +
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            style={{
              marginTop: "auto",
              padding: "11px 14px",
              borderRadius: "8px",
              border: "none",
              background: "#ea580c",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: "13.5px",
              cursor: "pointer",
            }}
          >
            ADD TO CART · ₹{(unitPrice * qty).toLocaleString("en-IN")}
          </button>
        </div>
      </div>
    </div>
  );
}

function ComboCard({ combo, idx, onComboAction, onAddProduct, onAddLogo }) {
  const photos = getProductImages(combo);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const outOfStock = typeof combo.stock === "number" && combo.stock <= 0;
  const discountPct = getDiscountPct(combo.price, combo.mrp);
  const packLabel =
    combo.pack_label ||
    (combo.pack_qty > 1 ? `for ${combo.pack_qty} pcs` : "");
  const heights = ["tall", "short", "medium"];
  const currentSrc = photos[activePhotoIdx] || photos[0] || "";

  return (
    <article
      className="pinterest-card"
      style={{ cursor: "pointer" }}
      onClick={() => onComboAction(combo)}
    >
      <div
        className={`product-image ${combo.height || heights[idx % heights.length]}`}
      >
        {currentSrc && <img src={currentSrc} alt={combo.name} />}

        {discountPct > 0 && (
          <span className="combo-off-badge">{discountPct}% OFF</span>
        )}

        {photos.length > 1 && (
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "absolute",
              bottom: "10px",
              left: "10px",
              display: "flex",
              gap: "6px",
              zIndex: 2,
            }}
          >
            {photos.map((url, pIdx) => (
              <button
                key={`${pIdx}-${url.slice(0, 18)}`}
                type="button"
                onClick={() => setActivePhotoIdx(pIdx)}
                style={{
                  padding: "2px 7px",
                  borderRadius: "999px",
                  border: "1px solid rgba(255,255,255,0.7)",
                  background:
                    activePhotoIdx === pIdx ? "#1E1B18" : "rgba(255,255,255,0.88)",
                  color: activePhotoIdx === pIdx ? "#FFF" : "#1E1B18",
                  fontSize: "10.5px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {pIdx + 1}
              </button>
            ))}
          </div>
        )}

        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            position: "absolute",
            top: "10px",
            right: "10px",
            display: "flex",
            gap: "6px",
            zIndex: 2,
          }}
        >
          <button
            type="button"
            className="customize-product"
            style={{ position: "static" }}
            onClick={() => onAddLogo?.({ ...combo, image: currentSrc })}
          >
            + LOGO
          </button>
          <button
            type="button"
            className="customize-product"
            style={{ position: "static" }}
            onClick={() => onComboAction(combo)}
          >
            OPEN →
          </button>
        </div>
      </div>

      <div className="product-info">
        <div>
          <h3>{combo.name}</h3>
        </div>

        <div className="product-price-actions">
          <div>
            <strong>₹{combo.price}</strong>
            {packLabel && <small className="pack-label"> {packLabel}</small>}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <button
              type="button"
              className="combo-pos-btn"
              onClick={(e) => {
                e.stopPropagation();
                onAddLogo?.({ ...combo, image: currentSrc });
              }}
            >
              Add Logo
            </button>

            {onAddProduct && (
              <button
                type="button"
                className="add-cart"
                aria-label={`Add ${combo.name} to cart`}
                onClick={(e) => {
                  e.stopPropagation();
                  onAddProduct({
                    ...combo,
                    image: currentSrc,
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
      </div>
    </article>
  );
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
  const [activeView, setActiveView] = useState("ALL");
  const [adminPhotos, setAdminPhotos] = useState(() => getSavedAdminPhotos());
  const [logoTargetItem, setLogoTargetItem] = useState(null);

  useEffect(() => {
    const syncPhotos = () => {
      setAdminPhotos(getSavedAdminPhotos());
    };

    window.addEventListener(MEDIA_UPDATED_EVENT, syncPhotos);
    window.addEventListener("storage", syncPhotos);

    return () => {
      window.removeEventListener(MEDIA_UPDATED_EVENT, syncPhotos);
      window.removeEventListener("storage", syncPhotos);
    };
  }, []);

  const { singleCatalogueProducts, comboPackProducts } = useMemo(() => {
    const propList = (Array.isArray(products) ? products : []).map(
      normalizeProductMedia
    );
    const existingIds = new Set(propList.map((p) => String(p?.id || "")));
    const uniqueAdminPhotos = adminPhotos.filter(
      (p) => !existingIds.has(String(p?.id || ""))
    );

    const combined = [...uniqueAdminPhotos, ...propList];
    const singles = combined.filter((item) => !isComboProduct(item));
    const combos = combined.filter((item) => isComboProduct(item));

    return {
      singleCatalogueProducts: singles,
      comboPackProducts: combos,
    };
  }, [products, adminPhotos]);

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

  const handleAddLogoToPiece = (item) => {
    if (!item) {
      onNavigate?.("customize");
      return;
    }
    if (isComboProduct(item) && onSelectCombo) {
      onSelectCombo(item);
      return;
    }
    setLogoTargetItem(item);
    onStartCustomize?.({
      ...item,
      openLogoUpload: true,
      isBulk: isComboProduct(item),
    });
  };

  const handleComboAction = (combo) => {
    if (onSelectCombo) {
      onSelectCombo(combo);
      return;
    }
    if (onStartCustomize) {
      onStartCustomize({
        ...combo,
        defaultQty: Math.max(2, Number(combo.pack_qty || 2)),
        isBulk: true,
      });
      return;
    }
    onNavigate?.("customize");
  };

  const jumpToView = (viewName, sectionId) => {
    setActiveView(viewName);
    requestAnimationFrame(() => scrollToSection(sectionId));
  };

  const showCatalogue = activeView === "ALL" || activeView === "CATALOGUE";
  const showCustom = activeView === "ALL" || activeView === "CUSTOM";
  const showCombos = activeView === "ALL" || activeView === "COMBO";

  return (
    <div className="home-dual-page home-look-v2">
      <div className="hero-frame-wrap">
        <Hero
          onShopClick={() => jumpToView("CATALOGUE", "catalogue-section")}
          onCustomizeClick={() => onNavigate?.("customize")}
        />
      </div>

      <div className="mode-jump-bar" aria-label="Sections">
        <button
          type="button"
          className={`mode-pill ${activeView === "CATALOGUE" ? "is-active" : ""}`}
          onClick={() => jumpToView("CATALOGUE", "catalogue-section")}
        >
          <span>01</span>
          <div>
            <strong>CATALOGUE PIECE</strong>
          </div>
        </button>

        <button
          type="button"
          className={`mode-pill mode-pill-custom ${
            activeView === "CUSTOM" ? "is-active" : ""
          }`}
          onClick={() => jumpToView("CUSTOM", "custom-section")}
        >
          <span>02</span>
          <div>
            <strong>CUSTOMIZED T-SHIRT</strong>
          </div>
        </button>

        <button
          type="button"
          className={`mode-pill ${activeView === "COMBO" ? "is-active" : ""}`}
          onClick={() => jumpToView("COMBO", "combo-section")}
        >
          <span>03</span>
          <div>
            <strong>BULK ORDERS</strong>
          </div>
        </button>

        {activeView !== "ALL" && (
          <button
            type="button"
            className="mode-pill"
            onClick={() => setActiveView("ALL")}
          >
            <span>ALL</span>
            <div>
              <strong>ALL</strong>
            </div>
          </button>
        )}
      </div>

      {showCatalogue && (
        <section
          id="catalogue-section"
          className="home-mode-block catalogue-mode-block"
        >
          <div className="mode-banner-header">
            <div>
              <h2>CATALOGUE PIECE</h2>
            </div>
            <button
              type="button"
              className="combo-pos-btn"
              onClick={() => handleAddLogoToPiece(singleCatalogueProducts[0])}
            >
              + ADD YOUR LOGO
            </button>
          </div>

          <Categories
            selectedCategory={selectedCategory}
            onSelectCategory={handleCategorySelect}
          />

          {selectedCategory !== "ALL" && (
            <div className="fabric-swatch-strip">
              <p>
                <strong>{selectedCategory}</strong>
              </p>
              <button
                type="button"
                className="reset-filter-btn"
                onClick={() => setSelectedCategory("ALL")}
              >
                ALL
              </button>
            </div>
          )}

          <Products
            products={
              singleCatalogueProducts.length > 0
                ? singleCatalogueProducts
                : undefined
            }
            selectedCategory={selectedCategory}
            searchQuery={searchQuery}
            onCustomizeClick={(prod) => handleAddLogoToPiece(prod)}
            onQuickAdd={onAddProduct}
            onOpenCustomizePage={() => onNavigate?.("customize")}
          />
        </section>
      )}

      {showCustom && (
        <section
          id="custom-section"
          className="home-mode-block custom-mode-block"
        >
          <div className="custom-showcase-card">
            <div className="custom-showcase-copy">
              <h2>CUSTOMIZED T-SHIRT</h2>
              <div className="hero-buttons">
                <button
                  type="button"
                  className="btn-primary custom-go-btn"
                  onClick={() => onNavigate?.("customize")}
                >
                  + UPLOAD LOGO &amp; CUSTOMIZE →
                </button>
                <button
                  type="button"
                  className="btn-outline custom-cart-btn"
                  onClick={() => onNavigate?.("cart")}
                >
                  CART
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {showCombos && (
        <section
          id="combo-section"
          className="home-mode-block custom-mode-block"
        >
          <div className="mode-banner-header">
            <div>
              <h2>BULK ORDERS</h2>
            </div>
            <button
              type="button"
              className="combo-pos-btn"
              onClick={() => handleComboAction(comboPackProducts[0])}
            >
              + ADD LOGO TO COMBO
            </button>
          </div>

          <div className="pinterest-grid">
            {comboPackProducts.map((combo, idx) => (
              <ComboCard
                key={combo.id || idx}
                combo={combo}
                idx={idx}
                onComboAction={handleComboAction}
                onAddProduct={onAddProduct}
                onAddLogo={(item) => handleAddLogoToPiece(item)}
              />
            ))}
          </div>
        </section>
      )}

      {logoTargetItem && (
        <PieceLogoModal
          product={logoTargetItem}
          onClose={() => setLogoTargetItem(null)}
          onAddToCart={(itemWithLogo) => {
            onAddProduct?.(itemWithLogo);
            setLogoTargetItem(null);
          }}
        />
      )}
    </div>
  );
}

export default Home;