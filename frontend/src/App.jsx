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
  if (target === "customize") return "customize";
  if (target === "combo") return "combo";
  if (target === "cart") return "cart";
  if (target === "checkout") return "checkout";
  if (target === "admin") return "admin";
  if (
    target.startsWith("collection") ||
    ["men", "women", "oversized", "combo"].includes(target)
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
  if (target === "collection/combo" || target === "combo") return "COMBO";
  return "ALL";
}

export default function App() {
  const [page, setPage] = useState(resolvePageFromLocation);
  const [collectionCategory, setCollectionCategory] = useState(
    resolveCollectionFromLocation
  );
  const [catalogProducts, setCatalogProducts] = useState([]);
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
    file: null,
    preview: "",
  });

  const loadCatalog = useCallback(async () => {
    try {
      const data = await fetchPublicProducts();
      const list = Array.isArray(data) ? data : data.products || [];
      setCatalogProducts(list);
    } catch {
      // Keep existing/fallback products if backend is unreachable
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchPublicProducts()
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : data.products || [];
        setCatalogProducts(list);
      })
      .catch(() => {
        // Keep existing/fallback products if backend is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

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
    const fallbackHash =
      upper === "ALL" ? "/collection" : `/collection/${upper.toLowerCase()}`;

    setCollectionCategory(upper);
    pushRoute(nextPath, fallbackHash);
    setPage("collection");
    loadCatalog();
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const addToCart = (item) => {
    setCart((prev) => {
      const idx = prev.findIndex((x) => x.cartKey === item.cartKey);
      if (idx > -1) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + (item.qty || 1) };
        return copy;
      }
      return [...prev, { ...item, qty: item.qty || 1 }];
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

  return (
    <div className="simple-app">
      <Navbar
        activePage={page}
        cartCount={cartCount}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onNavigate={navigateTo}
      />

      <main className="standalone-page-view" key={`${page}-${collectionCategory}`}>
        {page === "home" && (
          <Home
            products={catalogProducts}
            searchQuery={searchQuery}
            onNavigate={navigateTo}
            onOpenCollection={openCollection}
            onSelectCombo={(combo) => {
              setSelectedCombo(combo);
              navigateTo("combo");
            }}
            onAddProduct={(product) => {
              addToCart({
                cartKey: `catalog-${product.id}`,
                name: product.is_combo
                  ? `${product.name} (${
                      product.pack_label || `for ${product.pack_qty || 2} pcs`
                    })`
                  : `${product.name} (L)`,
                price: product.price,
                isCustom: false,
                image: product.image,
                qty: product.qty || 1,
              });
              navigateTo("cart");
            }}
            onStartCustomize={(product) => {
              setCustomDraft((prev) => ({
                ...prev,
                teeName: product.name,
                basePrice: product.price,
              }));
              navigateTo("customize");
            }}
          />
        )}

        {page === "combo" && (
          <ComboDetailPage
            combo={selectedCombo}
            onAddToCart={(item) => {
              addToCart(item);
              navigateTo("cart");
            }}
            onCustomizeWithCombo={(comboItem) => {
              setCustomDraft((prev) => ({
                ...prev,
                teeName: comboItem.name,
                basePrice: Math.round(
                  Number(comboItem.price || 499) /
                    Math.max(1, Number(comboItem.pack_qty || 1))
                ),
                color: comboItem.color || prev.color,
              }));
              navigateTo("customize");
            }}
            onBackHome={() => navigateTo("home")}
          />
        )}

        {page === "collection" && (
          <CollectionPage
            products={catalogProducts}
            category={collectionCategory}
            onSelectCategory={openCollection}
            onAddToCart={(tee) => {
              addToCart({
                cartKey: `${tee.id}-${tee.selectedSize}`,
                name: `${tee.name} (${tee.selectedSize})`,
                price: tee.price,
                isCustom: false,
                image: tee.image,
                qty: 1,
              });
              navigateTo("cart");
            }}
            onCustomizeTee={(tee) => {
              setCustomDraft((prev) => ({
                ...prev,
                teeName: tee.name,
                basePrice: tee.price,
                size: tee.size || prev.size,
              }));
              navigateTo("customize");
            }}
            onBackHome={() => navigateTo("home")}
          />
        )}

        {page === "customize" && (
          <CustomizePage
            draft={customDraft}
            setDraft={setCustomDraft}
            onAddCustomToCart={() => {
              const printFee = customDraft.file ? 149 : 0;
              const finalPrice = customDraft.basePrice + printFee;
              const fileLabel = customDraft.file
                ? customDraft.file.name
                : "No print file";

              addToCart({
                cartKey: [
                  customDraft.teeName,
                  customDraft.size,
                  customDraft.color,
                  customDraft.printPlacement,
                  fileLabel,
                ].join("__"),
                name: `${customDraft.teeName} (${customDraft.color}, ${customDraft.size})`,
                price: finalPrice,
                isCustom: true,
                printPlacement: customDraft.printPlacement,
                designName: fileLabel,
                image: customDraft.preview || "",
                qty: 1,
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