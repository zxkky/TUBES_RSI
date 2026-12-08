import React, { useEffect, useState } from 'react';
import { api, formatRp } from '../../services/api';

export function InternalSummaryPage({ showToast }) {
  const [data, setData] = useState(null);
  useEffect(() => {
    api.getInternalSummary().then(setData);
  }, []);
  if (!data) return <div className="card">Memuat Executive Summary...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">Executive Summary</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>Ringkasan performa bisnis untuk keputusan yang lebih terarah.</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="pill pill-muted">📅 1–30 September 2026</span>
          <button className="btn btn-outline btn-sm" onClick={() => showToast?.('Laporan PDF berhasil diekspor!')}>📥 Ekspor laporan</button>
          <span className="pill">MESGo Operations</span>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label"><span>Omzet September</span><span>📈</span></div>
          <div className="kpi-value">Rp 186 jt</div>
          <div className="kpi-delta">↑ 8,1% dari Agustus</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label"><span>Transaksi berhasil</span><span>🧾</span></div>
          <div className="kpi-value">{data.kpis.transactions}</div>
          <div className="kpi-delta">↑ 9,1% dari 550 transaksi</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label"><span>Pengguna terdaftar</span><span>👥</span></div>
          <div className="kpi-value">{data.kpis.users}</div>
          <div className="kpi-delta">+240 pengguna bulan ini</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label"><span>Rata-rata transaksi</span><span>📋</span></div>
          <div className="kpi-value">{formatRp(data.kpis.avgOrder)}</div>
          <div className="kpi-delta">186 juta ÷ 600 transaksi</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 330px', gap: 20, marginBottom: 20 }} className="split-main">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <b style={{ fontSize: 14 }}>Omzet bulanan</b>
            <span style={{ fontSize: 12, color: 'var(--blue)', fontWeight: 600 }}>2026 • Jan–Sep | Sep: Rp 186 jt</span>
          </div>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 14 }}>Sumbu Y: juta rupiah • Sumbu X: bulan</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 150, paddingTop: 12 }}>
            {data.monthlyRevenue.map((b) => (
              <div key={b.m} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: b.m === 'Sep' ? 'var(--blue)' : 'var(--muted)' }}>{b.v}</span>
                <div
                  style={{
                    width: '100%',
                    height: Math.round((b.v / 190) * 115),
                    background: b.m === 'Sep' ? 'var(--blue)' : 'var(--blue-soft)',
                    borderRadius: '4px 4px 0 0'
                  }}
                />
                <span style={{ fontSize: 12, color: b.m === 'Sep' ? 'var(--blue)' : 'var(--muted)', fontWeight: b.m === 'Sep' ? 600 : 400 }}>{b.m}</span>
              </div>
            ))}
          </div>
          <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 12 }}>Total Jan–Sep: Rp 1.246 miliar • Omzet sebelum diskon</p>
        </div>

        <div className="card">
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 14 }}>Produk best-seller <span style={{ fontWeight: 400, color: 'var(--muted)', fontSize: 12 }}>— unit terjual</span></div>
          {[
            { name: 'Mug Keramik Minimalis', cat: 'Rumah Tangga', qty: 360, pct: 100 },
            { name: 'Earbuds Pro 2', cat: 'Audio', qty: 60, pct: 17 },
            { name: 'Smart Watch Series 8', cat: 'Gadget', qty: 18, pct: 5 }
          ].map((b) => (
            <div key={b.name} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{b.name}</div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>{b.cat}</div>
              </div>
              <div style={{ width: 90, height: 8, borderRadius: 4, background: 'var(--blue-soft)', overflow: 'hidden' }}>
                <div style={{ width: `${b.pct}%`, height: '100%', background: 'var(--blue)', borderRadius: 4 }} />
              </div>
              <b style={{ fontSize: 13, minWidth: 32, textAlign: 'right' }}>{b.qty}</b>
            </div>
          ))}
          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 10 }}>Produk lainnya: 162 unit</div>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div><b style={{ fontSize: 14 }}>Ringkasan hasil query</b> <span style={{ fontSize: 12, color: 'var(--muted)' }}>— Agregasi kategori × Status: transaksi berhasil</span></div>
          <span className="pill">01 Sep – 30 Sep 2026</span>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Kategori</th><th>Transaksi / unit</th><th>Omzet bruto</th><th>Kontribusi</th></tr></thead>
            <tbody>
              {data.categories.map((c) => (
                <tr key={c.name}>
                  <td><b>{c.name}</b></td>
                  <td>{c.units}</td>
                  <td>{formatRp(c.revenue)}</td>
                  <td style={{ color: 'var(--blue)', fontWeight: 600 }}>{c.share}</td>
                </tr>
              ))}
              <tr style={{ borderTop: '2px solid var(--border)', fontWeight: 700 }}>
                <td>TOTAL</td><td>600</td><td>Rp 186.000.000</td><td>100,00%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function InternalMarketingPage({ showToast }) {
  const [vouchers, setVouchers] = useState([]);
  const [code, setCode] = useState('');
  const [value, setValue] = useState('30000');

  async function load() {
    const d = await api.getVouchers();
    setVouchers(d.vouchers || []);
  }
  useEffect(() => { load(); }, []);

  return (
    <div>
      <h1 className="page-title">Marketing &amp; Pemasaran</h1>
      <p className="page-subtitle">Kelola voucher promo dan materi promosi dalam satu workspace.</p>
      <div className="split-main">
        <div className="card">
          <h3 style={{ marginBottom: 12, fontSize: 16 }}>Daftar Voucher Promo</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Kode</th><th>Judul</th><th>Potongan</th><th>Kuota</th><th>Status</th></tr></thead>
              <tbody>
                {vouchers.map((v) => (
                  <tr key={v.code}>
                    <td><span className="pill">{v.code}</span></td>
                    <td>{v.title}</td>
                    <td>{v.type === 'percent' ? `${v.value}%` : formatRp(v.value)}</td>
                    <td>{v.used} / {v.quota}</td>
                    <td><span className="pill pill-green">{v.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <form
          className="card"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!code.trim()) return;
            await api.saveVoucher({ code, title: 'Promo Campaign', value: Number(value), description: `Potongan ${formatRp(value)}` });
            setCode('');
            await load();
            showToast(`Voucher ${code.toUpperCase()} disimpan!`);
          }}
        >
          <h3 style={{ marginBottom: 12, fontSize: 16 }}>Buat / Edit Voucher</h3>
          <div className="form-group"><label>Kode voucher</label><input className="form-control" placeholder="PROMO30" value={code} onChange={(e) => setCode(e.target.value)} required /></div>
          <div className="form-group"><label>Nilai potongan (Rp)</label><input className="form-control" type="number" value={value} onChange={(e) => setValue(e.target.value)} required /></div>
          <button className="btn btn-primary btn-full" type="submit">Simpan voucher</button>
        </form>
      </div>
    </div>
  );
}

export function InternalWarehousePage({ showToast }) {
  const [products, setProducts] = useState([]);
  async function load() {
    const d = await api.getProducts();
    setProducts(d.products || []);
  }
  useEffect(() => { load(); }, []);

  const low = products.filter((p) => p.stock <= p.restockThreshold);

  return (
    <div>
      <h1 className="page-title">Gudang / Inventory</h1>
      <p className="page-subtitle">Kendalikan stok SKU, rak penyimpanan, dan restock alert.</p>
      {low.length > 0 && (
        <div className="card-sm" style={{ background: 'var(--orange-soft)', borderColor: 'var(--orange)', marginBottom: 18 }}>
          <b style={{ color: 'var(--orange)' }}>⚠ Restock Alert ({low.length} SKU):</b>{' '}
          {low.map((l) => `${l.name} (sisa ${l.stock})`).join(' • ')}
        </div>
      )}
      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>SKU</th><th>Produk</th><th>Kategori</th><th>Rak</th><th>Stok</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>
              {products.map((p) => {
                const isLow = p.stock <= p.restockThreshold;
                return (
                  <tr key={p.id}>
                    <td><code>{p.sku}</code></td>
                    <td><b>{p.name}</b></td>
                    <td>{p.category}</td>
                    <td>{p.rack || 'A-01'}</td>
                    <td><b>{p.stock}</b></td>
                    <td><span className={`pill ${isLow ? 'pill-red' : 'pill-green'}`}>{isLow ? 'Hampir habis' : 'Aman'}</span></td>
                    <td>
                      <button
                        className="btn btn-sm"
                        onClick={async () => {
                          await api.updateProduct({ id: p.id, stock: p.stock + 20 });
                          await load();
                          showToast(`Stok ${p.name} +20 unit`);
                        }}
                      >
                        +20 Stok
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function InternalCourierAssignPage({ showToast }) {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [courierId, setCourierId] = useState('KUR-SCB-0412');

  async function load() {
    const d = await api.getOrders();
    setOrders(d.orders || []);
    setSelectedOrder((d.orders || []).find((o) => o.status === 'Diproses') || d.orders[0]);
  }
  useEffect(() => { load(); }, []);

  return (
    <div>
      <h1 className="page-title">Penugasan &amp; Serah Terima Kurir</h1>
      <p className="page-subtitle">Pilih kurir pengambil paket dan pantau petugas kurir yang menjemput pesanan dari gudang.</p>

      <div className="split-main">
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h3 style={{ marginBottom: 6, fontSize: 16 }}>Status Penugasan Kurir per Pesanan</h3>
          {orders.map((o) => (
            <div key={o.id} className="card-sm" style={{ background: selectedOrder?.id === o.id ? 'var(--blue-soft)' : 'var(--bg)', borderColor: selectedOrder?.id === o.id ? 'var(--blue)' : 'var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontWeight: 700 }}>{o.id} • {o.customerName}</div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>{o.courierName} • OTP: {o.pickupOtp} • Kurir: {o.assignedCourierId || 'Belum ditugaskan'}</div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className="pill">{o.status}</span>
                <button className="btn btn-sm" onClick={() => setSelectedOrder(o)}>Pilih</button>
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 12, fontSize: 16 }}>Pilih Kurir Pengambil Barang</h3>
          {selectedOrder && (
            <div className="card-sm" style={{ background: 'var(--bg)', marginBottom: 14 }}>
              <div style={{ fontWeight: 700, color: 'var(--blue)' }}>{selectedOrder.id}</div>
              <div style={{ fontSize: 12 }}>{selectedOrder.customerName} • {selectedOrder.address}</div>
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
            {[
              { id: 'KUR-SCB-0412', name: 'Budi Santoso • SiCepat BEST', meta: '1,2 km dari gudang • Rating 4,9' },
              { id: 'KUR-JNT-0219', name: 'Andi Wijaya • J&T Express', meta: '2,4 km dari gudang • Rating 4,8' },
              { id: 'KUR-JNE-0108', name: 'Rizki Maulana • JNE REG', meta: '3,1 km dari gudang • Rating 4,9' }
            ].map((c) => (
              <label key={c.id} className="card-sm" style={{ cursor: 'pointer', borderColor: courierId === c.id ? 'var(--blue)' : 'var(--border)', background: courierId === c.id ? 'var(--blue-soft)' : '#fff' }}>
                <input type="radio" checked={courierId === c.id} onChange={() => setCourierId(c.id)} style={{ marginRight: 8 }} />
                <b style={{ fontSize: 13 }}>{c.name}</b>
                <div style={{ fontSize: 11, color: 'var(--muted)', marginLeft: 20 }}>{c.meta}</div>
              </label>
            ))}
          </div>
          <button
            className="btn btn-primary btn-full"
            onClick={async () => {
              if (!selectedOrder) return;
              await api.updateOrder({ id: selectedOrder.id, assignedCourierId: courierId, status: 'Menunggu Pickup' });
              await load();
              showToast(`Kurir ${courierId} ditugaskan untuk ${selectedOrder.id}`);
            }}
          >
            Tugaskan Kurir &amp; Kirim Notifikasi Pickup
          </button>
        </div>
      </div>
    </div>
  );
}

export function InternalFinancePage() {
  const [data, setData] = useState(null);
  useEffect(() => { api.getInternalSummary().then(setData); }, []);
  if (!data) return <div className="card">Memuat data keuangan...</div>;

  return (
    <div>
      <h1 className="page-title">Keuangan / Financial</h1>
      <p className="page-subtitle">Rekonsiliasi transaksi, dana ditahan (holding balance), payout, dan refund.</p>
      <div className="kpi-grid">
        <div className="kpi-card"><div className="kpi-label">Transaksi Masuk</div><div className="kpi-value" style={{ color: 'var(--blue)' }}>Rp 183 jt</div></div>
        <div className="kpi-card"><div className="kpi-label">Dana Ditahan (Holding)</div><div className="kpi-value" style={{ color: 'var(--orange)' }}>{formatRp(data.kpis.holdingBalance)}</div></div>
        <div className="kpi-card"><div className="kpi-label">Payout Selesai</div><div className="kpi-value" style={{ color: 'var(--green)' }}>{formatRp(data.kpis.payoutDone)}</div></div>
        <div className="kpi-card"><div className="kpi-label">Refund Diproses</div><div className="kpi-value">{formatRp(data.kpis.refundDone)}</div></div>
      </div>
      <div className="card">
        <h3 style={{ marginBottom: 12, fontSize: 16 }}>Mutasi &amp; Rekonsiliasi (Tujuan Payout: BCA •••• 8210 • MESGo Official)</h3>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>ID / Tanggal</th><th>Referensi</th><th>Jenis</th><th>Nominal</th><th>Status</th></tr></thead>
            <tbody>
              <tr><td>FIN-0930-0600 • 30 Sep 2026</td><td>TK-260930-0600</td><td>Pembayaran</td><td style={{ color: 'var(--green)', fontWeight: 700 }}>+ Rp 1.445.000</td><td><span className="pill pill-green">Berhasil</span></td></tr>
              <tr><td>PO-0930-02 • 30 Sep 2026</td><td>Batch September 2</td><td>Payout</td><td>− Rp 60.000.000</td><td><span className="pill pill-green">Selesai</span></td></tr>
              <tr><td>HD-0926-08 • 26 Sep 2026</td><td>TK-260926-0548</td><td>Dana ditahan</td><td>Rp 3.518.000</td><td><span className="pill pill-orange">Ditahan</span></td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function InternalSupportPage({ showToast }) {
  const [messages, setMessages] = useState([]);
  const [reply, setReply] = useState('');
  async function load() {
    const d = await api.getSupport();
    setMessages(d.supportMessages || []);
  }
  useEffect(() => { load(); }, []);

  return (
    <div>
      <h1 className="page-title">Inbox Live Support</h1>
      <p className="page-subtitle">Kelola percakapan masuk dari pembeli dan dampingi sampai tuntas.</p>
      <div className="card">
        <div style={{ marginBottom: 12 }}><span className="pill pill-green">● Agen Dina Sari tersedia • Tiket TK-261010-0142</span></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14, maxHeight: 360, overflowY: 'auto' }}>
          {messages.map((m) => (
            <div key={m.id} className="card-sm" style={{ background: m.role === 'cs' ? 'var(--blue-soft)' : 'var(--bg)' }}>
              <div style={{ fontSize: 11, fontWeight: 700 }}>{m.sender} • {m.time}</div>
              <div style={{ fontSize: 13, marginTop: 4 }}>{m.text}</div>
            </div>
          ))}
        </div>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!reply.trim()) return;
            await api.postSupport({ type: 'chat', sender: 'Dina • Customer Service', role: 'cs', text: reply });
            setReply('');
            await load();
            showToast('Balasan CS terkirim ke pembeli');
          }}
          style={{ display: 'flex', gap: 10 }}
        >
          <input className="form-control" placeholder="Tulis balasan untuk Ayu Pratiwi..." value={reply} onChange={(e) => setReply(e.target.value)} />
          <button className="btn btn-primary" type="submit">Kirim Balasan CS</button>
        </form>
      </div>
    </div>
  );
}

export function InternalComplaintsPage({ showToast }) {
  const [complaints, setComplaints] = useState([]);
  async function load() {
    const d = await api.getSupport();
    setComplaints(d.complaints || []);
  }
  useEffect(() => { load(); }, []);

  return (
    <div>
      <h1 className="page-title">Tiket Komplain &amp; Retur</h1>
      <p className="page-subtitle">Tinjau bukti foto HD &amp; video unboxing, lalu putuskan retur atau refund.</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {complaints.map((c) => (
          <div key={c.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
            <div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
                <b>{c.id} • {c.orderId}</b>
                <span className="pill pill-red">Prioritas {c.priority}</span>
                <span className="pill">{c.status}</span>
              </div>
              <div style={{ fontSize: 13 }}>{c.customer} — {c.issue}</div>
              <div style={{ fontSize: 12, color: 'var(--blue)', marginTop: 4 }}>Lampiran: {(c.attachments || []).join(' • ')}</div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className="btn btn-primary btn-sm"
                onClick={async () => {
                  await api.postSupport({ type: 'decide-complaint', id: c.id, status: 'Disetujui Retur' });
                  await load();
                  showToast(`${c.id} disetujui untuk retur & refund`);
                }}
              >
                Setujui Retur
              </button>
              <button
                className="btn btn-sm"
                onClick={async () => {
                  await api.postSupport({ type: 'decide-complaint', id: c.id, status: 'Ditolak' });
                  await load();
                  showToast(`${c.id} ditolak`);
                }}
              >
                Tolak
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function InternalSettingsPage() {
  const [data, setData] = useState(null);
  useEffect(() => { api.getInternalSummary().then(setData); }, []);
  if (!data) return <div className="card">Memuat pengaturan...</div>;

  return (
    <div>
      <h1 className="page-title">Pengaturan Workspace</h1>
      <p className="page-subtitle">Kelola konfigurasi operasional MESGo Operations serta hak akses 7 peran sistem.</p>

      <div className="grid-3" style={{ marginBottom: 24 }}>
        <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 12, padding: 16 }}>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 4 }}>Nama Workspace</div>
          <div style={{ fontWeight: 700 }}>MESGo Operations</div>
        </div>
        <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 12, padding: 16 }}>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 4 }}>Basis Data Simulasi</div>
          <div style={{ fontWeight: 700 }}>MySQL 8.x (mesgo • 8 tabel)</div>
        </div>
        <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 12, padding: 16 }}>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 4 }}>Batas Lampiran Komplain</div>
          <div style={{ fontWeight: 700 }}>JPG/PNG/WEBP &amp; Video MP4/MOV</div>
        </div>
      </div>

      <div className="card">
        <h2 style={{ fontWeight: 700, fontSize: 18, marginBottom: 18 }}>Manajemen Hak Akses — 7 Peran Utama</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {data.roles.map((r) => (
            <div key={r.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg)', borderRadius: 10, padding: '12px 16px' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{r.name}</div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>{r.scope}</div>
              </div>
              <span className="pill pill-green">{r.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
