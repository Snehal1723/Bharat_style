import { useEffect, useMemo, useState } from "react";

const DEFAULT_SLIDES = [
  {
    id: "hero-1",
    tag: "MADE FOR YOUR STYLE 🇮🇳",
    headingLines: ["WEAR YOUR", "IDENTITY."],
    description:
      "Your style. Your design. Your identity. Create custom T-shirts that speak for you.",
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=900",
    alt: "Premium graphic T-shirt",
    labelTop: "YOUR DESIGN",
    labelBottom: "YOUR RULES.",
  },
];

function Hero({
  slides = [],
  autoPlayMs = 4500,
  onCustomizeClick,
  onShopClick,
}) {
  const slideList = useMemo(() => {
    const valid = (Array.isArray(slides) ? slides : []).filter((s) => s?.image);
    return valid.length > 0 ? valid : DEFAULT_SLIDES;
  }, [slides]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (activeIdx >= slideList.length) setActiveIdx(0);
  }, [slideList.length, activeIdx]);

  const goToSlide = (nextIndex) => {
    if (nextIndex === activeIdx || slideList.length <= 1) return;
    setFading(true);
    setTimeout(() => {
      setActiveIdx((nextIndex + slideList.length) % slideList.length);
      setFading(false);
    }, 160);
  };

  useEffect(() => {
    if (paused || slideList.length <= 1 || !autoPlayMs) return;
    const timer = setInterval(() => {
      goToSlide((activeIdx + 1) % slideList.length);
    }, autoPlayMs);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, slideList.length, autoPlayMs, activeIdx]);

  const current = slideList[activeIdx] || slideList[0];
  const lines = Array.isArray(current.headingLines)
    ? current.headingLines
    : [current.title || "WEAR YOUR", "IDENTITY."];

  const prevSlide = () => goToSlide(activeIdx - 1);
  const nextSlide = () => goToSlide(activeIdx + 1);

  return (
    <section
      className="hero"
      id="home"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
        alignItems: "center",
        gap: "32px",
      }}
    >
      <div className="hero-content">
        <p className="hero-tag">{current.tag || "MADE FOR YOUR STYLE 🇮🇳"}</p>

        <h1>
          {lines[0]}
          {lines[1] && (
            <>
              <br />
              <span>{lines[1]}</span>
            </>
          )}
        </h1>

        <p className="hero-description">
          {current.description ||
            "Your style. Your design. Your identity. Create custom T-shirts that speak for you."}
        </p>

        {(onCustomizeClick || onShopClick) && (
          <div
            className="hero-buttons"
            style={{
              display: "flex",
              flexDirection: "row",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "12px",
              marginBottom: "18px",
            }}
          >
            {onCustomizeClick && (
              <button
                type="button"
                className="btn-primary"
                onClick={onCustomizeClick}
              >
                + Customize Tee →
              </button>
            )}
            {onShopClick && (
              <button
                type="button"
                className="btn-outline"
                onClick={onShopClick}
              >
                Shop Collection
              </button>
            )}
          </div>
        )}

        <div
          className="hero-stats"
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: "28px",
          }}
        >
          <div>
            <h3>100%</h3>
            <p>YOUR STYLE</p>
          </div>
          <div>
            <h3>PREMIUM</h3>
            <p>QUALITY FABRIC</p>
          </div>
        </div>
      </div>

      <div className="hero-image" style={{ position: "relative", overflow: "hidden" }}>
        <img
          src={current.image}
          alt={current.alt || current.title || "Premium graphic T-shirt"}
          style={{
            opacity: fading ? 0.35 : 1,
            transition: "opacity 0.25s ease",
            display: "block",
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
        <div className="image-label">
          <span>{current.labelTop || "YOUR DESIGN"}</span>
          <strong>{current.labelBottom || "YOUR RULES."}</strong>
        </div>

        {slideList.length > 1 && (
          <div
            style={{
              position: "absolute",
              bottom: "12px",
              left: "12px",
              right: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "8px",
              zIndex: 2,
            }}
          >
            <div style={{ display: "flex", gap: "6px" }}>
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous slide"
                style={{
                  width: "30px",
                  height: "30px",
                  borderRadius: "999px",
                  border: "1px solid rgba(255,255,255,0.45)",
                  background: "rgba(15,23,42,0.7)",
                  color: "#fff",
                  cursor: "pointer",
                }}
              >
                ‹
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next slide"
                style={{
                  width: "30px",
                  height: "30px",
                  borderRadius: "999px",
                  border: "1px solid rgba(255,255,255,0.45)",
                  background: "rgba(15,23,42,0.7)",
                  color: "#fff",
                  cursor: "pointer",
                }}
              >
                ›
              </button>
            </div>

            <div style={{ display: "flex", gap: "5px" }}>
              {slideList.map((s, idx) => (
                <button
                  key={s.id || idx}
                  type="button"
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => goToSlide(idx)}
                  style={{
                    width: idx === activeIdx ? "18px" : "7px",
                    height: "7px",
                    borderRadius: "999px",
                    border: "none",
                    background:
                      idx === activeIdx ? "#fff" : "rgba(255,255,255,0.5)",
                    cursor: "pointer",
                    transition: "width 0.2s ease",
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default Hero;