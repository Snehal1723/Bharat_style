import { useEffect, useMemo, useState } from "react";

const DEFAULT_BANNERS = [
  {
    id: "sb-men-1",
    badge: "MEN · HEAVYWEIGHT EDIT",
    title: "MEN'S CUSTOM TEES & POLO COMBOS",
    subtitle:
      "Structured shoulders, crisp chest logos, and bulk crew packs built for daily wear.",
    ctaLabel: "Shop Men →",
    target: "collection",
    category: "MEN",
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1600&q=85",
    objectPosition: "center 22%",
    partnerText: "MEN · 240 GSM COTTON",
    poweredBy: "STYLEBHARAT STUDIO",
    rightBadge: "CHEST & BACK PRINT",
  },
  {
    id: "sb-women-1",
    badge: "WOMEN · RELAXED & CROPPED FIT",
    title: "WOMEN'S STUDIO TEES & GRAPHIC DROPS",
    subtitle:
      "Soft bio-washed silhouettes with clean artwork placement and easy size mixing.",
    ctaLabel: "Shop Women →",
    target: "collection",
    category: "WOMEN",
    image:
      "https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=1600&q=85",
    objectPosition: "center 18%",
    partnerText: "WOMEN · BIO-WASH FINISH",
    poweredBy: "STYLEBHARAT STUDIO",
    rightBadge: "CUSTOM ARTWORK",
  },
  {
    id: "sb-men-2",
    badge: "MEN · TEAM & CAMPUS PACKS",
    title: "BULK COMBO DEALS FOR MEN",
    subtitle:
      "Save on 2, 5, and 10+ piece packs for startups, fests, and sports squads.",
    ctaLabel: "Customize Men's Tee →",
    target: "customize",
    category: "MEN",
    image:
      "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1600&q=85",
    objectPosition: "center 20%",
    partnerText: "MEN · MIXED SIZES",
    poweredBy: "QUALITY CHECKED",
    rightBadge: "LOGO READY",
  },
  {
    id: "sb-women-2",
    badge: "WOMEN · OVERSIZED CAPSULE",
    title: "STATEMENT PRINTS FOR WOMEN",
    subtitle:
      "Drop-shoulder cuts designed for bold graphics, creator merch, and gifting.",
    ctaLabel: "Customize Women's Tee →",
    target: "customize",
    category: "WOMEN",
    image:
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1600&q=85",
    objectPosition: "center 25%",
    partnerText: "WOMEN · NO-SHRINK WEAVE",
    poweredBy: "STYLEBHARAT STUDIO",
    rightBadge: "LIMITED BATCH",
  },
];

export default function PromoBannerSlideshow({
  slides = DEFAULT_BANNERS,
  autoPlayMs = 4200,
  onNavigate,
  onSelectCategory,
  onShopClick,
}) {
  const list = useMemo(
    () =>
      Array.isArray(slides) && slides.length > 0 ? slides : DEFAULT_BANNERS,
    [slides]
  );

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (index >= list.length) setIndex(0);
  }, [list.length, index]);

  useEffect(() => {
    if (paused || list.length <= 1 || !autoPlayMs) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % list.length);
    }, autoPlayMs);
    return () => clearInterval(timer);
  }, [paused, list.length, autoPlayMs]);

  const current = list[index] || list[0];

  const handleCta = () => {
    if (current.target === "customize") {
      onNavigate?.("customize");
      return;
    }
    if (current.category && onSelectCategory) {
      onSelectCategory(current.category);
      return;
    }
    if (onShopClick) {
      onShopClick();
      return;
    }
    onNavigate?.("collection");
  };

  return (
    <section
      className="sb-promo-wrap"
      aria-label="Featured Men and Women promotions"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="sb-promo-stage">
        <img
          src={current.image}
          alt={current.title}
          className="sb-promo-img"
          style={{ objectPosition: current.objectPosition || "center" }}
        />
        <div className="sb-promo-scrim" />

        <div className="sb-promo-content">
          <span className="sb-promo-badge">{current.badge}</span>
          <h2>{current.title}</h2>
          <p>{current.subtitle}</p>
          <button type="button" className="sb-promo-cta" onClick={handleCta}>
            {current.ctaLabel || "Shop Now →"}
          </button>
        </div>

        {list.length > 1 && (
          <>
            <button
              type="button"
              className="sb-promo-arrow prev"
              aria-label="Previous banner"
              onClick={() =>
                setIndex((i) => (i - 1 + list.length) % list.length)
              }
            >
              ‹
            </button>
            <button
              type="button"
              className="sb-promo-arrow next"
              aria-label="Next banner"
              onClick={() => setIndex((i) => (i + 1) % list.length)}
            >
              ›
            </button>
          </>
        )}
      </div>

      {list.length > 1 && (
        <div className="sb-promo-dots" role="tablist" aria-label="Banner slides">
          {list.map((item, i) => (
            <button
              key={item.id || i}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Slide ${i + 1}`}
              className={i === index ? "is-active" : ""}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      )}

    </section>
  );
}