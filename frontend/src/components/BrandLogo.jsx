import logoImg from "../assets/stylebharat-logo.jpeg";

function BrandLogo({ showTagline = false, compact = false, showText = false }) {
  return (
    <span className={`sb-brand-lockup ${compact ? "is-compact" : ""}`}>
      <span className="sb-logo-frame">
        <img
          src={logoImg}
          alt="StyleBharat — Wear Your Identity"
          className="sb-logo-img"
        />
      </span>
      {showText && (
        <span className="sb-brand-text">
          <strong>STYLEBHARAT</strong>
          {showTagline && <small>WEAR YOUR IDENTITY</small>}
        </span>
      )}
    </span>
  );
}

export default BrandLogo;