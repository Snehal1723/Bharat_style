import { useEffect, useMemo, useState } from "react";
import PromoBannerSlideshow from "../components/PromoBannerSlideshow";
import Categories from "../components/Categories";

const ADMIN_MEDIA_KEY = "stylebharat_admin_media_v1";
const MEDIA_UPDATED_EVENT = "stylebharat:media-updated";

const PROMO_BANNERS = [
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

function getDedupKey(item = {}) {
  const name = String(item?.name || "").trim().toLowerCase();
  const cat = String(item?.category || "").trim().toLowerCase();
  const price = Number(item?.price || 0);
  if (name) return `${name}::${cat}::${price}`;
  return String(item?.id || "");
}

function dedupeItems(list = []) {
  const seen = new Set();
  const out = [];
  for (const item of list) {
    if (!item || typeof item !== "object") continue;
    const key = getDedupKey(item);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

function getProductImages(item = {}) {
  const list = [];
  if (Array.isArray(item.images)) {
    for (const src of item.images) {
      if (typeof src === "string" && src.trim() && !list.includes(src.trim())) {
        list.push(src.trim());
      }
    }
  }
  if (
    typeof item.image === "string" &&
    item.image.trim() &&
    !list.includes(item.image.trim())
  ) {
    list.unshift(item.image.trim());
  }
  return list;
}

function normalizeProductMedia(item = {}) {
  const imgs = getProductImages(item);
  return {
    ...item,
    image: imgs[0] || item.image || "",
    images: imgs,
  };
}

function getSavedAdminPhotos() {
  try {
    const raw = localStorage.getItem(ADMIN_MEDIA_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(normalizeProductMedia) : [];
  } catch {
    return [];
  }
}

function isComboProduct(item) {
  return (
    Boolean(item?.is_combo) ||
    Boolean(item?.isCombo) ||
    String(item?.category || "").toUpperCase() === "COMBO" ||
    String(item?.type || "").toLowerCase() === "combo" ||
    Number(item?.pack_qty || 0) > 1
  );
}

function ProductCard({ item, onItemAction, onAddProduct, onAddLogo }) {
  const photos = getProductImages(item);
  const isCombo = isComboProduct(item);
  const outOfStock = typeof item.stock === "number" && item.stock <= 0;
  const packLabel =
    item.pack_label ||
    (item.pack_qty > 1 ? `${item.pack_qty} pcs pack` : "Single Custom");
  const currentSrc = photos[0] || "";

  return (
    <article
      className="pinterest-card"
      style={{
        cursor: "pointer",
        background: "#ffffff",
        border: "1px solid #e7e2d8",
        borderRadius: "14px",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
      onClick={() => onItemAction(item)}
    >
      <div
        style={{
          position: "relative",
          aspectRatio: "4 / 4.3",
          background: "#f6f4ef",
          overflow: "hidden",
        }}
      >
        {currentSrc && (
          <img
            src={currentSrc}
            alt={item.name}
            loading="lazy"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
            }}
          />
        )}

        <span
          style={{
            position: "absolute",
            top: "12px",
            left: "12px",
            padding: "4px 10px",
            borderRadius: "999px",
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: "0.04em",
            background: isCombo ? "#946b27" : "#1e1b18",
            color: "#ffffff",
          }}
        >
          {isCombo ? "COMBO" : "CUSTOM"}
        </span>

        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            position: "absolute",
            bottom: "12px",
            right: "12px",
            display: "flex",
            gap: "6px",
          }}
        >
          <button
            type="button"
            className="combo-pos-btn"
            style={{
              background: "rgba(255,255,255,0.95)",
              color: "#1e1b18",
              border: "1px solid #d6cbb7",
              fontWeight: 700,
            }}
            onClick={() => onAddLogo?.({ ...item, image: currentSrc })}
          >
            + Logo
          </button>
        </div>
      </div>

      <div
        className="product-info"
        style={{ padding: "14px", display: "grid", gap: "10px" }}
      >
        <div>
          <h3 style={{ margin: 0, fontSize: "15px", color: "#1e1b18" }}>
            {item.name}
          </h3>
          <small style={{ color: "#6b6258" }}>{packLabel}</small>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "8px",
          }}
        >
          <strong style={{ fontSize: "17px", color: "#1e1b18" }}>
            ₹{Number(item.price || 0).toLocaleString("en-IN")}
          </strong>

          <button
            type="button"
            className="btn-primary"
            style={{ padding: "7px 12px", fontSize: "12px" }}
            disabled={outOfStock}
            onClick={(e) => {
              e.stopPropagation();
              onAddProduct?.({
                ...item,
                image: currentSrc,
                qty: isCombo ? Math.max(2, Number(item.pack_qty || 2)) : 1,
                isBulk: isCombo,
                isCombo,
              });
            }}
          >
            {outOfStock ? "Sold Out" : "Add"}
          </button>
        </div>
      </div>
    </article>
  );
}

function Home({
  products = [],
  combos = [],
  slides = PROMO_BANNERS,
  searchQuery = "",
  onNavigate,
  onOpenCollection,
  onAddProduct,
  onStartCustomize,
  onSelectCombo,
}) {
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [customFilter, setCustomFilter] = useState("ALL");
  const [adminPhotos, setAdminPhotos] = useState(() => getSavedAdminPhotos());

  const activeSlides = useMemo(
    () => (Array.isArray(slides) && slides.length > 0 ? slides : PROMO_BANNERS),
    [slides]
  );

  useEffect(() => {
    const syncPhotos = () => setAdminPhotos(getSavedAdminPhotos());
    window.addEventListener(MEDIA_UPDATED_EVENT, syncPhotos);
    window.addEventListener("storage", syncPhotos);
    return () => {
      window.removeEventListener(MEDIA_UPDATED_EVENT, syncPhotos);
      window.removeEventListener("storage", syncPhotos);
    };
  }, []);

  const { singles, combosList, combinedList } = useMemo(() => {
    const base = dedupeItems([
      ...(Array.isArray(combos) ? combos : []).map(normalizeProductMedia),
      ...(Array.isArray(products) ? products : []).map(normalizeProductMedia),
    ]);
    const baseKeys = new Set(base.map(getDedupKey));
    const uniqueAdmin = adminPhotos.filter(
      (p) => !baseKeys.has(getDedupKey(p))
    );
    const all = dedupeItems([...base, ...uniqueAdmin]);

    const cList = all.filter(isComboProduct);
    const sList = all.filter((i) => !isComboProduct(i));

    return {
      singles: sList,
      combosList: cList,
      combinedList: dedupeItems([...cList, ...sList]),
    };
  }, [products, combos, adminPhotos]);

  const handleSelectCategory = (cat) => {
    const upper = (cat || "ALL").toUpperCase();
    setSelectedCategory(upper);
    onOpenCollection?.(upper);
  };

  const visibleItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list =
      customFilter === "COMBO"
        ? combosList
        : customFilter === "SINGLE"
        ? singles
        : combinedList;

    return list.filter((item) => {
      const matchesCat =
        selectedCategory === "ALL" ||
        String(item.category || "").toUpperCase() === selectedCategory;
      const matchesSearch =
        !q ||
        String(item.name || "").toLowerCase().includes(q) ||
        String(item.category || "").toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [
    customFilter,
    combosList,
    singles,
    combinedList,
    selectedCategory,
    searchQuery,
  ]);

  const handleAction = (item) => {
    if (isComboProduct(item) && onSelectCombo) {
      onSelectCombo(item);
      return;
    }
    if (onStartCustomize) {
      onStartCustomize({ ...item, isCombo: isComboProduct(item) });
      return;
    }
    onNavigate?.("customize");
  };

  return (
    <div
      className="home-dual-page home-look-v2"
      style={{ maxWidth: "1360px", margin: "0 auto", paddingBottom: "48px" }}
    >
      <PromoBannerSlideshow
        slides={activeSlides}
        autoPlayMs={4200}
        onNavigate={onNavigate}
        onSelectCategory={handleSelectCategory}
        onShopClick={() => {
          document
            .getElementById("custom-section")
            ?.scrollIntoView({ behavior: "smooth" });
        }}
      />

      <div style={{ padding: "0 16px", marginTop: "12px" }}>
        <Categories
          selectedCategory={selectedCategory}
          onSelectCategory={handleSelectCategory}
        />
      </div>

      <section
        id="custom-section"
        className="home-mode-block custom-mode-block"
        style={{ margin: "32px 16px 0", borderRadius: "16px" }}
      >
        <div
          className="mode-banner-header"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            marginBottom: "18px",
          }}
        >
          <div>
            <p className="eyebrow" style={{ margin: 0 }}>
              CURATED &amp; PRINT-READY
            </p>
            <h2 style={{ margin: "2px 0 0" }}>CUSTOMIZED &amp; COMBO</h2>
          </div>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <button
              type="button"
              className={customFilter === "ALL" ? "btn-primary" : "btn-outline"}
              onClick={() => setCustomFilter("ALL")}
            >
              All ({combinedList.length})
            </button>
            <button
              type="button"
              className={
                customFilter === "SINGLE" ? "btn-primary" : "btn-outline"
              }
              onClick={() => setCustomFilter("SINGLE")}
            >
              Single Custom ({singles.length})
            </button>
            <button
              type="button"
              className={customFilter === "COMBO" ? "btn-primary" : "btn-outline"}
              onClick={() => setCustomFilter("COMBO")}
            >
              Combo Packs ({combosList.length})
            </button>
          </div>
        </div>

        <div
          className="pinterest-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
            gap: "18px",
          }}
        >
          {visibleItems.map((item, idx) => (
            <ProductCard
              key={getDedupKey(item) || idx}
              item={item}
              onItemAction={handleAction}
              onAddProduct={onAddProduct}
              onAddLogo={(target) => handleAction(target)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

export default Home;