import React, { useEffect, useState } from 'react';
import { api, formatRp } from '../../services/api';

export function SellerProductsPage({ showToast }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Audio');
  const [price, setPrice] = useState('299000');
  const [stock, setStock] = useState('40');
  const [desc, setDesc] = useState('Garansi resmi 12 bulan, kualitas suara jernih.');
  const [discussions, setDiscussions] = useState([]);
  const [replyText, setReplyText] = useState('Halo kak Rizky, stok ready 5 unit dan siap kirim hari ini sebelum 16:00 WIB.');

  async function load() {
    const s = await api.getSupport();
    setDiscussions(s.discussions || []);
  }
  useEffect(() => { load(); }, []);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">Kelola Produk, Media &amp; Diskusi</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>Tambah produk baru, unggah foto HD/video produk, dan balas pertanyaan pembeli.</p>
        </div>
        <span className="pill pill-green">Toko Terverifikasi ✓</span>
      </div>

      <div className="split-main">
        <form
          className="card"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!name.trim()) return;
            await api.createProduct({ name, category, price: Number(price), stock: Number(stock), description: desc });
            setName('');
            showToast('Produk baru dipublikasikan ke katalog!');
          }}
        >
          <h3 style={{ marginBottom: 14, fontSize: 16 }}>Form Tambah / Edit Produk</h3>
          <div className="form-group"><label>Nama Produk</label><input className="form-control" placeholder="Mis. Headphone Studio Pro" value={name} onChange={(e) => setName(e.target.value)} required /></div>
          <div className="grid-3">
            <div className="form-group">
              <label>Kategori</label>
              <select className="form-control" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option>Audio</option><option>Gadget</option><option>Rumah Tangga</option><option>Fashion</option>
              </select>
            </div>
            <div className="form-group"><label>Harga (Rp)</label><input className="form-control" type="number" value={price} onChange={(e) => setPrice(e.target.value)} /></div>
            <div className="form-group"><label>Stok</label><input className="form-control" type="number" value={stock} onChange={(e) => setStock(e.target.value)} /></div>
          </div>
          <div className="card-sm" style={{ background: 'var(--bg)', textAlign: 'center', marginBottom: 14 }}>
            <div style={{ color: 'var(--blue)', fontWeight: 600, fontSize: 13 }}>Unggah Foto HD (JPG/PNG/WEBP) &amp; Video Produk (MP4/MOV)</div>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>3 foto terpasang • 1 video demo (02:34 HD) siap tayang</div>
          </div>
          <div className="form-group"><label>Deskripsi &amp; Spesifikasi Ringkas</label><textarea className="form-control" rows={2} value={desc} onChange={(e) => setDesc(e.target.value)} /></div>
          <button className="btn btn-primary btn-full" type="submit">Simpan &amp; Publikasikan Produk</button>
        </form>

        <div className="card">
          <h3 style={{ marginBottom: 14, fontSize: 16 }}>Diskusi Produk Pembeli</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {discussions.map((d) => (
              <div key={d.id} className="card-sm" style={{ background: 'var(--bg)' }}>
                <div style={{ fontWeight: 700, fontSize: 12 }}>{d.user} • {d.productName}</div>
                <div style={{ fontSize: 13, margin: '4px 0' }}>{d.question}</div>
                {d.reply ? (
                  <div style={{ fontSize: 12, color: 'var(--blue)', fontWeight: 600 }}>{d.reply}</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                    <span className="pill pill-orange" style={{ alignSelf: 'flex-start' }}>Menunggu balasan penjual...</span>
                    <input className="form-control" value={replyText} onChange={(e) => setReplyText(e.target.value)} />
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={async () => {
                        await api.postSupport({ type: 'reply-discussion', id: d.id, reply: replyText });
                        await load();
                        showToast('Balasan diskusi terkirim!');
                      }}
                    >
                      Kirim Balasan Diskusi
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function SellerOrdersPage({ showToast }) {
  const [orders, setOrders] = useState([]);
  async function load() {
    const d = await api.getOrders();
    setOrders(d.orders || []);
  }
  useEffect(() => { load(); }, []);

  return (
    <div>
      <h1 className="page-title">Pesanan Masuk Toko</h1>
      <p className="page-subtitle">Proses pesanan pelanggan, cetak label pengiriman, dan serahkan paket ke kurir pickup.</p>
      <div className="kpi-grid">
        <div className="kpi-card"><div className="kpi-label">Perlu Dikemas</div><div className="kpi-value" style={{ color: 'var(--orange)' }}>{orders.filter((o) => o.status === 'Diproses').length}</div></div>
        <div className="kpi-card"><div className="kpi-label">Siap Pickup Kurir</div><div className="kpi-value" style={{ color: 'var(--blue)' }}>{orders.filter((o) => o.status === 'Menunggu Pickup').length}</div></div>
        <div className="kpi-card"><div className="kpi-label">Dalam Pengiriman</div><div className="kpi-value">{orders.filter((o) => o.status === 'Dalam Pengiriman').length}</div></div>
        <div className="kpi-card"><div className="kpi-label">Pesanan Selesai</div><div className="kpi-value" style={{ color: 'var(--green)' }}>{orders.filter((o) => o.status === 'Selesai').length}</div></div>
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {orders.map((o) => (
          <div key={o.id} className="card-sm" style={{ background: 'var(--bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <div style={{ fontWeight: 700 }}>{o.id} • {o.customerName}</div>
              <div style={{ fontSize: 13 }}>{o.items.map((i) => `${i.name} (${i.qty})`).join(', ')} • Total {formatRp(o.total)}</div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>{o.courierName} • OTP: {o.pickupOtp}</div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span className="pill">{o.status}</span>
              {o.status === 'Diproses' && (
                <button
                  className="btn btn-primary btn-sm"
                  onClick={async () => {
                    await api.updateOrder({ id: o.id, status: 'Menunggu Pickup' });
                    await load();
                    showToast(`Pesanan ${o.id} siap pickup kurir!`);
                  }}
                >
                  Proses &amp; Request Pickup
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SellerPerformancePage() {
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    api.getProducts().then((d) => setProducts(d.products || []));
    api.getSupport().then((s) => setReviews(s.reviews || []));
  }, []);

  return (
    <div>
      <h1 className="page-title">Performa &amp; Ulasan Toko</h1>
      <p className="page-subtitle">Ringkasan penjualan MESGo Official, produk terlaris, dan kepuasan pelanggan.</p>
      <div className="kpi-grid">
        <div className="kpi-card"><div className="kpi-label">Pendapatan Toko (Sep)</div><div className="kpi-value" style={{ color: 'var(--blue)' }}>Rp 186 jt</div></div>
        <div className="kpi-card"><div className="kpi-label">Kecepatan Balas Chat</div><div className="kpi-value" style={{ color: 'var(--green)' }}>99,2%</div></div>
        <div className="kpi-card"><div className="kpi-label">Ketepatan Kirim</div><div className="kpi-value">98,4%</div></div>
        <div className="kpi-card"><div className="kpi-label">Tingkat Pembatalan</div><div className="kpi-value" style={{ color: 'var(--green)' }}>0,5%</div></div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginBottom: 12, fontSize: 16 }}>Produk Terlaris Toko</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {products.slice(0, 4).map((p) => (
              <div key={p.id} className="card-sm" style={{ background: 'var(--bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 700 }}>{p.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>{p.category} • {p.soldCount} unit terjual</div>
                </div>
                <span className="pill pill-green">Stok {p.stock}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <h3 style={{ marginBottom: 12, fontSize: 16 }}>Ulasan Pembeli Terbaru</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {reviews.map((r) => (
              <div key={r.id} className="card-sm" style={{ background: 'var(--bg)' }}>
                <div style={{ fontWeight: 700, fontSize: 13 }}>{r.user} • ★ {r.rating}.0</div>
                <div style={{ fontSize: 12, color: 'var(--blue)', fontWeight: 600 }}>{r.productName}</div>
                <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>{r.comment}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
