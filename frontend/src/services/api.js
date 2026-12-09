let unauthorizedHandler = null;

export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn;
}

const SKIP_401_REDIRECT = ['/api/auth/me', '/api/auth/login', '/api/auth/register', '/api/auth/reset-password'];

async function req(url, options = {}) {
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers = isFormData
    ? { ...(options.headers || {}) }
    : { 'Content-Type': 'application/json', ...(options.headers || {}) };

  const res = await fetch(url, {
    credentials: 'include',
    ...options,
    headers
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (
      res.status === 401 &&
      unauthorizedHandler &&
      !SKIP_401_REDIRECT.some((prefix) => url.startsWith(prefix))
    ) {
      unauthorizedHandler();
    }
    const err = new Error(data.error || `HTTP ${res.status}`);
    err.status = res.status;
    err.code = data.code || 'REQUEST_ERROR';
    err.details = data.details;
    throw err;
  }
  return data;
}

export const api = {
  // Auth
  getMe: () => req('/api/auth/me'),
  login: (payload) => req('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) => req('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => req('/api/auth/logout', { method: 'POST' }),
  updateMe: (payload) => req('/api/auth/me', { method: 'PATCH', body: JSON.stringify(payload) }),
  forgotPassword: (payload) =>
    req('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify(payload) }),
  resetPassword: (payload) =>
    req('/api/auth/reset-password', { method: 'POST', body: JSON.stringify(payload) }),

  // Uploads
  uploadFile: (file, purpose = 'file') => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('purpose', purpose);
    return req('/api/uploads', { method: 'POST', body: fd });
  },

  // Products
  getProducts: (params = {}) => {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') q.set(k, String(v));
    });
    const qs = q.toString();
    return req(`/api/products${qs ? `?${qs}` : ''}`);
  },
  getProductDetail: (id) => req(`/api/products/${encodeURIComponent(id)}`),
  createProduct: (payload) => req('/api/products', { method: 'POST', body: JSON.stringify(payload) }),
  updateProduct: (id, payload) =>
    req(`/api/products/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteProduct: (id) => req(`/api/products/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Cart & Wishlist & Addresses
  getCart: () => req('/api/cart'),
  addToCart: (payload) => req('/api/cart', { method: 'POST', body: JSON.stringify(payload) }),
  updateCartItem: (payload) => req('/api/cart', { method: 'PATCH', body: JSON.stringify(payload) }),
  removeCartItem: (id) => req(`/api/cart?id=${encodeURIComponent(id)}`, { method: 'DELETE' }),
  clearCart: () => req('/api/cart?all=1', { method: 'DELETE' }),

  getWishlist: () => req('/api/wishlist'),
  toggleWishlist: (productId) =>
    req('/api/wishlist', { method: 'POST', body: JSON.stringify({ productId }) }),

  getAddresses: () => req('/api/addresses'),
  createAddress: (payload) => req('/api/addresses', { method: 'POST', body: JSON.stringify(payload) }),
  updateAddress: (payload) => req('/api/addresses', { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteAddress: (id) => req(`/api/addresses?id=${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Vouchers
  getVouchers: () => req('/api/vouchers'),
  validateVoucher: (code, subtotal, courier) => {
    const q = new URLSearchParams({
      validate: code,
      subtotal: String(subtotal || 0),
      courier: courier || 'MESGo Express'
    });
    return req(`/api/vouchers?${q.toString()}`);
  },
  createVoucher: (payload) => req('/api/vouchers', { method: 'POST', body: JSON.stringify(payload) }),
  updateVoucher: (payload) => req('/api/vouchers', { method: 'PATCH', body: JSON.stringify(payload) }),

  // Orders & Payments
  getOrders: (params = {}) => {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') q.set(k, String(v));
    });
    const qs = q.toString();
    return req(`/api/orders${qs ? `?${qs}` : ''}`);
  },
  getOrder: (id) => req(`/api/orders/${encodeURIComponent(id)}`),
  createOrder: (payload) => req('/api/orders', { method: 'POST', body: JSON.stringify(payload) }),
  cancelOrder: (id) => req(`/api/orders/${encodeURIComponent(id)}/cancel`, { method: 'POST' }),

  uploadPaymentProof: (payload) =>
    req('/api/payments/proof', { method: 'POST', body: JSON.stringify(payload) }),
  confirmPayment: (orderId, payload) =>
    req(`/api/payments/${encodeURIComponent(orderId)}/confirm`, {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  // Order Flow Actions
  markOrderReady: (id) => req(`/api/orders/${encodeURIComponent(id)}/ready`, { method: 'POST' }),
  assignOrderCourier: (id, courierId) =>
    req(`/api/orders/${encodeURIComponent(id)}/assign`, {
      method: 'POST',
      body: JSON.stringify({ courierId })
    }),
  pickupOrder: (id, code) =>
    req(`/api/orders/${encodeURIComponent(id)}/pickup`, {
      method: 'POST',
      body: JSON.stringify({ code })
    }),
  deliverOrder: (id, payloadOrFormData) =>
    req(`/api/orders/${encodeURIComponent(id)}/deliver`, {
      method: 'POST',
      body: payloadOrFormData instanceof FormData ? payloadOrFormData : JSON.stringify(payloadOrFormData)
    }),

  // Reviews, Complaints, Support, Internal
  getReviews: (params = {}) => {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') q.set(k, String(v));
    });
    const qs = q.toString();
    return req(`/api/reviews${qs ? `?${qs}` : ''}`);
  },
  submitReview: (payload) => req('/api/reviews', { method: 'POST', body: JSON.stringify(payload) }),

  getComplaints: () => req('/api/complaints'),
  submitComplaint: (payload) => req('/api/complaints', { method: 'POST', body: JSON.stringify(payload) }),
  decideComplaint: (id, payload) =>
    req(`/api/complaints/${encodeURIComponent(id)}/decide`, {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  getSupport: (params = {}) => {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') q.set(k, String(v));
    });
    const qs = q.toString();
    return req(`/api/support${qs ? `?${qs}` : ''}`);
  },
  sendSupportChat: (payload) =>
    req('/api/support', { method: 'POST', body: JSON.stringify({ action: 'send-chat', ...payload }) }),
  askDiscussion: (payload) =>
    req('/api/support', {
      method: 'POST',
      body: JSON.stringify({ action: 'ask-discussion', ...payload })
    }),
  replyDiscussion: (payload) =>
    req('/api/support', {
      method: 'POST',
      body: JSON.stringify({ action: 'reply-discussion', ...payload })
    }),

  getCouriers: () => req('/api/couriers'),
  getStockMovements: () => req('/api/stock-movements'),
  getInternalSummary: () => req('/api/internal/summary')
};

export function formatRupiah(n) {
  return `Rp ${Number(n || 0).toLocaleString('id-ID')}`;
}

export function formatDateTime(iso) {
  if (!iso) return '-';
  return new Date(iso).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}
