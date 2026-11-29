import BrandLogo from "./BrandLogo";

function Footer({ onNavigate }) {
  return (
    <footer className="footer">
      <div className="footer-brand">
        <a
          href="/"
          onClick={(e) => {
            if (onNavigate) {
              e.preventDefault();
              onNavigate("home");
            }
          }}
        >
          <BrandLogo showTagline compact lightText />
        </a>
        <p>Wear your identity. Express yourself.</p>
      </div>

      <div className="footer-bottom">
        <p>© 2026 StyleBharat. All rights reserved.</p>
        <p>Made with ❤️ in India</p>
      </div>
    </footer>
  );
}

export default Footer;