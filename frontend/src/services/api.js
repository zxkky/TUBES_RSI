export const formatRp = (n) => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;

async function req(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

export const api = {
  health: () => req('/api/health'),
  login: (payload) => req('/api/auth', { method: 'POST', body: JSON.stringify({ action: 'login', ...payload }) }),
  register: (payload) => req('/api/auth', { method: 'POST', body: JSON.stringify({ action: 'register', ...payload }) }),
  resetPassword: (payload) => req('/api/auth', { method: 'POST', body: JSON.stringify({ action: 'reset-password', ...payload }) }),
  updateUser: (payload) => req('/api/auth', { method: 'PATCH', body: JSON.stringify(payload) }),
  getUsers: () => req('/api/auth'),
  getProducts: (params = '') => req(`/api/products${params ? `?${params}` : ''}`),
  createProduct: (payload) => req('/api/products', { method: 'POST', body: JSON.stringify(payload) }),
  updateProduct: (payload) => req('/api/products', { method: 'PATCH', body: JSON.stringify(payload) }),
  getCart: () => req('/api/cart'),
  addToCart: (payload) => req('/api/cart', { method: 'POST', body: JSON.stringify(payload) }),
  updateCart: (payload) => req('/api/cart', { method: 'PATCH', body: JSON.stringify(payload) }),
  removeCart: (id) => req(`/api/cart${id ? `?id=${id}` : ''}`, { method: 'DELETE' }),
  getWishlist: () => req('/api/wishlist'),
  toggleWishlist: (productId) => req('/api/wishlist', { method: 'POST', body: JSON.stringify({ productId }) }),
  getVouchers: () => req('/api/vouchers'),
  saveVoucher: (payload) => req('/api/vouchers', { method: 'POST', body: JSON.stringify(payload) }),
  getAddresses: () => req('/api/addresses'),
  addAddress: (payload) => req('/api/addresses', { method: 'POST', body: JSON.stringify(payload) }),
  updateAddress: (payload) => req('/api/addresses', { method: 'PATCH', body: JSON.stringify(payload) }),
  getOrders: (status = '') => req(`/api/orders${status ? `?status=${encodeURIComponent(status)}` : ''}`),
  createOrder: (payload) => req('/api/orders', { method: 'POST', body: JSON.stringify(payload) }),
  updateOrder: (payload) => req('/api/orders', { method: 'PATCH', body: JSON.stringify(payload) }),
  getSupport: () => req('/api/support'),
  postSupport: (payload) => req('/api/support', { method: 'POST', body: JSON.stringify(payload) }),
  getInternalSummary: () => req('/api/internal/summary')
};
