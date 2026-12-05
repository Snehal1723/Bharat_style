import { useEffect, useRef, useState } from "react";

const PLACEMENT_OPTIONS = [
  { name: "Left chest", left: "58%", top: "36%", scale: 0.85 },
  { name: "Right chest", left: "42%", top: "36%", scale: 0.85 },
  { name: "Centre chest", left: "50%", top: "42%", scale: 1.0 },
  { name: "Full front", left: "50%", top: "52%", scale: 1.2 },
];

function ProductDetails({
  product,
  onAddToCart,
  onBack,
}) {
  const photos = Array.isArray(product?.images) && product.images.length > 0
    ? product.images
    : product?.image
    ? [product.image]
    : [];

  const [photoIdx, setPhotoIdx] = useState(0);
  const [size, setSize] = useState(product?.sizes?.[0] || "L");
  const [qty, setQty] = useState(1);
  const [placement, setPlacement] = useState(PLACEMENT_OPTIONS[0].name);
  const [customText, setCustomText] = useState("");
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState("");
  const fileRef = useRef(null);

  useEffect(() => {
    setPhotoIdx(0);
    setSize(product?.sizes?.[0] || "L");
    setQty(1);
  }, [product]);

  useEffect(() => {
    return () => {
      if (logoPreview) URL.revokeObjectURL(logoPreview);
    };
  }, [logoPreview]);

  if (!product) {
    return (
      <div style={{ padding: "40px 20px" }}>
        <h2>Product Details</h2>
        <p>Select a product from the catalogue to view details or add a logo.</p>
        {onBack && (
          <button type="button" className="btn-outline" onClick={onBack}>
            ← Back
          </button>
        )}
      </div>
    );
  }

  const currentImg = photos[photoIdx] || "";
  const activeSpot =
    PLACEMENT_OPTIONS.find((p) => p.name === placement) || PLACEMENT_OPTIONS[0];
  const isPdf =
    logoFile &&
    (logoFile.type === "application/pdf" ||
      logoFile.name.toLowerCase().endsWith(".pdf"));
  const unitPrice = Number(product.price || 0);

  const handleLogoUpload = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) {
      alert("File size must be 5 MB or less.");
      return;
    }
    if (logoPreview) URL.revokeObjectURL(logoPreview);
    setLogoFile(f);
    setLogoPreview(URL.createObjectURL(f));
  };

  const handleAdd = () => {
    onAddToCart?.({
      ...product,
      id: `${product.id || "detail"}-${Date.now()}`,
      image: currentImg,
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
            previewUrl: logoPreview,
          }
        : null,
      isCustom: Boolean(logoFile || customText.trim()),
    });
  };

  return (
    <div style={{ padding: "28px 20px", maxWidth: "980px", margin: "0 auto" }}>
      {onBack && (
        <button
          type="button"
          className="simple-back-link"
          onClick={onBack}
          style={{ marginBottom: "14px" }}
        >
          ← Back
        </button>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
          gap: "24px",
        }}
      >
        <div>
          <div
            style={{
              position: "relative",
              borderRadius: "12px",
              background: "#f8f9fa",
              border: "1px solid #e5e7eb",
              aspectRatio: "1 / 1.1",
              overflow: "hidden",
            }}
          >
            {currentImg && (
              <img
                src={currentImg}
                alt={product.name}
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            )}

            {(logoPreview || isPdf || customText.trim()) && (
              <div
                style={{
                  position: "absolute",
                  left: activeSpot.left,
                  top: activeSpot.top,
                  transform: `translate(-50%, -50%) scale(${activeSpot.scale})`,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "4px",
                  pointerEvents: "none",
                }}
              >
                {logoPreview && !isPdf && (
                  <img
                    src={logoPreview}
                    alt="Logo"
                    style={{ maxWidth: "68px", maxHeight: "68px", objectFit: "contain" }}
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

          {photos.length > 1 && (
            <div style={{ display: "flex", gap: "8px", marginTop: "10px" }}>
              {photos.map((src, idx) => (
                <button
                  key={`${idx}-${src.slice(0, 16)}`}
                  type="button"
                  onClick={() => setPhotoIdx(idx)}
                  style={{
                    width: "48px",
                    height: "48px",
                    padding: 0,
                    borderRadius: "6px",
                    overflow: "hidden",
                    border:
                      photoIdx === idx ? "2px solid #ea580c" : "1px solid #cbd5e1",
                    cursor: "pointer",
                  }}
                >
                  <img
                    src={src}
                    alt={`View ${idx + 1}`}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <h1 style={{ margin: 0 }}>{product.name}</h1>
          <strong style={{ fontSize: "20px" }}>
            ₹{(unitPrice * qty).toLocaleString("en-IN")}
          </strong>
          {product.description && <p>{product.description}</p>}

          <input
            ref={fileRef}
            type="file"
            accept=".png,.jpg,.jpeg,.webp,.pdf"
            onChange={handleLogoUpload}
            hidden
          />
          <button
            type="button"
            className="btn-outline"
            onClick={() => fileRef.current?.click()}
          >
            {logoFile ? `Logo: ${logoFile.name}` : "+ Upload Your Logo"}
          </button>

          <input
            type="text"
            placeholder="Optional custom text"
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            style={{ padding: "8px 10px", borderRadius: "7px", border: "1px solid #cbd5e1" }}
          />

          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {PLACEMENT_OPTIONS.map((p) => (
              <button
                key={p.name}
                type="button"
                className={`combo-pos-btn ${placement === p.name ? "active" : ""}`}
                onClick={() => setPlacement(p.name)}
              >
                {p.name}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <select value={size} onChange={(e) => setSize(e.target.value)}>
              {(product.sizes || ["S", "M", "L", "XL", "XXL"]).map((sz) => (
                <option key={sz} value={sz}>
                  {sz}
                </option>
              ))}
            </select>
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

          <button
            type="button"
            className="btn-primary"
            style={{ marginTop: "8px" }}
            onClick={handleAdd}
          >
            ADD TO CART
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;