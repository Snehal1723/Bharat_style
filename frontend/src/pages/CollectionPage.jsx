import { useEffect, useMemo, useRef, useState } from "react";
import { API_URL } from "../api/client";

const DEFAULT_SIZES = ["S", "M", "L", "XL", "XXL"];
const DEFAULT_COLORS = ["Black", "White", "Indigo Slate"];
const ADMIN_MEDIA_KEY = "stylebharat_admin_media_v1";
const MEDIA_UPDATED_EVENT = "stylebharat:media-updated";
const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80";

const LOGO_SPOTS = [
  { name: "Left chest", left: "58%", top: "36%", scale: 0.85 },
  { name: "Right chest", left: "42%", top: "36%", scale: 0.85 },
  { name: "Centre chest", left: "50%", top: "42%", scale: 1.0 },
  { name: "Full front", left: "50%", top: "52%", scale: 1.2 },
];

function getDedupKey(item = {}) {
  const name = String(item?.name || "").trim().toLowerCase();
  const cat = String(item?.category || "").trim().toLowerCase();
  const price = Number(item?.price || 0);
  if (name) return `${name}::${cat}::${price}`;
  return String(item?.id || "");
}

function extractPhotos(row = {}) {
  const list = [];
  if (Array.isArray(row.images)) {
    for (const src of row.images) {
      if (typeof src === "string" && src.trim() && !list.includes(src.trim())) {
        list.push(src.trim());
      }
    }
  }
  if (
    typeof row.image === "string" &&
    row.image.trim() &&
    !list.includes(row.image.trim())
  ) {
    list.unshift(row.image.trim());
  }
  if (list.length === 0) {
    list.push(FALLBACK_IMG);
  }
  return list;
}

function getSavedAdminPhotos() {
  try {
    const raw = localStorage.getItem(ADMIN_MEDIA_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function normalizeBackendProduct(row) {
  const rawCat = String(row.category || "MEN").toUpperCase();
  const category = ["MEN", "WOMEN", "OVERSIZED", "COMBO"].includes(rawCat)
    ? rawCat
    : "MEN";
  const photos = extractPhotos(row);

  return {
    id: row.id || `tee-${Math.random().toString(36).slice(2, 8)}`,
    name: row.name || "StyleBharat Tee",
    category,
    is_combo: Boolean(row.is_combo) || category === "COMBO",
    pack_qty: Number(row.pack_qty || (category === "COMBO" ? 2 : 1)),
    price: Number(row.price) || 499,
    sizes:
      Array.isArray(row.sizes) && row.sizes.length ? row.sizes : DEFAULT_SIZES,
    colors:
      Array.isArray(row.colors) && row.colors.length ? row.colors : DEFAULT_COLORS,
    fabric: row.description || "240 GSM Combed Cotton",
    stock: Number(row.stock ?? 20),
    image: photos[0],
    images: photos,
  };
}

function CollectionLogoModal({ tee, initialSize, onClose, onAddToCart }) {
  const [size, setSize] = useState(initialSize || "L");
  const [qty, setQty] = useState(1);
  const [placement, setPlacement] = useState(LOGO_SPOTS[0].name);
  const [customText, setCustomText] = useState("");
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    setSize(initialSize || tee?.sizes?.[0] || "L");
    setQty(1);
    setPlacement(LOGO_SPOTS[0].name);
    setCustomText("");
    setLogoFile(null);
    setLogoPreviewUrl("");
  }, [tee, initialSize]);

  useEffect(() => {
    return () => {
      if (logoPreviewUrl) URL.revokeObjectURL(logoPreviewUrl);
    };
  }, [logoPreviewUrl]);

  if (!tee) return null;

  const spot = LOGO_SPOTS.find((s) => s.name === placement) || LOGO_SPOTS[0];
  const isPdf =
    logoFile &&
    (logoFile.type === "application/pdf" ||
      logoFile.name.toLowerCase().endsWith(".pdf"));

  const handleFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) {
      alert("File size must be 5 MB or less.");
      return;
    }
    if (logoPreviewUrl) URL.revokeObjectURL(logoPreviewUrl);
    setLogoFile(f);
    setLogoPreviewUrl(URL.createObjectURL(f));
  };

  const handleConfirm = () => {
    onAddToCart?.({
      ...tee,
      id: `${tee.id}-${Date.now()}`,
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
      isCustom: Boolean(logoFile || customText.trim()),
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
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: "700px",
          background: "#ffffff",
          borderRadius: "14px",
          padding: "20px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: "18px",
        }}
      >
        <div
          style={{
            position: "relative",
            borderRadius: "10px",
            background: "#f8f9fa",
            border: "1px solid #e5e7eb",
            aspectRatio: "1 / 1.1",
            overflow: "hidden",
          }}
        >
          <img
            src={tee.image}
            alt={tee.name}
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
          {(logoPreviewUrl || isPdf || customText.trim()) && (
            <div
              style={{
                position: "absolute",
                left: spot.left,
                top: spot.top,
                transform: `translate(-50%, -50%) scale(${spot.scale})`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "4px",
                pointerEvents: "none",
              }}
            >
              {logoPreviewUrl && !isPdf && (
                <img
                  src={logoPreviewUrl}
                  alt="Logo"
                  style={{ maxWidth: "66px", maxHeight: "66px", objectFit: "contain" }}
                />
              )}
              {isPdf && (
                <span
                  style={{
                    fontSize: "10px",
                    fontWeight: 700,
                    padding: "2px 6px",
                    borderRadius: "4px",
                    background: "rgba(255,255,255,0.92)",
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
                  }}
                >
                  {customText.trim()}
                </span>
              )}
            </div>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <h3 style={{ margin: 0 }}>{tee.name}</h3>
            <button type="button" onClick={onClose}>
              ✕
            </button>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept=".png,.jpg,.jpeg,.webp,.pdf"
            onChange={handleFile}
            hidden
          />

          <button
            type="button"
            className="btn-outline"
            onClick={() => inputRef.current?.click()}
          >
            {logoFile ? `Logo: ${logoFile.name}` : "+ Upload Your Logo"}
          </button>

          <input
            type="text"
            placeholder="Optional text"
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            style={{
              padding: "8px",
              borderRadius: "6px",
              border: "1px solid #cbd5e1",
            }}
          />

          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {LOGO_SPOTS.map((s) => (
              <button
                key={s.name}
                type="button"
                className={`combo-pos-btn ${placement === s.name ? "active" : ""}`}
                onClick={() => setPlacement(s.name)}
              >
                {s.name}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <select value={size} onChange={(e) => setSize(e.target.value)}>
              {tee.sizes.map((sz) => (
                <option key={sz} value={sz}>
                  {sz}
                </option>
              ))}
            </select>
            <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))}>
              −
            </button>
            <strong>{qty}</strong>
            <button type="button" onClick={() => setQty((q) => q + 1)}>
              +
            </button>
          </div>

          <button
            type="button"
            className="btn-primary"
            style={{ marginTop: "auto" }}
            onClick={handleConfirm}
          >
            ADD TO CART · ₹{(Number(tee.price || 0) * qty).toLocaleString("en-IN")}
          </button>
        </div>
      </div>
    </div>
  );
}

function CollectionCard({
  tee,
  activeSize,
  onSelectSize,
  onAddToCart,
  onOpenLogoModal,
}) {
  const photos = extractPhotos(tee);
  const [photoIdx, setPhotoIdx] = useState(0);
  const currentPhoto = photos[photoIdx] || photos[0];
  const inStock = Number(tee.stock ?? 20) > 0;

  return (
    <article className="collection-tee-card">
      <div className="collection-tee-img">
        <img src={currentPhoto} alt={`${tee.name} photo ${photoIdx + 1}`} />
        <span className="collection-stock-badge">
          {inStock ? "AVAILABLE" : "OUT OF STOCK"}
        </span>
      </div>

      {photos.length > 1 && (
        <div
          style={{
            display: "flex",
            gap: "6px",
            padding: "8px 12px 0",
            flexWrap: "wrap",
          }}
        >
          {photos.map((url, idx) => (
            <button
              key={`${tee.id}-p-${idx}`}
              type="button"
              onClick={() => setPhotoIdx(idx)}
              style={{
                padding: 0,
                border:
                  photoIdx === idx
                    ? "2px solid #1E1B18"
                    : "1px solid #D6CBB7",
                borderRadius: "6px",
                overflow: "hidden",
                width: "40px",
                height: "40px",
                cursor: "pointer",
                background: "#FAF6EE",
              }}
              aria-label={`Show photo ${idx + 1} of ${tee.name}`}
            >
              <img
                src={url}
                alt={`${tee.name} thumbnail ${idx + 1}`}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </button>
          ))}
        </div>
      )}

      <div className="collection-tee-body">
        <div className="collection-tee-top">
          <span>{tee.category}</span>
          <strong>₹{tee.price}</strong>
        </div>

        <h3>{tee.name}</h3>
        <p className="collection-fabric">{tee.fabric}</p>
        <p className="collection-colors">
          Colors: {tee.colors.join(", ")} · {photos.length} photo(s)
        </p>

        <div className="collection-size-row">
          {tee.sizes.map((sz) => (
            <button
              key={sz}
              type="button"
              className={`size-chip ${activeSize === sz ? "selected" : ""}`}
              onClick={() => onSelectSize(tee.id, sz)}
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
                image: currentPhoto,
                size: activeSize,
                selectedSize: activeSize,
              })
            }
          >
            {inStock ? `ADD (${activeSize}) TO CART` : "OUT OF STOCK"}
          </button>

          <button
            type="button"
            className="btn-outline"
            disabled={!inStock}
            onClick={() =>
              onOpenLogoModal?.({
                ...tee,
                image: currentPhoto,
              })
            }
          >
            + Logo
          </button>
        </div>
      </div>
    </article>
  );
}

function CollectionPage({
  products = [],
  category = "ALL",
  onSelectCategory,
  onAddToCart,
  onBackHome,
}) {
  const [sizeFilter, setSizeFilter] = useState("ALL");
  const [selectedSizes, setSelectedSizes] = useState({});
  const [fetchedTees, setFetchedTees] = useState([]);
  const [adminPhotos, setAdminPhotos] = useState(() => getSavedAdminPhotos());
  const [loading, setLoading] = useState(true);
  const [logoModalTee, setLogoModalTee] = useState(null);

  useEffect(() => {
    const syncLocal = () => setAdminPhotos(getSavedAdminPhotos());
    window.addEventListener(MEDIA_UPDATED_EVENT, syncLocal);
    window.addEventListener("storage", syncLocal);
    return () => {
      window.removeEventListener(MEDIA_UPDATED_EVENT, syncLocal);
      window.removeEventListener("storage", syncLocal);
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`${API_URL}/api/products`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data?.products) ? data.products : [];
        setFetchedTees(list.map(normalizeBackendProduct));
      })
      .catch(() => {
        if (active) setFetchedTees([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const sourceTees = useMemo(() => {
    const propItems = Array.isArray(products)
      ? products.map(normalizeBackendProduct)
      : [];
    const localItems = Array.isArray(adminPhotos)
      ? adminPhotos.map(normalizeBackendProduct)
      : [];

    // Backend/prop items first so local fallback cannot duplicate them
    const combined = [...fetchedTees, ...propItems, ...localItems];
    const seen = new Set();
    const deduped = [];
    for (const item of combined) {
      const key = getDedupKey(item);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      deduped.push(item);
    }
    return deduped;
  }, [products, fetchedTees, adminPhotos]);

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

  const handleSelectSize = (teeId, sz) => {
    setSelectedSizes((prev) => ({ ...prev, [teeId]: sz }));
  };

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
              : `${visibleTees.length} design(s) available right now. Pick size and add directly to cart or add your logo.`}
          </p>
        </div>

        <div className="collection-filter-controls">
          <div className="collection-tabs" role="tablist" aria-label="Categories">
            {["ALL", "MEN", "WOMEN", "OVERSIZED", "COMBO"].map((tab) => (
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
          {visibleTees.map((tee) => (
            <CollectionCard
              key={getDedupKey(tee)}
              tee={tee}
              activeSize={getChosenSize(tee)}
              onSelectSize={handleSelectSize}
              onAddToCart={onAddToCart}
              onOpenLogoModal={(selectedTee) => setLogoModalTee(selectedTee)}
            />
          ))}
        </div>
      )}

      {logoModalTee && (
        <CollectionLogoModal
          tee={logoModalTee}
          initialSize={getChosenSize(logoModalTee)}
          onClose={() => setLogoModalTee(null)}
          onAddToCart={(item) => {
            onAddToCart?.(item);
            setLogoModalTee(null);
          }}
        />
      )}
    </section>
  );
}

export default CollectionPage;