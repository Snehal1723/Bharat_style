export const API_URL = "https://bharat-style.onrender.com";

// export const API_URL =
//   import.meta.env.VITE_API_URL || "http://localhost:8000";

async function request(path, { method = "GET", body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || `API request failed (${res.status})`);
  }
  return data;
}

// Public Storefront
export function fetchPublicProducts() {
  return request("/api/products");
}

// Razorpay Checkout & Order Verification
export function createPaymentOrder({ amount, currency = "INR", receipt }) {
  return request("/api/payment/create-order", {
    method: "POST",
    body: { amount, currency, receipt },
  });
}

export function verifyPaymentAndCreateOrder(payload) {
  return request("/api/payment/verify", {
    method: "POST",
    body: payload,
  });
}

// Admin Catalogue & Orders
export function fetchAdminProducts(token) {
  return request("/api/admin/products", { token });
}

export function createAdminProduct(product, token) {
  return request("/api/admin/products", {
    method: "POST",
    body: product,
    token,
  });
}

export function deleteAdminProduct(productId, token) {
  return request(`/api/admin/products/${productId}`, {
    method: "DELETE",
    token,
  });
}

export function fetchAdminOrders(token) {
  return request("/api/admin/orders", { token });
}

export function createAdminOrder(order, token) {
  return request("/api/admin/orders", {
    method: "POST",
    body: order,
    token,
  });
}

export function updateAdminOrderStatus(orderId, status, token) {
  return request(`/api/admin/orders/${orderId}`, {
    method: "PATCH",
    body: { status },
    token,
  });
}

// Shiprocket Shipment & Tracking
export function createShiprocketShipment(payload, token) {
  return request("/api/shiprocket/create-shipment", {
    method: "POST",
    body: payload,
    token,
  });
}

export function trackShiprocketByAwb(awbCode) {
  return request(`/api/shiprocket/track/awb/${encodeURIComponent(awbCode)}`);
}

export function trackShiprocketByShipmentId(shipmentId) {
  return request(
    `/api/shiprocket/track/shipment/${encodeURIComponent(shipmentId)}`
  );
}

export function trackShiprocketByOrderId(orderId) {
  return request(`/api/shiprocket/track/order/${encodeURIComponent(orderId)}`);
}