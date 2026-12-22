import { useEffect, useMemo, useRef, useState } from "react";

function normalizeColours(rawColours) {
  if (!Array.isArray(rawColours)) return [];
  return rawColours
    .map((entry) => {
      if (typeof entry === "string") {
        const trimmed = entry.trim();
        return trimmed ? { name: trimmed, hex: trimmed, light: false } : null;
      }
      if (entry?.name) {
        return {
          name: entry.name,
          hex: entry.hex || entry.color || "",
          light: Boolean(entry.light),
        };
      }
      return null;
    })
    .filter(Boolean);
}

function normalizeSizes(rawSizes) {
  if (!Array.isArray(rawSizes)) return [];
  return rawSizes.map((s) => String(s).trim()).filter(Boolean);
}

function normalizePlacements(rawPlacements) {
  if (!Array.isArray(rawPlacements)) return [];
  return rawPlacements
    .map((entry, idx) => {
      if (typeof entry === "string") {
        const name = entry.trim();
        if (!name) return null;
        return {
          name,
          side: name.toLowerCase().includes("back") ? "back" : "front",
          left: `${50 + ((idx % 3) - 1) * 8}%`,
          top: name.toLowerCase().includes("back") ? "42%" : "38%",
          scale: 1,
        };
      }
      if (entry?.name) {
        return {
          name: entry.name,
          side: entry.side || "front",
          left: entry.left || "50%",
          top: entry.top || "40%",
          scale: Number(entry.scale ?? 1),
        };
      }
      return null;
    })
    .filter(Boolean);
}

function deriveSlabsFromItem(item, baseUnitPrice) {
  if (Array.isArray(item?.bulk_slabs) && item.bulk_slabs.length > 0) {
    return item.bulk_slabs.map((slab, idx) => {
      const minQty = Math.max(1, Number(slab?.minQty ?? slab?.min_qty ?? 1));
      const pct = Number(slab?.discountPct ?? slab?.discount_pct ?? 0);
      const unitPrice = Math.max(
        1,
        Number(
          slab?.unitPrice ??
            slab?.rate ??
            (pct > 0 ? Math.round(baseUnitPrice * (1 - pct / 100)) : baseUnitPrice)
        )
      );
      return {
        id: slab?.id || `slab-${idx}`,
        label: slab?.label || `${minQty} pc`,
        minQty,
        unitPrice,
        tag: slab?.tag || slab?.disc || (pct > 0 ? `${pct}% off` : ""),
      };
    });
  }

  if (!baseUnitPrice) return [];
  const minQty = Math.max(1, Number(item?.min_pcs ?? item?.pack_qty ?? 1));
  return [
    {
      id: "base",
      label: minQty === 1 ? "1 pc" : `${minQty}+ pcs`,
      minQty,
      unitPrice: baseUnitPrice,
      tag: "",
    },
  ];
}

function buildSizeMap(sizesList, qty) {
  const map = {};
  sizesList.forEach((sz, idx) => {
    map[sz] = idx === 0 ? Math.max(1, qty) : 0;
  });
  return map;
}

function PrintOnDemandPage({
  products = [],
  initialItem = null,
  config = null,
  onAddToCart,
}) {
  const models = useMemo(() => {
    const rawList = [
      ...(initialItem ? [initialItem] : []),
      ...(Array.isArray(products) ? products : []),
    ];

    const seen = new Set();
    return rawList
      .filter((p) => {
        if (!p?.name) return false;
        const key = String(p.id ?? p.name).trim().toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .map((p) => ({
        ...p,
        id: p.id ?? p.name,
        name: p.name,
        basePrice: Number(p.price ?? p.basePrice ?? 0),
        image: p.image || (Array.isArray(p.images) ? p.images[0] : "") || "",
      }));
  }, [products, initialItem]);

  const [selectedModelId, setSelectedModelId] = useState(
    () => models[0]?.id ?? ""
  );
  const activeModel =
    models.find((m) => m.id === selectedModelId) || models[0] || null;

  const colours = useMemo(
    () =>
      normalizeColours(
        activeModel?.colors ?? config?.colors ?? initialItem?.colors
      ),
    [activeModel?.colors, config?.colors, initialItem?.colors]
  );

  const sizes = useMemo(
    () =>
      normalizeSizes(
        activeModel?.sizes ?? config?.sizes ?? initialItem?.sizes
      ),
    [activeModel?.sizes, config?.sizes, initialItem?.sizes]
  );

  const placements = useMemo(
    () =>
      normalizePlacements(
        activeModel?.logo_positions ??
          config?.placements ??
          initialItem?.logo_positions
      ),
    [activeModel?.logo_positions, config?.placements, initialItem?.logo_positions]
  );

  const minPieces = Math.max(
    1,
    Number(
      activeModel?.min_pcs ??
        activeModel?.pack_qty ??
        config?.minPieces ??
        1
    )
  );

  const [selectedColor, setSelectedColor] = useState("");
  const [sizeQty, setSizeQty] = useState(() => buildSizeMap([], minPieces));
  const [previewSide, setPreviewSide] = useState("");
  const [placement, setPlacement] = useState("");
  const [customText, setCustomText] = useState("");
  const [textColor, setTextColor] = useState("");
  const [notes, setNotes] = useState("");
  const [designFile, setDesignFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (models[0]?.id && !models.some((m) => m.id === selectedModelId)) {
      setSelectedModelId(models[0].id);
    }
  }, [models, selectedModelId]);

  useEffect(() => {
    if (colours.length && !colours.some((c) => c.name === selectedColor)) {
      setSelectedColor(colours[0].name);
    }
  }, [colours, selectedColor]);

  useEffect(() => {
    setSizeQty(buildSizeMap(sizes, minPieces));
  }, [sizes, minPieces, selectedModelId]);

  useEffect(() => {
    if (placements.length && !placements.some((p) => p.name === placement)) {
      setPlacement(placements[0].name);
      setPreviewSide(placements[0].side);
    }
  }, [placements, placement]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const totalQty = useMemo(
    () => Object.values(sizeQty).reduce((sum, n) => sum + (Number(n) || 0), 0),
    [sizeQty]
  );

  const slabs = useMemo(
    () => deriveSlabsFromItem(activeModel, activeModel?.basePrice || 0),
    [activeModel]
  );

  const activeSlab = useMemo(() => {
    const matched = [...slabs].reverse().find((s) => totalQty >= s.minQty);
    return matched || slabs[0] || null;
  }, [slabs, totalQty]);

  const printAddon =
    designFile || customText.trim()
      ? Number(
          activeModel?.print_addon ??
            activeModel?.printFee ??
            config?.printAddon ??
            0
        )
      : 0;

  const baseRate = activeSlab?.unitPrice ?? activeModel?.basePrice ?? 0;
  const unitPrice = baseRate + printAddon;
  const totalPrice = unitPrice * Math.max(1, totalQty);

  const activeColourObj =
    colours.find((c) => c.name === selectedColor) || colours[0] || null;
  const activePlacementObj =
    placements.find((p) => p.name === placement) || placements[0] || null;

  const maxFileBytes =
    Number(config?.maxFileMb ?? activeModel?.max_file_mb ?? 5) * 1024 * 1024;

  const isPdf =
    designFile &&
    (designFile.type === "application/pdf" ||
      designFile.name.toLowerCase().endsWith(".pdf"));

  const handleSizeStep = (sz, delta) => {
    setSizeQty((prev) => {
      const currentSum = Object.values(prev).reduce((a, b) => a + b, 0);
      const nextVal = Math.max(0, (Number(prev[sz]) || 0) + delta);
      if (delta < 0 && currentSum + delta < minPieces) return prev;
      return { ...prev, [sz]: nextVal };
    });
    setStatusMsg("");
  };

  const handleSlabClick = (slab) => {
    if (totalQty >= slab.minQty || !sizes.length) return;
    const diff = slab.minQty - totalQty;
    const primarySize = sizes[0];
    setSizeQty((prev) => ({
      ...prev,
      [primarySize]: (Number(prev[primarySize]) || 0) + diff,
    }));
    setStatusMsg("");
  };

  const handlePlacementClick = (pos) => {
    setPlacement(pos.name);
    setPreviewSide(pos.side);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > maxFileBytes) {
      setErrorMsg(
        `File size must be ${Math.round(maxFileBytes / (1024 * 1024))} MB or less.`
      );
      return;
    }
    setErrorMsg("");
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setDesignFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setStatusMsg("");
  };

  const handleRemoveFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setDesignFile(null);
    setPreviewUrl("");
    setErrorMsg("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const sizeSummary = Object.entries(sizeQty)
    .filter(([, count]) => count > 0)
    .map(([sz, count]) => `${sz}×${count}`)
    .join(", ");

  const handleAdd = () => {
    const qty = Math.max(minPieces, totalQty);
    onAddToCart?.({
      id: `${activeModel?.id ?? "pod"}-${Date.now()}`,
      name: selectedColor
        ? `${activeModel?.name ?? ""} (${selectedColor})`
        : activeModel?.name ?? "",
      price: unitPrice,
      qty,
      size: sizeSummary,
      sizeBreakdown: sizeQty,
      color: selectedColor || undefined,
      placement: placement
        ? [previewSide?.toUpperCase(), placement].filter(Boolean).join(" · ")
        : undefined,
      customText: customText.trim() || undefined,
      note: notes.trim() || undefined,
      customDesign: designFile
        ? {
            fileName: designFile.name,
            fileSize: designFile.size,
            fileType: designFile.type,
            previewUrl,
          }
        : null,
      image: !isPdf && previewUrl ? previewUrl : activeModel?.image || "",
      isBulk: qty > 1,
      isCustom: Boolean(designFile || customText.trim()),
    });
    setStatusMsg(
      `Added ${qty} pc${qty > 1 ? "s" : ""}${sizeSummary ? ` (${sizeSummary})` : ""} to cart.`
    );
  };

  return (
    <div className="combo-detail-page">
      <div className="combo-detail-grid">
        <div className="combo-preview-panel">
          <div className="combo-preview-toolbar">
            <span className="combo-discount-badge">
              {qtyLabel(Math.max(minPieces, totalQty))}
            </span>
            <div className="combo-side-toggle">
              {["front", "back"].map((side) => (
                <button
                  key={side}
                  type="button"
                  className={previewSide === side ? "active" : ""}
                  onClick={() => setPreviewSide(side)}
                >
                  {side[0].toUpperCase() + side.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div
            style={{
              position: "relative",
              width: "100%",
              maxWidth: "350px",
              aspectRatio: "10 / 11",
              margin: "0 auto",
              borderRadius: "14px",
              background: "#f8f9fa",
              border: "1px solid #e5e7eb",
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {activeModel?.image && (
              <img
                src={activeModel.image}
                alt={activeModel.name}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  filter: previewSide === "back" ? "brightness(0.95)" : "none",
                }}
              />
            )}

            {activeColourObj?.hex && !activeColourObj.light && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  backgroundColor: activeColourObj.hex,
                  mixBlendMode: "color",
                  opacity: 0.35,
                  pointerEvents: "none",
                }}
              />
            )}

            {activePlacementObj &&
              (!activePlacementObj.side ||
                activePlacementObj.side === previewSide) &&
              (previewUrl || isPdf || customText.trim()) && (
                <div
                  style={{
                    position: "absolute",
                    left: activePlacementObj.left,
                    top: activePlacementObj.top,
                    transform: `translate(-50%, -50%) scale(${activePlacementObj.scale})`,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "4px",
                    pointerEvents: "none",
                    maxWidth: "110px",
                    textAlign: "center",
                  }}
                >
                  {previewUrl && !isPdf && (
                    <img
                      src={previewUrl}
                      alt={designFile?.name || ""}
                      style={{
                        maxWidth: "66px",
                        maxHeight: "66px",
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
                      {designFile?.name}
                    </span>
                  )}
                  {customText.trim() && (
                    <span
                      style={{
                        color: textColor || undefined,
                        fontWeight: 800,
                        fontSize: "11.5px",
                        textShadow: "0 1px 3px rgba(0,0,0,0.65)",
                      }}
                    >
                      {customText.trim()}
                    </span>
                  )}
                </div>
              )}
          </div>

          {placements.length > 0 && (
            <div className="combo-quick-positions">
              <span className="combo-pos-heading">Placement:</span>
              {placements.map((pos) => (
                <button
                  key={pos.name}
                  type="button"
                  className={`combo-pos-btn ${
                    placement === pos.name ? "active" : ""
                  }`}
                  onClick={() => handlePlacementClick(pos)}
                >
                  {pos.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="combo-config-panel">
          <h1>{config?.heading || activeModel?.name || "Print on Demand"}</h1>
          {activeModel?.description && (
            <p className="combo-caption-text">{activeModel.description}</p>
          )}

          {models.length > 0 && (
            <div className="combo-block">
              <div className="combo-block-top">
                <span>Product</span>
                <strong>₹{unitPrice.toLocaleString("en-IN")}/pc</strong>
              </div>
              <select
                value={selectedModelId}
                onChange={(e) => setSelectedModelId(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  fontSize: "13.5px",
                }}
              >
                {models.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} (₹{m.basePrice.toLocaleString("en-IN")})
                  </option>
                ))}
              </select>
            </div>
          )}

          {colours.length > 0 && (
            <div className="combo-block">
              <div className="combo-block-top">
                <span>Colour</span>
                <strong>{selectedColor}</strong>
              </div>
              <div className="combo-swatch-row">
                {colours.map((c) => (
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
                      style={{
                        backgroundColor: c.hex,
                        border: c.light ? "1px solid #cbd5e1" : "none",
                      }}
                    />
                    <span>{c.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {slabs.length > 0 && (
            <div className="combo-block">
              <div className="combo-block-top">
                <span>Quantity &amp; Slabs</span>
                <strong>{Math.max(minPieces, totalQty)} pcs</strong>
              </div>
              <div className="combo-slab-grid">
                {slabs.map((slab) => (
                  <button
                    key={slab.id}
                    type="button"
                    className={`combo-slab-btn ${
                      activeSlab?.id === slab.id ? "active" : ""
                    }`}
                    onClick={() => handleSlabClick(slab)}
                  >
                    <span className="slab-qty">{slab.label}</span>
                    <strong className="slab-amt">
                      ₹{slab.unitPrice.toLocaleString("en-IN")}
                    </strong>
                    {slab.tag && <small className="slab-sub">{slab.tag}</small>}
                  </button>
                ))}
              </div>
            </div>
          )}

          {sizes.length > 0 && (
            <div className="combo-block">
              <div className="combo-block-top">
                <span>Sizes</span>
                <strong>{sizeSummary}</strong>
              </div>
              <div className="combo-sizes-grid">
                {sizes.map((sz) => (
                  <div key={sz} className="combo-size-box">
                    <span>{sz}</span>
                    <div className="combo-mini-stepper">
                      <button
                        type="button"
                        onClick={() => handleSizeStep(sz, -1)}
                        disabled={
                          (sizeQty[sz] || 0) <= 0 || totalQty <= minPieces
                        }
                      >
                        −
                      </button>
                      <span>{sizeQty[sz] || 0}</span>
                      <button
                        type="button"
                        onClick={() => handleSizeStep(sz, 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="combo-block" style={{ gap: "8px" }}>
            <input
              ref={fileInputRef}
              type="file"
              accept=".png,.jpg,.jpeg,.webp,.pdf"
              onChange={handleFileUpload}
              hidden
            />
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                type="button"
                className="combo-upload-dark-btn"
                style={{ flex: 1 }}
                onClick={() => fileInputRef.current?.click()}
              >
                {designFile ? designFile.name : "Upload Logo / Art"}
              </button>
              {designFile && (
                <button
                  type="button"
                  className="combo-pos-btn"
                  onClick={handleRemoveFile}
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
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <input
                type="text"
                placeholder={
                  printAddon > 0
                    ? `Custom text (+₹${printAddon})`
                    : "Custom text"
                }
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                style={{
                  flex: 1,
                  padding: "9px 11px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                }}
              />
              <input
                type="color"
                value={textColor}
                onChange={(e) => setTextColor(e.target.value)}
                style={{ width: "38px", height: "38px" }}
              />
            </div>
            <input
              type="text"
              placeholder="Printing notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              style={{
                padding: "9px 11px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
              }}
            />
          </div>

          {statusMsg && <p className="combo-added-banner">✓ {statusMsg}</p>}

          <button
            type="button"
            className="combo-add-to-cart-btn"
            onClick={handleAdd}
          >
            ADD TO CART · ₹{totalPrice.toLocaleString("en-IN")} (
            {Math.max(minPieces, totalQty)} pc{totalQty === 1 ? "" : "s"})
          </button>
        </div>
      </div>
    </div>
  );
}

function qtyLabel(qty) {
  return qty === 1 ? "SINGLE PC" : `${qty} PCS`;
}

export default PrintOnDemandPage;