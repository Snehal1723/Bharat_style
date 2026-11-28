import { useEffect, useRef, useState } from "react";

const TEE_COLOR_MAP = {
  Black: {
    bg: "#18181b",
    shade: "#27272a",
    text: "#ffffff",
    border: "#27272a",
    trim: "#3f3f46",
  },
  White: {
    bg: "#f8fafc",
    shade: "#e2e8f0",
    text: "#0f292f",
    border: "#cbd5e1",
    trim: "#cbd5e1",
  },
  "Indigo Slate": {
    bg: "#14213d",
    shade: "#1f335c",
    text: "#ffffff",
    border: "#1f335c",
    trim: "#2d487d",
  },
  Navy: {
    bg: "#1e293b",
    shade: "#334155",
    text: "#ffffff",
    border: "#334155",
    trim: "#475569",
  },
  Vermilion: {
    bg: "#c94a20",
    shade: "#e05a2b",
    text: "#ffffff",
    border: "#9e3715",
    trim: "#f0784e",
  },
  Marigold: {
    bg: "#d99600",
    shade: "#f2a900",
    text: "#14213d",
    border: "#b87f00",
    trim: "#ffbe2e",
  },
  Olive: {
    bg: "#3f4d36",
    shade: "#536347",
    text: "#ffffff",
    border: "#2d3826",
    trim: "#677a59",
  },
  Coral: {
    bg: "#d95d39",
    shade: "#e67858",
    text: "#ffffff",
    border: "#b34525",
    trim: "#f08c70",
  },
};

function getPlacementClass(placement = "") {
  const p = placement.toLowerCase();
  if (p.includes("back")) return "bs-print-back";
  if (p.includes("pocket") || p.includes("left chest")) return "bs-print-pocket";
  if (p.includes("full") || p.includes("center") || p.includes("front + back")) {
    return "bs-print-full";
  }
  return "bs-print-chest";
}

function FullTeeMockup({
  palette,
  teeColor,
  teeSize,
  printPlacement,
  teeName,
  preview,
  file,
  isEmpty = false,
  previewSide = "front",
  onChangeSide,
}) {
  const isBackPlacement = printPlacement.toLowerCase().includes("back");
  const showPrintOnSide =
    previewSide === "back" ? isBackPlacement : !isBackPlacement;
  const placementClass = getPlacementClass(printPlacement);

  const teeStyle = {
    "--tee-bg": palette.bg,
    "--tee-shade": palette.shade,
    "--tee-border": palette.border,
    "--tee-trim": palette.trim,
  };

  return (
    <div className="bs-tee-wrapper" style={teeStyle}>
      <div className="bs-preview-head">
        <span>
          {teeColor} · Size {teeSize} · {previewSide.toUpperCase()}
        </span>
        {onChangeSide && (
          <div className="bs-view-switch" role="group" aria-label="Tee view side">
            <button
              type="button"
              className={previewSide === "front" ? "active" : ""}
              onClick={() => onChangeSide("front")}
            >
              Front
            </button>
            <button
              type="button"
              className={previewSide === "back" ? "active" : ""}
              onClick={() => onChangeSide("back")}
            >
              Back
            </button>
          </div>
        )}
      </div>

      <div className="bs-tee-silhouette">
        <div className="bs-tee-sleeve bs-tee-sleeve-left" />

        <div className="bs-tee-torso">
          <div
            className={`bs-tee-collar ${
              previewSide === "back" ? "bs-tee-collar-back" : ""
            }`}
          />

          {showPrintOnSide ? (
            <div className={`bs-tee-print-box ${placementClass}`}>
              {isEmpty ? (
                <div className="bs-tee-placeholder">
                  <span>{printPlacement}</span>
                  <small>Upload artwork to preview</small>
                </div>
              ) : preview ? (
                <img
                  src={preview}
                  alt={`${teeName} with ${file?.name || "print"}`}
                  className="bs-tee-graphic"
                />
              ) : (
                <div className="bs-tee-pdf" style={{ color: palette.text }}>
                  <span>📄 PDF</span>
                  <small>{file?.name}</small>
                </div>
              )}
            </div>
          ) : (
            <div className="bs-tee-other-side-note">
              <span>
                Print is set to <strong>{printPlacement}</strong>.
              </span>
              {onChangeSide && (
                <button
                  type="button"
                  className="bs-switch-side-btn"
                  onClick={() =>
                    onChangeSide(isBackPlacement ? "back" : "front")
                  }
                >
                  Show {isBackPlacement ? "Back" : "Front"}
                </button>
              )}
            </div>
          )}
        </div>

        <div className="bs-tee-sleeve bs-tee-sleeve-right" />
      </div>

      <p className="bs-tee-caption">
        <strong>{teeName}</strong> · {printPlacement}
      </p>
    </div>
  );
}

function Customize({
  file,
  preview,
  onFileChange,
  teeColor = "Black",
  teeSize = "L",
  printPlacement = "Front Chest Print",
  teeName = "Custom Tee",
}) {
  const [error, setError] = useState("");
  const [viewMode, setViewMode] = useState("mockup");
  const [previewSide, setPreviewSide] = useState("front");
  const inputRef = useRef(null);

  useEffect(() => {
    setPreviewSide(
      printPlacement.toLowerCase().includes("back") ? "back" : "front"
    );
  }, [printPlacement]);

  const palette = TEE_COLOR_MAP[teeColor] || {
    bg: "#14213d",
    shade: "#1f335c",
    text: "#ffffff",
    border: "#1f335c",
    trim: "#2d487d",
  };

  const handleFileUpload = (event) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    const allowedTypes = [
      "image/png",
      "image/jpeg",
      "image/webp",
      "application/pdf",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setError("Please upload PNG, JPG, WEBP or PDF.");
      event.target.value = "";
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("File size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    if (selectedFile.type === "application/pdf") {
      setError("");
      onFileChange?.(selectedFile, "");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setError("");
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      onFileChange?.(selectedFile, dataUrl);
    };
    reader.onerror = () => {
      setError("Could not read image preview.");
    };
    reader.readAsDataURL(selectedFile);
  };

  const removeFile = () => {
    setError("");
    onFileChange?.(null, "");
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  return (
    <section className="custom-upload-section" id="customize">
      <div className="custom-upload-heading">
        <p className="eyebrow">CREATE YOUR OWN STYLE</p>
        <h2>CUSTOMIZE YOUR T-SHIRT</h2>
        <p>
          Upload your own logo, artwork or image. See how your print looks on a
          full T-shirt before adding to cart.
        </p>
      </div>

      <div className="custom-upload-container">
        <div className="upload-content">
          <div className="upload-icon">☁️</div>
          <h3>Upload Your Design</h3>

          <p>
            Upload your company logo, personal artwork or customized T-shirt
            image.
          </p>

          <input
            ref={inputRef}
            type="file"
            accept=".png,.jpg,.jpeg,.webp,.pdf"
            onChange={handleFileUpload}
            hidden
          />

          <button
            type="button"
            className="upload-button"
            onClick={() => inputRef.current?.click()}
          >
            ☁️ CHOOSE YOUR DESIGN
          </button>

          <span className="upload-note">
            PNG, JPG, WEBP, PDF · Maximum 5 MB
          </span>

          {error && <p className="upload-error">{error}</p>}
        </div>

        <div className="design-preview">
          <div className="bs-preview-head">
            <h3>T-Shirt &amp; Design Preview</h3>
            {file && (
              <div
                className="bs-view-switch"
                role="group"
                aria-label="Preview view"
              >
                <button
                  type="button"
                  className={viewMode === "mockup" ? "active" : ""}
                  onClick={() => setViewMode("mockup")}
                >
                  Full Tee
                </button>
                <button
                  type="button"
                  className={viewMode === "original" ? "active" : ""}
                  onClick={() => setViewMode("original")}
                >
                  Raw Design
                </button>
              </div>
            )}
          </div>

          {file ? (
            <div className="preview-card">
              {viewMode === "mockup" ? (
                <FullTeeMockup
                  palette={palette}
                  teeColor={teeColor}
                  teeSize={teeSize}
                  printPlacement={printPlacement}
                  teeName={teeName}
                  preview={preview}
                  file={file}
                  previewSide={previewSide}
                  onChangeSide={setPreviewSide}
                />
              ) : preview ? (
                <img src={preview} alt="Uploaded design" />
              ) : (
                <div className="pdf-preview">
                  <span>📄 PDF FILE</span>
                </div>
              )}

              <div className="file-details">
                <span>{file.name}</span>
                <small>{(file.size / 1024).toFixed(1)} KB</small>
              </div>

              <button
                className="remove-design"
                onClick={removeFile}
                type="button"
              >
                🗑 Remove Design
              </button>
            </div>
          ) : (
            <div className="bs-empty-tee-box">
              <FullTeeMockup
                palette={palette}
                teeColor={teeColor}
                teeSize={teeSize}
                printPlacement={printPlacement}
                teeName={teeName}
                previewSide={previewSide}
                onChangeSide={setPreviewSide}
                isEmpty
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default Customize;