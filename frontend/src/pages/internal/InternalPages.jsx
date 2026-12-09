import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, CreditCard, Plus, Send, Truck, XCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { WorkspaceLayout } from '../../layouts/Shells';
import { api, formatDateTime, formatRupiah } from '../../services/api';

function UserGrowthLineChart({ points }) {
  if (!points || points.length === 0) {
    return <div className="muted" style={{ fontSize: 13 }}>Belum ada data pertumbuhan pengguna.</div>;
  }

  const width = 460;
  const height = 160;
  const padX = 28;
  const padY = 20;
  const maxVal = Math.max(...points.map((p) => p.total), 1);

  const coords = points.map((p, idx) => {
    const x =
      points.length === 1
        ? width / 2
        : padX + (idx / (points.length - 1)) * (width - padX * 2);
    const y = height - padY - (p.total / maxVal) * (height - padY * 2);
    return { x, y, ...p };
  });

  const polyPoints = coords.map((c) => `${c.x},${c.y}`).join(' ');

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 170, display: 'block' }}>
        <line x1={padX} y1={height - padY} x2={width - padX} y2={height - padY} stroke="#E2E8F0" strokeWidth="1" />
        <polyline fill="none" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={polyPoints} />
        {coords.map((c) => (
          <g key={c.ym}>
            <circle cx={c.x} cy={c.y} r="4.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2" />
            <text x={c.x} y={c.y - 9} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F1729">
              {c.total}
            </text>
            <text x={c.x} y={height - 4} textAnchor="middle" fontSize="11" fill="#64748B">
              {c.month}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function InternalSummaryPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getInternalSummary()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  const summary = data?.summary;
  const monthly = data?.monthlyRevenue || [];
  const daily = data?.dailyTransactions || [];
  const userGrowth = data?.userGrowth || [];
  const bestSellers = data?.bestSellers || [];
  const maxMonthlyRev = Math.max(...monthly.map((m) => m.revenue), 1);
  const maxDailyCount = Math.max(...daily.map((d) => d.count), 1);

  const divisionShortcut =
    user?.division === 'marketing'
      ? { to: '/internal/promo', label: 'Kelola Voucher Promo' }
      : user?.division === 'gudang'
        ? { to: '/internal/pesanan', label: 'Penugasan Kurir Gudang' }
        : user?.division === 'keuangan'
          ? { to: '/internal/keuangan', label: 'Verifikasi Pembayaran' }
          : { to: '/internal/inbox', label: 'Inbox CS & Komplain' };

  return (
    <WorkspaceLayout
      title="Executive Summary"
      subtitle={
        summary
          ? `Diperbarui ${formatDateTime(summary.generatedAt)} • Agregasi real-time MySQL`
          : 'Ringkasan performa operasional MESGo'
      }
      actions={
        <Link to={divisionShortcut.to} className="btn btn-primary btn-sm">
          {divisionShortcut.label}
        </Link>
      }
    >
      {loading || !summary ? (
        <div className="card" style={{ padding: 28, textAlign: 'center' }}>Menghitung agregasi database...</div>
      ) : (
        <div style={{ display: 'grid', gap: 20 }}>
          {/* KPI Row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14 }}>
            <div className="card" style={{ padding: 18 }}>
              <div className="muted" style={{ fontSize: 12.5 }}>Total Omzet Terbayar</div>
              <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>{formatRupiah(summary.totalRevenue)}</div>
              <div className="muted" style={{ fontSize: 11.5 }}>{summary.paidOrders} pesanan lunas</div>
            </div>
            <div className="card" style={{ padding: 18 }}>
              <div className="muted" style={{ fontSize: 12.5 }}>Total Pesanan</div>
              <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>{summary.totalOrders}</div>
              <div className="muted" style={{ fontSize: 11.5 }}>{summary.completedOrders} selesai ({summary.conversionRate}%)</div>
            </div>
            <div className="card" style={{ padding: 18 }}>
              <div className="muted" style={{ fontSize: 12.5 }}>Pengguna Terdaftar</div>
              <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>{summary.totalUsers}</div>
              <div className="muted" style={{ fontSize: 11.5 }}>{summary.totalBuyers} pembeli aktif</div>
            </div>
            <div className="card" style={{ padding: 18 }}>
              <div className="muted" style={{ fontSize: 12.5 }}>Antrean Operasional</div>
              <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>
                {summary.pendingVerifications + summary.openComplaints + summary.lowStockCount}
              </div>
              <div className="muted" style={{ fontSize: 11.5 }}>
                {summary.pendingVerifications} verifikasi bayar • {summary.openComplaints} komplain • {summary.lowStockCount} stok kritis
              </div>
            </div>
          </div>

          {/* Row 1 Charts: Omzet bulanan & Produk best-seller */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: 18 }}>
            <div className="card" style={{ padding: 20 }}>
              <h3 style={{ margin: '0 0 14px', fontSize: 16, fontWeight: 800 }}>Omzet Bulanan (Terbayar)</h3>
              <div style={{ display: 'grid', gap: 10 }}>
                {monthly.map((m) => (
                  <div key={m.ym} style={{ display: 'grid', gridTemplateColumns: '48px 1fr 120px', gap: 10, alignItems: 'center', fontSize: 13 }}>
                    <strong>{m.month}</strong>
                    <div style={{ height: 12, background: '#F1F5F9', borderRadius: 999, overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${Math.max(6, Math.round((m.revenue / maxMonthlyRev) * 100))}%`,
                          height: '100%',
                          background: '#2563EB'
                        }}
                      />
                    </div>
                    <span style={{ textAlign: 'right', fontWeight: 700 }}>{formatRupiah(m.revenue)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card" style={{ padding: 20 }}>
              <h3 style={{ margin: '0 0 14px', fontSize: 16, fontWeight: 800 }}>Produk Best-Seller (Database)</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #E2E8F0', color: '#64748B', textAlign: 'left' }}>
                    <th style={{ padding: '6px 4px' }}>Produk</th>
                    <th style={{ padding: '6px 4px' }}>Qty</th>
                    <th style={{ padding: '6px 4px' }}>Penjualan</th>
                    <th style={{ padding: '6px 4px' }}>Stok</th>
                  </tr>
                </thead>
                <tbody>
                  {bestSellers.map((p) => (
                    <tr key={p.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '8px 4px', fontWeight: 600 }}>{p.name}</td>
                      <td style={{ padding: '8px 4px' }}>{p.sold}</td>
                      <td style={{ padding: '8px 4px', fontWeight: 700 }}>{formatRupiah(p.revenue)}</td>
                      <td style={{ padding: '8px 4px' }}>{p.stock}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Row 2 Charts (Figma 1:1): Transaksi harian + Pertumbuhan pengguna */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: 18 }}>
            <div className="card" style={{ padding: 20 }}>
              <h3 style={{ margin: '0 0 14px', fontSize: 16, fontWeight: 800 }}>Transaksi Harian</h3>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, height: 160, paddingTop: 14 }}>
                {daily.map((d) => (
                  <div
                    key={d.dayKey}
                    style={{
                      flex: 1,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 6,
                      height: '100%',
                      justifyContent: 'flex-end'
                    }}
                  >
                    <span style={{ fontSize: 11.5, fontWeight: 700 }}>{d.count}</span>
                    <div
                      style={{
                        width: '100%',
                        maxWidth: 42,
                        height: `${Math.max(18, Math.round((d.count / maxDailyCount) * 100))}px`,
                        background: '#2563EB',
                        borderRadius: '8px 8px 4px 4px'
                      }}
                    />
                    <span className="muted" style={{ fontSize: 11 }}>{d.day}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card" style={{ padding: 20 }}>
              <h3 style={{ margin: '0 0 8px', fontSize: 16, fontWeight: 800 }}>Pertumbuhan Pengguna (Kumulatif)</h3>
              <UserGrowthLineChart points={userGrowth} />
            </div>
          </div>

          <div className="muted" style={{ fontSize: 12, textAlign: 'right' }}>
            Data ringkasan dihitung langsung menggunakan agregasi SQL (`SUM`, `COUNT`, `GROUP BY`) dari tabel MySQL MESGo.
          </div>
        </div>
      )}
    </WorkspaceLayout>
  );
}

export function InternalPromoPage() {
  const [vouchers, setVouchers] = useState([]);
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [type, setType] = useState('flat');
  const [value, setValue] = useState(50000);
  const [minSpend, setMinSpend] = useState(250000);
  const [quota, setQuota] = useState(100);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const loadVouchers = () => api.getVouchers().then((res) => setVouchers(res.vouchers || []));

  useEffect(() => {
    loadVouchers();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setMsg('');
    setError('');
    try {
      await api.createVoucher({
        code: code.trim().toUpperCase(),
        title: title.trim(),
        type,
        value: Number(value),
        minSpend: Number(minSpend),
        quota: Number(quota),
        active: true
      });
      setCode('');
      setTitle('');
      setMsg('Voucher baru berhasil diterbitkan oleh Divisi Marketing.');
      loadVouchers();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleActive = async (v) => {
    await api.updateVoucher({ code: v.code, active: !v.active });
    loadVouchers();
  };

  return (
    <WorkspaceLayout title="Kampanye & Voucher (Marketing)" subtitle="Kelola kuota, diskon, dan status aktif voucher promo.">
      {msg && <div className="card" style={{ padding: 12, marginBottom: 14, background: '#ECFDF5', color: '#065F46' }}>{msg}</div>}
      {error && <div className="card" style={{ padding: 12, marginBottom: 14, background: '#FEF2F2', color: '#B91C1C' }}>{error}</div>}

      <form onSubmit={handleCreate} className="card" style={{ padding: 20, marginBottom: 20, display: 'grid', gap: 12 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>Buat Voucher Baru</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1fr', gap: 10 }}>
          <input className="input-soft" placeholder="Kode (cth: FLASH25)" value={code} onChange={(e) => setCode(e.target.value)} required />
          <input className="input-soft" placeholder="Judul Promo" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <select className="input-soft" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="flat">Potongan Tetap (Rp)</option>
            <option value="percent">Persentase (%)</option>
            <option value="shipping">Potongan Ongkir (Rp)</option>
          </select>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
          <input type="number" className="input-soft" placeholder="Nilai Diskon" value={value} onChange={(e) => setValue(e.target.value)} required />
          <input type="number" className="input-soft" placeholder="Min. Belanja" value={minSpend} onChange={(e) => setMinSpend(e.target.value)} required />
          <input type="number" className="input-soft" placeholder="Kuota" value={quota} onChange={(e) => setQuota(e.target.value)} required />
        </div>
        <button type="submit" className="btn btn-primary btn-sm" style={{ justifySelf: 'start' }}>
          <Plus size={14} /> Terbitkan Voucher
        </button>
      </form>

      <div className="card" style={{ padding: 20 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #E2E8F0', textAlign: 'left', color: '#64748B' }}>
              <th style={{ padding: 8 }}>Kode</th>
              <th style={{ padding: 8 }}>Promo</th>
              <th style={{ padding: 8 }}>Terpakai / Kuota</th>
              <th style={{ padding: 8 }}>Status</th>
              <th style={{ padding: 8 }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {vouchers.map((v) => (
              <tr key={v.code} style={{ borderBottom: '1px solid #F1F5F9' }}>
                <td style={{ padding: 8, fontWeight: 800 }}>{v.code}</td>
                <td style={{ padding: 8 }}>{v.title}</td>
                <td style={{ padding: 8 }}>{v.used} / {v.quota}</td>
                <td style={{ padding: 8 }}>
                  <span className={`pill ${v.active ? 'pill-green' : 'pill-red'}`}>
                    {v.active ? 'Aktif' : 'Nonaktif'}
                  </span>
                </td>
                <td style={{ padding: 8 }}>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => toggleActive(v)}>
                    {v.active ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </WorkspaceLayout>
  );
}

export function InternalStockPage() {
  const [products, setProducts] = useState([]);
  const [movements, setMovements] = useState([]);
  const [stockInputs, setStockInputs] = useState({});
  const [msg, setMsg] = useState('');

  const loadData = async () => {
    const [pRes, mRes] = await Promise.all([api.getProducts(), api.getStockMovements()]);
    setProducts(pRes.products || []);
    setMovements(mRes.movements || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpdateStock = async (p) => {
    const val = Number(stockInputs[p.id] ?? p.stock);
    await api.updateProduct(p.id, {
      stock: val,
      stockNote: 'Restock / penyesuaian dari dashboard Divisi Gudang'
    });
    setMsg(`Stok ${p.name} diperbarui menjadi ${val} unit & tercatat di audit stok.`);
    loadData();
  };

  return (
    <WorkspaceLayout title="Stok & Audit Gudang" subtitle="Pantau level stok gudang, restock produk, dan log pergerakan stok.">
      {msg && <div className="card" style={{ padding: 12, marginBottom: 14, background: '#ECFDF5', color: '#065F46' }}>{msg}</div>}

      <div className="card" style={{ padding: 20, marginBottom: 20 }}>
        <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 800 }}>Inventaris Produk Saat Ini</h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #E2E8F0', textAlign: 'left', color: '#64748B' }}>
                <th style={{ padding: 8 }}>SKU / Produk</th>
                <th style={{ padding: 8 }}>Status</th>
                <th style={{ padding: 8 }}>Stok Saat Ini</th>
                <th style={{ padding: 8 }}>Ubah Stok</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ padding: 8 }}>
                    <strong>{p.name}</strong>
                    <div className="muted" style={{ fontSize: 11.5 }}>{p.sku}</div>
                  </td>
                  <td style={{ padding: 8 }}>
                    <span className={`pill ${p.stock <= 5 ? 'pill-red' : 'pill-green'}`}>{p.status}</span>
                  </td>
                  <td style={{ padding: 8, fontWeight: 700 }}>{p.stock} unit</td>
                  <td style={{ padding: 8 }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <input
                        type="number"
                        className="input-soft"
                        style={{ width: 88, height: 34 }}
                        value={stockInputs[p.id] ?? p.stock}
                        onChange={(e) => setStockInputs({ ...stockInputs, [p.id]: e.target.value })}
                      />
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => handleUpdateStock(p)}>
                        Simpan
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card" style={{ padding: 20 }}>
        <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 800 }}>Riwayat Audit Pergerakan Stok</h3>
        <div style={{ display: 'grid', gap: 8, fontSize: 13 }}>
          {movements.slice(0, 15).map((m) => (
            <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: 6 }}>
              <div>
                <strong>{m.product?.name}</strong> ({m.reason}) — {m.note || '-'}
              </div>
              <div style={{ fontWeight: 700, color: m.delta >= 0 ? '#15803D' : '#B91C1C' }}>
                {m.delta >= 0 ? `+${m.delta}` : m.delta} ({m.previousStock} → {m.newStock})
              </div>
            </div>
          ))}
        </div>
      </div>
    </WorkspaceLayout>
  );
}

export function InternalAssignPage() {
  const [orders, setOrders] = useState([]);
  const [couriers, setCouriers] = useState([]);
  const [selectedCourier, setSelectedCourier] = useState({});
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    const [oRes, cRes] = await Promise.all([api.getOrders({ scope: 'gudang' }), api.getCouriers()]);
    setOrders(oRes.orders || []);
    setCouriers(cRes.couriers || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAssign = async (orderId) => {
    const courierId = selectedCourier[orderId] || couriers[0]?.id;
    if (!courierId) return;
    setMsg('');
    setError('');
    try {
      const res = await api.assignOrderCourier(orderId, courierId);
      setMsg(`Pesanan ${orderId} berhasil ditugaskan ke ${res.order.courierName}.`);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const pickupQueue = orders.filter((o) => o.status === 'Menunggu Pickup');

  return (
    <WorkspaceLayout title="Penugasan Kurir (Divisi Gudang)" subtitle="Tugaskan kurir valid untuk paket berstatus Menunggu Pickup.">
      {msg && <div className="card" style={{ padding: 12, marginBottom: 14, background: '#ECFDF5', color: '#065F46' }}>{msg}</div>}
      {error && <div className="card" style={{ padding: 12, marginBottom: 14, background: '#FEF2F2', color: '#B91C1C' }}>{error}</div>}

      <div style={{ display: 'grid', gap: 14 }}>
        {pickupQueue.length === 0 ? (
          <div className="card" style={{ padding: 28, textAlign: 'center' }}>Tidak ada paket Menunggu Pickup saat ini.</div>
        ) : (
          pickupQueue.map((ord) => (
            <div key={ord.id} className="card" style={{ padding: 18 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <strong style={{ fontSize: 15 }}>{ord.id}</strong> • {ord.buyerName}
                  <div className="muted" style={{ fontSize: 12.5 }}>
                    Resi: <strong>{ord.trackingNumber || '-'}</strong> • OTP Gudang:{' '}
                    <strong>{ord.pickupOtp || '-'}</strong>
                  </div>
                  <div className="muted" style={{ fontSize: 12.5 }}>
                    Kurir saat ini: {ord.courierName ? <strong>{ord.courierName}</strong> : 'Belum ditugaskan'}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <select
                    className="input-soft"
                    style={{ width: 220, height: 38 }}
                    value={selectedCourier[ord.id] || ord.assignedCourierId || couriers[0]?.id || ''}
                    onChange={(e) => setSelectedCourier({ ...selectedCourier, [ord.id]: e.target.value })}
                  >
                    {couriers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.activeTasks} tugas aktif)
                      </option>
                    ))}
                  </select>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => handleAssign(ord.id)}>
                    <Truck size={14} /> Tugaskan
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </WorkspaceLayout>
  );
}

export function InternalFinancePage() {
  const [orders, setOrders] = useState([]);
  const [rejectReasons, setRejectReasons] = useState({});
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const loadOrders = () => api.getOrders({ scope: 'keuangan' }).then((res) => setOrders(res.orders || []));

  useEffect(() => {
    loadOrders();
  }, []);

  const handleConfirm = async (orderId, action) => {
    setMsg('');
    setError('');
    try {
      await api.confirmPayment(orderId, {
        action,
        reason: rejectReasons[orderId] || undefined
      });
      setMsg(
        action === 'approve'
          ? `Pembayaran pesanan ${orderId} dikonfirmasi LUNAS dan diteruskan ke Penjual.`
          : `Bukti transfer ${orderId} ditolak agar pembeli unggah ulang.`
      );
      loadOrders();
    } catch (err) {
      setError(err.message);
    }
  };

  const pendingOrders = orders.filter((o) => o.status === 'Menunggu bayar');
  const settledOrders = orders.filter((o) => o.paymentStatus === 'Lunas').slice(0, 8);

  return (
    <WorkspaceLayout title="Verifikasi Pembayaran (Divisi Keuangan)" subtitle="Tinjau bukti transfer pembeli sebelum status pesanan berubah menjadi Diproses.">
      {msg && <div className="card" style={{ padding: 12, marginBottom: 14, background: '#ECFDF5', color: '#065F46' }}>{msg}</div>}
      {error && <div className="card" style={{ padding: 12, marginBottom: 14, background: '#FEF2F2', color: '#B91C1C' }}>{error}</div>}

      <h3 style={{ fontSize: 16, fontWeight: 800, margin: '0 0 12px' }}>Antrean Menunggu Konfirmasi ({pendingOrders.length})</h3>
      <div style={{ display: 'grid', gap: 14, marginBottom: 26 }}>
        {pendingOrders.length === 0 ? (
          <div className="card" style={{ padding: 24 }}>Tidak ada pesanan menunggu verifikasi transfer.</div>
        ) : (
          pendingOrders.map((ord) => (
            <div key={ord.id} className="card" style={{ padding: 18 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, marginBottom: 10 }}>
                <div>
                  <strong style={{ fontSize: 15 }}>{ord.id}</strong> • {ord.buyerName}
                  <div style={{ fontWeight: 800, fontSize: 16, color: '#2563EB' }}>{formatRupiah(ord.total)}</div>
                  <div className="muted" style={{ fontSize: 12.5 }}>
                    {ord.paymentMethod} • VA: {ord.vaNumber}
                  </div>
                </div>
                <span className="pill pill-amber">{ord.paymentStatus}</span>
              </div>

              {ord.payment?.proofUrl ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-start', background: '#F8FAFC', padding: 12, borderRadius: 10 }}>
                  <img
                    src={ord.payment.proofUrl}
                    alt="Bukti transfer"
                    style={{ width: 150, height: 110, objectFit: 'cover', borderRadius: 8, border: '1px solid #CBD5E1' }}
                  />
                  <div style={{ flex: 1, display: 'grid', gap: 8 }}>
                    <div style={{ fontSize: 13 }}>
                      Pengirim: <strong>{ord.payment.senderName}</strong> ({ord.payment.senderBank})
                    </div>
                    <input
                      className="input-soft"
                      style={{ height: 36 }}
                      placeholder="Catatan penolakan (opsional jika ditolak)"
                      value={rejectReasons[ord.id] || ''}
                      onChange={(e) => setRejectReasons({ ...rejectReasons, [ord.id]: e.target.value })}
                    />
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => handleConfirm(ord.id, 'approve')}>
                        <CheckCircle2 size={14} /> Konfirmasi Lunas
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        style={{ color: '#B91C1C', borderColor: '#FECACA' }}
                        onClick={() => handleConfirm(ord.id, 'reject')}
                      >
                        <XCircle size={14} /> Tolak Bukti
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="muted" style={{ fontSize: 13 }}>
                  <CreditCard size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                  Pembeli belum mengunggah bukti transfer manual.
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <h3 style={{ fontSize: 16, fontWeight: 800, margin: '0 0 12px' }}>Transaksi Lunas Terbaru</h3>
      <div className="card" style={{ padding: 18 }}>
        <div style={{ display: 'grid', gap: 8, fontSize: 13 }}>
          {settledOrders.map((o) => (
            <div key={o.id} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: 6 }}>
              <span><strong>{o.id}</strong> • {o.buyerName} ({o.paymentMethod})</span>
              <span style={{ fontWeight: 700, color: '#15803D' }}>{formatRupiah(o.total)} • Lunas</span>
            </div>
          ))}
        </div>
      </div>
    </WorkspaceLayout>
  );
}

export function InternalInboxPage() {
  const [messages, setMessages] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [replyText, setReplyText] = useState('');
  const [decisionNotes, setDecisionNotes] = useState({});
  const [msg, setMsg] = useState('');

  const loadData = async () => {
    const res = await api.getSupport();
    const msgs = res.messages || [];
    setMessages(msgs);
    setComplaints(res.complaints || []);
    if (!selectedUserId && msgs.length > 0) {
      setSelectedUserId(msgs[0].userId);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const threads = [];
  const seen = new Set();
  for (const m of messages) {
    if (!seen.has(m.userId)) {
      seen.add(m.userId);
      threads.push({ userId: m.userId, name: m.threadUserName || m.userId });
    }
  }

  const activeMessages = messages.filter((m) => m.userId === selectedUserId);

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!selectedUserId || !replyText.trim()) return;
    await api.sendSupportChat({ targetUserId: selectedUserId, text: replyText.trim() });
    setReplyText('');
    loadData();
  };

  const handleDecide = async (cmpId, decision) => {
    const note = (decisionNotes[cmpId] || '').trim() || `Keputusan ${decision} oleh Customer Service MESGo.`;
    await api.decideComplaint(cmpId, { decision, note });
    setMsg(`Komplain ${cmpId} diputuskan: ${decision.toUpperCase()}.`);
    loadData();
  };

  return (
    <WorkspaceLayout title="Inbox CS & Keputusan Komplain" subtitle="Tangani chat pembeli per akun dan putuskan pengajuan retur/komplain.">
      {msg && <div className="card" style={{ padding: 12, marginBottom: 14, background: '#ECFDF5', color: '#065F46' }}>{msg}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: 18 }}>
        {/* Support Threads */}
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 800 }}>Percakapan Support Pembeli</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
            {threads.map((t) => (
              <button
                key={t.userId}
                type="button"
                className={`btn btn-sm ${selectedUserId === t.userId ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setSelectedUserId(t.userId)}
              >
                {t.name}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gap: 8, maxHeight: 280, overflowY: 'auto', marginBottom: 12 }}>
            {activeMessages.map((m) => (
              <div
                key={m.id}
                style={{
                  padding: 10,
                  borderRadius: 10,
                  background: m.senderRole === 'cs' ? '#EFF6FF' : '#F1F5F9',
                  justifySelf: m.senderRole === 'cs' ? 'end' : 'start',
                  maxWidth: '85%'
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 700 }}>{m.senderName}</div>
                <div style={{ fontSize: 13 }}>{m.text}</div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSendReply} style={{ display: 'flex', gap: 8 }}>
            <input
              className="input-soft"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Balas pesan pembeli..."
            />
            <button type="submit" className="btn btn-primary btn-sm">
              <Send size={14} />
            </button>
          </form>
        </div>

        {/* Complaints Queue */}
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 800 }}>Antrean Komplain &amp; Retur</h3>
          <div style={{ display: 'grid', gap: 12 }}>
            {complaints.map((c) => (
              <div key={c.id} style={{ border: '1px solid #E2E8F0', borderRadius: 12, padding: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <strong>{c.id} • {c.orderId}</strong>
                  <span className="pill pill-amber">{c.status}</span>
                </div>
                <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>
                  {c.buyerName} • Kategori: {c.category}
                </div>
                <p style={{ margin: '0 0 8px', fontSize: 13 }}>{c.description}</p>
                {c.evidenceUrl && (
                  <img
                    src={c.evidenceUrl}
                    alt="Bukti komplain"
                    style={{ maxHeight: 110, borderRadius: 8, marginBottom: 8, display: 'block' }}
                  />
                )}
                {['Menunggu Review', 'Investigasi'].includes(c.status) ? (
                  <div style={{ display: 'grid', gap: 8 }}>
                    <input
                      className="input-soft"
                      style={{ height: 36 }}
                      placeholder="Catatan keputusan CS (min. 5 karakter)..."
                      value={decisionNotes[c.id] || ''}
                      onChange={(e) => setDecisionNotes({ ...decisionNotes, [c.id]: e.target.value })}
                    />
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => handleDecide(c.id, 'retur')}>
                        Setujui Retur
                      </button>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => handleDecide(c.id, 'refund')}>
                        Setujui Refund
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        style={{ color: '#B91C1C', borderColor: '#FECACA' }}
                        onClick={() => handleDecide(c.id, 'tolak')}
                      >
                        Tolak
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: '#2563EB' }}>
                    Keputusan ({c.decision}): {c.decisionNote}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </WorkspaceLayout>
  );
}
