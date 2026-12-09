import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Package, Plus, Send, ShoppingBag, Trash2, Upload } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { WorkspaceLayout } from '../../layouts/Shells';
import { api, formatDateTime, formatRupiah } from '../../services/api';

export function SellerDashboardPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [pRes, oRes] = await Promise.all([api.getProducts({ mine: 1 }), api.getOrders()]);
      setProducts(pRes.products || []);
      setOrders(oRes.orders || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleReady = async (orderId) => {
    setMsg('');
    try {
      await api.markOrderReady(orderId);
      setMsg(`Pesanan ${orderId} ditandai siap pickup & kode resi/OTP diterbitkan.`);
      loadData();
    } catch (err) {
      setMsg(err.message);
    }
  };

  const toPackOrders = orders.filter((o) => o.status === 'Diproses');
  const paidRevenue = orders
    .filter((o) => !['Menunggu bayar', 'Dibatalkan'].includes(o.status))
    .reduce((acc, o) => acc + (o.subtotal || 0), 0);

  return (
    <WorkspaceLayout
      title={`Dashboard ${user?.storeName || 'Toko Penjual'}`}
      subtitle="Pantau produk toko, pesanan masuk terbayar, dan serah terima gudang."
      actions={
        <Link to="/seller/produk" className="btn btn-primary btn-sm">
          <Plus size={15} /> Kelola Produk
        </Link>
      }
    >
      {msg && (
        <div className="card" style={{ padding: 12, marginBottom: 14, background: '#EFF6FF', color: '#1D4ED8' }}>
          {msg}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14, marginBottom: 22 }}>
        <div className="card" style={{ padding: 18 }}>
          <div className="muted" style={{ fontSize: 12.5 }}>Omzet Toko Terbayar</div>
          <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>{formatRupiah(paidRevenue)}</div>
        </div>
        <div className="card" style={{ padding: 18 }}>
          <div className="muted" style={{ fontSize: 12.5 }}>Perlu Dikemas (Diproses)</div>
          <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>{toPackOrders.length}</div>
        </div>
        <div className="card" style={{ padding: 18 }}>
          <div className="muted" style={{ fontSize: 12.5 }}>Total Pesanan Toko</div>
          <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>{orders.length}</div>
        </div>
        <div className="card" style={{ padding: 18 }}>
          <div className="muted" style={{ fontSize: 12.5 }}>Jumlah Produk Toko</div>
          <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>{products.length}</div>
        </div>
      </div>

      <div className="card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>Antrean Pesanan Siap Kemas</h3>
          <Link to="/seller/pesanan" style={{ fontSize: 13, fontWeight: 700, color: '#2563EB' }}>
            Lihat Semua Pesanan →
          </Link>
        </div>

        {loading ? (
          <div className="muted">Memuat data toko...</div>
        ) : toPackOrders.length === 0 ? (
          <div className="muted">Semua pesanan berstatus Diproses sudah dikemas.</div>
        ) : (
          <div style={{ display: 'grid', gap: 10 }}>
            {toPackOrders.map((ord) => (
              <div
                key={ord.id}
                style={{
                  border: '1px solid #E2E8F0',
                  borderRadius: 12,
                  padding: 14,
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12
                }}
              >
                <div>
                  <strong>{ord.id}</strong> • {ord.buyerName}
                  <div className="muted" style={{ fontSize: 12.5 }}>
                    {ord.items.map((it) => `${it.name} (${it.qty})`).join(', ')} • {formatRupiah(ord.subtotal)}
                  </div>
                </div>
                <button type="button" onClick={() => handleReady(ord.id)} className="btn btn-primary btn-sm">
                  Kemas &amp; Siap Pickup
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </WorkspaceLayout>
  );
}

export function SellerProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    name: '',
    category: 'Audio',
    sku: '',
    price: 399000,
    originalPrice: 449000,
    stock: 20,
    status: 'Aktif',
    description: '',
    colorsText: 'Hitam, Putih',
    image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80'
  });

  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await api.getProducts({ mine: 1 });
      setProducts(res.products || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleUploadImage = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const up = await api.uploadFile(file, 'product');
      setForm((prev) => ({ ...prev, image: up.url }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const openCreate = () => {
    setEditingId(null);
    setForm({
      name: '',
      category: 'Audio',
      sku: `MG-NEW-${String(Math.floor(100 + Math.random() * 899))}`,
      price: 399000,
      originalPrice: 449000,
      stock: 20,
      status: 'Aktif',
      description: '',
      colorsText: 'Hitam, Putih',
      image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80'
    });
    setShowForm(true);
  };

  const openEdit = (p) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      category: p.category,
      sku: p.sku,
      price: p.price,
      originalPrice: p.originalPrice || p.price,
      stock: p.stock,
      status: p.status,
      description: p.description,
      colorsText: Array.isArray(p.colors) ? p.colors.join(', ') : 'Default',
      image: p.image
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const colors = form.colorsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      if (editingId) {
        await api.updateProduct(editingId, {
          name: form.name,
          category: form.category,
          price: Number(form.price),
          originalPrice: Number(form.originalPrice),
          stock: Number(form.stock),
          status: form.status,
          description: form.description,
          colors: colors.length ? colors : ['Default'],
          image: form.image
        });
      } else {
        await api.createProduct({
          name: form.name,
          category: form.category,
          sku: form.sku,
          price: Number(form.price),
          originalPrice: Number(form.originalPrice),
          stock: Number(form.stock),
          status: form.status,
          description: form.description,
          colors: colors.length ? colors : ['Default'],
          image: form.image
        });
      }
      setShowForm(false);
      loadProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    await api.deleteProduct(id);
    loadProducts();
  };

  return (
    <WorkspaceLayout
      title="Daftar Produk Toko"
      subtitle="Hanya produk milik toko Anda yang dapat dikelola di sini."
      actions={
        <button type="button" onClick={openCreate} className="btn btn-primary btn-sm">
          <Plus size={15} /> Tambah Produk
        </button>
      }
    >
      {error && (
        <div className="card" style={{ padding: 12, marginBottom: 14, background: '#FEF2F2', color: '#B91C1C' }}>
          {error}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="card" style={{ padding: 20, marginBottom: 20, display: 'grid', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>
              {editingId ? 'Ubah Produk' : 'Tambah Produk Baru'}
            </h3>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowForm(false)}>
              Tutup
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
            <input
              className="input-soft"
              placeholder="Nama Produk"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <input
              className="input-soft"
              placeholder="SKU"
              value={form.sku}
              disabled={Boolean(editingId)}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              required
            />
            <select
              className="input-soft"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              <option value="Audio">Audio</option>
              <option value="Wearables">Wearables</option>
              <option value="Periferal">Periferal</option>
              <option value="Aksesori">Aksesori</option>
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 10 }}>
            <input
              type="number"
              className="input-soft"
              placeholder="Harga Jual"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              required
            />
            <input
              type="number"
              className="input-soft"
              placeholder="Harga Coret"
              value={form.originalPrice}
              onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
            />
            <input
              type="number"
              className="input-soft"
              placeholder="Stok"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              required
            />
            <select
              className="input-soft"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="Aktif">Aktif</option>
              <option value="Draft">Draft</option>
              <option value="Nonaktif">Nonaktif</option>
            </select>
          </div>

          <textarea
            rows={2}
            className="input-soft"
            style={{ height: 'auto', padding: 10 }}
            placeholder="Deskripsi produk..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, alignItems: 'center' }}>
            <input
              className="input-soft"
              placeholder="URL Gambar Produk"
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              required
            />
            <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer', justifySelf: 'start' }}>
              <Upload size={14} /> {uploading ? 'Mengunggah...' : 'Upload Foto Produk'}
              <input
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => handleUploadImage(e.target.files?.[0])}
              />
            </label>
          </div>

          <button type="submit" className="btn btn-primary" style={{ justifySelf: 'start' }}>
            Simpan Produk
          </button>
        </form>
      )}

      <div className="card" style={{ padding: 20 }}>
        {loading ? (
          <div className="muted">Memuat produk...</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #E2E8F0', textAlign: 'left', color: '#64748B' }}>
                  <th style={{ padding: '10px 8px' }}>Produk</th>
                  <th style={{ padding: '10px 8px' }}>SKU</th>
                  <th style={{ padding: '10px 8px' }}>Harga</th>
                  <th style={{ padding: '10px 8px' }}>Stok</th>
                  <th style={{ padding: '10px 8px' }}>Status</th>
                  <th style={{ padding: '10px 8px' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '10px 8px', display: 'flex', alignItems: 'center', gap: 10 }}>
                      <img src={p.image} alt={p.name} style={{ width: 42, height: 42, objectFit: 'cover', borderRadius: 8 }} />
                      <div>
                        <strong>{p.name}</strong>
                        <div className="muted" style={{ fontSize: 11.5 }}>{p.category}</div>
                      </div>
                    </td>
                    <td style={{ padding: '10px 8px' }}>{p.sku}</td>
                    <td style={{ padding: '10px 8px', fontWeight: 700 }}>{formatRupiah(p.price)}</td>
                    <td style={{ padding: '10px 8px' }}>{p.stock}</td>
                    <td style={{ padding: '10px 8px' }}>
                      <span className={`pill ${p.status === 'Aktif' ? 'pill-green' : p.status === 'Stok Menipis' ? 'pill-amber' : 'pill-red'}`}>
                        {p.status}
                      </span>
                    </td>
                    <td style={{ padding: '10px 8px' }}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => openEdit(p)}>Edit</button>
                        <button type="button" className="icon-btn" onClick={() => handleDelete(p.id)} aria-label="Hapus">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </WorkspaceLayout>
  );
}

export function SellerDiscussionsPage() {
  const [discussions, setDiscussions] = useState([]);
  const [replies, setReplies] = useState({});
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const loadDiscussions = async () => {
    setLoading(true);
    try {
      const res = await api.getSupport({ type: 'seller-discussions' });
      setDiscussions(res.discussions || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDiscussions();
  }, []);

  const handleReply = async (discId) => {
    const answer = (replies[discId] || '').trim();
    if (!answer) return;
    await api.replyDiscussion({ discussionId: discId, answer });
    setMsg('Jawaban berhasil dikirim ke halaman produk.');
    setReplies((prev) => ({ ...prev, [discId]: '' }));
    loadDiscussions();
  };

  return (
    <WorkspaceLayout title="Diskusi Produk Pembeli" subtitle="Balas pertanyaan pembeli khusus untuk produk toko Anda.">
      {msg && (
        <div className="card" style={{ padding: 12, marginBottom: 14, background: '#ECFDF5', color: '#065F46' }}>
          {msg}
        </div>
      )}

      {loading ? (
        <div className="card" style={{ padding: 24 }}>Memuat diskusi produk...</div>
      ) : discussions.length === 0 ? (
        <div className="card" style={{ padding: 28, textAlign: 'center' }}>
          <MessageSquare size={28} color="#94A3B8" style={{ marginBottom: 6 }} />
          <p className="muted" style={{ margin: 0 }}>Belum ada pertanyaan pembeli pada produk Anda.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 14 }}>
          {discussions.map((d) => (
            <div key={d.id} className="card" style={{ padding: 18 }}>
              <div className="muted" style={{ fontSize: 12, marginBottom: 4 }}>
                Produk: <strong>{d.productName}</strong> • Oleh {d.authorName}
              </div>
              <div style={{ fontWeight: 700, marginBottom: 10 }}>{d.question}</div>

              {d.answer ? (
                <div style={{ background: '#EFF6FF', borderRadius: 10, padding: 12, fontSize: 13.5 }}>
                  <strong style={{ color: '#2563EB' }}>Jawaban Anda:</strong> {d.answer}
                </div>
              ) : (
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    className="input-soft"
                    value={replies[d.id] || ''}
                    onChange={(e) => setReplies({ ...replies, [d.id]: e.target.value })}
                    placeholder="Tulis jawaban resmi penjual..."
                  />
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => handleReply(d.id)}>
                    <Send size={14} /> Balas
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </WorkspaceLayout>
  );
}

export function SellerOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await api.getOrders();
      setOrders(res.orders || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleReady = async (id) => {
    setMsg('');
    try {
      const res = await api.markOrderReady(id);
      setMsg(
        `Pesanan ${id} siap pickup! Resi: ${res.order.trackingNumber} | OTP Serah Terima Gudang: ${res.order.pickupOtp}`
      );
      loadOrders();
    } catch (err) {
      setMsg(err.message);
    }
  };

  return (
    <WorkspaceLayout title="Pesanan Toko" subtitle="Kemas pesanan berstatus Diproses agar diteruskan ke Gudang & Kurir.">
      {msg && (
        <div className="card" style={{ padding: 12, marginBottom: 14, background: '#EFF6FF', color: '#1D4ED8' }}>
          {msg}
        </div>
      )}

      {loading ? (
        <div className="card" style={{ padding: 24 }}>Memuat pesanan...</div>
      ) : (
        <div style={{ display: 'grid', gap: 12 }}>
          {orders.map((ord) => (
            <div key={ord.id} className="card" style={{ padding: 18 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10, marginBottom: 10 }}>
                <div>
                  <strong style={{ fontSize: 15 }}>{ord.id}</strong> • {ord.buyerName}
                  <div className="muted" style={{ fontSize: 12 }}>{formatDateTime(ord.createdAt)}</div>
                </div>
                <span className="pill pill-blue">{ord.status}</span>
              </div>

              <div style={{ fontSize: 13.5, marginBottom: 10 }}>
                {ord.items.map((it) => `${it.name} (${it.variant}) × ${it.qty}`).join(', ')} —{' '}
                <strong>{formatRupiah(ord.subtotal)}</strong>
              </div>

              {ord.trackingNumber && (
                <div className="muted" style={{ fontSize: 12.5, marginBottom: 10 }}>
                  Resi: <strong>{ord.trackingNumber}</strong>
                  {ord.pickupOtp ? ` • OTP Pickup: ${ord.pickupOtp}` : ''}
                  {ord.courierName ? ` • Kurir: ${ord.courierName}` : ''}
                </div>
              )}

              {ord.status === 'Diproses' && (
                <button type="button" className="btn btn-primary btn-sm" onClick={() => handleReady(ord.id)}>
                  <ShoppingBag size={14} /> Kemas &amp; Siap Pickup
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </WorkspaceLayout>
  );
}
