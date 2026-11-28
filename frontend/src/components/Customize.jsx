import { useRef, useState } from "react";

function Customize({ file, preview, onFileChange }) {
  const [error, setError] = useState("");
  const inputRef = useRef(null);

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

    setError("");
    const nextPreview =
      selectedFile.type === "application/pdf"
        ? ""
        : URL.createObjectURL(selectedFile);
    onFileChange?.(selectedFile, nextPreview);
  };

  const removeFile = () => {
    setError("");
    if (preview) {
      URL.revokeObjectURL(preview);
    }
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
          Upload your own logo, artwork or image.
          We will help turn your idea into a custom T-shirt.
        </p>
      </div>

      <div className="custom-upload-container">
        <div className="upload-content">
          <div className="upload-icon">☁️</div>
          <h3>Upload Your Design</h3>

          <p>
            Upload your company logo, personal artwork
            or customized T-shirt image.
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
          <h3>Design Preview</h3>

          {file ? (
            <div className="preview-card">
              {preview ? (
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
            <div className="empty-preview">
              <span style={{ fontSize: "45px" }}>🖼️</span>
              <p>Your uploaded design will appear here</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default Customize;