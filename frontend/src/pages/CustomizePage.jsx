import { useEffect, useMemo, useRef, useState } from "react";
import Customize from "../components/Customize";

const CUSTOM_MODELS_KEY = "stylebharat_custom_models_v1";

const DEFAULT_COLOURS = [
  { name: "Black", hex: "#141518", light: false },
  { name: "White", hex: "#f8fafc", light: true },
  { name: "Indigo Slate", hex: "#14213d", light: false },
  { name: "Navy", hex: "#172544", light: false },
  { name: "Coral", hex: "#d95d39", light: false },
  { name: "Marigold", hex: "#d99600", light: true },
  { name: "Olive", hex: "#3f4d36", light: false },
  { name: "Red", hex: "#dc2626", light: false },
];

const DEFAULT_SIZES = ["S", "M", "L", "XL", "XXL", "3XL", "4XL"];

function loadSavedModels() {
  try {
    const raw = localStorage.getItem(CUSTOM_MODELS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveModels(models) {
  try {
    localStorage.setItem(CUSTOM_MODELS_KEY, JSON.stringify(models));
  } catch {
    // ignore storage errors
  }
}

function isComboItem(item) {
  return (
    Boolean(item?.is_combo) ||
    Boolean(item?.isCombo) ||
    String(item?.category || "").toUpperCase() === "COMBO" ||
    String(item?.type || "").toLowerCase() === "combo" ||
    Number(item?.pack_qty || 0) > 1
  );
}

function buildDefaultSlabs(baseUnitPrice, minPieces) {
  const base = Math.max(1, Number(baseUnitPrice || 499));
  const startQty = Math.max(2, Number(minPieces || 2));
  const tiers = [
    { id: "tier-0", label: `${startQty} pcs`, minQty: startQty, pct: 0, tag: "Base" },
    { id: "tier-1", label: "3–5 pcs", minQty: 3, pct: 12, tag: "12% less" },
    { id: "tier-2", label: "6–10 pcs", minQty: 6, pct: 24, tag: "24% less" },
    { id: "tier-3", label: "11–19 pcs", minQty: 11, pct: 28, tag: "28% less" },
    { id: "tier-4", label: "20+ pcs", minQty: 20, pct: 35, tag: "35% less" },
  ];

  return tiers.map((t) => ({
    id: t.id,
    label: t.label,
    minQty: t.minQty,
    unitPrice:
      t.pct === 0 ? base : Math.max(1, Math.round(base * (1 - t.pct / 100))),
    disc: t.tag,
  }));
}

function buildSizeMap(sizesList, defaultSize, defaultQty) {
  const map = {};
  for (const sz of sizesList) {
    map[sz] = sz === defaultSize ? defaultQty : 0;
  }
  return map;
}

function CustomizePage({
  products = [],
  combos = [],
  selectedCombo = null,
  draft,
  setDraft,
  onAddCustomToCart,
  onAddToCart,
}) {
  const initialIsCombo = Boolean(
    selectedCombo || draft?.isCombo || isComboItem(selectedCombo)
  );

  const [mode, setMode] = useState(() => (initialIsCombo ? "COMBO" : "SINGLE"));
  const [extraModels, setExtraModels] = useState(() => loadSavedModels());
  const [showAddModel, setShowAddModel] = useState(false);
  const [modelNameInput, setModelNameInput] = useState("");
  const [modelPriceInput, setModelPriceInput] = useState("");

  const comboOptions = useMemo(() => {
    const combined = [
      ...(selectedCombo ? [selectedCombo] : []),
      ...(Array.isArray(combos) ? combos : []),
      ...(Array.isArray(products) ? products : []).filter(isComboItem),
    ];
    const seen = new Set();
    return combined.filter((item, idx) => {
      const key = String(item?.id || item?.name || idx).toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [selectedCombo, combos, products]);

  const [selectedComboId, setSelectedComboId] = useState(() =>
    selectedCombo ? String(selectedCombo.id || selectedCombo.name) : ""
  );

  useEffect(() => {
    if (selectedCombo) {
      setMode("COMBO");
      setSelectedComboId(String(selectedCombo.id || selectedCombo.name));
    } else if (comboOptions.length > 0 && !selectedComboId) {
      setSelectedComboId(String(comboOptions[0].id || comboOptions[0].name));
    }
  }, [selectedCombo, comboOptions, selectedComboId]);

  const activeCombo = useMemo(
    () =>
      comboOptions.find(
        (c) => String(c.id || c.name) === String(selectedComboId)
      ) ||
      comboOptions[0] ||
      null,
    [comboOptions, selectedComboId]
  );

  const modelOptions = useMemo(() => {
    const singles = (Array.isArray(products) ? products : [])
      .filter((p) => !isComboItem(p))
      .map((p) => ({
        name: p.name,
        price: Number(p.price || 499),
        image: p.image || "",
      }));

    const combined = [...extraModels, ...singles];
    const seen = new Set();
    return combined.filter((m) => {
      const key = String(m.name || "").trim().toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [products, extraModels]);

  const minComboPieces = Math.max(
    2,
    Number(activeCombo?.min_pcs ?? activeCombo?.pack_qty ?? 2)
  );
  const comboBaseTotal = Math.max(
    minComboPieces,
    Number(activeCombo?.price || 1522)
  );
  const comboUnitBase = Math.max(1, Math.round(comboBaseTotal / minComboPieces));

  const slabs = useMemo(
    () => buildDefaultSlabs(comboUnitBase, minComboPieces),
    [comboUnitBase, minComboPieces]
  );

  const [sizeQty, setSizeQty] = useState(() =>
    buildSizeMap(DEFAULT_SIZES, draft?.size || "L", initialIsCombo ? minComboPieces : 1)
  );
  const [activeSlabId, setActiveSlabId] = useState(() => slabs[0]?.id || "");
  const [customText, setCustomText] = useState("");
  const [notes, setNotes] = useState("");
  const [addedMsg, setAddedMsg] = useState("");

  const fileInputRef = useRef(null);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setAddedMsg("");
    const targetSize = draft?.size && DEFAULT_SIZES.includes(draft.size) ? draft.size : "L";
    if (nextMode === "COMBO") {
      setSizeQty(buildSizeMap(DEFAULT_SIZES, targetSize, minComboPieces));
      setActiveSlabId(slabs[0]?.id || "");
    } else {
      setSizeQty(buildSizeMap(DEFAULT_SIZES, targetSize, 1));
    }
  };

  const totalPieces = useMemo(
    () => Object.values(sizeQty).reduce((sum, n) => sum + (Number(n) || 0), 0),
    [sizeQty]
  );

  const currentSlab = useMemo(() => {
    const matched = [...slabs].reverse().find((s) => totalPieces >= s.minQty);
    return matched || slabs.find((s) => s.id === activeSlabId) || slabs[0];
  }, [slabs, totalPieces, activeSlabId]);

  const handleSizeChange = (sz, delta) => {
    setSizeQty((prev) => {
      const nextVal = Math.max(0, (Number(prev[sz]) || 0) + delta);
      const updated = { ...prev, [sz]: nextVal };
      const sum = Object.values(updated).reduce((a, b) => a + b, 0);
      const matched = [...slabs].reverse().find((s) => sum >= s.minQty);
      if (matched) setActiveSlabId(matched.id);
      return updated;
    });
    setAddedMsg("");
  };

  const handleSlabSelect = (slab) => {
    setActiveSlabId(slab.id);
    if (totalPieces < slab.minQty) {
      const diff = slab.minQty - totalPieces;
      const targetSize = draft?.size && DEFAULT_SIZES.includes(draft.size) ? draft.size : "L";
      setSizeQty((prev) => ({
        ...prev,
        [targetSize]: (Number(prev[targetSize]) || 0) + diff,
      }));
    }
    setAddedMsg("");
  };

  const handleAddModel = (e) => {
    e.preventDefault();
    const cleanName = modelNameInput.trim();
    const cleanPrice = Math.max(1, Number(modelPriceInput || 499));
    if (!cleanName) return;

    const nextModel = { name: cleanName, price: cleanPrice, image: draft?.image || "" };
    const updated = [nextModel, ...extraModels];
    setExtraModels(updated);
    saveModels(updated);
    setDraft((prev) => ({ ...prev, teeName: nextModel.name, basePrice: nextModel.price }));
    setModelNameInput("");
    setModelPriceInput("");
    setShowAddModel(false);
  };

  const printFee = draft?.file ? 149 : 0;
  const isCombo = mode === "COMBO";
  const finalQty = isCombo ? Math.max(minComboPieces, totalPieces || minComboPieces) : Math.max(1, totalPieces || 1);
  const unitPrice = isCombo
    ? (currentSlab?.unitPrice || comboUnitBase) + Math.round(printFee / finalQty)
    : Number(draft?.basePrice || 499) + printFee;
  const totalAmount = isCombo
    ? (currentSlab?.unitPrice || comboUnitBase) * finalQty + printFee
    : unitPrice * finalQty;

  const sizeSummary =
    Object.entries(sizeQty)
      .filter(([, count]) => count > 0)
      .map(([sz, count]) => `${sz}×${count}`)
      .join(", ") || `${draft?.size || "L"}×${finalQty}`;

  const activeItemName = isCombo
    ? activeCombo?.name || "Customized Polo Combo"
    : draft?.teeName || "Classic White Custom Tee";

  const handleAddToCart = () => {
    const payload = {
      id: `${isCombo ? "combo" : "single"}-${Date.now()}`,
      cartKey: `${isCombo ? "combo" : "single"}-${activeItemName}-${draft?.color}-${sizeSummary}-${draft?.printPlacement}-${draft?.file?.name || "nofile"}`,
      name: `${activeItemName} (${isCombo ? "Combo" : "Single"}, ${draft?.color || "Black"})`,
      price: isCombo ? currentSlab?.unitPrice || comboUnitBase : unitPrice,
      qty: finalQty,
      size: sizeSummary,
      sizeBreakdown: sizeQty,
      color: draft?.color || "Black",
      placement: draft?.printPlacement || "Front Chest Print",
      printPlacement: draft?.printPlacement || "Front Chest Print",
      customText: customText.trim() || undefined,
      designName: draft?.file?.name || customText.trim() || "No print file",
      note: notes.trim() || undefined,
      image: draft?.preview || activeCombo?.image || "",
      isBulk: isCombo,
      isCustom: Boolean(draft?.file || customText.trim()),
    };

    if (onAddToCart) {
      onAddToCart(payload);
    } else {
      onAddCustomToCart?.({
        isCombo,
        combo: isCombo ? activeCombo : null,
        qty: finalQty,
        sizeSummary,
        customText: customText.trim(),
        note: notes.trim(),
        price: totalAmount,
      });
    }
    setAddedMsg(`Added ${finalQty} pcs (${sizeSummary}) to cart!`);
  };

  return (
    <div className="page-customize">
      <div className="simple-builder-card">
        <div className="unified-builder-head">
          <div>
            <p className="eyebrow" style={{ margin: 0 }}>
              SINGLE &amp; COMBO STUDIO
            </p>
            <h2 style={{ margin: "2px 0 0" }}>
              1. Choose Order Type &amp; T-Shirt
            </h2>
          </div>

          <div className="combo-mode-switch" role="tablist" aria-label="Order Mode">
            <button
              type="button"
              role="tab"
              aria-selected={!isCombo}
              className={!isCombo ? "active" : ""}
              onClick={() => switchMode("SINGLE")}
            >
              Single Custom (1 pc)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isCombo}
              className={isCombo ? "active" : ""}
              onClick={() => switchMode("COMBO")}
            >
              Combo Pack (Min {minComboPieces} pcs)
            </button>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "10px" }}>
          <button
            type="button"
            className="btn-outline"
            onClick={() => setShowAddModel((v) => !v)}
          >
            {showAddModel ? "Close" : "+ Add T-Shirt Model"}
          </button>
        </div>

        {showAddModel && (
          <form
            onSubmit={handleAddModel}
            style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "10px" }}
          >
            <input
              type="text"
              placeholder="New T-Shirt Model Name"
              value={modelNameInput}
              onChange={(e) => setModelNameInput(e.target.value)}
              required
              style={{ flex: "1 1 200px", padding: "8px 10px" }}
            />
            <input
              type="number"
              min="1"
              placeholder="Price (₹)"
              value={modelPriceInput}
              onChange={(e) => setModelPriceInput(e.target.value)}
              required
              style={{ width: "130px", padding: "8px 10px" }}
            />
            <button type="submit" className="btn-primary">
              Save Model
            </button>
          </form>
        )}

        <div className="simple-builder-grid">
          {isCombo ? (
            <label>
              Combo Pack
              <select
                value={selectedComboId}
                onChange={(e) => setSelectedComboId(e.target.value)}
              >
                {comboOptions.map((c, idx) => (
                  <option key={c.id || c.name || idx} value={c.id || c.name || idx}>
                    {c.name} (₹{c.price})
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <label>
              T-Shirt Model
              <select
                value={draft?.teeName || modelOptions[0]?.name || ""}
                onChange={(e) => {
                  const chosen = modelOptions.find((t) => t.name === e.target.value);
                  setDraft((prev) => ({
                    ...prev,
                    teeName: e.target.value,
                    basePrice: chosen ? chosen.price : Number(prev.basePrice || 499),
                    image: chosen?.image || prev.image || "",
                  }));
                }}
              >
                {modelOptions.map((tee) => (
                  <option key={tee.name} value={tee.name}>
                    {tee.name} (₹{tee.price})
                  </option>
                ))}
              </select>
            </label>
          )}

          <label>
            Primary Size
            <select
              value={draft?.size || "L"}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, size: e.target.value }))
              }
            >
              {["S", "M", "L", "XL", "XXL"].map((sz) => (
                <option key={sz} value={sz}>
                  {sz}
                </option>
              ))}
            </select>
          </label>

          <label>
            Print Area
            <select
              value={draft?.printPlacement || "Front Chest Print"}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, printPlacement: e.target.value }))
              }
            >
              <option value="Front Chest Print">Front Chest Print</option>
              <option value="Back Oversized Print">Back Oversized Print</option>
              <option value="Front + Back Print">Front + Back Print</option>
            </select>
          </label>
        </div>

        <div className="combo-block" style={{ marginTop: "16px" }}>
          <div className="combo-block-top">
            <span>Select Colour</span>
            <strong>{draft?.color || "Black"}</strong>
          </div>
          <div className="combo-swatch-row">
            {DEFAULT_COLOURS.map((c) => (
              <button
                key={c.name}
                type="button"
                className={`combo-swatch-chip ${
                  (draft?.color || "Black") === c.name ? "active" : ""
                }`}
                onClick={() => setDraft((prev) => ({ ...prev, color: c.name }))}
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

        {isCombo && (
          <div className="combo-block" style={{ marginTop: "16px" }}>
            <div className="combo-block-top">
              <span>Bulk Quantity Slabs (Min {minComboPieces} pcs)</span>
              <strong>{finalQty} pcs selected</strong>
            </div>
            <div className="combo-slab-grid">
              {slabs.map((slab) => (
                <button
                  key={slab.id}
                  type="button"
                  className={`combo-slab-btn ${
                    currentSlab?.id === slab.id ? "active" : ""
                  }`}
                  onClick={() => handleSlabSelect(slab)}
                >
                  <span className="slab-qty">{slab.label}</span>
                  <strong className="slab-amt">₹{slab.unitPrice}</strong>
                  {slab.disc && <small className="slab-sub">{slab.disc}</small>}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="combo-block" style={{ marginTop: "16px" }}>
          <div className="combo-block-top">
            <span>Size-wise Quantities</span>
            <strong>{sizeSummary}</strong>
          </div>
          <div className="combo-sizes-grid">
            {DEFAULT_SIZES.map((sz) => (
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
                  <button type="button" onClick={() => handleSizeChange(sz, 1)}>
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="simple-builder-grid" style={{ marginTop: "14px" }}>
          <label>
            Custom Text / Brand Name (Optional)
            <input
              type="text"
              placeholder="e.g. Pune Tech Crew"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              style={{
                padding: "10px 12px",
                borderRadius: "10px",
                border: "1.5px solid var(--bs-border)",
              }}
            />
          </label>
          <label>
            Printing Instructions (Optional)
            <input
              type="text"
              placeholder="e.g. Left chest logo + back handle"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              style={{
                padding: "10px 12px",
                borderRadius: "10px",
                border: "1.5px solid var(--bs-border)",
              }}
            />
          </label>
        </div>
      </div>

      <Customize
        file={draft?.file}
        preview={draft?.preview}
        teeColor={draft?.color || "Black"}
        teeSize={draft?.size || "L"}
        printPlacement={draft?.printPlacement || "Front Chest Print"}
        teeName={activeItemName}
        onFileChange={(file, preview) =>
          setDraft((prev) => ({ ...prev, file, preview }))
        }
      />

      <div className="simple-add-bar">
        <div>
          <p>
            <strong>{activeItemName}</strong> · {isCombo ? "Combo Pack" : "Single Custom"} (
            {draft?.color || "Black"}, {sizeSummary})
          </p>
          <p>
            Print File: <strong>{draft?.file ? draft.file.name : "None (+₹0)"}</strong>
            {customText.trim() ? ` · Text: "${customText.trim()}"` : ""}
          </p>
          {addedMsg && <p className="combo-added-banner">✓ {addedMsg}</p>}
        </div>

        <div className="simple-add-actions">
          <strong>₹{totalAmount.toLocaleString("en-IN")}</strong>
          <button type="button" className="btn-primary" onClick={handleAddToCart}>
            ADD TO CART →
          </button>
        </div>
      </div>
    </div>
  );
}

export default CustomizePage;