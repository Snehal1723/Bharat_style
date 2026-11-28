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
  const isPdf =
    designFile &&
    (designFile.type === "application/pdf" ||
      designFile.name.toLowerCase().endsWith(".pdf"));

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
              onChange={onFileChange}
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
                  onClick={onRemoveFile}
                >
                  Remove
                </button>
              )}
            </div>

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