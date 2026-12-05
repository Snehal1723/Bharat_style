import React from "react";

function formatINR(value) {
  const num = Number(value || 0);
  return `₹${num.toLocaleString("en-IN")}`;
}

function PurchaseOrderModal({ order, fallbackId, onClose }) {
  if (!order) return null;

  const orderId = order.id ?? order.order_id ?? fallbackId ?? "ORDER";
  const poNumber = `PO-${orderId}`;
  const orderDate = order.created_at
    ? new Date(order.created_at).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });

  const customerName =
    order.customer_name || order.customer?.name || "Customer";
  const customerContact =
    order.customer_contact || order.customer?.contact || "";
  const deliveryAddress =
    order.delivery_address || order.customer?.address || "";
  const statusText = order.status || "Pending";
  const totalAmount = Number(order.amount ?? order.total_amount ?? 0);
  const items = Array.isArray(order.items) ? order.items : [];

  const handleSavePdf = () => {
    const slip = document.getElementById("stylebharat-po-slip");
    if (!slip) return;

    const printWindow = window.open("", "_blank", "width=900,height=760");
    if (!printWindow) return;

    printWindow.document.write(`
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>${poNumber} — STYLEBHARAT</title>
          <style>
            @page {
              size: A4 portrait;
              margin: 14mm;
            }
            * {
              box-sizing: border-box;
            }
            body {
              margin: 0;
              padding: 0;
              background: #f5f1ea;
              color: #1e1b18;
              font-family: "Georgia", "Times New Roman", serif;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .sheet {
              max-width: 780px;
              margin: 0 auto;
              background: #fffdf9;
              border: 1px solid #dfd5c3;
              border-top: 5px solid #946b27;
              padding: 28px 32px;
            }
          </style>
        </head>
        <body>
          <div class="sheet">${slip.innerHTML}</div>
          <script>
            window.onload = function () {
              setTimeout(function () {
                window.print();
              }, 200);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(24, 20, 15, 0.65)",
        backdropFilter: "blur(3px)",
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
          background: "#fffdf9",
          color: "#1e1b18",
          width: "100%",
          maxWidth: "780px",
          borderRadius: "12px",
          border: "1px solid #dfd5c3",
          boxShadow: "0 24px 60px rgba(0, 0, 0, 0.35)",
          maxHeight: "92vh",
          overflowY: "auto",
          padding: "24px",
        }}
      >
        <div
          id="stylebharat-po-slip"
          style={{
            background: "#fffdf9",
            color: "#1e1b18",
          }}
        >
          <div
            style={{
              height: "4px",
              background: "linear-gradient(90deg, #946b27, #c89d54, #946b27)",
              borderRadius: "2px",
              marginBottom: "20px",
            }}
          />

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              flexWrap: "wrap",
              gap: "16px",
              paddingBottom: "18px",
              borderBottom: "1px solid #e7decb",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: "26px",
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  color: "#1e1b18",
                  lineHeight: 1.1,
                }}
              >
                STYLEBHARAT
              </div>
              <div
                style={{
                  fontSize: "11px",
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: "#946b27",
                  fontWeight: 700,
                  marginTop: "6px",
                }}
              >
                PURCHASE ORDER · PRODUCTION &amp; FULFILLMENT
              </div>
            </div>

            <div
              style={{
                background: "#faf6ee",
                border: "1px solid #e7decb",
                borderRadius: "8px",
                padding: "12px 16px",
                minWidth: "230px",
                fontSize: "13px",
                lineHeight: 1.65,
              }}
            >
              <div>
                <span style={{ color: "#6e655a" }}>PO No: </span>
                <strong style={{ color: "#1e1b18" }}>{poNumber}</strong>
              </div>
              <div>
                <span style={{ color: "#6e655a" }}>Order ID: </span>
                <strong>#{orderId}</strong>
              </div>
              <div>
                <span style={{ color: "#6e655a" }}>Issue Date: </span>
                <strong>{orderDate}</strong>
              </div>
              <div style={{ marginTop: "4px" }}>
                <span
                  style={{
                    display: "inline-block",
                    padding: "2px 10px",
                    borderRadius: "999px",
                    fontSize: "11px",
                    fontWeight: 700,
                    letterSpacing: "0.04em",
                    background: "#f3ead8",
                    color: "#7c5618",
                    border: "1px solid #dec696",
                  }}
                >
                  {statusText}
                </span>
              </div>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: "16px",
              marginTop: "20px",
              marginBottom: "22px",
            }}
          >
            <div
              style={{
                background: "#faf6ee",
                border: "1px solid #e7decb",
                borderLeft: "3px solid #946b27",
                borderRadius: "8px",
                padding: "14px 16px",
                fontSize: "13px",
                lineHeight: 1.6,
              }}
            >
              <div
                style={{
                  fontSize: "10px",
                  fontWeight: 700,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  color: "#946b27",
                  marginBottom: "6px",
                }}
              >
                Issued By
              </div>
              <div style={{ fontSize: "15px", fontWeight: 700 }}>
                StyleBharat Studio
              </div>
              <div style={{ color: "#575046" }}>
                Custom Printed Apparel &amp; Merch Operations
              </div>
              {order.payment_id && (
                <div
                  style={{
                    marginTop: "8px",
                    paddingTop: "8px",
                    borderTop: "1px dashed #dfd5c3",
                    fontSize: "12px",
                    color: "#3b352d",
                  }}
                >
                  <strong>Payment Ref:</strong> {order.payment_id}
                </div>
              )}
            </div>

            <div
              style={{
                background: "#faf6ee",
                border: "1px solid #e7decb",
                borderLeft: "3px solid #1e1b18",
                borderRadius: "8px",
                padding: "14px 16px",
                fontSize: "13px",
                lineHeight: 1.6,
              }}
            >
              <div
                style={{
                  fontSize: "10px",
                  fontWeight: 700,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  color: "#6e655a",
                  marginBottom: "6px",
                }}
              >
                Customer &amp; Dispatch Details
              </div>
              <div style={{ fontSize: "15px", fontWeight: 700 }}>
                {customerName}
              </div>
              {customerContact && (
                <div style={{ color: "#3b352d" }}>
                  Contact: {customerContact}
                </div>
              )}
              {deliveryAddress && (
                <div style={{ color: "#575046", marginTop: "4px" }}>
                  Address: {deliveryAddress}
                </div>
              )}
            </div>
          </div>

          <div
            style={{
              border: "1px solid #e7decb",
              borderRadius: "8px",
              overflow: "hidden",
            }}
          >
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "13px",
              }}
            >
              <thead>
                <tr
                  style={{
                    background: "#1e1b18",
                    color: "#fffdf9",
                  }}
                >
                  <th
                    style={{
                      padding: "11px 14px",
                      textAlign: "left",
                      fontSize: "11px",
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      width: "44px",
                    }}
                  >
                    #
                  </th>
                  <th
                    style={{
                      padding: "11px 14px",
                      textAlign: "left",
                      fontSize: "11px",
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                    }}
                  >
                    Item &amp; Print Specification
                  </th>
                  <th
                    style={{
                      padding: "11px 14px",
                      textAlign: "right",
                      fontSize: "11px",
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      width: "70px",
                    }}
                  >
                    Qty
                  </th>
                  <th
                    style={{
                      padding: "11px 14px",
                      textAlign: "right",
                      fontSize: "11px",
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      width: "110px",
                    }}
                  >
                    Rate
                  </th>
                  <th
                    style={{
                      padding: "11px 14px",
                      textAlign: "right",
                      fontSize: "11px",
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      width: "120px",
                    }}
                  >
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.length > 0 ? (
                  items.map((item, idx) => {
                    const qty = Math.max(1, Number(item.qty || 1));
                    const lineTotal =
                      item.price !== undefined
                        ? Number(item.price) * qty
                        : idx === 0
                        ? totalAmount
                        : 0;
                    const unitPrice =
                      item.price !== undefined
                        ? Number(item.price)
                        : Math.round(lineTotal / qty);
                    const artLabel =
                      item.designName || item.customDesign?.fileName || "";
                    const spotLabel = item.printPlacement || item.placement || "";

                    return (
                      <tr
                        key={item.cartKey || idx}
                        style={{
                          background: idx % 2 === 1 ? "#faf6ee" : "#fffdf9",
                          borderBottom: "1px solid #ece3d2",
                        }}
                      >
                        <td
                          style={{
                            padding: "12px 14px",
                            color: "#6e655a",
                            fontWeight: 600,
                          }}
                        >
                          {idx + 1}
                        </td>
                        <td style={{ padding: "12px 14px" }}>
                          <div style={{ fontWeight: 700, color: "#1e1b18" }}>
                            {item.name || "Custom Printed T-Shirt"}
                          </div>
                          {(item.isCustom || artLabel || spotLabel) && (
                            <div
                              style={{
                                fontSize: "12px",
                                color: "#6e655a",
                                marginTop: "3px",
                              }}
                            >
                              {artLabel
                                ? `Artwork: ${artLabel}`
                                : "Custom Print"}
                              {spotLabel ? ` · Placement: ${spotLabel}` : ""}
                            </div>
                          )}
                        </td>
                        <td
                          style={{
                            padding: "12px 14px",
                            textAlign: "right",
                            fontWeight: 600,
                          }}
                        >
                          {qty}
                        </td>
                        <td
                          style={{
                            padding: "12px 14px",
                            textAlign: "right",
                            color: "#3b352d",
                          }}
                        >
                          {formatINR(unitPrice)}
                        </td>
                        <td
                          style={{
                            padding: "12px 14px",
                            textAlign: "right",
                            fontWeight: 700,
                            color: "#1e1b18",
                          }}
                        >
                          {formatINR(lineTotal)}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr style={{ background: "#fffdf9" }}>
                    <td style={{ padding: "12px 14px", color: "#6e655a" }}>
                      1
                    </td>
                    <td style={{ padding: "12px 14px", fontWeight: 700 }}>
                      Custom Apparel Order
                    </td>
                    <td style={{ padding: "12px 14px", textAlign: "right" }}>
                      1
                    </td>
                    <td style={{ padding: "12px 14px", textAlign: "right" }}>
                      {formatINR(totalAmount)}
                    </td>
                    <td
                      style={{
                        padding: "12px 14px",
                        textAlign: "right",
                        fontWeight: 700,
                      }}
                    >
                      {formatINR(totalAmount)}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginTop: "18px",
            }}
          >
            <div
              style={{
                minWidth: "260px",
                background: "#faf6ee",
                border: "1px solid #dec696",
                borderRadius: "8px",
                padding: "14px 18px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "#6e655a",
                }}
              >
                Total PO Value
              </span>
              <span
                style={{
                  fontSize: "20px",
                  fontWeight: 700,
                  color: "#946b27",
                }}
              >
                {formatINR(totalAmount)}
              </span>
            </div>
          </div>

          <div
            style={{
              marginTop: "22px",
              paddingTop: "12px",
              borderTop: "1px solid #e7decb",
              display: "flex",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "8px",
              fontSize: "11px",
              color: "#6e655a",
            }}
          >
            <span>
              StyleBharat · Internal Purchase Order for garment printing &amp;
              dispatch.
            </span>
            <span>Document Ref: {poNumber}</span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "12px",
            marginTop: "22px",
            paddingTop: "16px",
            borderTop: "1px solid #ece3d2",
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: "10px 18px",
              borderRadius: "7px",
              border: "1px solid #d6cbb7",
              background: "#ffffff",
              color: "#1e1b18",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleSavePdf}
            style={{
              padding: "10px 20px",
              borderRadius: "7px",
              border: "none",
              background: "#946b27",
              color: "#ffffff",
              fontWeight: 700,
              letterSpacing: "0.03em",
              cursor: "pointer",
            }}
          >
            Save as PDF / Print
          </button>
        </div>
      </div>
    </div>
  );
}

export default PurchaseOrderModal;