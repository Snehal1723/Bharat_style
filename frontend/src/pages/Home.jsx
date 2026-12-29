import { useEffect, useMemo, useRef, useState } from "react";
import Hero from "../components/Hero";
import Categories from "../components/Categories";
import Products from "../components/Products";

// Storage key and event used to sync media uploaded from the Admin panel
const ADMIN_MEDIA_KEY = "stylebharat_admin_media_v1";
const MEDIA_UPDATED_EVENT = "stylebharat:media-updated";

// Available logo placement presets for the piece customization modal
const PIECE_PLACEMENTS = [
  { name: "Left chest", left: "58%", top: "36%", scale: 0.85 },
  { name: "Right chest", left: "42%", top: "36%", scale: 0.85 },
  { name: "Centre chest", left: "50%", top: "42%", scale: 1.0 },
  { name: "Full front", left: "50%", top: "52%", scale: 1.2 },
];

/**
 * Deduplicates and normalizes image URLs from a product object.
 */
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

/**
 * Ensures every product carries consistent `image` and `images` fields.
 */
function normalizeProductMedia(item = {}) {
  const imgs = getProductImages(item);
  return {
    ...item,
    image: imgs[0] || item.image || "",
    images: imgs,
  };
}

/**
 * Loads admin-saved photos from localStorage safely.
 */
function getSavedAdminPhotos() {
  try {
    const raw = localStorage.getItem(ADMIN_MEDIA_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(normalizeProductMedia) : [];
  } catch {
    return [];
  }
}

/**
 * Checks whether an item belongs to the Print on Demand / Combo group.
 */
function isComboProduct(item) {
  return (
    Boolean(item?.is_combo) ||
    String(item?.category || "").toUpperCase() === "COMBO"
  );
}

/**
 * Smoothly scrolls to a target section ID if present in the DOM.
 */
function scrollToSection(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

/**
 * Modal for attaching a logo or custom text to a T-shirt before adding to cart.
 */
function PieceLogoModal({ product, onClose, onAddToCart }) {
  const [size, setSize] = useState("L");
  const [qty, setQty] = useState(1);
  const [placement, setPlacement] = useState(PIECE_PLACEMENTS[0].name);
  const [customText, setCustomText] = useState("");
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const fileInputRef = useRef(null);

  // Reset modal state whenever the selected product changes
  useEffect(() => {
    setSize(product?.sizes?.[0] || "L");
    setQty(1);
    setPlacement(PIECE_PLACEMENTS[0].name);
    setCustomText("");
    setLogoFile(null);
    setLogoPreviewUrl("");
    setErrorMsg("");
  }, [product]);

  // Revoke generated object URLs on cleanup to prevent memory leaks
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
      setErrorMsg("File size must be 5 MB or less.");
      return;
    }
    setErrorMsg("");
    if (logoPreviewUrl) URL.revokeObjectURL(logoPreviewUrl);
    setLogoFile(file);
    setLogoPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveLogo = () => {
    if (logoPreviewUrl) URL.revokeObjectURL(logoPreviewUrl);
    setLogoFile(null);
    setLogoPreviewUrl("");
    setErrorMsg("");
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
                  style={{
                    maxWidth: "68px",
                    maxHeight: "68px",
                    objectFit: "contain",
                  }}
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

          {errorMsg && (
            <small style={{ color: "#dc2626", fontWeight: 600 }}>
              {errorMsg}
            </small>
          )}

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
            <div
              style={{ fontSize: "12px", fontWeight: 700, marginBottom: "6px" }}
            >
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

/**
 * Main Home page combining the full-width Hero slideshow, section jump pills,
 * Categories, and the unified Products grid.
 */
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

  // Sync admin-uploaded media across tabs and in-app events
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

  const { singleCatalogueProducts, printOnDemandProducts } = useMemo(() => {
    const propList = (Array.isArray(products) ? products : []).map(
      normalizeProductMedia
    );
    const existingIds = new Set(propList.map((p) => String(p?.id || "")));
    const uniqueAdminPhotos = adminPhotos.filter(
      (p) => !existingIds.has(String(p?.id || ""))
    );

    const combined = [...uniqueAdminPhotos, ...propList];
    const singles = combined.filter((item) => !isComboProduct(item));

    const seenIds = new Set();
    const unifiedPod = combined
      .filter((item) => {
        const key = String(item?.id || item?.name || "");
        if (!key || seenIds.has(key)) return false;
        seenIds.add(key);
        return true;
      })
      .map((item) => ({
        ...item,
        pack_qty: 1,
        pack_label: "from 1 pc",
      }));

    return {
      singleCatalogueProducts: singles,
      printOnDemandProducts: unifiedPod,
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
    if (typeof onSelectCombo === "function") {
      onSelectCombo({
        ...item,
        min_pcs: 1,
        pack_qty: 1,
        pack_label: "from 1 pc",
      });
      return;
    }
    setLogoTargetItem({
      ...item,
      pack_qty: 1,
      pack_label: "from 1 pc",
    });
    onStartCustomize?.({
      ...item,
      openLogoUpload: true,
      defaultQty: 1,
      isBulk: false,
    });
  };

  const jumpToView = (viewName, sectionId) => {
    setActiveView(viewName);
    requestAnimationFrame(() => scrollToSection(sectionId));
  };

  return (
    <div className="home-dual-page home-look-v2">
      <div className="hero-frame-wrap">
        <Hero
          onShopClick={() => jumpToView("CATALOGUE", "catalogue-section")}
          onCustomizeClick={() => onNavigate?.("customize")}
          onJumpToView={jumpToView}
        />
      </div>

      <div className="mode-jump-bar" aria-label="Sections">
        <button
          type="button"
          className={`mode-pill ${
            activeView === "CATALOGUE" ? "is-active" : ""
          }`}
          onClick={() => jumpToView("CATALOGUE", "catalogue-section")}
        >
          <span>01</span>
          <div>
            <strong>STYLEBHARAT ORIGINALS</strong>
          </div>
        </button>

        <button
          type="button"
          className={`mode-pill mode-pill-custom ${
            activeView === "COMBO" ? "is-active" : ""
          }`}
          onClick={() => jumpToView("COMBO", "shop")}
        >
          <span>02</span>
          <div>
            <strong>PRINT ON DEMAND</strong>
          </div>
        </button>
      </div>

      <section
        id="catalogue-section"
        className="home-mode-block catalogue-mode-block"
      >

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
            activeView === "COMBO"
              ? printOnDemandProducts
              : singleCatalogueProducts.length > 0
              ? singleCatalogueProducts
              : undefined
          }
          selectedCategory={activeView === "COMBO" ? "ALL" : selectedCategory}
          searchQuery={searchQuery}
          onCustomizeClick={(prod) => handleAddLogoToPiece(prod)}
          onQuickAdd={onAddProduct}
          onOpenCustomizePage={() => onNavigate?.("customize")}
        />
      </section>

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