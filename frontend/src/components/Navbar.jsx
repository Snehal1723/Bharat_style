import { useState } from "react";
import BrandLogo from "./BrandLogo";

function Navbar({
  activePage = "home",
  cartCount = 0,
  searchQuery = "",
  onSearchChange,
  onNavigate,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState("");

  const currentSearch = onSearchChange ? searchQuery : localSearch;

  const updateSearch = (val) => {
    if (onSearchChange) {
      onSearchChange(val);
    } else {
      setLocalSearch(val);
    }
  };

  const go = (page, e) => {
    e?.preventDefault();
    setMenuOpen(false);
    onNavigate?.(page);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setMenuOpen(false);
    onNavigate?.("home");
    setTimeout(() => {
      document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
    }, 60);
  };

  return (
    <header className="shopping-navbar">
      <div className="navbar-main">
        <a
          href="/"
          className="brand-logo"
          aria-label="StyleBharat Home"
          onClick={(e) => go("home", e)}
        >
          <BrandLogo showTagline />
        </a>

        <form className="navbar-search" onSubmit={handleSearch}>
          <span className="search-icon" aria-hidden="true">
            ⌕
          </span>
          <input
            type="text"
            placeholder="Search T-shirts and designs..."
            value={currentSearch}
            onChange={(e) => updateSearch(e.target.value)}
          />
          <button type="submit">SEARCH</button>
        </form>

        <div className="navbar-actions">
          <button
            type="button"
            className={`nav-action ${activePage === "customize" ? "active-nav" : ""}`}
            onClick={(e) => go("customize", e)}
          >
            <span>Customize Page</span>
          </button>

          <button
            type="button"
            className={`nav-action nav-cart-pill ${activePage === "cart" ? "active-nav" : ""}`}
            onClick={(e) => go("cart", e)}
          >
            <span>Cart Page ({cartCount})</span>
          </button>

          <button
            type="button"
            className={`login-button ${activePage === "checkout" ? "active-nav" : ""}`}
            onClick={(e) => go("checkout", e)}
          >
            <span>Checkout Page →</span>
          </button>
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      <nav className={`navbar-categories ${menuOpen ? "active" : ""}`}>
        <a
          href="/"
          className={activePage === "home" ? "active-link" : ""}
          onClick={(e) => go("home", e)}
        >
          Home
        </a>
        <a
          href="/customize"
          className={activePage === "customize" ? "active-link" : ""}
          onClick={(e) => go("customize", e)}
        >
          Customize Tee
        </a>
        <a
          href="/cart"
          className={activePage === "cart" ? "active-link" : ""}
          onClick={(e) => go("cart", e)}
        >
          Cart ({cartCount})
        </a>
        <a
          href="/checkout"
          className={activePage === "checkout" ? "active-link" : ""}
          onClick={(e) => go("checkout", e)}
        >
          Checkout
        </a>
      </nav>
    </header>
  );
}

export default Navbar;