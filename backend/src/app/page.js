export default function ApiHome() {
  return (
    <main style={{ maxWidth: 680, margin: '64px auto', padding: 32, background: '#fff', borderRadius: 16, border: '1px solid #E2E8F0' }}>
      <h1 style={{ margin: '0 0 8px', fontSize: 24 }}>MESGo Backend API (Next.js)</h1>
      <p style={{ color: '#64748B', margin: '0 0 20px' }}>
        Server API aktif di port <strong>3001</strong>. Frontend Vite berjalan di <strong>http://localhost:5173</strong>.
      </p>
      <ul style={{ lineHeight: 1.8, color: '#0F1729' }}>
        <li><code>GET /api/health</code></li>
        <li><code>POST /api/auth/login</code> &amp; <code>/api/auth/register</code></li>
        <li><code>GET/POST/PATCH /api/products</code></li>
        <li><code>GET/POST/PATCH/DELETE /api/cart</code> &amp; <code>/api/wishlist</code></li>
        <li><code>GET/POST /api/vouchers</code> &amp; <code>/api/addresses</code></li>
        <li><code>GET/POST/PATCH /api/orders</code></li>
        <li><code>GET/POST/PATCH /api/support</code> (Live Chat, Diskusi, Komplain, Ulasan)</li>
        <li><code>GET /api/internal/summary</code></li>
      </ul>
    </main>
  );
}
