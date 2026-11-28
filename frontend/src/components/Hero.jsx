
function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-content">
        <p className="hero-tag">MADE FOR YOUR STYLE 🇮🇳</p>

        <h1>
          WEAR YOUR
          <br />
          <span>IDENTITY.</span>
        </h1>

        <p className="hero-description">
          Your style. Your design. Your identity.
          Create custom T-shirts that speak for you.
        </p>

        <div className="hero-buttons">
          <a href="#products" className="btn-primary">
            SHOP NOW →
          </a>

          <a href="#customize" className="btn-outline">
            CUSTOMIZE YOUR TEE
          </a>
        </div>

        <div className="hero-stats">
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

      <div className="hero-image">
        <img
          src="https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=900"
          alt="Premium graphic T-shirt"
        />
        <div className="image-label">
          <span>YOUR DESIGN</span>
          <strong>YOUR RULES.</strong>
        </div>
      </div>
    </section>
  );
}

export default Hero;
