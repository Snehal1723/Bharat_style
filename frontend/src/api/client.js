const FALLBACK_API_URL = import.meta.env.DEV
  ? "http://localhost:8000"
  : "https://bharat-style-three.vercel.app";

function normalizeApiUrl(rawUrl) {
  const raw = String(rawUrl || "").trim();
  const mdMatch = raw.match(/\[[^\]]*\]\(([^)]+)\)/);
  const extracted = mdMatch ? mdMatch[1] : raw;

  const cleaned = extracted
    .replace(/^\[+|\]+$/g, "")
    .replace(/^(https?):\/([^/])/i, "$1://$2")
    .replace(/\/+$/, "");

  if (!cleaned) return FALLBACK_API_URL;
  if (/^https?:\/\//i.test(cleaned)) return cleaned;
  return `https://${cleaned}`;
}

export const API_URL = normalizeApiUrl(import.meta.env.VITE_API_URL);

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