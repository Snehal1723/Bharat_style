import { useEffect, useMemo, useRef, useState } from "react";

const COLOUR_OPTIONS = [
  { name: "Black", hex: "#141518", light: false },
  { name: "Navy", hex: "#172544", light: false },
  { name: "Red", hex: "#dc2626", light: false },
  { name: "White", hex: "#f8fafc", light: true },
  { name: "Maroon", hex: "#5c162e", light: false },
  { name: "Royal Blue", hex: "#1d4ed8", light: false },
  { name: "Orange", hex: "#ea580c", light: false },
  { name: "Purple", hex: "#6d28d9", light: false },
  { name: "Pink", hex: "#f472b6", light: true },
  { name: "Yellow", hex: "#eab308", light: true },
  { name: "Sky Blue", hex: "#0284c7", light: false },
  { name: "Olive", hex: "#3f4d36", light: false },
];

const QUANTITY_SLABS = [
  { id: "2", label: "2 pcs", sub: "Pack rate", minQty: 2, unitPrice: 761, disc: "" },
  { id: "6-10", label: "6–10 pcs", sub: "", minQty: 6, unitPrice: 715, disc: "6% less" },
  { id: "11-20", label: "11–20 pcs", sub: "", minQty: 11, unitPrice: 670, disc: "12% less" },
  { id: "21-50", label: "21–50 pcs", sub: "", minQty: 21, unitPrice: 624, disc: "18% less" },
  { id: "51+", label: "51+ pcs", sub: "", minQty: 51, unitPrice: 571, disc: "25% less" },
];

const SIZES = ["S", "M", "L", "XL", "XXL"];

const POSITION_PRESETS = {
  "Left chest": { side: "front", left: "63%", top: "38%", scale: 0.85 },
  "Right chest": { side: "front", left: "37%", top: "38%", scale: 0.85 },
  "Centre chest": { side: "front", left: "50%", top: "40%", scale: 1.0 },
  "Full front": { side: "front", left: "50%", top: "54%", scale: 1.25 },
  "Big logo": { side: "back", left: "50%", top: "46%", scale: 1.25 },
  "Small logo": { side: "back", left: "50%", top: "32%", scale: 0.8 },
};

function ComboDetailPage({
  combo,
  onBack,
  onAddToCart,
}) {
  const title = combo?.name || "Customized Polo T-Shirts Combo";
  const badgeText = combo?.description || "Team / Bulk Pack · Company Logo Print";
  const basePackQty = Math.max(2, Number(combo?.pack_qty || 2));
  const baseTotalPrice = Number(combo?.price || 1522);
  const baseMrp = Number(combo?.mrp || 1620);
  const baseUnitPrice = Math.round(baseTotalPrice / basePackQty);

  const [selectedColor, setSelectedColor] = useState("Black");
  const [activeSlabId, setActiveSlabId] = useState("2");
  const [sizeQty, setSizeQty] = useState({
    S: 0,
    M: 0,
    L: basePackQty,
    XL: 0,
    XXL: 0,
  });

  const [previewSide, setPreviewSide] = useState("front");
  const [placement, setPlacement] = useState("Left chest");
  const [logoPos, setLogoPos] = useState({ left: "63%", top: "38%", scale: 0.85 });
  const [customText, setCustomText] = useState("");
  const [textColor, setTextColor] = useState("#f5c84c");
  const [notes, setNotes] = useState("");
  const [designFile, setDesignFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [addedMsg, setAddedMsg] = useState("");

  const fileInputRef = useRef(null);

  useEffect(() => {
    const nextQty = Math.max(2, Number(combo?.pack_qty || 2));
    setSizeQty({
      S: 0,
      M: 0,
      L: nextQty,
      XL: 0,
      XXL: 0,
    });
    setActiveSlabId("2");
  }, [combo]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const totalPieces = useMemo(
    () => Object.values(sizeQty).reduce((sum, n) => sum + (Number(n) || 0), 0),
    [sizeQty]
  );

  const currentSlab = useMemo(() => {
    if (activeSlabId === "2" && totalPieces <= 2) {
      return { id: "2", unitPrice: baseUnitPrice };
    }
    const matched = [...QUANTITY_SLABS]
      .reverse()
      .find((s) => s.id !== "2" && totalPieces >= s.minQty);
    if (matched) return matched;
    return (
      QUANTITY_SLABS.find((s) => s.id === activeSlabId) || {
        id: "2",
        unitPrice: baseUnitPrice,
      }
    );
  }, [activeSlabId, totalPieces, baseUnitPrice]);

  const effectiveUnitPrice =
    currentSlab.id === "2" && totalPieces === basePackQty
      ? baseUnitPrice
      : currentSlab.unitPrice;

  const calculatedTotal =
    currentSlab.id === "2" && totalPieces === basePackQty
      ? baseTotalPrice
      : effectiveUnitPrice * Math.max(1, totalPieces);

  const discountBadge = useMemo(() => {
    if (baseMrp > baseTotalPrice) {
      return `${Math.round(((baseMrp - baseTotalPrice) / baseMrp) * 100)}% OFF`;
    }
    return "6% OFF";
  }, [baseMrp, baseTotalPrice]);

  const activeColourObj = useMemo(
    () => COLOUR_OPTIONS.find((c) => c.name === selectedColor) || COLOUR_OPTIONS[0],
    [selectedColor]
  );

  const handleSizeChange = (sz, delta) => {
    setSizeQty((prev) => {
      const nextVal = Math.max(0, (Number(prev[sz]) || 0) + delta);
      const updated = { ...prev, [sz]: nextVal };
      const sum = Object.values(updated).reduce((a, b) => a + b, 0);
      if (sum >= 51) setActiveSlabId("51+");
      else if (sum >= 21) setActiveSlabId("21-50");
      else if (sum >= 11) setActiveSlabId("11-20");
      else if (sum >= 6) setActiveSlabId("6-10");
      else setActiveSlabId("2");
      return updated;
    });
    setAddedMsg("");
  };

  const handleSlabSelect = (slab) => {
    setActiveSlabId(slab.id);
    const minNeeded = slab.minQty;
    if (totalPieces < minNeeded) {
      const diff = minNeeded - totalPieces;
      setSizeQty((prev) => ({
        ...prev,
        L: (Number(prev.L) || 0) + diff,
      }));
    }
    setAddedMsg("");
  };

  const handlePresetClick = (presetName) => {
    const preset = POSITION_PRESETS[presetName];
    if (!preset) return;
    setPlacement(presetName);
    setPreviewSide(preset.side);
    setLogoPos({ left: preset.left, top: preset.top, scale: preset.scale });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert("File size must be 5 MB or less.");
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const url = URL.createObjectURL(file);
    setDesignFile(file);
    setPreviewUrl(url);
    setAddedMsg("");
  };

  const handleRemoveDesign = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setDesignFile(null);
    setPreviewUrl("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const isPdf =
    designFile &&
    (designFile.type === "application/pdf" ||
      designFile.name.toLowerCase().endsWith(".pdf"));

  const sizeSummary =
    Object.entries(sizeQty)
      .filter(([, count]) => count > 0)
      .map(([sz, count]) => `${sz}×${count}`)
      .join(", ") || `L×${basePackQty}`;

  const teeImageSrc =
    combo?.image ||
    "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=700";

  const showPrintOnSide = useMemo(() => {
    const isBackPreset = placement === "Big logo" || placement === "Small logo";
    return previewSide === "back" ? isBackPreset : !isBackPreset;
  }, [previewSide, placement]);

  const handleAddToCartClick = () => {
    const finalQty = Math.max(1, totalPieces);
    onAddToCart?.({
      id: `${combo?.id || "combo"}-${Date.now()}`,
      name: `${title} (${selectedColor})`,
      price: effectiveUnitPrice,
      qty: finalQty,
      size: sizeSummary,
      sizeBreakdown: sizeQty,
      color: selectedColor,
      placement: `${previewSide.toUpperCase()} · ${placement}`,
      customText: customText.trim() || undefined,
      note: notes.trim() || undefined,
      customDesign: designFile
        ? {
            fileName: designFile.name,
            fileSize: designFile.size,
            fileType: designFile.type || "image/png",
            previewUrl,
          }
        : null,
      image: !isPdf && previewUrl ? previewUrl : teeImageSrc,
      isBulk: true,
      isCustom: Boolean(designFile || customText.trim()),
    });
    setAddedMsg(`Added ${finalQty} pcs (${sizeSummary}) to cart!`);
  };

  return (
    <div className="combo-detail-page">
      <div className="combo-top-nav">
        <button type="button" className="combo-back-btn" onClick={onBack}>
          ← Back to Storefront
        </button>
      </div>

      <div className="combo-detail-grid">
        {/* Left Column: Live T-Shirt Design Preview */}
        <div className="combo-preview-panel">
          <div className="combo-preview-toolbar">
            <span className="combo-discount-badge">{discountBadge}</span>

            <div className="combo-side-toggle">
              <button
                type="button"
                className={previewSide === "front" ? "active" : ""}
                onClick={() => setPreviewSide("front")}
              >
                Front
              </button>
              <button
                type="button"
                className={previewSide === "back" ? "active" : ""}
                onClick={() => setPreviewSide("back")}
              >
                Back
              </button>
            </div>
          </div>

          <div className="combo-tee-stage">
            <img
              src={teeImageSrc}
              alt={title}
              className="combo-tee-base-img"
              style={{
                filter:
                  selectedColor === "White"
                    ? "brightness(1.25) contrast(0.92)"
                    : selectedColor === "Black"
                    ? "none"
                    : "brightness(0.95)",
              }}
            />

            {/* Subtle Colour Tint Overlay so colour selection is visible on tee */}
            {selectedColor !== "Black" && (
              <div
                className="combo-colour-tint"
                style={{
                  backgroundColor: activeColourObj.hex,
                  opacity: selectedColor === "White" ? 0.14 : 0.28,
                }}
              />
            )}

            {/* Dashed Print Guide Box */}
            <div className="combo-print-guide">
              <span>{previewSide.toUpperCase()} PRINT ZONE</span>

              {showPrintOnSide && (previewUrl || isPdf || customText.trim()) ? (
                <div
                  className="combo-placed-logo"
                  style={{
                    left: logoPos.left,
                    top: logoPos.top,
                    transform: `translate(-50%, -50%) scale(${logoPos.scale})`,
                  }}
                >
                  {previewUrl && !isPdf && (
                    <img src={previewUrl} alt="Uploaded logo on T-shirt" />
                  )}
                  {isPdf && (
                    <div className="combo-pdf-tag">PDF: {designFile?.name}</div>
                  )}
                  {customText.trim() && (
                    <span
                      className="combo-custom-text"
                      style={{ color: textColor }}
                    >
                      {customText}
                    </span>
                  )}
                </div>
              ) : (
                <div
                  className="combo-placeholder-zone"
                  style={{
                    left: logoPos.left,
                    top: logoPos.top,
                    transform: "translate(-50%, -50%)",
                  }}
                >
                  <span>{placement}</span>
                  <small>
                    {designFile || customText.trim()
                      ? `Switch to ${
                          placement === "Big logo" || placement === "Small logo"
                            ? "Back"
                            : "Front"
                        }`
                      : "Logo will appear here"}
                  </small>
                </div>
              )}
            </div>
          </div>

          {/* Quick Position Buttons Right Under Tee */}
          <div className="combo-quick-positions">
            <span className="combo-pos-heading">Logo Position:</span>
            {Object.keys(POSITION_PRESETS).map((posKey) => (
              <button
                key={posKey}
                type="button"
                className={`combo-pos-btn ${
                  placement === posKey ? "active" : ""
                }`}
                onClick={() => handlePresetClick(posKey)}
              >
                {posKey}
              </button>
            ))}
          </div>

          <p className="combo-caption-text">{badgeText}</p>
        </div>

        {/* Right Column: All Combo + Customizer Controls */}
        <div className="combo-config-panel">
          <span className="combo-eyebrow">COMBO PACK · BULK READY</span>
          <h1>{title}</h1>

          <div className="combo-price-row">
            <strong>₹{calculatedTotal.toLocaleString("en-IN")}</strong>
            <span className="combo-mrp">₹{baseMrp.toLocaleString("en-IN")}</span>
            <span className="combo-rate-note">
              for {Math.max(1, totalPieces)} pcs (₹{effectiveUnitPrice}/pc)
            </span>
          </div>

          {/* 1. Select Colour */}
          <div className="combo-block">
            <div className="combo-block-top">
              <span>Select Colour</span>
              <strong>{selectedColor}</strong>
            </div>
            <div className="combo-swatch-row">
              {COLOUR_OPTIONS.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  className={`combo-swatch-chip ${
                    selectedColor === c.name ? "active" : ""
                  }`}
                  onClick={() => setSelectedColor(c.name)}
                >
                  <span
                    className="combo-dot"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span>{c.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Total Pieces & Slabs */}
          <div className="combo-block">
            <div className="combo-block-top">
              <span>Total Pieces (Min 2 pcs)</span>
              <strong>
                ₹{effectiveUnitPrice} per piece · ₹
                {calculatedTotal.toLocaleString("en-IN")} total
              </strong>
            </div>

            <div className="combo-stepper-box">
              <button
                type="button"
                onClick={() => handleSizeChange("L", -1)}
                disabled={totalPieces <= 1}
              >
                −
              </button>
              <span>{totalPieces}</span>
              <button type="button" onClick={() => handleSizeChange("L", 1)}>
                +
              </button>
            </div>

            <div className="combo-slab-grid">
              {QUANTITY_SLABS.map((slab) => {
                const isSelected = currentSlab.id === slab.id;
                return (
                  <button
                    key={slab.id}
                    type="button"
                    className={`combo-slab-btn ${isSelected ? "active" : ""}`}
                    onClick={() => handleSlabSelect(slab)}
                  >
                    <span className="slab-qty">{slab.label}</span>
                    <strong className="slab-amt">₹{slab.unitPrice}</strong>
                    <small className="slab-sub">
                      {slab.disc || slab.sub || "Slab"}
                    </small>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Size Distribution */}
          <div className="combo-block">
            <div className="combo-block-top">
              <span>Size Distribution</span>
              <strong>{totalPieces} Selected</strong>
            </div>
            <div className="combo-sizes-grid">
              {SIZES.map((sz) => (
                <div key={sz} className="combo-size-box">
                  <span>{sz}</span>
                  <div className="combo-mini-stepper">
                    <button
                      type="button"
                      onClick={() => handleSizeChange(sz, -1)}
                      disabled={(sizeQty[sz] || 0) <= 0}
                    >
                      −
                    </button>
                    <span>{sizeQty[sz] || 0}</span>
                    <button
                      type="button"
                      onClick={() => handleSizeChange(sz, 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 4. Upload Logo / Custom Text Right Here */}
          <div className="combo-block">
            <div className="combo-block-top">
              <span>Upload Logo / Customise Design</span>
              <strong>{placement}</strong>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".png,.jpg,.jpeg,.webp,.pdf"
              onChange={handleFileChange}
              hidden
            />

            <div className="combo-upload-bar">
              <button
                type="button"
                className="combo-upload-dark-btn"
                onClick={() => fileInputRef.current?.click()}
              >
                {designFile ? `Logo: ${designFile.name}` : "Upload Logo / Design"}
              </button>
              {designFile && (
                <button
                  type="button"
                  className="combo-remove-btn"
                  onClick={handleRemoveDesign}
                >
                  Remove
                </button>
              )}
            </div>

            <div className="combo-text-row">
              <input
                type="text"
                placeholder="Optional text on T-shirt (e.g. Company Name)"
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
              />
              <input
                type="color"
                title="Text Colour"
                value={textColor}
                onChange={(e) => setTextColor(e.target.value)}
              />
            </div>
          </div>

          {/* 5. Printing / Logo Notes */}
          <div className="combo-block">
            <label className="combo-notes-label">
              Printing / Logo Notes (Optional)
              <input
                type="text"
                placeholder="e.g. Company logo on left chest & back"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </label>
          </div>

          {addedMsg && <p className="combo-added-banner">✓ {addedMsg}</p>}

          <button
            type="button"
            className="combo-add-to-cart-btn"
            onClick={handleAddToCartClick}
          >
            ADD TO CART · ₹{calculatedTotal.toLocaleString("en-IN")} (
            {Math.max(1, totalPieces)} pcs)
          </button>
        </div>
      </div>
    </div>
  );
}

export default ComboDetailPage;