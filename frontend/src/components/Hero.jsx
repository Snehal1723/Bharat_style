import { useEffect, useRef, useState } from "react";

const HERO_SLIDES = [
  {
    badge: "01/03",
    eyebrow: "MADE FOR YOUR STYLE 🇮🇳",
    title: "WEAR YOUR IDENTITY.",
    subtitle:
      "Heavyweight 240 GSM combed cotton tees & custom prints crafted for everyday streetwear.",
    ctaLabel: "SHOP NOW",
    targetView: "CATALOGUE",
    targetSection: "catalogue-section",
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1600&q=85",
    alt: "White custom T-shirt streetwear editorial banner",
    gradient:
      "linear-gradient(135deg, #111111 0%, #292524 55%, #451a03 100%)",
  },
  {
    badge: "02/03",
    eyebrow: "CUSTOM STUDIO",
    title: "YOUR DESIGN. YOUR RULES.",
    subtitle:
      "Upload artwork, pick placement, and build one-of-one tees that speak for you.",
    ctaLabel: "CUSTOMIZE YOUR TEE",
    targetView: "CUSTOM",
    targetSection: "custom-section",
    image:
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1600&q=85",
    alt: "Custom streetwear apparel drop banner",
    gradient:
      "linear-gradient(135deg, #0f172a 0%, #1c1917 55%, #7c5c19 100%)",
  },
  {
    badge: "03/03",
    eyebrow: "BULK & SQUAD DROPS",
    title: "TEAM & EVENT EDITIONS.",
    subtitle:
      "Consistent ink quality, fast dispatch, and tiered pricing for fests & brands.",
    ctaLabel: "EXPLORE BULK",
    targetView: "COMBO",
    targetSection: "combo-section",
    image:
      "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1600&q=85",
    alt: "Squad and bulk custom T-shirts banner",
    gradient:
      "linear-gradient(135deg, #18181b 0%, #27272a 55%, #57534e 100%)",
  },
];

function Hero({ onShopClick, onCustomizeClick, onJumpToView }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [failedImages, setFailedImages] = useState({});
  const touchStartXRef = useRef(0);

  const totalSlides = HERO_SLIDES.length;
  const activeSlide = HERO_SLIDES[currentSlide] || HERO_SLIDES[0];

  const goToSlide = (index) => {
    setCurrentSlide(((index % totalSlides) + totalSlides) % totalSlides);
  };

  useEffect(() => {
    if (!isPlaying || totalSlides <= 1) return undefined;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % totalSlides);
    }, 4500);
    return () => clearInterval(timer);
  }, [isPlaying, totalSlides]);

  const handleSlideCta = (slide) => {
    if (slide.targetView === "CUSTOM" && typeof onCustomizeClick === "function") {
      onCustomizeClick();
      return;
    }
    if (typeof onJumpToView === "function") {
      onJumpToView(slide.targetView, slide.targetSection);
      return;
    }
    if (slide.targetView === "CATALOGUE" && typeof onShopClick === "function") {
      onShopClick();
      return;
    }
    document
      .getElementById(slide.targetSection || "catalogue-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      className="hero hero-slideshow"
      id="home"
      aria-roledescription="carousel"
      aria-label="Featured Collections Slideshow"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") goToSlide(currentSlide - 1);
        if (e.key === "ArrowRight") goToSlide(currentSlide + 1);
      }}
      onMouseEnter={() => setIsPlaying(false)}
      onMouseLeave={() => setIsPlaying(true)}
      onTouchStart={(e) => {
        touchStartXRef.current = e.changedTouches[0]?.clientX || 0;
      }}
      onTouchEnd={(e) => {
        const endX = e.changedTouches[0]?.clientX || 0;
        const diff = endX - touchStartXRef.current;
        if (Math.abs(diff) > 40) {
          goToSlide(diff < 0 ? currentSlide + 1 : currentSlide - 1);
        }
      }}
      style={{
        position: "relative",
        width: "100%",
        overflow: "hidden",
        borderRadius: "18px",
        border: "2px solid #111111",
        boxShadow: "10px 10px 0px #111111",
        background: "#111111",
        userSelect: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          width: "100%",
          transform: `translateX(-${currentSlide * 100}%)`,
          transition: "transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        {HERO_SLIDES.map((slide, idx) => {
          const hasFailed = Boolean(failedImages[idx]);
          return (
            <div
              key={slide.badge}
              style={{
                position: "relative",
                flex: "0 0 100%",
                width: "100%",
                height: "clamp(340px, 54vw, 540px)",
                background: slide.gradient,
              }}
            >
              {!hasFailed ? (
                <img
                  src={slide.image}
                  alt={slide.alt}
                  loading={idx === 0 ? "eager" : "lazy"}
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [idx]: true }))
                  }
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "center",
                    display: "block",
                  }}
                />
              ) : (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#f5d061",
                    textAlign: "center",
                    padding: "24px",
                  }}
                >
                  <div
                    style={{
                      fontSize: "clamp(28px, 5vw, 48px)",
                      fontWeight: 800,
                      letterSpacing: "0.14em",
                    }}
                  >
                    STYLEBHARAT
                  </div>
                  <div
                    style={{
                      fontSize: "12px",
                      letterSpacing: "0.24em",
                      opacity: 0.85,
                      marginTop: "6px",
                    }}
                  >
                    {slide.eyebrow}
                  </div>
                </div>
              )}

              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(90deg, rgba(17,17,17,0.78) 0%, rgba(17,17,17,0.38) 55%, rgba(17,17,17,0.12) 100%)",
                }}
              />

              <div
                style={{
                  position: "absolute",
                  inset: "auto 0 0 0",
                  padding: "clamp(18px, 4vw, 48px)",
                  paddingBottom: "clamp(58px, 8vw, 48px)",
                  display: "flex",
                  alignItems: "center",
                  height: "100%",
                }}
              >
                <div
                  style={{
                    maxWidth: "540px",
                    background: "rgba(255, 255, 255, 0.95)",
                    color: "#111111",
                    borderRadius: "16px",
                    padding: "clamp(18px, 3vw, 28px)",
                    border: "1px solid rgba(17,17,17,0.14)",
                    boxShadow: "0 20px 45px rgba(0,0,0,0.28)",
                  }}
                >
                  <div
                    style={{
                      fontSize: "11px",
                      fontWeight: 800,
                      letterSpacing: "0.16em",
                      color: "#9A7424",
                      textTransform: "uppercase",
                      marginBottom: "8px",
                    }}
                  >
                    {slide.eyebrow}
                  </div>
                  <h1
                    style={{
                      margin: 0,
                      fontSize: "clamp(26px, 4.4vw, 46px)",
                      lineHeight: 1.02,
                      fontWeight: 800,
                      letterSpacing: "-0.02em",
                    }}
                  >
                    {slide.title}
                  </h1>
                  <p
                    style={{
                      margin: "10px 0 16px",
                      fontSize: "14px",
                      lineHeight: 1.5,
                      color: "#4b5563",
                    }}
                  >
                    {slide.subtitle}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSlideCta(slide)}
                    style={{
                      border: "none",
                      borderRadius: "10px",
                      background: "#111111",
                      color: "#ffffff",
                      padding: "11px 18px",
                      fontSize: "12.5px",
                      fontWeight: 700,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      cursor: "pointer",
                    }}
                  >
                    {slide.ctaLabel} →
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Counter Badge */}
      <div
        style={{
          position: "absolute",
          top: "16px",
          left: "16px",
          zIndex: 3,
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          background: "rgba(255,255,255,0.95)",
          color: "#111111",
          padding: "6px 12px",
          borderRadius: "999px",
          fontSize: "12px",
          fontWeight: 800,
          letterSpacing: "0.14em",
          border: "1px solid rgba(17,17,17,0.15)",
        }}
      >
        <span
          style={{
            width: "8px",
            height: "8px",
            borderRadius: "999px",
            background: "#9A7424",
          }}
        />
        <span>{activeSlide.badge}</span>
      </div>

      {/* Prev / Next Arrows */}
      <button
        type="button"
        aria-label="Previous slide"
        onClick={() => goToSlide(currentSlide - 1)}
        style={{
          position: "absolute",
          left: "14px",
          top: "50%",
          transform: "translateY(-50%)",
          zIndex: 3,
          width: "42px",
          height: "42px",
          borderRadius: "999px",
          border: "1px solid rgba(17,17,17,0.2)",
          background: "rgba(255,255,255,0.94)",
          color: "#111111",
          fontSize: "22px",
          fontWeight: 700,
          cursor: "pointer",
        }}
      >
        ‹
      </button>
      <button
        type="button"
        aria-label="Next slide"
        onClick={() => goToSlide(currentSlide + 1)}
        style={{
          position: "absolute",
          right: "14px",
          top: "50%",
          transform: "translateY(-50%)",
          zIndex: 3,
          width: "42px",
          height: "42px",
          borderRadius: "999px",
          border: "1px solid rgba(17,17,17,0.2)",
          background: "rgba(255,255,255,0.94)",
          color: "#111111",
          fontSize: "22px",
          fontWeight: 700,
          cursor: "pointer",
        }}
      >
        ›
      </button>

      {/* Dots & Play/Pause */}
      <div
        style={{
          position: "absolute",
          right: "16px",
          bottom: "16px",
          zIndex: 3,
          display: "flex",
          alignItems: "center",
          gap: "10px",
          background: "rgba(17,17,17,0.82)",
          padding: "8px 12px",
          borderRadius: "999px",
          border: "1px solid rgba(255,255,255,0.16)",
        }}
      >
        {HERO_SLIDES.map((slide, idx) => (
          <button
            key={slide.badge}
            type="button"
            aria-label={`Go to slide ${idx + 1}`}
            onClick={() => goToSlide(idx)}
            style={{
              width: idx === currentSlide ? "24px" : "10px",
              height: "10px",
              borderRadius: "999px",
              border: "none",
              background:
                idx === currentSlide ? "#f59e0b" : "rgba(255,255,255,0.48)",
              cursor: "pointer",
              transition: "all 0.25s ease",
            }}
          />
        ))}
        <button
          type="button"
          aria-label={isPlaying ? "Pause slideshow" : "Play slideshow"}
          onClick={() => setIsPlaying((p) => !p)}
          style={{
            border: "none",
            background: "transparent",
            color: "#ffffff",
            fontSize: "11px",
            fontWeight: 700,
            cursor: "pointer",
            padding: "0 2px",
          }}
        >
          {isPlaying ? "❚❚" : "▶"}
        </button>
      </div>
    </section>
  );
}

export default Hero;