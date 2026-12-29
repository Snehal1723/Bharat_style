import { useState } from "react";
import BrandLogo from "./BrandLogo";

const FOOTER_DOCS = {
  about: {
    badge: "ABOUT US",
    title: "StyleBharat — Editorial Custom Apparel",
    sections: [
      {
        heading: "Our Story",
        body: "StyleBharat crafts single T-shirts, combo packs, Bulk Orders and custom-printed apparel for everyday wear, creators, events, and teams.",
      },
      {
        heading: "Craft & Print Quality",
        body: "Every piece is produced with attention to fabric weight, print placement accuracy, and clean finishing so custom designs look sharp from day one.",
      },
      {
        heading: "Order & Fulfillment Care",
        body: "Every order moves through clear stages—Pending, Printing, Shipped, and Delivered—with transparent order tracking and Purchase Order (PO) records.",
      },
    ],
  },
  policies: {
    badge: "POLICIES",
    title: "Privacy, Shipping & Refund Policy",
    sections: [
      {
        heading: "Privacy Policy",
        body: "Customer name, contact number, email, and delivery address are collected strictly to process orders, coordinate dispatch, and support customer service.",
      },
      {
        heading: "Shipping & Delivery Policy",
        body: "Orders are processed and dispatched after payment confirmation. Delivery timelines depend on customization requirements and destination pin code.",
      },
      {
        heading: "Return, Replacement & Refund Policy",
        body: "Damaged, misprinted, or incorrect items reported promptly after delivery with clear photos are eligible for replacement or refund. Custom-printed items without manufacturing defects are non-returnable.",
      },
    ],
  },
  terms: {
    badge: "TERMS & CONDITIONS",
    title: "Terms & Conditions",
    sections: [
      {
        heading: "Custom Artwork & IP Responsibility",
        body: "Customers uploading or requesting custom prints confirm they own or hold valid rights to all logos, artwork, text, and images submitted.",
      },
      {
        heading: "Pricing & Payment Verification",
        body: "All prices are listed in INR (₹). Orders paid via Razorpay or manual UPI QR require payment confirmation before final fulfillment.",
      },
      {
        heading: "Order Changes & Cancellations",
        body: "Cancellation or modification requests are accepted only before printing starts; once an order enters the Printing stage, production charges may apply.",
      },
    ],
  },
};

function Footer({ onNavigate }) {
  const [activeDocKey, setActiveDocKey] = useState(null);
  const activeDoc = activeDocKey ? FOOTER_DOCS[activeDocKey] : null;

  const handleAdminRedirect = (e) => {
    e.preventDefault();
    if (typeof onNavigate === "function") {
      onNavigate("admin");
      return;
    }
    try {
      window.history.pushState({}, "", "/admin");
      window.dispatchEvent(new PopStateEvent("popstate"));
    } catch {
      window.location.hash = "#/admin";
    }
  };

  return (
    <>
      <footer
        className="footer"
        style={{
          background: "#1E1B18",
          color: "#FFFDF9",
          borderTop: "4px solid #946B27",
          padding: "36px 24px 20px",
          fontFamily: "Georgia, 'Times New Roman', serif",
        }}
      >
        <div
          style={{
            maxWidth: "1120px",
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "24px",
            paddingBottom: "24px",
            borderBottom: "1px solid rgba(223, 213, 195, 0.18)",
          }}
        >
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
            <p
              style={{
                marginTop: "10px",
                color: "#D6CBB7",
                fontSize: "13px",
              }}
            >
              Wear your identity. Express yourself.
            </p>
          </div>

          <div>
            <div
              style={{
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#D4A857",
                marginBottom: "10px",
              }}
            >
              Company &amp; Legal
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <button
                type="button"
                onClick={() => setActiveDocKey("about")}
                style={{
                  background: "none",
                  border: "none",
                  padding: 0,
                  textAlign: "left",
                  color: "#FFFDF9",
                  fontSize: "13.5px",
                  textDecoration: "underline",
                  textUnderlineOffset: "4px",
                  cursor: "pointer",
                }}
              >
                About Us
              </button>
              <button
                type="button"
                onClick={() => setActiveDocKey("policies")}
                style={{
                  background: "none",
                  border: "none",
                  padding: 0,
                  textAlign: "left",
                  color: "#FFFDF9",
                  fontSize: "13.5px",
                  textDecoration: "underline",
                  textUnderlineOffset: "4px",
                  cursor: "pointer",
                }}
              >
                Policies
              </button>
              <button
                type="button"
                onClick={() => setActiveDocKey("terms")}
                style={{
                  background: "none",
                  border: "none",
                  padding: 0,
                  textAlign: "left",
                  color: "#FFFDF9",
                  fontSize: "13.5px",
                  textDecoration: "underline",
                  textUnderlineOffset: "4px",
                  cursor: "pointer",
                }}
              >
                Terms &amp; Conditions
              </button>
              <a
                href="/admin"
                onClick={handleAdminRedirect}
                style={{
                  color: "#D4A857",
                  fontSize: "13.5px",
                  fontWeight: 700,
                  textDecoration: "underline",
                  textUnderlineOffset: "4px",
                  cursor: "pointer",
                }}
              >
                Admin Login
              </a>
            </div>
          </div>
        </div>

        <div
          className="footer-bottom"
          style={{
            maxWidth: "1120px",
            margin: "16px auto 0",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            fontSize: "12px",
            color: "#B5AA96",
          }}
        >
          <p style={{ margin: 0 }}>© 2026 StyleBharat. All rights reserved.</p>
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <a
              href="/admin"
              onClick={handleAdminRedirect}
              style={{
                color: "#D4A857",
                textDecoration: "none",
                fontWeight: 700,
              }}
            >
              Admin Login
            </a>
            <p style={{ margin: 0 }}>Made with ❤️ in India</p>
          </div>
        </div>
      </footer>

      {activeDoc && (
        <div
          onClick={() => setActiveDocKey(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(24, 20, 15, 0.68)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "18px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#FFFDF9",
              color: "#1E1B18",
              width: "100%",
              maxWidth: "650px",
              borderRadius: "12px",
              border: "1px solid #DFD5C3",
              borderTop: "5px solid #946B27",
              padding: "24px 28px",
              maxHeight: "88vh",
              overflowY: "auto",
              boxShadow: "0 24px 60px rgba(0,0,0,0.35)",
              fontFamily: "Georgia, 'Times New Roman', serif",
            }}
          >
            <div
              style={{
                fontSize: "10px",
                fontWeight: 700,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#946B27",
              }}
            >
              {activeDoc.badge}
            </div>
            <h2
              style={{
                margin: "6px 0 16px",
                fontSize: "21px",
                color: "#1E1B18",
                paddingBottom: "12px",
                borderBottom: "1px solid #E7DECB",
              }}
            >
              {activeDoc.title}
            </h2>

            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {activeDoc.sections.map((sec) => (
                <div
                  key={sec.heading}
                  style={{
                    background: "#FAF6EE",
                    border: "1px solid #E7DECB",
                    borderLeft: "3px solid #946B27",
                    borderRadius: "8px",
                    padding: "12px 16px",
                  }}
                >
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: "14px",
                      marginBottom: "4px",
                      color: "#1E1B18",
                    }}
                  >
                    {sec.heading}
                  </div>
                  <p
                    style={{
                      margin: 0,
                      fontSize: "13px",
                      lineHeight: 1.6,
                      color: "#4A433B",
                    }}
                  >
                    {sec.body}
                  </p>
                </div>
              ))}
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                marginTop: "20px",
                paddingTop: "14px",
                borderTop: "1px solid #ECE3D2",
              }}
            >
              <button
                type="button"
                onClick={() => setActiveDocKey(null)}
                style={{
                  padding: "10px 20px",
                  borderRadius: "7px",
                  border: "none",
                  background: "#946B27",
                  color: "#FFFFFF",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Footer;