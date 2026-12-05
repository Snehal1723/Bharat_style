import { useEffect, useMemo, useRef, useState } from "react";

const DEFAULT_COLOURS = [
  { name: "Black", hex: "#141518", light: false },
  { name: "Navy", hex: "#172544", light: false },
  { name: "Red", hex: "#dc2626", light: false },
  { name: "Gray", hex: "#9ca3af", light: true },
  { name: "White", hex: "#f8fafc", light: true },
  { name: "Maroon", hex: "#5c162e", light: false },
  { name: "Royal Blue", hex: "#1d4ed8", light: false },
  { name: "Orange", hex: "#ea580c", light: false },
  { name: "Purple", hex: "#6d28d9", light: false },
  { name: "Pink", hex: "#f472b6", light: true },
  { name: "Yellow", hex: "#eab308", light: true },
  { name: "Sky Blue", hex: "#0284c7", light: false },
  { name: "Dark Green", hex: "#14532d", light: false },
  { name: "Olive", hex: "#3f4d36", light: false },
];

const DEFAULT_SIZES = ["S", "M", "L", "XL", "XXL", "3XL", "4XL"];

const DEFAULT_PLACEMENTS = [
  { name: "Left chest", side: "front", left: "58%", top: "36%", scale: 0.9 },
  { name: "Right chest", side: "front", left: "42%", top: "36%", scale: 0.9 },
  { name: "Centre chest", side: "front", left: "50%", top: "43%", scale: 1.05 },
  { name: "Full front", side: "front", left: "50%", top: "52%", scale: 1.25 },
  { name: "Big logo", side: "back", left: "50%", top: "44%", scale: 1.25 },
  { name: "Small logo", side: "back", left: "50%", top: "30%", scale: 0.85 },
];

function buildDefaultSlabs(baseUnitPrice, minPieces) {
  const base = Math.max(1, Number(baseUnitPrice || 761));
  const startQty = Math.max(2, Number(minPieces || 2));
  const tiers = [
    { id: "tier-0", label: `${startQty} pcs`, minQty: startQty, pct: 0, tag: "Base" },
    { id: "tier-1", label: "3–5 pcs", minQty: 3, pct: 12, tag: "12% less" },
    { id: "tier-2", label: "6–10 pcs", minQty: 6, pct: 24, tag: "24% less" },
    { id: "tier-3", label: "11–14 pcs", minQty: 11, pct: 27, tag: "27% less" },
    { id: "tier-4", label: "15–19 pcs", minQty: 15, pct: 28, tag: "28% less" },
    { id: "tier-5", label: "20–29 pcs", minQty: 20, pct: 32, tag: "32% less" },
    { id: "tier-6", label: "30–49 pcs", minQty: 30, pct: 35, tag: "35% less" },
    { id: "tier-7", label: "50–75 pcs", minQty: 50, pct: 39, tag: "39% less" },
    { id: "tier-8", label: "76–100 pcs", minQty: 76, pct: 43, tag: "43% less" },
  ];

  return tiers.map((t) => ({
    id: t.id,
    label: t.label,
    minQty: t.minQty,
    unitPrice:
      t.pct === 0
        ? base
        : Math.max(1, Math.round(base * (1 - t.pct / 100))),
    disc: t.tag,
  }));
}

function normalizeSlabs(rawSlabs, baseUnitPrice, minPieces) {
  if (Array.isArray(rawSlabs) && rawSlabs.length > 0) {
    return rawSlabs.map((slab, idx) => {
      const minQty = Math.max(
        1,
        Number(slab?.minQty ?? (idx === 0 ? minPieces : 2))
      );
      const pct = Number(slab?.discountPct ?? 0);
      const derived =
        baseUnitPrice > 0 && pct > 0
          ? Math.max(1, Math.round(baseUnitPrice * (1 - pct / 100)))
          : baseUnitPrice;
      const unitPrice = Math.max(
        1,
        Number(slab?.rate ?? slab?.unitPrice ?? derived)
      );
      return {
        id: slab?.id || slab?.label || `slab-${idx}`,
        label: slab?.label || `${minQty} pcs`,
        minQty,
        unitPrice,
        disc:
          slab?.disc ||
          slab?.discountText ||
          (pct > 0 ? `${pct}% less` : idx === 0 ? "Base" : ""),
      };
    });
  }
  return buildDefaultSlabs(baseUnitPrice, minPieces);
}

function buildSizeMap(sizesList, defaultSize, defaultQty) {
  const map = {};
  for (const sz of sizesList) {
    map[sz] = sz === defaultSize ? defaultQty : 0;
  }
  return map;
}

function PoloGarmentCanvas({
  photoSrc,
  title,
  shirtFill,
  isLightShirt,
  previewSide,
  placement,
  logoPos,
  hasArtwork,
  showArtwork,
  previewUrl,
  isPdf,
  designFile,
  customText,
  textColor,
  galleryImages = [],
  activePhotoIdx = 0,
  onPrevPhoto,
  onNextPhoto,
  maxWidth = "340px",
}) {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        maxWidth,
        aspectRatio: "10 / 11",
        margin: "0 auto",
        borderRadius: "14px",
        background: "#f8f9fa",
        border: "1px solid #e5e7eb",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      {photoSrc ? (
        <img
          src={photoSrc}
          alt={title}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            display: "block",
            filter: previewSide === "back" ? "brightness(0.96)" : "none",
          }}
        />
      ) : null}

      {shirtFill && !isLightShirt && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: shirtFill,
            mixBlendMode: "color",
            opacity: 0.35,
            pointerEvents: "none",
          }}
        />
      )}

      {shirtFill && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: shirtFill,
            mixBlendMode: "multiply",
            opacity: isLightShirt ? 0.04 : 0.14,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {hasArtwork && showArtwork ? (
          <div
            style={{
              position: "absolute",
              left: logoPos.left,
              top: logoPos.top,
              transform: `translate(-50%, -50%) scale(${logoPos.scale})`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "4px",
              maxWidth: "110px",
              textAlign: "center",
            }}
          >
            {previewUrl && !isPdf && (
              <img
                src={previewUrl}
                alt={designFile?.name || "Uploaded print"}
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
                  color: textColor,
                  fontWeight: 800,
                  fontSize: "11.5px",
                  lineHeight: 1.15,
                  textShadow: "0 1px 3px rgba(0,0,0,0.65)",
                  wordBreak: "break-word",
                }}
              >
                {customText.trim()}
              </span>
            )}
          </div>
        ) : (
          <div
            style={{
              position: "absolute",
              left: logoPos.left,
              top: logoPos.top,
              transform: "translate(-50%, -50%)",
              padding: "4px 8px",
              borderRadius: "6px",
              background: "rgba(17, 24, 39, 0.78)",
              color: "#ffffff",
              fontSize: "10px",
              fontWeight: 600,
              whiteSpace: "nowrap",
              textAlign: "center",
            }}
          >
            <div>{placement}</div>
            {hasArtwork && !showArtwork && (
              <div style={{ fontSize: "9px", opacity: 0.85 }}>
                Switch side to view
              </div>
            )}
          </div>
        )}
      </div>

      {galleryImages.length > 1 && (
        <div
          style={{
            position: "absolute",
            bottom: "10px",
            left: "10px",
            right: "10px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "8px",
          }}
        >
          <span
            style={{
              fontSize: "11px",
              fontWeight: 700,
              padding: "3px 8px",
              borderRadius: "999px",
              background: "rgba(255,255,255,0.9)",
              color: "#111827",
            }}
          >
            {activePhotoIdx + 1} / {galleryImages.length}
          </span>
          <div style={{ display: "flex", gap: "6px" }}>
            <button
              type="button"
              className="combo-pos-btn"
              onClick={onPrevPhoto}
            >
              ‹
            </button>
            <button
              type="button"
              className="combo-pos-btn"
              onClick={onNextPhoto}
            >
              ›
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ComboDetailPage({ combo, onAddToCart }) {
  const title = combo?.name || "Customized Polo T-Shirt With Your Company Logo";
  const badgeText =
    combo?.description || "Custom Printed T-Shirts · Front & Back Logo Preview";

  const minPieces = Math.max(
    2,
    Number(combo?.min_pcs ?? combo?.pack_qty ?? 2)
  );
  const baseTotalPrice = Math.max(minPieces, Number(combo?.price || 1522));
  const baseMrp = Math.max(
    baseTotalPrice,
    Number(combo?.mrp || Math.round(baseTotalPrice * 1.07))
  );
  const baseUnitPrice = Math.max(1, Math.round(baseTotalPrice / minPieces));

  const availableColors = useMemo(() => {
    if (Array.isArray(combo?.colors) && combo.colors.length > 0) {
      return combo.colors.map((entry) => {
        if (typeof entry === "string") {
          const found = DEFAULT_COLOURS.find(
            (c) => c.name.toLowerCase() === entry.toLowerCase()
          );
          return found || { name: entry, hex: "#374151", light: false };
        }
        return {
          name: entry?.name || "Black",
          hex: entry?.hex || "#141518",
          light: Boolean(entry?.light),
        };
      });
    }
    return DEFAULT_COLOURS;
  }, [combo?.colors]);

  const availableSizes = useMemo(() => {
    if (Array.isArray(combo?.sizes) && combo.sizes.length > 0) {
      return combo.sizes.map(String);
    }
    return DEFAULT_SIZES;
  }, [combo?.sizes]);

  const availablePositions = useMemo(() => {
    if (Array.isArray(combo?.logo_positions) && combo.logo_positions.length > 0) {
      return combo.logo_positions.map((entry, idx) => {
        if (typeof entry === "string") {
          const found = DEFAULT_PLACEMENTS.find(
            (p) => p.name.toLowerCase() === entry.toLowerCase()
          );
          if (found) return found;
          const isBack = entry.toLowerCase().includes("back");
          const xPositions = ["42%", "50%", "58%"];
          return {
            name: entry,
            side: isBack ? "back" : "front",
            left: xPositions[idx % xPositions.length],
            top: "38%",
            scale: 0.95,
          };
        }
        return {
          name: entry?.name || "Left chest",
          side: entry?.side || "front",
          left: entry?.left || "58%",
          top: entry?.top || "36%",
          scale: Number(entry?.scale ?? 0.9),
        };
      });
    }
    return DEFAULT_PLACEMENTS;
  }, [combo?.logo_positions]);

  const quantitySlabs = useMemo(
    () => normalizeSlabs(combo?.bulk_slabs, baseUnitPrice, minPieces),
    [combo?.bulk_slabs, baseUnitPrice, minPieces]
  );

  const allowLogoUpload = combo?.allow_logo_upload !== false;
  const allowCustomText = combo?.allow_custom_text !== false;
  const allowPrintNotes = combo?.allow_print_notes !== false;

  const defaultSizeKey = availableSizes.includes("L")
    ? "L"
    : availableSizes[0] || "L";

  const galleryImages = useMemo(() => {
    const list = [];
    if (Array.isArray(combo?.images)) {
      for (const img of combo.images) {
        if (img && !list.includes(img)) list.push(img);
      }
    }
    if (combo?.image && !list.includes(combo.image)) {
      list.unshift(combo.image);
    }
    return list;
  }, [combo?.image, combo?.images]);

  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState(
    () => availableColors[0]?.name || "Black"
  );
  const [activeSlabId, setActiveSlabId] = useState(
    () => quantitySlabs[0]?.id || ""
  );
  const [sizeQty, setSizeQty] = useState(() =>
    buildSizeMap(availableSizes, defaultSizeKey, minPieces)
  );

  const [designModalOpen, setDesignModalOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);

  const [previewSide, setPreviewSide] = useState(
    () => availablePositions[0]?.side || "front"
  );
  const [placement, setPlacement] = useState(
    () => availablePositions[0]?.name || "Left chest"
  );
  const [logoPos, setLogoPos] = useState(() => ({
    left: availablePositions[0]?.left || "58%",
    top: availablePositions[0]?.top || "36%",
    scale: availablePositions[0]?.scale || 0.9,
  }));
  const [customText, setCustomText] = useState("");
  const [textColor, setTextColor] = useState("#e5b869");
  const [notes, setNotes] = useState("");
  const [designFile, setDesignFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [addedMsg, setAddedMsg] = useState("");

  const fileInputRef = useRef(null);
  const modalFileInputRef = useRef(null);

  useEffect(() => {
    const nextMin = Math.max(
      2,
      Number(combo?.min_pcs ?? combo?.pack_qty ?? 2)
    );
    const nextSize = availableSizes.includes("L")
      ? "L"
      : availableSizes[0] || "L";
    setSizeQty(buildSizeMap(availableSizes, nextSize, nextMin));
    setActiveSlabId(quantitySlabs[0]?.id || "");
    setActivePhotoIdx(0);
    if (!availableColors.some((c) => c.name === selectedColor)) {
      setSelectedColor(availableColors[0]?.name || "Black");
    }
    if (!availablePositions.some((p) => p.name === placement)) {
      const p0 = availablePositions[0];
      if (p0) {
        setPlacement(p0.name);
        setPreviewSide(p0.side);
        setLogoPos({ left: p0.left, top: p0.top, scale: p0.scale });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [combo, availableSizes, availableColors, availablePositions, quantitySlabs]);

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
    const firstSlab = quantitySlabs[0] || {
      id: "",
      minQty: minPieces,
      unitPrice: baseUnitPrice,
    };
    if (activeSlabId === firstSlab.id && totalPieces <= firstSlab.minQty) {
      return firstSlab;
    }
    const matched = [...quantitySlabs]
      .slice(1)
      .reverse()
      .find((s) => totalPieces >= s.minQty);
    if (matched) return matched;
    return quantitySlabs.find((s) => s.id === activeSlabId) || firstSlab;
  }, [activeSlabId, totalPieces, quantitySlabs, minPieces, baseUnitPrice]);

  const nextTierNudge = useMemo(() => {
    const nextSlab = quantitySlabs.find((s) => s.minQty > totalPieces);
    if (!nextSlab) return null;
    const needed = nextSlab.minQty - totalPieces;
    const savePerPc = Math.max(0, currentSlab.unitPrice - nextSlab.unitPrice);
    if (needed <= 0 || savePerPc <= 0) return null;
    return { needed, nextSlab, savePerPc };
  }, [quantitySlabs, totalPieces, currentSlab.unitPrice]);

  const effectiveUnitPrice =
    currentSlab.id === (quantitySlabs[0]?.id || "") &&
    totalPieces === minPieces
      ? baseUnitPrice
      : currentSlab.unitPrice || baseUnitPrice;

  const calculatedTotal =
    currentSlab.id === (quantitySlabs[0]?.id || "") &&
    totalPieces === minPieces
      ? baseTotalPrice
      : effectiveUnitPrice * Math.max(1, totalPieces);

  const discountBadge = useMemo(() => {
    if (baseMrp > baseTotalPrice && baseMrp > 0) {
      return `SAVE ${Math.round(((baseMrp - baseTotalPrice) / baseMrp) * 100)}%`;
    }
    return "";
  }, [baseMrp, baseTotalPrice]);

  const activeColourObj = useMemo(
    () =>
      availableColors.find((c) => c.name === selectedColor) ||
      availableColors[0] ||
      DEFAULT_COLOURS[0],
    [availableColors, selectedColor]
  );

  const shirtFill = activeColourObj?.hex || "#141518";
  const isLightShirt = Boolean(activeColourObj?.light);

  const syncSlabForCount = (count) => {
    const matching = quantitySlabs.filter((s) => count >= s.minQty);
    const picked = matching[matching.length - 1] || quantitySlabs[0];
    if (picked) setActiveSlabId(picked.id);
  };

  const handleSizeChange = (sz, delta) => {
    setSizeQty((prev) => {
      const nextVal = Math.max(0, (Number(prev[sz]) || 0) + delta);
      const updated = { ...prev, [sz]: nextVal };
      const sum = Object.values(updated).reduce((a, b) => a + b, 0);
      syncSlabForCount(sum);
      return updated;
    });
    setAddedMsg("");
  };

  const handleSlabSelect = (slab) => {
    setActiveSlabId(slab.id);
    if (totalPieces < slab.minQty) {
      const diff = slab.minQty - totalPieces;
      setSizeQty((prev) => ({
        ...prev,
        [defaultSizeKey]: (Number(prev[defaultSizeKey]) || 0) + diff,
      }));
    }
    setAddedMsg("");
  };

  const handlePlacementSelect = (posName) => {
    const found = availablePositions.find((p) => p.name === posName);
    if (!found) return;
    setPlacement(found.name);
    if (found.side) setPreviewSide(found.side);
    setLogoPos({
      left: found.left || "50%",
      top: found.top || "38%",
      scale: found.scale || 0.95,
    });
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
    if (modalFileInputRef.current) modalFileInputRef.current.value = "";
  };

  const isPdf =
    designFile &&
    (designFile.type === "application/pdf" ||
      designFile.name.toLowerCase().endsWith(".pdf"));

  const sizeSummary =
    Object.entries(sizeQty)
      .filter(([, count]) => count > 0)
      .map(([sz, count]) => `${sz}×${count}`)
      .join(", ") || `${defaultSizeKey}×${minPieces}`;

  const currentGalleryPhoto = galleryImages[activePhotoIdx] || "";

  const currentPosObj = useMemo(
    () => availablePositions.find((p) => p.name === placement),
    [availablePositions, placement]
  );

  const showArtworkOnCurrentSide = useMemo(() => {
    if (!currentPosObj?.side || !previewSide) return true;
    return previewSide === currentPosObj.side;
  }, [previewSide, currentPosObj]);

  const hasCustomArtwork = Boolean(
    (allowLogoUpload && (previewUrl || isPdf)) ||
      (allowCustomText && customText.trim())
  );

  const handleAddToCartClick = () => {
    const finalQty = Math.max(1, totalPieces);
    const placementFormatted = previewSide
      ? `${previewSide.toUpperCase()} · ${placement}`
      : placement;
    const designLabel =
      (allowLogoUpload && designFile?.name) ||
      (allowCustomText && customText.trim()) ||
      "";

    onAddToCart?.({
      id: `${combo?.id || "combo"}-${Date.now()}`,
      name: `${title} (${selectedColor})`,
      price: effectiveUnitPrice,
      qty: finalQty,
      size: sizeSummary,
      sizeBreakdown: sizeQty,
      color: selectedColor,
      placement: placementFormatted,
      printPlacement: placementFormatted,
      customText: allowCustomText ? customText.trim() || undefined : undefined,
      designName: designLabel,
      note: allowPrintNotes ? notes.trim() || undefined : undefined,
      customDesign:
        allowLogoUpload && designFile
          ? {
              fileName: designFile.name,
              fileSize: designFile.size,
              fileType: designFile.type || "image/png",
              previewUrl,
            }
          : null,
      image: !isPdf && previewUrl ? previewUrl : currentGalleryPhoto,
      isBulk: true,
      isCustom: Boolean(
        (allowLogoUpload && designFile) ||
          (allowCustomText && customText.trim())
      ),
    });
    setAddedMsg(`Added ${finalQty} pcs (${sizeSummary}) to cart!`);
  };

  return (
    <div className="combo-detail-page">
      <div className="combo-detail-grid">
        <div className="combo-preview-panel">
          <div className="combo-preview-toolbar">
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              {discountBadge && (
                <span className="combo-discount-badge">{discountBadge}</span>
              )}
              <span
                style={{
                  fontSize: "11.5px",
                  fontWeight: 700,
                  padding: "3px 8px",
                  borderRadius: "999px",
                  background: "#f3ead8",
                  color: "#7c5618",
                }}
              >
                {selectedColor} · {previewSide.toUpperCase()}
              </span>
            </div>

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

          <PoloGarmentCanvas
            photoSrc={currentGalleryPhoto}
            title={title}
            shirtFill={shirtFill}
            isLightShirt={isLightShirt}
            previewSide={previewSide}
            placement={placement}
            logoPos={logoPos}
            hasArtwork={hasCustomArtwork}
            showArtwork={showArtworkOnCurrentSide}
            previewUrl={previewUrl}
            isPdf={isPdf}
            designFile={designFile}
            customText={customText}
            textColor={textColor}
            galleryImages={galleryImages}
            activePhotoIdx={activePhotoIdx}
            onPrevPhoto={() =>
              setActivePhotoIdx(
                (i) => (i - 1 + galleryImages.length) % galleryImages.length
              )
            }
            onNextPhoto={() =>
              setActivePhotoIdx((i) => (i + 1) % galleryImages.length)
            }
            maxWidth="350px"
          />

          <div className="combo-quick-positions">
            <span className="combo-pos-heading">Logo Position:</span>
            {availablePositions.map((posObj) => (
              <button
                key={posObj.name}
                type="button"
                className={`combo-pos-btn ${
                  placement === posObj.name ? "active" : ""
                }`}
                onClick={() => handlePlacementSelect(posObj.name)}
              >
                {posObj.name}
              </button>
            ))}
          </div>

          <p className="combo-caption-text">{badgeText}</p>
        </div>

        <div className="combo-config-panel">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "12.5px",
              color: "#575046",
              marginBottom: "4px",
            }}
          >
            <span>★ 4.8</span>
            <span>·</span>
            <span>Bulk &amp; Team Custom Print</span>
          </div>

          <h1>{title}</h1>

          <div className="combo-price-row">
            <strong>₹{calculatedTotal.toLocaleString("en-IN")}</strong>
            {baseMrp > baseTotalPrice && (
              <span className="combo-mrp">
                ₹{baseMrp.toLocaleString("en-IN")}
              </span>
            )}
            <span className="combo-rate-note">
              for {Math.max(1, totalPieces)} pcs (₹{effectiveUnitPrice}/pc)
            </span>
          </div>

          <div className="combo-block">
            <div className="combo-block-top">
              <span>Select Colour</span>
              <strong>{selectedColor}</strong>
            </div>
            <div className="combo-swatch-row">
              {availableColors.map((c) => (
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

          <div className="combo-block">
            <div className="combo-block-top">
              <span>Quantity (Min {minPieces} pcs)</span>
              <strong>
                ₹{effectiveUnitPrice} per piece · ₹
                {calculatedTotal.toLocaleString("en-IN")} total
              </strong>
            </div>

            <div className="combo-stepper-box">
              <button
                type="button"
                onClick={() => handleSizeChange(defaultSizeKey, -1)}
                disabled={totalPieces <= 1}
              >
                −
              </button>
              <span>{totalPieces}</span>
              <button
                type="button"
                onClick={() => handleSizeChange(defaultSizeKey, 1)}
              >
                +
              </button>
            </div>

            <div className="combo-slab-grid">
              {quantitySlabs.map((slab) => {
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
                    {slab.disc && (
                      <small className="slab-sub">{slab.disc}</small>
                    )}
                  </button>
                );
              })}
            </div>

            {nextTierNudge && (
              <div
                style={{
                  marginTop: "10px",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  background: "#ecfdf5",
                  border: "1px solid #a7f3d0",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "10px",
                  flexWrap: "wrap",
                  fontSize: "12.5px",
                  color: "#065f46",
                }}
              >
                <span>
                  Add <strong>{nextTierNudge.needed}</strong> more piece(s) →
                  pay <strong>₹{nextTierNudge.nextSlab.unitPrice}/pc</strong>{" "}
                  and save <strong>₹{nextTierNudge.savePerPc}</strong> on every
                  piece.
                </span>
                <button
                  type="button"
                  onClick={() => handleSlabSelect(nextTierNudge.nextSlab)}
                  style={{
                    padding: "6px 10px",
                    borderRadius: "6px",
                    border: "none",
                    background: "#059669",
                    color: "#ffffff",
                    fontWeight: 700,
                    fontSize: "12px",
                    cursor: "pointer",
                  }}
                >
                  Make it {nextTierNudge.nextSlab.minQty}
                </button>
              </div>
            )}
          </div>

          {(allowLogoUpload || allowCustomText) && (
            <div className="combo-block" style={{ gap: "8px" }}>
              <button
                type="button"
                className="combo-upload-dark-btn"
                style={{
                  width: "100%",
                  background: "#ea580c",
                  color: "#ffffff",
                  padding: "11px 14px",
                  fontWeight: 700,
                }}
                onClick={() => setDesignModalOpen(true)}
              >
                {hasCustomArtwork
                  ? `Edit Design & Logo (${designFile?.name || customText})`
                  : "Design Your Polo T-Shirt · Upload Logo & Preview"}
              </button>

              {allowLogoUpload && (
                <button
                  type="button"
                  className="combo-pos-btn"
                  style={{
                    width: "100%",
                    padding: "9px 12px",
                    textAlign: "center",
                  }}
                  onClick={() => {
                    setDesignModalOpen(true);
                    setTimeout(() => modalFileInputRef.current?.click(), 80);
                  }}
                >
                  Just Upload Your Logo (Team Will Arrange &amp; Share Preview)
                </button>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept=".png,.jpg,.jpeg,.webp,.pdf"
                onChange={handleFileChange}
                hidden
              />
            </div>
          )}

          <div className="combo-block">
            <div className="combo-block-top">
              <span>T-shirt sizes</span>
              <strong>{totalPieces} Selected</strong>
            </div>
            <div className="combo-sizes-grid">
              {availableSizes.map((sz) => (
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

          {allowPrintNotes && (
            <div className="combo-block">
              <label className="combo-notes-label">
                Printing / Logo Instructions (Optional)
                <input
                  type="text"
                  placeholder="e.g. Company logo on left chest & back"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </label>
            </div>
          )}

          <div
            style={{
              padding: "10px 12px",
              borderRadius: "8px",
              background: "#fffbeb",
              border: "1px solid #fde68a",
              fontSize: "12px",
              lineHeight: 1.5,
              color: "#78350f",
            }}
          >
            <div>
              <strong>Preview shared for approval</strong> before final bulk
              print dispatch.
            </div>
            <div>
              Don&apos;t have a logo file yet? Add your text in the design pop-up
              and place your order.
            </div>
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

      {designModalOpen && !studioOpen && (
        <div
          onClick={() => setDesignModalOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.52)",
            backdropFilter: "blur(2px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1100,
            padding: "16px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "430px",
              background: "#ffffff",
              borderRadius: "12px",
              padding: "20px",
              boxShadow: "0 20px 50px rgba(0,0,0,0.28)",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: "10px",
              }}
            >
              <div>
                <h3 style={{ margin: 0, fontSize: "17px" }}>
                  Design your polo t-shirt
                </h3>
                <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#64748b" }}>
                  Upload your logo — we place it on the product for you. You can
                  change colour, size and text next.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDesignModalOpen(false)}
                style={{
                  border: "none",
                  background: "transparent",
                  fontSize: "16px",
                  cursor: "pointer",
                  color: "#475569",
                }}
              >
                ✕
              </button>
            </div>

            <input
              ref={modalFileInputRef}
              type="file"
              accept=".png,.jpg,.jpeg,.webp,.pdf"
              onChange={handleFileChange}
              hidden
            />

            {allowLogoUpload && (
              <div
                style={{
                  border: "1px solid #e2e8f0",
                  borderRadius: "8px",
                  padding: "10px 12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "10px",
                  background: "#f8fafc",
                }}
              >
                <div
                  onClick={() => modalFileInputRef.current?.click()}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    cursor: "pointer",
                    minWidth: 0,
                  }}
                >
                  {previewUrl && !isPdf ? (
                    <img
                      src={previewUrl}
                      alt="Logo preview"
                      style={{
                        width: "36px",
                        height: "36px",
                        borderRadius: "6px",
                        objectFit: "contain",
                        background: "#ffffff",
                        border: "1px solid #e2e8f0",
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: "36px",
                        height: "36px",
                        borderRadius: "6px",
                        background: "#1e293b",
                        color: "#ffffff",
                        fontSize: "11px",
                        fontWeight: 700,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      LOGO
                    </div>
                  )}
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: "12.5px", fontWeight: 700 }}>
                      {designFile ? "Logo added" : "Upload logo file"}
                    </div>
                    <div
                      style={{
                        fontSize: "11px",
                        color: "#64748b",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {designFile
                        ? designFile.name
                        : "Click to choose PNG, JPG, WEBP or PDF"}
                    </div>
                  </div>
                </div>

                {designFile ? (
                  <button
                    type="button"
                    onClick={handleRemoveDesign}
                    style={{
                      padding: "5px 10px",
                      borderRadius: "6px",
                      border: "1px solid #fecaca",
                      background: "#fef2f2",
                      color: "#dc2626",
                      fontSize: "11.5px",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => modalFileInputRef.current?.click()}
                    style={{
                      padding: "5px 10px",
                      borderRadius: "6px",
                      border: "1px solid #cbd5e1",
                      background: "#ffffff",
                      fontSize: "11.5px",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Browse
                  </button>
                )}
              </div>
            )}

            {allowCustomText && (
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <input
                  type="text"
                  placeholder="Company / Brand Name (optional)"
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  style={{
                    flex: 1,
                    padding: "9px 11px",
                    borderRadius: "7px",
                    border: "1px solid #cbd5e1",
                    fontSize: "13px",
                  }}
                />
                <input
                  type="color"
                  title="Text Colour"
                  value={textColor}
                  onChange={(e) => setTextColor(e.target.value)}
                  style={{
                    width: "36px",
                    height: "36px",
                    border: "1px solid #cbd5e1",
                    borderRadius: "7px",
                    padding: "2px",
                    cursor: "pointer",
                  }}
                />
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setDesignModalOpen(false);
                setStudioOpen(true);
              }}
              style={{
                width: "100%",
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
              + Create my design
            </button>
          </div>
        </div>
      )}

      {studioOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "#f1f5f9",
            zIndex: 1200,
            display: "flex",
            flexDirection: "column",
            overflowY: "auto",
          }}
        >
          <div
            style={{
              background: "#ffffff",
              borderBottom: "1px solid #e2e8f0",
              padding: "10px 18px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
              flexWrap: "wrap",
            }}
          >
            <strong style={{ fontSize: "14px" }}>{title}</strong>

            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <button
                type="button"
                onClick={() => setPreviewSide("front")}
                style={{
                  padding: "5px 12px",
                  borderRadius: "6px",
                  border: "1px solid #cbd5e1",
                  background: previewSide === "front" ? "#0f172a" : "#ffffff",
                  color: previewSide === "front" ? "#ffffff" : "#0f172a",
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Front
              </button>
              <button
                type="button"
                onClick={() => setPreviewSide("back")}
                style={{
                  padding: "5px 12px",
                  borderRadius: "6px",
                  border: "1px solid #cbd5e1",
                  background: previewSide === "back" ? "#0f172a" : "#ffffff",
                  color: previewSide === "back" ? "#ffffff" : "#0f172a",
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setStudioOpen(false)}
                style={{
                  padding: "7px 14px",
                  borderRadius: "7px",
                  border: "none",
                  background: "#ea580c",
                  color: "#ffffff",
                  fontWeight: 700,
                  fontSize: "12.5px",
                  cursor: "pointer",
                }}
              >
                Done &amp; Save Preview
              </button>
            </div>
          </div>

          <div
            style={{
              flex: 1,
              display: "grid",
              gridTemplateColumns: "minmax(250px, 320px) 1fr",
              gap: "16px",
              padding: "16px",
              alignItems: "start",
            }}
          >
            <div
              style={{
                background: "#ffffff",
                borderRadius: "12px",
                border: "1px solid #e2e8f0",
                padding: "14px",
                display: "flex",
                flexDirection: "column",
                gap: "14px",
              }}
            >
              <div>
                <div style={{ fontSize: "12px", fontWeight: 700, marginBottom: "8px" }}>
                  Shirt Colour ({selectedColor})
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {availableColors.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      title={c.name}
                      onClick={() => setSelectedColor(c.name)}
                      style={{
                        width: "24px",
                        height: "24px",
                        borderRadius: "6px",
                        background: c.hex,
                        border:
                          selectedColor === c.name
                            ? "2.5px solid #ea580c"
                            : "1px solid #cbd5e1",
                        cursor: "pointer",
                      }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <div style={{ fontSize: "12px", fontWeight: 700, marginBottom: "8px" }}>
                  Quick Placement
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(2, 1fr)",
                    gap: "6px",
                  }}
                >
                  {availablePositions.map((posObj) => (
                    <button
                      key={posObj.name}
                      type="button"
                      onClick={() => handlePlacementSelect(posObj.name)}
                      style={{
                        padding: "7px 8px",
                        borderRadius: "7px",
                        border:
                          placement === posObj.name
                            ? "1.5px solid #ea580c"
                            : "1px solid #e2e8f0",
                        background:
                          placement === posObj.name ? "#fff7ed" : "#ffffff",
                        fontSize: "11.5px",
                        fontWeight: 600,
                        cursor: "pointer",
                        textAlign: "left",
                      }}
                    >
                      {posObj.name}
                    </button>
                  ))}
                </div>
              </div>

              {allowLogoUpload && (
                <div>
                  <div style={{ fontSize: "12px", fontWeight: 700, marginBottom: "6px" }}>
                    Logo File
                  </div>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      style={{
                        flex: 1,
                        padding: "8px 10px",
                        borderRadius: "7px",
                        border: "1px solid #cbd5e1",
                        background: "#f8fafc",
                        fontSize: "12px",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      {designFile ? designFile.name : "Upload Logo"}
                    </button>
                    {designFile && (
                      <button
                        type="button"
                        onClick={handleRemoveDesign}
                        style={{
                          padding: "8px 10px",
                          borderRadius: "7px",
                          border: "1px solid #fecaca",
                          background: "#fef2f2",
                          color: "#dc2626",
                          fontSize: "12px",
                          cursor: "pointer",
                        }}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>
              )}

              {allowCustomText && (
                <div>
                  <div style={{ fontSize: "12px", fontWeight: 700, marginBottom: "6px" }}>
                    Custom Text
                  </div>
                  <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                    <input
                      type="text"
                      placeholder="Enter text..."
                      value={customText}
                      onChange={(e) => setCustomText(e.target.value)}
                      style={{
                        flex: 1,
                        padding: "7px 9px",
                        borderRadius: "7px",
                        border: "1px solid #cbd5e1",
                        fontSize: "12px",
                      }}
                    />
                    <input
                      type="color"
                      value={textColor}
                      onChange={(e) => setTextColor(e.target.value)}
                      style={{
                        width: "32px",
                        height: "32px",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        padding: "2px",
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div
              style={{
                background: "#ffffff",
                borderRadius: "12px",
                border: "1px solid #e2e8f0",
                padding: "24px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                minHeight: "460px",
              }}
            >
              <PoloGarmentCanvas
                photoSrc={currentGalleryPhoto}
                title={title}
                shirtFill={shirtFill}
                isLightShirt={isLightShirt}
                previewSide={previewSide}
                placement={placement}
                logoPos={logoPos}
                hasArtwork={hasCustomArtwork}
                showArtwork={showArtworkOnCurrentSide}
                previewUrl={previewUrl}
                isPdf={isPdf}
                designFile={designFile}
                customText={customText}
                textColor={textColor}
                galleryImages={galleryImages}
                activePhotoIdx={activePhotoIdx}
                onPrevPhoto={() =>
                  setActivePhotoIdx(
                    (i) => (i - 1 + galleryImages.length) % galleryImages.length
                  )
                }
                onNextPhoto={() =>
                  setActivePhotoIdx((i) => (i + 1) % galleryImages.length)
                }
                maxWidth="440px"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ComboDetailPage;