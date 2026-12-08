import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, MapPin, ShieldCheck, Truck, MessageCircle, Star, Package, CreditCard, RefreshCw, Lock } from 'lucide-react';
import { api, formatRp } from '../../services/api';

export function CartPage({ onRefreshCart, showToast }) {
  const nav = useNavigate();
  const [cart, setCart] = useState([]);
  const [voucherCode, setVoucherCode] = useState('HEMAT50');

  async function load() {
    const d = await api.getCart();
    setCart(d.cart || []);
  }
  useEffect(() => { load(); }, []);

  const selected = cart.filter((c) => c.selected);
  const subtotal = selected.reduce((s, c) => s + c.product.price * c.qty, 0);
  const discount = voucherCode === 'HEMAT50' && subtotal >= 1000000 ? 50000 : 0;
  const total = Math.max(0, subtotal - discount + (selected.length ? 18000 : 0));
  const totalCount = selected.reduce((s, c) => s + c.qty, 0);

  return (
    <div>
      <div className="breadcrumb"><Link to="/home">Beranda</Link> / <span>Akun saya</span> / <span>Keranjang</span></div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 10 }}>
        <h1 className="page-title" style={{ marginBottom: 0 }}>Keranjang Belanja</h1>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13 }}>
          <span className="pill">01 Keranjang</span>
          <span style={{ color: 'var(--muted)' }}>→ 02 Checkout → 03 Bayar</span>
        </div>
      </div>

      {cart.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <h3 style={{ marginBottom: 8 }}>Keranjang Belanja Masih Kosong</h3>
          <p style={{ color: 'var(--muted)', marginBottom: 16 }}>Jelajahi produk Audio, Gadget, Rumah Tangga, dan Fashion dari MESGo Official.</p>
          <Link to="/katalog" className="btn btn-primary">Mulai Belanja Sekarang</Link>
        </div>
      ) : (
        <div className="split-main">
          <div>
            <div className="card" style={{ marginBottom: 16 }}>
              <div style={{ fontWeight: 600, marginBottom: 16 }}>MESGo Official</div>
              {cart.map((c, idx) => (
                <div
                  key={c.id}
                  style={{
                    display: 'flex',
                    gap: 16,
                    alignItems: 'center',
                    paddingTop: idx === 0 ? 0 : 16,
                    paddingBottom: idx === cart.length - 1 ? 0 : 16,
                    borderBottom: idx === cart.length - 1 ? 'none' : '1px solid var(--border)',
                    flexWrap: 'wrap'
                  }}
                >
                  <input
                    type="checkbox"
                    checked={c.selected}
                    onChange={async (e) => {
                      await api.updateCart({ id: c.id, selected: e.target.checked });
                      await load();
                    }}
                  />
                  <img src={c.product.image} alt={c.product.name} style={{ width: 72, height: 72, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 160 }}>
                    <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{c.product.name} • {c.variant}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 8 }}>{c.qty} × {formatRp(c.product.price)}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <button
                        className="qty-btn"
                        style={{ width: 28, height: 28, fontSize: 15 }}
                        onClick={async () => {
                          await api.updateCart({ id: c.id, qty: c.qty - 1 });
                          await load();
                          await onRefreshCart();
                        }}
                      >−</button>
                      <span style={{ fontWeight: 600 }}>{c.qty}</span>
                      <button
                        className="qty-btn"
                        style={{ width: 28, height: 28, fontSize: 15 }}
                        onClick={async () => {
                          await api.updateCart({ id: c.id, qty: c.qty + 1 });
                          await load();
                          await onRefreshCart();
                        }}
                      >+</button>
                    </div>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{formatRp(c.product.price * c.qty)}</div>
                </div>
              ))}
            </div>
            <Link to="/home" className="btn btn-outline btn-sm">← Lanjut Belanja</Link>
          </div>

          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: 18 }}>Ringkasan Pesanan</h3>
            <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
              <input className="form-control" style={{ fontSize: 13, padding: '8px 10px' }} value={voucherCode} onChange={(e) => setVoucherCode(e.target.value.toUpperCase())} placeholder="Kode voucher" />
              <button className="btn btn-sm" onClick={() => showToast(`Voucher ${voucherCode} diterapkan`)}>Pakai</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal ({totalCount} barang)</span><b>{formatRp(subtotal)}</b></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Ongkos kirim</span><b>{formatRp(selected.length ? 18000 : 0)}</b></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--green)' }}><span>Voucher {voucherCode}</span><b>−{formatRp(discount)}</b></div>
            </div>
            <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '14px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 17, marginBottom: 18 }}>
              <span>Total</span><span>{formatRp(total)}</span>
            </div>
            <button className="btn btn-primary btn-full btn-lg" disabled={selected.length === 0} onClick={() => nav('/checkout')}>
              Checkout ({totalCount} Barang)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function CheckoutPage({ onRefreshCart, showToast }) {
  const nav = useNavigate();
  const [cart, setCart] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [courier, setCourier] = useState({ name: 'JNE REG', eta: 'Estimasi tiba 17–18 Oktober 2026 • 2–3 hari', cost: 18000 });
  const [payment, setPayment] = useState('BCA Virtual Account');
  const [voucher] = useState('HEMAT50');
  const [note, setNote] = useState('');

  useEffect(() => {
    api.getCart().then((d) => setCart((d.cart || []).filter((c) => c.selected)));
    api.getAddresses().then((d) => setAddresses(d.addresses || []));
  }, []);

  const primaryAddr = addresses.find((a) => a.isPrimary) || addresses[0];
  const subtotal = cart.reduce((s, c) => s + c.product.price * c.qty, 0);
  const discount = voucher === 'HEMAT50' && subtotal >= 1000000 ? 50000 : 0;
  const total = Math.max(0, subtotal + courier.cost - discount);

  async function submitOrder() {
    if (cart.length === 0) return showToast('Keranjang masih kosong');
    const { order } = await api.createOrder({
      items: cart.map((c) => ({ productId: c.productId, name: c.product.name, variant: c.variant, qty: c.qty, unitPrice: c.product.price })),
      shippingCost: courier.cost,
      discount,
      voucherCode: voucher,
      paymentMethod: payment,
      courierName: courier.name,
      address: primaryAddr ? `${primaryAddr.street}, ${primaryAddr.district}, ${primaryAddr.city} ${primaryAddr.postalCode}` : '',
      note,
      clearSelectedCart: true
    });
    await onRefreshCart();
    showToast(`Pesanan ${order.id} dibuat!`);
    nav(`/pembayaran/${order.id}`);
  }

  return (
    <div>
      <div className="breadcrumb"><Link to="/home">Beranda</Link> / <span>Akun saya</span> / <span>Checkout</span></div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 10 }}>
        <h1 className="page-title" style={{ marginBottom: 0 }}>Checkout</h1>
        <div style={{ display: 'flex', gap: 8, fontSize: 13 }}>
          <Link to="/keranjang" style={{ color: 'var(--muted)' }}>01 Keranjang</Link>
          <span>→</span>
          <span style={{ color: 'var(--blue)', fontWeight: 600 }}>02 Checkout</span>
          <span>→</span>
          <span style={{ color: 'var(--muted)' }}>03 Bayar</span>
        </div>
      </div>

      <div className="split-main">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ background: 'var(--blue-soft)', borderRadius: 8, padding: '12px 16px', fontSize: 13, color: 'var(--blue)' }}>
            ℹ️ Alamat terverifikasi. Pesanan akan diproses setelah pembayaran diterima.
          </div>

          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontWeight: 700, fontSize: 16 }}>Alamat penerima</h3>
              <Link to="/alamat" style={{ color: 'var(--blue)', fontWeight: 600, fontSize: 13 }}>Ubah alamat</Link>
            </div>
            {primaryAddr && (
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>
                  {primaryAddr.recipient} <span style={{ color: 'var(--muted)', fontWeight: 400 }}>{primaryAddr.phone}</span>
                  <span className="pill" style={{ marginLeft: 8 }}>{primaryAddr.label} • Utama</span>
                </div>
                <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 6 }}>
                  {primaryAddr.street}, {primaryAddr.district}, {primaryAddr.city}, {primaryAddr.province} {primaryAddr.postalCode}
                </div>
              </div>
            )}
          </div>

          <div className="card">
            <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 14 }}>MESGo Official</h3>
            {cart.map((c, idx) => (
              <div key={c.id} style={{ display: 'flex', gap: 14, alignItems: 'center', padding: '10px 0', borderBottom: idx === cart.length - 1 ? 'none' : '1px solid var(--border)' }}>
                <img src={c.product.image} alt={c.product.name} style={{ width: 56, height: 56, borderRadius: 8, objectFit: 'cover' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{c.product.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>{c.variant} • {c.qty} × {formatRp(c.product.price)}</div>
                </div>
                <b>{formatRp(c.product.price * c.qty)}</b>
              </div>
            ))}
            <div style={{ marginTop: 14 }}>
              <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>Catatan untuk penjual (opsional)</label>
              <textarea className="form-control" rows={2} placeholder="Mohon dikemas aman, terima kasih." value={note} onChange={(e) => setNote(e.target.value)} />
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 14 }}>Pilih pengiriman</h3>
            {[
              { name: 'JNE REG', eta: 'Estimasi tiba 17–18 Oktober 2026 • 2–3 hari', cost: 18000 },
              { name: 'J&T Express', eta: 'Estimasi tiba 18–19 Oktober 2026 • 3–4 hari', cost: 16000 },
              { name: 'SiCepat BEST', eta: 'Estimasi tiba 16 Oktober 2026 • 1 hari', cost: 28000 }
            ].map((s) => (
              <label
                key={s.name}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '14px 16px',
                  border: `1.5px solid ${courier.name === s.name ? 'var(--blue)' : 'var(--border)'}`,
                  background: courier.name === s.name ? 'var(--blue-soft)' : '#fff',
                  borderRadius: 8,
                  cursor: 'pointer',
                  marginBottom: 10
                }}
              >
                <input type="radio" name="ship" checked={courier.name === s.name} onChange={() => setCourier(s)} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{s.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>{s.eta}</div>
                </div>
                <b>{formatRp(s.cost)}</b>
              </label>
            ))}
          </div>

          <div className="card">
            <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 14 }}>Metode pembayaran</h3>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {['BCA Virtual Account', 'QRIS', 'Kartu kredit / debit'].map((m) => (
                <button
                  key={m}
                  type="button"
                  className="btn btn-sm"
                  style={{
                    borderColor: payment === m ? 'var(--blue)' : 'var(--border)',
                    background: payment === m ? 'var(--blue-soft)' : '#fff',
                    color: payment === m ? 'var(--blue)' : 'var(--dark)'
                  }}
                  onClick={() => setPayment(m)}
                >
                  {m}
                </button>
              ))}
            </div>
            <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 12 }}>Nomor virtual account tersedia setelah memilih Bayar. Batas pembayaran 24 jam.</p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: 12, fontSize: 16 }}>Voucher</h3>
            <div style={{ background: 'var(--bg)', padding: '12px 14px', borderRadius: 8 }}>
              <div style={{ fontWeight: 600, fontSize: 13 }}>HEMAT50 <span style={{ color: 'var(--green)', fontSize: 11 }}>Terpasang ✓</span></div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>Potongan Rp 50.000 untuk minimum belanja Rp 1.000.000</div>
            </div>
            <Link to="/promo" style={{ display: 'block', textAlign: 'center', marginTop: 12, color: 'var(--blue)', fontWeight: 600, fontSize: 13 }}>Ganti voucher</Link>
          </div>

          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 16 }}>Ringkasan belanja</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal ({cart.reduce((s, c) => s + c.qty, 0)} barang)</span><b>{formatRp(subtotal)}</b></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--green)' }}><span>Voucher HEMAT50</span><b>−{formatRp(discount)}</b></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Pengiriman {courier.name}</span><b>{formatRp(courier.cost)}</b></div>
            </div>
            <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '14px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 17, marginBottom: 18 }}>
              <span>Total pembayaran</span><span>{formatRp(total)}</span>
            </div>
            <button className="btn btn-primary btn-full btn-lg" onClick={submitOrder}>Bayar {formatRp(total)}</button>
            <p style={{ fontSize: 12, color: 'var(--green)', textAlign: 'center', marginTop: 10 }}>🛡 Pembayaran aman &amp; terlindungi</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PaymentStatusPage({ showToast }) {
  const { orderId } = useParams();
  const nav = useNavigate();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    api.getOrders().then((d) => setOrder(d.orders.find((o) => o.id === orderId) || d.orders[0]));
  }, [orderId]);

  if (!order) return <div className="card">Memuat tagihan...</div>;

  return (
    <div style={{ maxWidth: 640, margin: '0 auto' }}>
      <div className="card">
        <span className="pill pill-orange" style={{ marginBottom: 10 }}>MENUNGGU PEMBAYARAN</span>
        <h1 className="page-title" style={{ fontSize: 24 }}>Selesaikan pembayaran</h1>
        <p className="page-subtitle" style={{ marginBottom: 16 }}>Pesanan {order.id} • {order.paymentMethod}</p>
        <div className="card-sm" style={{ background: 'var(--bg)', marginBottom: 16 }}>
          <div style={{ fontSize: 12, color: 'var(--muted)' }}>Total yang harus dibayar</div>
          <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--blue)' }}>{formatRp(order.total)}</div>
          <div style={{ marginTop: 8, fontSize: 13 }}>Nomor Virtual Account: <b>{order.vaNumber || '8801 2610 1502 10'}</b></div>
        </div>
        <button
          className="btn btn-primary btn-full btn-lg"
          onClick={async () => {
            await api.updateOrder({ id: order.id, status: 'Diproses' });
            showToast('Pembayaran terverifikasi!');
            nav(`/pembayaran-berhasil/${order.id}`);
          }}
        >
          Cek status pembayaran
        </button>
      </div>
    </div>
  );
}

export function PaymentSuccessPage() {
  const { orderId } = useParams();
  return (
    <div style={{ maxWidth: 600, margin: '0 auto', textAlign: 'center', paddingTop: 28 }}>
      <div className="card" style={{ padding: 36 }}>
        <CheckCircle2 size={56} style={{ color: 'var(--green)', margin: '0 auto 14px' }} />
        <span className="pill pill-green" style={{ marginBottom: 14 }}>Pembayaran Berhasil</span>
        <h1 className="page-title" style={{ fontSize: 26 }}>Pesanan dikonfirmasi!</h1>
        <p className="page-subtitle">Pesanan {orderId} dari MESGo Official telah diterima dan sedang diproses.</p>
        <div className="card-sm" style={{ background: 'var(--bg)', textAlign: 'left', marginBottom: 22, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--muted)' }}>No. Pesanan</span><b style={{ color: 'var(--blue)' }}>{orderId}</b></div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--muted)' }}>Metode</span><b>BCA Virtual Account</b></div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--muted)' }}>Estimasi tiba</span><b>17–18 Oktober 2026</b></div>
        </div>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/pesanan" className="btn btn-outline">Lihat Riwayat Pesanan</Link>
          <Link to="/home" className="btn btn-primary">Belanja Lagi</Link>
        </div>
      </div>
    </div>
  );
}

export function OrderHistoryPage() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('Semua');

  useEffect(() => {
    api.getOrders(filter === 'Semua' ? '' : filter).then((d) => setOrders(d.orders || []));
  }, [filter]);

  return (
    <div>
      <div className="breadcrumb"><Link to="/home">Beranda</Link> / <span>Akun saya</span> / <span>Riwayat Pesanan</span></div>
      <h1 className="page-title">Riwayat Pesanan</h1>
      <p className="page-subtitle">Pantau belanja, lacak paket, dan kelola bantuan pesananmu.</p>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        {['Semua', 'Menunggu bayar', 'Diproses', 'Menunggu Pickup', 'Dalam Pengiriman', 'Selesai', 'Komplain'].map((st) => (
          <button key={st} className={`btn btn-sm ${filter === st ? 'btn-primary' : ''}`} onClick={() => setFilter(st)}>{st}</button>
        ))}
      </div>

      {orders.map((o) => {
        const pillCls =
          o.status === 'Selesai' ? 'pill-green' :
          o.status === 'Komplain' ? 'pill-orange' :
          o.status === 'Menunggu bayar' ? 'pill-red' : 'pill-blue';
        return (
          <div key={o.id} className="order-card">
            <div className="order-header">
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ fontWeight: 600, fontSize: 13 }}>MESGo Official</span>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>{o.id} • {o.date}</span>
              </div>
              <span className={`pill ${pillCls}`}>{o.status}</span>
            </div>
            <div className="order-body">
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{o.items.map((i) => `${i.name} (${i.variant || 'Putih'} • ${i.qty} barang)`).join(', ')}</div>
                <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>{o.courierName} • Resi {o.trackingNumber}</div>
              </div>
              <div style={{ fontWeight: 700 }}>{formatRp(o.total)}</div>
            </div>
            <div className="order-footer">
              <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                Total: <b style={{ color: 'var(--dark)' }}>{formatRp(o.total)}</b>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {o.status === 'Menunggu bayar' && <Link to={`/pembayaran/${o.id}`} className="btn btn-primary btn-sm">Bayar Sekarang</Link>}
                {o.status === 'Selesai' && <Link to={`/ulasan?orderId=${o.id}`} className="btn btn-outline btn-sm">Tulis Ulasan</Link>}
                <Link to={`/pesanan/${o.id}`} className="btn btn-outline btn-sm">Lacak / Detail</Link>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function OrderDetailPage({ showToast }) {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [issue, setIssue] = useState('');

  useEffect(() => {
    api.getOrders().then((d) => setOrder(d.orders.find((o) => o.id === orderId) || d.orders[0]));
  }, [orderId]);

  if (!order) return <div className="card">Memuat detail pesanan...</div>;

  return (
    <div>
      <div className="breadcrumb"><Link to="/pesanan">Riwayat Pesanan</Link> / <span>{order.id}</span></div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
        <div>
          <h1 className="page-title">Detail Pesanan &amp; Lacak Pengiriman</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>{order.id} • {order.courierName} ({order.trackingNumber})</p>
        </div>
        <span className="pill pill-green">{order.status}</span>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginBottom: 12, fontSize: 16 }}><Truck size={18} style={{ verticalAlign: 'middle' }} /> Timeline Pengiriman</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
            <div>✓ Pembayaran terverifikasi ({order.paymentMethod})</div>
            <div>✓ Paket dikemas oleh MESGo Official</div>
            <div>✓ Diserahkan ke kurir {order.courierName} (Resi {order.trackingNumber})</div>
            {order.pod && <div style={{ color: 'var(--green)', fontWeight: 700 }}>✓ Diterima oleh {order.pod.receiver} ({order.pod.deliveredAt}) — POD: {order.pod.photoName}</div>}
          </div>
          <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '16px 0' }} />
          <div style={{ fontSize: 13 }}><b>Alamat:</b> {order.address}</div>
          <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--blue)', marginTop: 8 }}>Total: {formatRp(order.total)}</div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 10, fontSize: 16 }}>Ajukan Komplain &amp; Bukti Video Unboxing</h3>
          <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 12 }}>Lampirkan foto HD (JPG/PNG) &amp; video unboxing (MP4/MOV) untuk verifikasi CS maksimal 1 × 24 jam.</p>
          <div className="form-group">
            <label>Ceritakan kendala produk</label>
            <textarea className="form-control" rows={3} placeholder="Contoh: Earbuds kiri tidak bersuara..." value={issue} onChange={(e) => setIssue(e.target.value)} />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              className="btn btn-primary"
              onClick={async () => {
                if (!issue.trim()) return showToast('Tuliskan kendala terlebih dahulu');
                await api.postSupport({ type: 'complaint', orderId: order.id, issue, detail: issue });
                showToast('Tiket komplain terkirim ke CS Dina Sari!');
                setIssue('');
              }}
            >
              Kirim komplain
            </button>
            <Link to="/chat" className="btn btn-outline">Chat Customer Service</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ChatPage({ showToast }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');

  useEffect(() => {
    api.getSupport().then((d) => setMessages(d.supportMessages || []));
  }, []);

  async function send(e) {
    e.preventDefault();
    if (!text.trim()) return;
    const { message } = await api.postSupport({ type: 'chat', sender: 'Ayu Pratiwi', role: 'pembeli', text });
    setMessages([...messages, message]);
    setText('');
    showToast('Pesan terkirim ke CS MESGo');
  }

  return (
    <div>
      <div className="breadcrumb"><Link to="/home">Beranda</Link> / <span>Chat &amp; Diskusi</span></div>
      <h1 className="page-title">Live Chat Customer Service</h1>
      <p className="page-subtitle">Agen CS Dina Sari siap membantu kendala pesanan dan retur Anda.</p>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
          <span className="pill pill-green">● Online • Dina Sari (CS MESGo)</span>
          <Link to="/pesanan" className="btn btn-sm">Lihat pesanan</Link>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16, maxHeight: 380, overflowY: 'auto' }}>
          {messages.map((m) => (
            <div key={m.id} className="card-sm" style={{ background: m.role === 'cs' ? 'var(--blue-soft)' : 'var(--bg)', alignSelf: m.role === 'cs' ? 'flex-start' : 'flex-end', maxWidth: '80%' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: m.role === 'cs' ? 'var(--blue)' : 'var(--dark)' }}>{m.sender} • {m.time}</div>
              <div style={{ fontSize: 13, marginTop: 4 }}>{m.text}</div>
            </div>
          ))}
        </div>
        <form onSubmit={send} style={{ display: 'flex', gap: 10 }}>
          <input className="form-control" placeholder="Tulis pesan untuk CS MESGo..." value={text} onChange={(e) => setText(e.target.value)} />
          <button className="btn btn-primary" type="submit"><MessageCircle size={15} /> Kirim</button>
        </form>
      </div>
    </div>
  );
}

export function ReviewPage({ showToast }) {
  const nav = useNavigate();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('Produk sesuai foto, kemasan rapi dan pengiriman cepat.');

  return (
    <div style={{ maxWidth: 680, margin: '0 auto' }}>
      <div className="breadcrumb"><Link to="/pesanan">Riwayat Pesanan</Link> / <span>Tulis ulasan</span></div>
      <div className="card">
        <h1 className="page-title" style={{ fontSize: 24 }}>Bagaimana pengalaman belanjamu?</h1>
        <p className="page-subtitle">Ulasanmu membantu pembeli lain menemukan produk yang tepat.</p>
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" className={`btn btn-sm ${rating >= n ? 'btn-primary' : ''}`} onClick={() => setRating(n)}>
              <Star size={14} /> {n}
            </button>
          ))}
        </div>
        <div className="form-group">
          <label>Ceritakan pengalamanmu</label>
          <textarea className="form-control" rows={4} value={comment} onChange={(e) => setComment(e.target.value)} />
        </div>
        <button
          className="btn btn-primary"
          onClick={async () => {
            await api.postSupport({ type: 'review', rating, comment });
            showToast('Ulasan berhasil dikirim!');
            nav('/pesanan');
          }}
        >
          Kirim ulasan
        </button>
      </div>
    </div>
  );
}

export function ProfilePage({ user, onAuth, showToast }) {
  const [name, setName] = useState(user?.name || 'Ayu Pratiwi');
  const [phone, setPhone] = useState(user?.phone || '0812-3456-7890');
  return (
    <div>
      <div className="breadcrumb"><Link to="/home">Beranda</Link> / <span>Profil dan keamanan</span></div>
      <h1 className="page-title">Profil dan keamanan</h1>
      <p className="page-subtitle">Kelola data pribadi dan jaga akunmu tetap aman.</p>
      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginBottom: 14, fontSize: 16 }}>Informasi pribadi</h3>
          <div className="form-group"><label>Nama lengkap</label><input className="form-control" value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div className="form-group"><label>Email terdaftar</label><input className="form-control" value={user?.email || 'ayu.pratiwi@example.com'} disabled /></div>
          <div className="form-group"><label>Nomor telepon</label><input className="form-control" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
          <button
            className="btn btn-primary"
            onClick={async () => {
              const r = await api.updateUser({ id: user?.id || 'USR-001', name, phone });
              onAuth(r.user);
              showToast('Profil disimpan');
            }}
          >
            Simpan perubahan
          </button>
        </div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h3 style={{ marginBottom: 4, fontSize: 16 }}>Menu Akun &amp; Bantuan</h3>
          <span className="pill pill-green" style={{ alignSelf: 'flex-start' }}><ShieldCheck size={14} /> Verifikasi 2 Langkah: Aktif</span>
          <Link to="/alamat" className="btn" style={{ justifyContent: 'space-between' }}><span>Alamat Pengiriman</span><span>→</span></Link>
          <Link to="/wishlist" className="btn" style={{ justifyContent: 'space-between' }}><span>Wishlist Saya</span><span>→</span></Link>
          <Link to="/bantuan" className="btn" style={{ justifyContent: 'space-between' }}><span>Pusat Bantuan MESGo</span><span>→</span></Link>
          <Link to="/kebijakan" className="btn" style={{ justifyContent: 'space-between' }}><span>Kebijakan &amp; Ketentuan</span><span>→</span></Link>
          <Link to="/tentang" className="btn" style={{ justifyContent: 'space-between' }}><span>Tentang MESGo</span><span>→</span></Link>
          <Link to="/login" className="btn" style={{ color: 'var(--red)', borderColor: 'var(--red-soft)' }}>Keluar dari Akun</Link>
        </div>
      </div>
    </div>
  );
}

export function AddressPage({ showToast }) {
  const [addresses, setAddresses] = useState([]);
  const [label, setLabel] = useState('');
  const [street, setStreet] = useState('');

  async function load() {
    const d = await api.getAddresses();
    setAddresses(d.addresses || []);
  }
  useEffect(() => { load(); }, []);

  return (
    <div>
      <div className="breadcrumb"><Link to="/profil">Profil</Link> / <span>Alamat pengiriman</span></div>
      <h1 className="page-title">Alamat pengiriman</h1>
      <p className="page-subtitle">Pastikan paketmu tiba di tempat yang tepat.</p>
      <div className="grid-2">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {addresses.map((a) => (
            <div key={a.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <b>{a.recipient} • {a.phone}</b>
                <span className={`pill ${a.isPrimary ? 'pill-green' : 'pill-muted'}`}>{a.label} {a.isPrimary ? '• Utama' : ''}</span>
              </div>
              <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 10 }}>{a.street}, {a.district}, {a.city} {a.postalCode}</div>
              {!a.isPrimary && (
                <button
                  className="btn btn-sm"
                  onClick={async () => {
                    await api.updateAddress({ id: a.id, isPrimary: true });
                    await load();
                    showToast('Alamat utama diperbarui');
                  }}
                >
                  Jadikan Utama
                </button>
              )}
            </div>
          ))}
        </div>

        <form
          className="card"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!label || !street) return;
            await api.addAddress({ label, street, isPrimary: false });
            setLabel('');
            setStreet('');
            await load();
            showToast('Alamat baru ditambahkan');
          }}
        >
          <h3 style={{ marginBottom: 12, fontSize: 16 }}><MapPin size={16} style={{ verticalAlign: 'middle' }} /> Tambah Alamat Baru</h3>
          <div className="form-group"><label>Label alamat</label><input className="form-control" placeholder="Rumah / Kantor / Kos" value={label} onChange={(e) => setLabel(e.target.value)} required /></div>
          <div className="form-group"><label>Alamat lengkap</label><textarea className="form-control" rows={3} placeholder="Jl. Contoh No. 10, Jakarta Selatan" value={street} onChange={(e) => setStreet(e.target.value)} required /></div>
          <button className="btn btn-primary" type="submit">Simpan alamat</button>
        </form>
      </div>
    </div>
  );
}

export function HelpPage() {
  const [q, setQ] = useState('');
  const faqs = [
    { q: 'Bagaimana cara mengajukan komplain atau retur barang rusak?', a: 'Buka Riwayat Pesanan > Detail Pesanan, lalu unggah bukti foto produk (JPG/PNG/WEBP) dan video unboxing paket (MP4/MOV). Tim CS MESGo akan memverifikasi maksimal 1 × 24 jam.' },
    { q: 'Mengapa kode voucher HEMAT50 tidak bisa digunakan?', a: 'Pastikan total belanja produk mencapai minimum Rp 1.000.000 sebelum ongkos kirim. Satu pesanan hanya dapat menggunakan maksimal satu voucher.' },
    { q: 'Berapa lama batas waktu pembayaran BCA Virtual Account atau QRIS?', a: 'Batas pembayaran adalah 24 jam setelah checkout. Pesanan dengan status Menunggu Pembayaran akan otomatis dibatalkan jika melewati batas waktu.' },
    { q: 'Jangan bagikan PIN atau OTP kepada siapa pun!', a: 'Termasuk kepada pihak yang mengatasnamakan MESGo. Tim MESGo tidak pernah meminta PIN, OTP, atau kata sandi Anda.' }
  ].filter((f) => !q || f.q.toLowerCase().includes(q.toLowerCase()) || f.a.toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <div className="breadcrumb"><Link to="/home">Beranda</Link> / <span>Pusat Bantuan</span></div>
      <h1 className="page-title">Pusat Bantuan MESGo</h1>
      <p className="page-subtitle">Temukan jawaban seputar pesanan, pembayaran, pengiriman, serta pengajuan komplain &amp; retur.</p>

      <div style={{ display: 'flex', gap: 12, marginBottom: 28 }}>
        <input className="form-control" placeholder="Cari topik bantuan (mis. video unboxing, lacak resi, kode voucher)..." value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn btn-primary">Cari</button>
      </div>

      <div className="grid-4" style={{ marginBottom: 28 }}>
        {[
          { Icon: Package, t: 'Pesanan & Pengiriman', d: 'Lacak status JNE, J&T, SiCepat, dan estimasi tiba.' },
          { Icon: CreditCard, t: 'Pembayaran & Voucher', d: 'Panduan QRIS, BCA Virtual Account, Kartu Debit, dan voucher.' },
          { Icon: RefreshCw, t: 'Komplain & Retur', d: 'Syarat unggah foto HD dan video unboxing (MP4/MOV).' },
          { Icon: Lock, t: 'Akun & Keamanan', d: 'Pengaturan kata sandi, alamat utama, dan privasi akun.' }
        ].map((c) => {
          const Icon = c.Icon;
          return (
            <div key={c.t} className="card card-sm">
              <Icon size={22} style={{ color: 'var(--blue)', marginBottom: 8 }} />
              <div style={{ fontWeight: 700, marginBottom: 4 }}>{c.t}</div>
              <p style={{ fontSize: 12, color: 'var(--muted)' }}>{c.d}</p>
            </div>
          );
        })}
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <h2 style={{ fontWeight: 700, fontSize: 18, marginBottom: 16 }}>Pertanyaan yang Sering Diajukan (FAQ)</h2>
        {faqs.map((f) => (
          <div key={f.q} style={{ background: 'var(--bg)', borderRadius: 8, padding: '14px 18px', marginBottom: 10 }}>
            <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{f.q}</div>
            <div style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.6 }}>{f.a}</div>
          </div>
        ))}
      </div>

      <div style={{ background: 'var(--blue-soft)', borderRadius: 16, padding: '24px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <div style={{ fontWeight: 700, marginBottom: 4 }}>Masih butuh bantuan langsung?</div>
          <div style={{ fontSize: 13, color: 'var(--muted)' }}>Hubungi Agen CS MESGo melalui Live Chat untuk penanganan cepat.</div>
        </div>
        <Link to="/chat" className="btn btn-primary">💬 Mulai Live Chat CS</Link>
      </div>
    </div>
  );
}

export function PolicyPage() {
  return (
    <div>
      <div className="breadcrumb"><Link to="/home">Beranda</Link> / <span>Syarat &amp; Ketentuan serta Kebijakan Privasi</span></div>
      <h1 className="page-title">Kebijakan Privasi &amp; Syarat Ketentuan MESGo</h1>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {[
          { h: '1. Perlindungan Data Pelanggan', b: 'Data akun, alamat pengiriman, nomor telepon, dan riwayat transaksi pelanggan hanya digunakan untuk pemrosesan pesanan dan koordinasi kurir resmi MESGo (JNE REG, J&T Express, SiCepat BEST).' },
          { h: '2. Aturan Penggunaan Voucher Belanja', b: 'Satu pesanan hanya dapat menggunakan maksimal 1 voucher (HEMAT50, ONGKIR18, atau AUDIO10) sesuai ketentuan minimum belanja yang berlaku.' },
          { h: '3. Kebijakan Komplain, Retur & Bukti Video Unboxing', b: 'Pengajuan klaim barang rusak wajib melampirkan foto HD produk (JPG/PNG/WEBP) dan video unboxing paket (MP4/MOV) maksimal 7 hari setelah status pengiriman Diterima.' }
        ].map((s) => (
          <div key={s.h} className="card">
            <h3 style={{ marginBottom: 8 }}>{s.h}</h3>
            <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.6 }}>{s.b}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AboutPage() {
  return (
    <div>
      <div className="breadcrumb"><Link to="/home">Beranda</Link> / <span>Tentang MESGo</span></div>
      <div className="hero" style={{ marginBottom: 28 }}>
        <div>
          <span className="pill" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', marginBottom: 12 }}>TENTANG PLATFORM</span>
          <h1 className="hero-title" style={{ fontSize: 30 }}>MESGo — E-Commerce Terintegrasi &amp; Transparan</h1>
          <p className="hero-sub">
            Platform perdagangan elektronik berbasis pengolahan data multimedia, kolaborasi langsung Pembeli-Penjual-CS, serta koordinasi operasional multi-divisi dan kurir pengiriman resmi.
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <Link to="/katalog" className="hero-btn">Jelajahi Produk</Link>
            <Link to="/chat" className="btn" style={{ background: 'rgba(255,255,255,0.16)', color: '#fff', borderColor: 'rgba(255,255,255,0.4)' }}>Hubungi CS MESGo</Link>
          </div>
        </div>
      </div>
      <div className="grid-4">
        {[
          { t: 'Foto HD & Video Produk', d: 'Preview produk jernih + video demo sebelum checkout.' },
          { t: 'Transaksi & Voucher Resmi', d: 'Mendukung BCA Virtual Account, QRIS, Kartu Kredit/Debit.' },
          { t: 'Proteksi Video Unboxing', d: 'Verifikasi klaim foto HD & video unboxing oleh CS dalam 1 × 24 jam.' },
          { t: 'Kurir & Lacak Real-Time', d: 'Terintegrasi dengan JNE REG, J&T Express, dan SiCepat BEST.' }
        ].map((c) => (
          <div key={c.t} className="card">
            <h3 style={{ marginBottom: 8, fontSize: 16 }}>{c.t}</h3>
            <p style={{ fontSize: 13, color: 'var(--muted)' }}>{c.d}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
