import { useCallback, useEffect, useMemo, useState } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import CollectionPage from "./pages/CollectionPage";
import CustomizePage from "./pages/CustomizePage";
import ComboDetailPage from "./pages/ComboDetailPage";
import CartPage from "./pages/CartPage";
import Checkout from "./pages/Checkout";
import AdminPage from "./pages/AdminPage";
import { fetchPublicProducts } from "./api/client";
import "./index.css";
import "./App.css";

const STORAGE_CART_KEY = "bharat_style_cart_v1";

function getCleanTarget() {
  const rawHash = window.location.hash.replace(/^#\/?/, "").toLowerCase();
  const rawPath = window.location.pathname
    .replace(/^\/+|\/+$/g, "")
    .toLowerCase();
  return rawHash || rawPath;
}

function resolvePageFromLocation() {
  const target = getCleanTarget();
  if (target === "combo") return "combo";
  if (target === "customize") return "customize";
  if (target === "cart") return "cart";
  if (target === "checkout") return "checkout";
  if (target === "admin") return "admin";
  if (
    target.startsWith("collection") ||
    ["men", "women", "oversized"].includes(target)
  ) {
    return "collection";
  }
  return "home";
}

function resolveCollectionFromLocation() {
  const target = getCleanTarget();
  if (target === "collection/men" || target === "men") return "MEN";
  if (target === "collection/women" || target === "women") return "WOMEN";
  if (target === "collection/oversized" || target === "oversized") {
    return "OVERSIZED";
  }
  if (target === "collection/combo") return "COMBO";
  return "ALL";
}

function getFileSignature(file) {
  if (!file) return "no-file";
  return `${file.name || "file"}:${file.size || 0}:${file.lastModified || 0}`;
}

export default function App() {
  const [page, setPage] = useState(resolvePageFromLocation);
  const [collectionCategory, setCollectionCategory] = useState(
    resolveCollectionFromLocation
  );
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [catalogError, setCatalogError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCombo, setSelectedCombo] = useState(null);

  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CART_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [customDraft, setCustomDraft] = useState({
    teeName: "Classic White Custom Tee",
    basePrice: 499,
    size: "L",
    color: "Black",
    printPlacement: "Front Chest Print",
    isCombo: false,
    file: null,
    preview: "",
  });

  const loadCatalog = useCallback(async () => {
    try {
      setCatalogError("");
      const data = await fetchPublicProducts();
      const list = Array.isArray(data) ? data : data?.products || [];
      setCatalogProducts(list);
    } catch {
      setCatalogError("Live catalogue sync unavailable; showing available items.");
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    const syncPage = () => {
      setPage(resolvePageFromLocation());
      setCollectionCategory(resolveCollectionFromLocation());
    };
    window.addEventListener("popstate", syncPage);
    window.addEventListener("hashchange", syncPage);
    return () => {
      window.removeEventListener("popstate", syncPage);
      window.removeEventListener("hashchange", syncPage);
    };
  }, []);

  const pushRoute = (nextPath, fallbackHash) => {
    try {
      if (window.location.pathname !== nextPath) {
        window.history.pushState({}, "", nextPath);
      }
    } catch {
      window.location.hash = fallbackHash;
    }
  };

  const navigateTo = (nextPage) => {
    const pathMap = {
      home: "/",
      customize: "/customize",
      combo: "/combo",
      cart: "/cart",
      checkout: "/checkout",
      admin: "/admin",
      collection:
        collectionCategory === "ALL"
          ? "/collection"
          : `/collection/${collectionCategory.toLowerCase()}`,
    };
    const nextPath = pathMap[nextPage] || "/";
    const fallbackHash = nextPage === "home" ? "" : `/${nextPage}`;

    pushRoute(nextPath, fallbackHash);
    setPage(nextPage);
    if (nextPage === "home" || nextPage === "collection") {
      loadCatalog();
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const openCollection = (category = "ALL") => {
    const upper = (category || "ALL").toUpperCase();
    const nextPath =
      upper === "ALL" ? "/collection" : `/collection/${upper.toLowerCase()}`;

    setCollectionCategory(upper);
    pushRoute(nextPath, nextPath);
    setPage("collection");
    loadCatalog();
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const addToCart = (item) => {
    const key = item.cartKey || `${item.name}-${Date.now()}`;
    setCart((prev) => {
      const idx = prev.findIndex((x) => x.cartKey === key);
      if (idx > -1) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + (item.qty || 1) };
        return copy;
      }
      return [...prev, { ...item, cartKey: key, qty: item.qty || 1 }];
    });
  };

  const updateQty = (cartKey, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const removeItem = (cartKey) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  const clearCart = () => setCart([]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart]
  );

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart]
  );

  const comboProducts = useMemo(
    () =>
      catalogProducts.filter(
        (p) =>
          Boolean(p?.is_combo) ||
          Boolean(p?.isCombo) ||
          String(p?.category || "").toUpperCase() === "COMBO" ||
          Number(p?.pack_qty || 0) > 1
      ),
    [catalogProducts]
  );

  return (
    <div className="simple-app">
      <Navbar
        activePage={page}
        cartCount={cartCount}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onNavigate={navigateTo}
      />

      {catalogError && page !== "admin" && (
        <div className="bs-admin-banner warning" role="status">
          {catalogError}{" "}
          <button
            type="button"
            className="reset-filter-btn"
            onClick={loadCatalog}
          >
            Retry
          </button>
        </div>
      )}

      <main className="standalone-page-view" key={`${page}-${collectionCategory}`}>
        {page === "home" && (
          <Home
            products={catalogProducts}
            combos={comboProducts}
            searchQuery={searchQuery}
            onNavigate={navigateTo}
            onOpenCollection={openCollection}
            onSelectCombo={(combo) => {
              setSelectedCombo(combo);
              navigateTo("combo");
            }}
            onAddProduct={(product) => {
              const sizeLabel = product.selectedSize || product.size || "L";
              addToCart({
                cartKey: `catalog-${product.id}-${sizeLabel}`,
                name: product.is_combo
                  ? `${product.name} (${
                      product.pack_label || `for ${product.pack_qty || 2} pcs`
                    })`
                  : `${product.name} (${sizeLabel})`,
                price: product.price,
                isCustom: false,
                image: product.image,
                qty: product.qty || 1,
              });
              navigateTo("cart");
            }}
            onStartCustomize={(product) => {
              const isCombo = Boolean(product?.isCombo || product?.is_combo);
              setSelectedCombo(isCombo ? product : null);
              setCustomDraft((prev) => ({
                ...prev,
                teeName: product.name,
                basePrice: product.price,
                image: product.image || prev.image,
                isCombo,
              }));
              navigateTo(isCombo ? "combo" : "customize");
            }}
          />
        )}

        {page === "collection" && (
          <CollectionPage
            products={catalogProducts}
            category={collectionCategory}
            onSelectCategory={openCollection}
            onAddToCart={(tee) => {
              const sizeLabel = tee.selectedSize || tee.size || "L";
              addToCart({
                cartKey: `${tee.id}-${sizeLabel}`,
                name: `${tee.name} (${sizeLabel})`,
                price: tee.price,
                isCustom: false,
                image: tee.image,
                qty: 1,
              });
              navigateTo("cart");
            }}
            onCustomizeTee={(tee) => {
              const isCombo = Boolean(tee?.is_combo || tee?.isCombo);
              setSelectedCombo(isCombo ? tee : null);
              setCustomDraft((prev) => ({
                ...prev,
                teeName: tee.name,
                basePrice: tee.price,
                size: tee.size || prev.size,
                isCombo,
              }));
              navigateTo(isCombo ? "combo" : "customize");
            }}
            onBackHome={() => navigateTo("home")}
          />
        )}

        {page === "combo" && (
          <ComboDetailPage
            combo={selectedCombo}
            onAddToCart={(item) => {
              addToCart(item);
              navigateTo("cart");
            }}
          />
        )}

        {page === "customize" && (
          <CustomizePage
            products={catalogProducts}
            combos={comboProducts}
            selectedCombo={selectedCombo}
            draft={customDraft}
            setDraft={setCustomDraft}
            onAddToCart={(item) => {
              addToCart(item);
              navigateTo("cart");
            }}
            onAddCustomToCart={(meta) => {
              const printFee = customDraft.file ? 149 : 0;
              const finalPrice =
                meta?.price || Number(customDraft.basePrice || 499) + printFee;
              const fileLabel = customDraft.file
                ? customDraft.file.name
                : "No print file";

              addToCart({
                cartKey: [
                  customDraft.teeName,
                  meta?.sizeSummary || customDraft.size,
                  customDraft.color,
                  customDraft.printPlacement,
                  getFileSignature(customDraft.file),
                ].join("__"),
                name: `${customDraft.teeName} (${customDraft.color}, ${
                  meta?.sizeSummary || customDraft.size
                })`,
                price: finalPrice,
                isCustom: true,
                isBulk: Boolean(meta?.isCombo),
                printPlacement: customDraft.printPlacement,
                designName: fileLabel,
                image: customDraft.preview || "",
                qty: meta?.qty || 1,
              });
              navigateTo("cart");
            }}
          />
        )}

        {page === "cart" && (
          <CartPage
            items={cart}
            totalAmount={cartTotal}
            onUpdateQty={updateQty}
            onRemove={removeItem}
            onContinueShopping={() => navigateTo("home")}
            onGoCustomize={() => navigateTo("customize")}
            onGoCheckout={() => navigateTo("checkout")}
          />
        )}

        {page === "checkout" && (
          <Checkout
            cartItems={cart}
            totalAmount={cartTotal}
            onBackToCart={() => navigateTo("cart")}
            onPaymentSuccess={clearCart}
          />
        )}

        {page === "admin" && (
          <AdminPage
            onGoHome={() => {
              loadCatalog();
              navigateTo("home");
            }}
          />
        )}
      </main>

      <Footer onNavigate={navigateTo} />
    </div>
  );
}