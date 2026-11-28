import Customize from "../components/Customize";

const TEE_OPTIONS = [
  { name: "Classic White Custom Tee", price: 499 },
  { name: "Everyday Black Tee", price: 549 },
  { name: "Oversized Streetwear Tee", price: 699 },
];

function CustomizePage({ draft, setDraft, onAddCustomToCart }) {
  const printFee = draft.file ? 149 : 0;
  const totalUnitPrice = draft.basePrice + printFee;

  return (
    <div className="page-customize">
      <div className="simple-builder-card">
        <h2>1. Choose Your T-Shirt & Print Details</h2>

        <div className="simple-builder-grid">
          <label>
            T-Shirt Model
            <select
              value={draft.teeName}
              onChange={(e) => {
                const chosen = TEE_OPTIONS.find((t) => t.name === e.target.value);
                setDraft((prev) => ({
                  ...prev,
                  teeName: e.target.value,
                  basePrice: chosen ? chosen.price : 499,
                }));
              }}
            >
              {TEE_OPTIONS.map((tee) => (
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
              {["Black", "White", "Indigo Slate", "Coral", "Marigold", "Olive", "Navy"].map(
                (col) => (
                  <option key={col} value={col}>
                    {col}
                  </option>
                )
              )}
            </select>
          </label>

          <label>
            Print Area
            <select
              value={draft.printPlacement}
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
            Selected: <strong>{draft.teeName}</strong> ({draft.color}, {draft.size})
          </p>
          <p>
            Print File: <strong>{draft.file ? draft.file.name : "None (+₹0)"}</strong>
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
