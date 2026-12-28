import { useState } from "react";

const ALLOWED_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/pdf",
];
const MAX_FILE_BYTES = 5 * 1024 * 1024;

function formatFileSize(bytes = 0) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function DesignUpload({
  designFile,
  previewUrl,
  fileInputRef,
  onFileChange,
  onRemoveFile,
  previewContent,
}) {
  const [error, setError] = useState("");

  const isPdf =
    designFile &&
    (designFile.type === "application/pdf" ||
      designFile.name.toLowerCase().endsWith(".pdf"));

  const handleValidatedChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Please upload PNG, JPG, WEBP, or PDF.");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setError("File size must be 5 MB or less.");
      e.target.value = "";
      return;
    }

    setError("");
    onFileChange?.(e);
  };

  const handleClear = () => {
    setError("");
    onRemoveFile?.();
  };

  return (
    <section className="custom-upload-section" aria-label="Upload Logo or Design">
      <div className="simple-builder-card">
        <div className="upload-grid">
          <div className="upload-content">
            <div className="upload-icon">⬆</div>
            <h3>Upload Your Print / Logo File</h3>
            <p>
              Supported formats: PNG, JPG, JPEG, WEBP, or PDF (Max size: 5 MB).
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".png,.jpg,.jpeg,.webp,.pdf,image/png,image/jpeg,image/webp,application/pdf"
              onChange={handleValidatedChange}
              hidden
            />

            <div className="upload-btn-row">
              <button
                type="button"
                className="upload-button"
                onClick={() => fileInputRef?.current?.click()}
              >
                {designFile ? "Change Logo / File" : "Choose Logo / Design"}
              </button>

              {designFile && (
                <button
                  type="button"
                  className="btn-outline"
                  onClick={handleClear}
                >
                  Remove
                </button>
              )}
            </div>

            {error && <p className="upload-error">{error}</p>}

            {designFile && (
              <div className="uploaded-file-meta">
                <strong>{designFile.name}</strong>
                <span>
                  {isPdf ? "PDF Document" : designFile.type || "Image"} ·{" "}
                  {formatFileSize(designFile.size)}
                </span>
              </div>
            )}
          </div>

          <div className="design-preview">
            {previewContent ? (
              previewContent
            ) : designFile ? (
              isPdf ? (
                <div className="pdf-preview">
                  <strong>PDF READY</strong>
                  <span>{designFile.name}</span>
                </div>
              ) : (
                <img
                  src={previewUrl}
                  alt={designFile.name || "Uploaded design preview"}
                  className="uploaded-raw-preview"
                />
              )
            ) : (
              <p className="bs-muted-note">
                Upload a logo or design to see live preview.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default DesignUpload;