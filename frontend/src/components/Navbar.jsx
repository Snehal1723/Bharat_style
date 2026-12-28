function Navbar({
  activePage,
  cartCount = 0,
  searchQuery = "",
  onSearchChange,
  onNavigate,
}) {
  const go = (e, page) => {
    e.preventDefault();
    onNavigate?.(page);
  };

  return (
    <header className="shopping-navbar">
      <div className="navbar-main">
        <a href="/" className="brand-logo" onClick={(e) => go(e, "home")}>
          <span className="sb-brand-lockup">
            <span className="sb-brand-text">
              <strong>STYLEBHARAT</strong>
              <small>CUSTOM STUDIO</small>
            </span>
          </span>
        </a>

        <form className="navbar-search" onSubmit={(e) => e.preventDefault()}>
          <span className="search-icon">🔍</span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Search T-shirts and designs..."
          />
          <button type="submit">SEARCH</button>
        </form>

        <div className="navbar-actions">
          <button
            type="button"
            className="nav-cart-pill"
            onClick={() => onNavigate?.("cart")}
          >
            Cart ({cartCount})
          </button>
          <button
            type="button"
            className="btn-primary login-button"
            onClick={() => onNavigate?.("checkout")}
          >
            Checkout →
          </button>
        </div>
      </div>

      <nav className="navbar-categories" aria-label="Main navigation">
        <a
          href="/"
          className={activePage === "home" ? "active-link" : ""}
          onClick={(e) => go(e, "home")}
        >
          Home
        </a>
        <a
          href="/customize"
          className={activePage === "customize" ? "active-link" : ""}
          onClick={(e) => go(e, "customize")}
        >
          Customize Tee
        </a>
        <a
          href="/combo"
          className={activePage === "combo" ? "active-link" : ""}
          onClick={(e) => go(e, "combo")}
        >
          Combo Studio
        </a>
        <a
          href="/collection"
          className={activePage === "collection" ? "active-link" : ""}
          onClick={(e) => go(e, "collection")}
        >
          Collection
        </a>
      </nav>
    </header>
  );
}

export default Navbar;