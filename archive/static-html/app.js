// Shared MESGo UI Helpers
function showToast(message) {
  let toast = document.getElementById('mesgo-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'mesgo-toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
}

function copyVoucher(code) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(code).catch(() => {});
  }
  showToast(`Kode voucher ${code} berhasil disalin!`);
}

function toggleWishlist(btn) {
  btn.classList.toggle('active');
  const active = btn.classList.contains('active');
  btn.textContent = active ? '♥' : '♡';
  showToast(active ? 'Ditambahkan ke Wishlist' : 'Dihapus dari Wishlist');
}

function addToCart(name) {
  const badges = document.querySelectorAll('.cart-badge');
  badges.forEach(b => {
    const current = parseInt(b.textContent || '0', 10);
    b.textContent = String(current + 1);
  });
  showToast(`${name} ditambahkan ke keranjang!`);
}
