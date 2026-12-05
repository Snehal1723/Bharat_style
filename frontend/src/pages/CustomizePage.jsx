import { useEffect, useMemo, useState } from "react";
import Customize from "../components/Customize";

const CUSTOM_MODELS_KEY = "stylebharat_custom_models_v1";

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

function CustomizePage({
  products = [],
  draft,
  setDraft,
  onAddCustomToCart,
}) {
  const [extraModels, setExtraModels] = useState(() => loadSavedModels());
  const [showAddModel, setShowAddModel] = useState(false);
  const [modelNameInput, setModelNameInput] = useState("");
  const [modelPriceInput, setModelPriceInput] = useState("");

  const modelOptions = useMemo(() => {
    const catalogueSingles = (Array.isArray(products) ? products : [])
      .filter(
        (p) =>
          !p?.is_combo && String(p?.category || "").toUpperCase() !== "COMBO"
      )
      .map((p) => ({
        name: p.name,
        price: Number(p.price || 499),
        image: p.image || "",
      }));

    const combined = [...extraModels, ...catalogueSingles];
    if (draft?.teeName) {
      combined.unshift({
        name: draft.teeName,
        price: Number(draft.basePrice || 499),
        image: draft.image || "",
      });
    }

    const seen = new Set();
    return combined.filter((m) => {
      const key = String(m.name || "").trim().toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [products, extraModels, draft?.teeName, draft?.basePrice, draft?.image]);

  useEffect(() => {
    if (modelOptions.length > 0 && !draft?.teeName) {
      setDraft((prev) => ({
        ...prev,
        teeName: modelOptions[0].name,
        basePrice: modelOptions[0].price,
        image: modelOptions[0].image || prev.image || "",
      }));
    }
  }, [modelOptions, draft?.teeName, setDraft]);

  const handleAddModel = (e) => {
    e.preventDefault();
    const cleanName = modelNameInput.trim();
    const cleanPrice = Math.max(1, Number(modelPriceInput || 499));
    if (!cleanName) return;

    const nextModel = {
      name: cleanName,
      price: cleanPrice,
      image: draft?.image || "",
    };
    const updated = [nextModel, ...extraModels];
    setExtraModels(updated);
    saveModels(updated);

    setDraft((prev) => ({
      ...prev,
      teeName: nextModel.name,
      basePrice: nextModel.price,
    }));
    setModelNameInput("");
    setModelPriceInput("");
    setShowAddModel(false);
  };

  const printFee = draft.file ? 149 : 0;
  const totalUnitPrice = Number(draft.basePrice || 499) + printFee;

  return (
    <div className="page-customize">
      <div className="simple-builder-card">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            marginBottom: "12px",
          }}
        >
          <h2 style={{ margin: 0 }}>1. Choose Your T-Shirt &amp; Print Details</h2>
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
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "10px",
              marginBottom: "14px",
            }}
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
          <label>
            T-Shirt Model
            <select
              value={draft.teeName || modelOptions[0]?.name || ""}
              onChange={(e) => {
                const chosen = modelOptions.find(
                  (t) => t.name === e.target.value
                );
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

          <label>
            Size
            <select
              value={draft.size}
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
            Color
            <select
              value={draft.color}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, color: e.target.value }))
              }
            >
              {[
                "Black",
                "White",
                "Indigo Slate",
                "Coral",
                "Marigold",
                "Olive",
                "Navy",
              ].map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>
          </label>

          <label>
            Print Area
            <select
              value={draft.printPlacement}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  printPlacement: e.target.value,
                }))
              }
            >
              <option value="Front Chest Print">Front Chest Print</option>
              <option value="Back Oversized Print">Back Oversized Print</option>
              <option value="Front + Back Print">Front + Back Print</option>
            </select>
          </label>
        </div>
      </div>

      <Customize
        file={draft.file}
        preview={draft.preview}
        teeColor={draft.color}
        teeSize={draft.size}
        printPlacement={draft.printPlacement}
        teeName={draft.teeName}
        onFileChange={(file, preview) =>
          setDraft((prev) => ({ ...prev, file, preview }))
        }
      />

      <div className="simple-add-bar">
        <div>
          <p>
            Selected: <strong>{draft.teeName}</strong> ({draft.color},{" "}
            {draft.size})
          </p>
          <p>
            Print File:{" "}
            <strong>{draft.file ? draft.file.name : "None (+₹0)"}</strong>
            {draft.file && <span> (+₹149 custom print)</span>}
          </p>
        </div>

        <div className="simple-add-actions">
          <strong>₹{totalUnitPrice}</strong>
          <button
            type="button"
            className="btn-primary"
            onClick={onAddCustomToCart}
          >
            ADD TO CART →
          </button>
        </div>
      </div>
    </div>
  );
}

export default CustomizePage;