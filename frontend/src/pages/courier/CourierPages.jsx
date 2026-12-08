import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { api } from '../../services/api';

export function CourierLoginPage({ onAuth, showToast }) {
  const nav = useNavigate();
  const [partner, setPartner] = useState('SiCepat BEST');
  const [email, setEmail] = useState('kurir.sicepat@mesgo.id');

  return (
    <div className="auth-page">
      <form
        className="auth-card"
        onSubmit={async (e) => {
          e.preventDefault();
          const { user } = await api.login({ email, partner });
          onAuth(user);
          showToast(`Login Kurir (${partner}) berhasil`);
          nav('/courier');
        }}
      >
        <div className="auth-brand">
          <div className="brand-icon"><ShoppingBag size={17} /></div>
          <span>MESGo Courier</span>
        </div>
        <div style={{ textAlign: 'center', marginBottom: 10 }}>
          <span className="pill">PORTAL MITRA KURIR</span>
        </div>
        <h1 className="auth-title">Masuk ke Workspace Kurir</h1>
        <p className="auth-sub">Mitra resmi: JNE REG, J&amp;T Express, SiCepat BEST.</p>
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          {['SiCepat BEST', 'J&T Express', 'JNE REG'].map((p) => (
            <button key={p} type="button" className={`btn btn-sm ${partner === p ? 'btn-primary' : ''}`} style={{ flex: 1, fontSize: 12 }} onClick={() => setPartner(p)}>{p}</button>
          ))}
        </div>
        <div className="form-group"><label>ID Kurir / Email Mitra</label><input className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div className="form-group"><label>Kata sandi</label><input className="form-control" type="password" defaultValue="password123" /></div>
        <button className="btn btn-primary btn-full btn-lg" type="submit">Masuk ke Workspace Kurir</button>
        <p className="auth-footer"><Link to="/login">Kembali ke Login Utama</Link></p>
      </form>
    </div>
  );
}

export function CourierDashboardPage({ showToast }) {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('Semua');
  const [selected, setSelected] = useState(null);
  const [podNote, setPodNote] = useState('Paket diterima langsung oleh penerima dalam kondisi baik.');

  async function load() {
    const d = await api.getOrders();
    setOrders(d.orders || []);
    setSelected((d.orders || []).find((o) => o.status === 'Dalam Pengiriman') || d.orders[0]);
  }
  useEffect(() => { load(); }, []);

  const active = orders.filter((o) =>
    filter === 'Semua' ? o.status === 'Menunggu Pickup' || o.status === 'Dalam Pengiriman' : o.status === filter
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">Pengiriman &amp; Pembaruan Resi</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>Pantau seluruh paket aktif, konfirmasi pickup, dan unggah foto POD penerima.</p>
        </div>
        <span className="pill">Sep – Nov 2026 • {orders.length} Pengiriman</span>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card"><div className="kpi-label">Total Pengiriman</div><div className="kpi-value">{orders.length}</div></div>
        <div className="kpi-card"><div className="kpi-label">Menunggu Pickup</div><div className="kpi-value" style={{ color: 'var(--orange)' }}>{orders.filter((o) => o.status === 'Menunggu Pickup').length}</div></div>
        <div className="kpi-card"><div className="kpi-label">Dalam Pengiriman</div><div className="kpi-value" style={{ color: 'var(--blue)' }}>{orders.filter((o) => o.status === 'Dalam Pengiriman').length}</div></div>
        <div className="kpi-card"><div className="kpi-label">Berhasil Diterima</div><div className="kpi-value" style={{ color: 'var(--green)' }}>{orders.filter((o) => o.status === 'Selesai').length}</div></div>
      </div>

      <div className="split-main">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
            <h3 style={{ fontSize: 16 }}>Daftar Pengiriman Aktif</h3>
            <div style={{ display: 'flex', gap: 6 }}>
              {['Semua', 'Menunggu Pickup', 'Dalam Pengiriman'].map((f) => (
                <button key={f} className={`btn btn-sm ${filter === f ? 'btn-primary' : ''}`} onClick={() => setFilter(f)}>{f}</button>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {active.map((o) => (
              <div key={o.id} className="card-sm" style={{ background: selected?.id === o.id ? 'var(--blue-soft)' : 'var(--bg)', borderColor: selected?.id === o.id ? 'var(--blue)' : 'var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontWeight: 700 }}>{o.id} • {o.customerName}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>{o.courierName} • {o.trackingNumber}</div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span className="pill">{o.status}</span>
                  <Link to={`/courier/rute/${o.id}`} className="btn btn-sm">Rute</Link>
                  <button className="btn btn-sm" onClick={() => setSelected(o)}>Pilih</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 12, fontSize: 16 }}>Update Status &amp; Bukti (POD)</h3>
          {selected ? (
            <div>
              <div className="card-sm" style={{ background: 'var(--bg)', marginBottom: 12 }}>
                <div style={{ fontWeight: 700, color: 'var(--blue)' }}>{selected.id}</div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{selected.customerName} • {selected.customerPhone}</div>
                <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>{selected.address}</div>
              </div>
              <div className="form-group"><label>Nomor Resi</label><input className="form-control" value={selected.trackingNumber} disabled /></div>
              <div className="card-sm" style={{ background: 'var(--bg)', textAlign: 'center', marginBottom: 12 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--blue)' }}>📷 Foto Bukti Serah Terima (POD) Siap</div>
                <div style={{ fontSize: 11, color: 'var(--muted)' }}>IMG_POD_{selected.id}.JPG • GPS Terverifikasi</div>
              </div>
              <div className="form-group"><label>Catatan Kurir</label><input className="form-control" value={podNote} onChange={(e) => setPodNote(e.target.value)} /></div>
              <button
                className="btn btn-primary btn-full"
                onClick={async () => {
                  await api.updateOrder({
                    id: selected.id,
                    status: 'Selesai',
                    pod: {
                      photoName: `IMG_POD_${selected.id}.JPG`,
                      gps: '-6.2607, 106.8142',
                      receiver: selected.customerName,
                      deliveredAt: '08 Des 2026, 23:10 WIB',
                      note: podNote,
                      verified: true
                    }
                  });
                  await load();
                  showToast(`${selected.id} ditandai Selesai + POD tersimpan!`);
                }}
              >
                Simpan &amp; Tandai Diterima
              </button>
            </div>
          ) : (
            <div style={{ color: 'var(--muted)', fontSize: 13 }}>Pilih paket dari daftar di kiri.</div>
          )}
        </div>
      </div>
    </div>
  );
}

export function CourierPickupPage({ showToast }) {
  const [orders, setOrders] = useState([]);
  const [scanResi, setScanResi] = useState('');

  async function load() {
    const d = await api.getOrders('Menunggu Pickup');
    setOrders(d.orders || []);
  }
  useEffect(() => { load(); }, []);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">Antrean Pickup Gudang ({orders.length} Paket)</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>Gudang Utama MESGo Official — Jl. Kemang Raya No. 45, Jakarta Selatan</p>
        </div>
        <button
          className="btn btn-primary"
          disabled={orders.length === 0}
          onClick={async () => {
            await api.updateOrder({ action: 'pickup-all' });
            await load();
            showToast('Semua paket pickup berhasil diambil kurir!');
          }}
        >
          Konfirmasi Pickup Semua ({orders.length})
        </button>
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
        {orders.length === 0 ? (
          <div style={{ color: 'var(--muted)', fontSize: 13 }}>Semua antrean pickup sudah dijemput.</div>
        ) : (
          orders.map((o) => (
            <div key={o.id} className="card-sm" style={{ background: 'var(--bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <div style={{ fontWeight: 700 }}>{o.id} • OTP: {o.pickupOtp}</div>
                <div style={{ fontSize: 13 }}>{o.customerName} • {o.address}</div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>{o.courierName} • Resi: {o.trackingNumber}</div>
              </div>
              <button
                className="btn btn-primary btn-sm"
                onClick={async () => {
                  await api.updateOrder({ id: o.id, status: 'Dalam Pengiriman' });
                  await load();
                  showToast(`${o.id} di-pickup!`);
                }}
              >
                Scan &amp; Pickup
              </button>
            </div>
          ))
        )}
      </div>

      <form
        className="card"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!scanResi.trim()) return;
          await api.updateOrder({ trackingNumber: scanResi.trim(), status: 'Dalam Pengiriman' });
          setScanResi('');
          await load();
          showToast('Resi berhasil di-pickup!');
        }}
        style={{ display: 'flex', gap: 10 }}
      >
        <input className="form-control" placeholder="Masukkan atau scan nomor resi (mis. SCB-261025-0020)..." value={scanResi} onChange={(e) => setScanResi(e.target.value)} />
        <button className="btn btn-primary" type="submit">Proses Resi</button>
      </form>
    </div>
  );
}

export function CourierRoutePage({ showToast }) {
  const { orderId } = useParams();
  const nav = useNavigate();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    api.getOrders().then((d) => setOrder(d.orders.find((o) => o.id === orderId) || d.orders[0]));
  }, [orderId]);

  if (!order) return <div className="card">Memuat rute...</div>;

  return (
    <div>
      <div className="breadcrumb"><Link to="/courier">Pengiriman Aktif</Link> / <span>Rute {order.id}</span></div>
      <h1 className="page-title">Pelacakan &amp; Rute — {order.id}</h1>
      <p className="page-subtitle">{order.courierName} • Resi: {order.trackingNumber}</p>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginBottom: 12, fontSize: 16 }}>Timeline Perjalanan Paket</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
            <div style={{ color: 'var(--blue)', fontWeight: 700 }}>● Sedang diantar ke alamat penerima</div>
            <div>✓ Tiba di Gudang Sortir Tujuan</div>
            <div>✓ Di-pickup oleh kurir dari Gudang MESGo Official</div>
          </div>
        </div>
        <div className="card">
          <h3 style={{ marginBottom: 10, fontSize: 16 }}>Informasi Penerima</h3>
          <div style={{ fontWeight: 700 }}>{order.customerName} • {order.customerPhone}</div>
          <div style={{ fontSize: 13, color: 'var(--muted)', margin: '6px 0 14px' }}>{order.address}</div>
          <button
            className="btn btn-primary btn-full"
            onClick={async () => {
              await api.updateOrder({
                id: order.id,
                status: 'Selesai',
                pod: {
                  photoName: `IMG_POD_${order.id}.JPG`,
                  gps: '-6.2607, 106.8142',
                  receiver: order.customerName,
                  deliveredAt: '08 Des 2026, 23:12 WIB',
                  note: 'Diterima langsung oleh penerima.',
                  verified: true
                }
              });
              showToast('Paket dikonfirmasi Diterima + POD!');
              nav('/courier/riwayat');
            }}
          >
            Konfirmasi Paket Diterima + POD
          </button>
        </div>
      </div>
    </div>
  );
}

export function CourierHistoryPage() {
  const [orders, setOrders] = useState([]);
  const [previewOrder, setPreviewOrder] = useState(null);

  useEffect(() => {
    api.getOrders().then((d) => setOrders((d.orders || []).filter((o) => o.pod || o.status === 'Selesai' || o.status === 'Komplain')));
  }, []);

  return (
    <div>
      <h1 className="page-title">Riwayat Terkirim &amp; Bukti Serah Terima (POD)</h1>
      <p className="page-subtitle">Arsip pengiriman selesai beserta dokumentasi foto penerimaan paket.</p>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {orders.map((o) => (
          <div key={o.id} className="card-sm" style={{ background: 'var(--bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <div style={{ fontWeight: 700 }}>{o.id} • {o.customerName}</div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>{o.courierName} • {o.trackingNumber}</div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span className={`pill ${o.status === 'Komplain' ? 'pill-red' : 'pill-green'}`}>
                {o.status === 'Komplain' ? 'Diterima (Ada Komplain)' : 'Foto POD Terverifikasi'}
              </span>
              <button className="btn btn-sm" onClick={() => setPreviewOrder(o)}>Lihat Foto POD</button>
            </div>
          </div>
        ))}
      </div>

      {previewOrder && (
        <div className="modal-backdrop" onClick={() => setPreviewOrder(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ fontSize: 16 }}>Preview Bukti Foto POD — {previewOrder.id}</h3>
              <span className="pill pill-green">Terverifikasi ✓</span>
            </div>
            <div className="card-sm" style={{ background: 'var(--bg)', textAlign: 'center', padding: 28, marginBottom: 14 }}>
              <span className="pill" style={{ marginBottom: 8 }}>{previewOrder.pod?.photoName || `IMG_POD_${previewOrder.id}.JPG`}</span>
              <div style={{ fontWeight: 700 }}>[ Foto Bukti Paket Diterima di Alamat Tujuan ]</div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>
                {previewOrder.pod?.deliveredAt || previewOrder.date} • GPS: {previewOrder.pod?.gps || '-6.2607, 106.8142'}
              </div>
            </div>
            <div style={{ fontSize: 13, marginBottom: 14 }}>
              <div><b>Penerima:</b> {previewOrder.pod?.receiver || previewOrder.customerName}</div>
              <div><b>Alamat:</b> {previewOrder.address}</div>
              <div><b>Catatan:</b> {previewOrder.pod?.note || 'Paket diterima dalam kondisi baik.'}</div>
            </div>
            <button className="btn btn-primary btn-full" onClick={() => setPreviewOrder(null)}>← Kembali ke Riwayat POD</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function CourierProfilePage() {
  return (
    <div>
      <h1 className="page-title">Profil &amp; Pengaturan Kurir</h1>
      <p className="page-subtitle">Kelola identitas kurir mitra, kendaraan operasional, dan wilayah tugas.</p>
      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginBottom: 8 }}>Budi Santoso</h3>
          <div style={{ fontSize: 13, color: 'var(--blue)', fontWeight: 600, marginBottom: 8 }}>ID: KUR-SCB-0412 • SiCepat BEST</div>
          <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 12 }}>Armada: Motor Operasional • B 4821 KRG • Jakarta Selatan</div>
          <span className="pill pill-green">SIM &amp; STNK Terverifikasi ✓</span>
        </div>
        <div className="card">
          <h3 style={{ marginBottom: 12 }}>Performa Pengiriman</h3>
          <div style={{ fontSize: 13, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div>Ketepatan Waktu Antar: <b>98,4% SLA Terpenuhi</b></div>
            <div>Total Paket Terkirim: <b>21 Paket</b></div>
            <div>Rating Penerima: <b>4,9 / 5,0 (19 ulasan)</b></div>
          </div>
        </div>
      </div>
    </div>
  );
}
