import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Heart,
  MapPin,
  MessageSquare,
  PackageCheck,
  Plus,
  Send,
  ShieldCheck,
  Star,
  Trash2,
  Upload
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { StorefrontLayout } from '../../layouts/Shells';
import { api, formatDateTime, formatRupiah } from '../../services/api';

const COURIER_OPTIONS = [
  { name: 'MESGo Express', eta: 'Estimasi 1–2 hari kerja', cost: 18000 },
  { name: 'Reguler', eta: 'Estimasi 2–4 hari kerja', cost: 14000 },
  { name: 'Same Day', eta: 'Tiba di hari yang sama', cost: 35000 }
];

const PAYMENT_OPTIONS = [
  { id: 'Virtual Account BCA', label: 'VA BCA', desc: 'Verifikasi transfer & VA' },
  { id: 'Virtual Account Mandiri', label: 'VA Mandiri', desc: 'Virtual Account otomatis' },
  { id: 'QRIS Instan', label: 'QRIS Instan', desc: 'Scan semua e-wallet & bank' }
];

export function WishlistPage() {
  const { refreshCartCount } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadWishlist = async () => {
    setLoading(true);
    try {
      const res = await api.getWishlist();
      setItems(res.items || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWishlist();
  }, []);

  const handleRemove = async (productId) => {
    await api.toggleWishlist(productId);
    loadWishlist();
  };

  const handleMoveToCart = async (p) => {
    await api.addToCart({
      productId: p.id,
      variant: Array.isArray(p.colors) && p.colors[0] ? p.colors[0] : 'Default',
      qty: 1
    });
    await refreshCartCount();
  };

  return (
    <StorefrontLayout>
      <h1 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 18px' }}>Wishlist Tersimpan</h1>
      {loading ? (
        <div className="card" style={{ padding: 28, textAlign: 'center' }}>Memuat wishlist...</div>
      ) : items.length === 0 ? (
        <div className="card" style={{ padding: 36, textAlign: 'center' }}>
          <Heart size={32} color="#94A3B8" style={{ marginBottom: 8 }} />
          <p className="muted">Belum ada produk di wishlist Anda.</p>
          <Link to="/katalog" className="btn btn-primary btn-sm">Jelajahi Produk</Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 16 }}>
          {items.map((p) => (
            <div key={p.id} className="card" style={{ padding: 14, display: 'grid', gap: 10 }}>
              <Link to={`/produk/${p.id}`}>
                <img src={p.image} alt={p.name} style={{ width: '100%', height: 150, objectFit: 'cover', borderRadius: 10 }} />
              </Link>
              <Link to={`/produk/${p.id}`} style={{ fontWeight: 700, color: '#0F1729', textDecoration: 'none' }}>
                {p.name}
              </Link>
              <div style={{ fontWeight: 800 }}>{formatRupiah(p.price)}</div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => handleMoveToCart(p)}>
                  + Keranjang
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => handleRemove(p.id)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </StorefrontLayout>
  );
}

export function CartPage() {
  const { refreshCartCount } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCart = async () => {
    try {
      const res = await api.getCart();
      setItems(res.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, []);

  const allSelected = items.length > 0 && items.every((i) => i.selected);
  const selectedItems = items.filter((i) => i.selected && i.product);
  const subtotal = selectedItems.reduce((acc, i) => acc + i.product.price * i.qty, 0);

  const toggleAll = async () => {
    const res = await api.updateCartItem({ selectAll: !allSelected });
    setItems(res.items || []);
  };

  const toggleOne = async (item) => {
    const res = await api.updateCartItem({ id: item.id, selected: !item.selected });
    setItems(res.items || []);
  };

  const changeQty = async (item, nextQty) => {
    setError('');
    try {
      const res = await api.updateCartItem({ id: item.id, qty: nextQty });
      setItems(res.items || []);
      await refreshCartCount();
    } catch (err) {
      setError(err.message);
    }
  };

  const removeItem = async (id) => {
    const res = await api.removeCartItem(id);
    setItems(res.items || []);
    await refreshCartCount();
  };

  return (
    <StorefrontLayout>
      <h1 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 18px' }}>Keranjang Belanja</h1>

      {error && (
        <div className="card" style={{ padding: 12, marginBottom: 14, background: '#FEF2F2', color: '#B91C1C' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div className="card" style={{ padding: 28, textAlign: 'center' }}>Memuat keranjang...</div>
      ) : items.length === 0 ? (
        <div className="card" style={{ padding: 36, textAlign: 'center' }}>
          <p className="muted" style={{ marginBottom: 14 }}>Keranjang Anda masih kosong.</p>
          <Link to="/katalog" className="btn btn-primary btn-sm">Mulai Belanja</Link>
        </div>
      ) : (
        <div className="pdp-bottom-grid" style={{ marginTop: 0 }}>
          <div style={{ display: 'grid', gap: 12 }}>
            <div className="card" style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 700, cursor: 'pointer' }}>
                <input type="checkbox" checked={allSelected} onChange={toggleAll} />
                Pilih Semua ({items.length})
              </label>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={async () => {
                  await api.clearCart();
                  setItems([]);
                  await refreshCartCount();
                }}
              >
                Kosongkan
              </button>
            </div>

            {items.map((item) => (
              <div
                key={item.id}
                className="card"
                style={{ padding: 14, display: 'flex', alignItems: 'center', gap: 14 }}
              >
                <input type="checkbox" checked={item.selected} onChange={() => toggleOne(item)} />
                <img
                  src={item.product?.image}
                  alt={item.product?.name}
                  style={{ width: 74, height: 74, objectFit: 'cover', borderRadius: 10 }}
                />
                <div style={{ flex: 1 }}>
                  <Link
                    to={`/produk/${item.productId}`}
                    style={{ fontWeight: 700, color: '#0F1729', textDecoration: 'none' }}
                  >
                    {item.product?.name}
                  </Link>
                  <div className="muted" style={{ fontSize: 12 }}>
                    Varian: {item.variant} • Stok: {item.product?.stock}
                  </div>
                  <div style={{ fontWeight: 800, marginTop: 4 }}>
                    {formatRupiah(item.product?.price || 0)}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid #CBD5E1', borderRadius: 8 }}>
                    <button
                      type="button"
                      onClick={() => item.qty > 1 && changeQty(item, item.qty - 1)}
                      style={{ width: 28, height: 30, border: 'none', background: 'transparent', cursor: 'pointer' }}
                    >
                      -
                    </button>
                    <span style={{ minWidth: 26, textAlign: 'center', fontWeight: 700, fontSize: 13 }}>{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => changeQty(item, item.qty + 1)}
                      style={{ width: 28, height: 30, border: 'none', background: 'transparent', cursor: 'pointer' }}
                    >
                      +
                    </button>
                  </div>
                  <button type="button" className="icon-btn" onClick={() => removeItem(item.id)} aria-label="Hapus">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="card" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 17, fontWeight: 800, margin: '0 0 14px' }}>Ringkasan Belanja</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <span className="muted">Item terpilih ({selectedItems.reduce((a, i) => a + i.qty, 0)})</span>
              <strong>{formatRupiah(subtotal)}</strong>
            </div>
            <div className="muted" style={{ fontSize: 12.5, marginBottom: 18 }}>
              Ongkos kirim dan diskon voucher dihitung akurat oleh server pada tahap Checkout.
            </div>
            <button
              type="button"
              disabled={selectedItems.length === 0}
              onClick={() => navigate('/checkout')}
              className="btn btn-primary btn-full"
            >
              Lanjut ke Checkout ({selectedItems.length})
            </button>
          </div>
        </div>
      )}
    </StorefrontLayout>
  );
}

export function CheckoutPage() {
  const { refreshCartCount } = useAuth();
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [vouchers, setVouchers] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [courier, setCourier] = useState('MESGo Express');
  const [paymentMethod, setPaymentMethod] = useState('Virtual Account BCA');

  const [voucherModalOpen, setVoucherModalOpen] = useState(false);
  const [voucherInput, setVoucherInput] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState(null);
  const [voucherDiscount, setVoucherDiscount] = useState(0);
  const [voucherMsg, setVoucherMsg] = useState('');

  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newAddr, setNewAddr] = useState({
    label: '',
    recipient: '',
    phone: '',
    address: '',
    city: '',
    postalCode: ''
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [cartRes, addrRes, voucherRes] = await Promise.all([
          api.getCart(),
          api.getAddresses(),
          api.getVouchers()
        ]);
        if (!active) return;
        const selected = (cartRes.items || []).filter((i) => i.selected && i.product);
        setCartItems(selected);
        const addrs = addrRes.addresses || [];
        setAddresses(addrs);
        const primary = addrs.find((a) => a.isPrimary) || addrs[0];
        if (primary) setSelectedAddressId(primary.id);
        setVouchers(voucherRes.vouchers || []);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const subtotal = cartItems.reduce((acc, i) => acc + (i.product?.price || 0) * i.qty, 0);
  const shippingCost = COURIER_OPTIONS.find((c) => c.name === courier)?.cost || 18000;

  useEffect(() => {
    if (!appliedVoucher) {
      setVoucherDiscount(0);
      return;
    }
    api
      .validateVoucher(appliedVoucher.code, subtotal, courier)
      .then((res) => {
        setVoucherDiscount(res.discount || 0);
        setVoucherMsg(`Voucher ${appliedVoucher.code} aktif`);
      })
      .catch((err) => {
        setAppliedVoucher(null);
        setVoucherDiscount(0);
        setVoucherMsg(err.message);
      });
  }, [appliedVoucher?.code, subtotal, courier]);

  const handleApplyVoucher = async (codeToTry) => {
    const clean = String(codeToTry || '').trim().toUpperCase();
    if (!clean) return;
    setVoucherMsg('');
    try {
      const res = await api.validateVoucher(clean, subtotal, courier);
      setAppliedVoucher(res.voucher);
      setVoucherDiscount(res.discount || 0);
      setVoucherMsg(`Voucher ${res.voucher.code} berhasil diterapkan.`);
      setVoucherModalOpen(false);
    } catch (err) {
      setVoucherMsg(err.message);
    }
  };

  const handleCreateAddress = async (e) => {
    e.preventDefault();
    try {
      const res = await api.createAddress({ ...newAddr, isPrimary: true });
      const list = res.addresses || [];
      setAddresses(list);
      if (list[0]) setSelectedAddressId(list[0].id);
      setShowAddAddress(false);
      setNewAddr({ label: '', recipient: '', phone: '', address: '', city: '', postalCode: '' });
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      setError('Pilih atau tambahkan alamat pengiriman terlebih dahulu.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await api.createOrder({
        items: cartItems.map((i) => ({
          productId: i.productId,
          variant: i.variant || 'Default',
          qty: i.qty
        })),
        addressId: selectedAddressId,
        courier,
        paymentMethod,
        voucherCode: appliedVoucher?.code || null,
        clearCart: true
      });
      await refreshCartCount();
      navigate(`/pembayaran?orderId=${encodeURIComponent(res.order.id)}`);
    } catch (err) {
      setError(err.message || 'Gagal memproses checkout.');
    } finally {
      setSubmitting(false);
    }
  };

  const estimatedTotal = Math.max(0, subtotal + shippingCost - voucherDiscount);

  if (loading) {
    return (
      <StorefrontLayout>
        <div className="card" style={{ padding: 28, textAlign: 'center' }}>Menyiapkan halaman checkout...</div>
      </StorefrontLayout>
    );
  }

  if (cartItems.length === 0) {
    return (
      <StorefrontLayout>
        <div className="card" style={{ padding: 36, textAlign: 'center' }}>
          <p className="muted" style={{ marginBottom: 14 }}>Tidak ada item terpilih untuk checkout.</p>
          <Link to="/keranjang" className="btn btn-primary btn-sm">Kembali ke Keranjang</Link>
        </div>
      </StorefrontLayout>
    );
  }

  return (
    <StorefrontLayout>
      <h1 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 18px' }}>Checkout Pesanan</h1>

      {error && (
        <div className="card" style={{ padding: 12, marginBottom: 16, background: '#FEF2F2', color: '#B91C1C' }}>
          {error}
        </div>
      )}

      <div className="pdp-bottom-grid" style={{ marginTop: 0 }}>
        {/* Left Column */}
        <div style={{ display: 'grid', gap: 18 }}>
          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>Alamat Pengiriman</h3>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setShowAddAddress((v) => !v)}
              >
                <Plus size={14} /> Tambah Alamat
              </button>
            </div>

            {showAddAddress && (
              <form
                onSubmit={handleCreateAddress}
                style={{ background: '#F8FAFC', borderRadius: 12, padding: 14, marginBottom: 14, display: 'grid', gap: 10 }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <input
                    className="input-soft"
                    placeholder="Label (Rumah/Kantor)"
                    value={newAddr.label}
                    onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                    required
                  />
                  <input
                    className="input-soft"
                    placeholder="Nama Penerima"
                    value={newAddr.recipient}
                    onChange={(e) => setNewAddr({ ...newAddr, recipient: e.target.value })}
                    required
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <input
                    className="input-soft"
                    placeholder="Nomor HP"
                    value={newAddr.phone}
                    onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                    required
                  />
                  <input
                    className="input-soft"
                    placeholder="Kota / Kabupaten"
                    value={newAddr.city}
                    onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                    required
                  />
                </div>
                <input
                  className="input-soft"
                  placeholder="Alamat lengkap jalan, nomor rumah, kecamatan"
                  value={newAddr.address}
                  onChange={(e) => setNewAddr({ ...newAddr, address: e.target.value })}
                  required
                />
                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowAddAddress(false)}>
                    Batal
                  </button>
                  <button type="submit" className="btn btn-primary btn-sm">Simpan Alamat</button>
                </div>
              </form>
            )}

            <div style={{ display: 'grid', gap: 10 }}>
              {addresses.map((addr) => (
                <label
                  key={addr.id}
                  style={{
                    border: selectedAddressId === addr.id ? '1.5px solid #2563EB' : '1px solid #E2E8F0',
                    background: selectedAddressId === addr.id ? '#EFF6FF' : '#FFFFFF',
                    borderRadius: 12,
                    padding: 12,
                    display: 'flex',
                    gap: 10,
                    cursor: 'pointer'
                  }}
                >
                  <input
                    type="radio"
                    name="address"
                    checked={selectedAddressId === addr.id}
                    onChange={() => setSelectedAddressId(addr.id)}
                  />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13.5 }}>
                      {addr.label} • {addr.recipient} ({addr.phone})
                    </div>
                    <div className="muted" style={{ fontSize: 12.5 }}>
                      {addr.address}, {addr.city} {addr.postalCode}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: 20 }}>
            <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 800 }}>Produk Dipesan</h3>
            <div style={{ display: 'grid', gap: 10 }}>
              {cartItems.map((i) => (
                <div key={i.id} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <img
                    src={i.product.image}
                    alt={i.product.name}
                    style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 8 }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 13.5 }}>{i.product.name}</div>
                    <div className="muted" style={{ fontSize: 12 }}>{i.variant} × {i.qty}</div>
                  </div>
                  <strong>{formatRupiah(i.product.price * i.qty)}</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: 20 }}>
            <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 800 }}>Opsi Pengiriman</h3>
            <div style={{ display: 'grid', gap: 8, marginBottom: 18 }}>
              {COURIER_OPTIONS.map((opt) => (
                <label
                  key={opt.name}
                  style={{
                    border: courier === opt.name ? '1.5px solid #2563EB' : '1px solid #E2E8F0',
                    background: courier === opt.name ? '#EFF6FF' : '#FFFFFF',
                    borderRadius: 10,
                    padding: '10px 12px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: 'pointer'
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <input
                      type="radio"
                      name="courier"
                      checked={courier === opt.name}
                      onChange={() => setCourier(opt.name)}
                    />
                    <span>
                      <strong style={{ display: 'block', fontSize: 13.5 }}>{opt.name}</strong>
                      <span className="muted" style={{ fontSize: 12 }}>{opt.eta}</span>
                    </span>
                  </span>
                  <strong>{formatRupiah(opt.cost)}</strong>
                </label>
              ))}
            </div>

            <h3 style={{ margin: '0 0 10px', fontSize: 16, fontWeight: 800 }}>Metode Pembayaran</h3>
            <div className="payment-cards-grid">
              {PAYMENT_OPTIONS.map((pm) => (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setPaymentMethod(pm.id)}
                  className={`payment-option-card ${paymentMethod === pm.id ? 'active' : ''}`}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <CreditCard size={16} color={paymentMethod === pm.id ? '#2563EB' : '#64748B'} />
                    <input type="radio" readOnly checked={paymentMethod === pm.id} />
                  </div>
                  <strong style={{ fontSize: 13 }}>{pm.label}</strong>
                  <span className="muted" style={{ fontSize: 11.5 }}>{pm.desc}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (Figma 1:1): Info box TOP -> Voucher -> Ganti voucher outline -> Ringkasan -> Bayar -> Terms */}
        <div style={{ display: 'grid', gap: 14 }}>
          <div
            style={{
              background: '#EFF6FF',
              border: '1px solid #BFDBFE',
              borderRadius: 12,
              padding: 14,
              display: 'flex',
              gap: 10,
              alignItems: 'flex-start',
              color: '#1E40AF'
            }}
          >
            <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ fontSize: 12.5, lineHeight: 1.5 }}>
              <strong>Alamat terverifikasi —</strong> Pengiriman dilindungi garansi resmi MESGo dan pelacakan POD kurir.
            </div>
          </div>

          <div className="card" style={{ padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <strong style={{ fontSize: 14.5 }}>Voucher Promo</strong>
              {appliedVoucher && <span className="pill pill-green">{appliedVoucher.code}</span>}
            </div>
            {voucherMsg && (
              <div className="muted" style={{ fontSize: 12, marginBottom: 8 }}>{voucherMsg}</div>
            )}
            <button
              type="button"
              onClick={() => setVoucherModalOpen((v) => !v)}
              className="btn btn-outline btn-full btn-sm"
            >
              {appliedVoucher ? 'Ganti voucher' : 'Pilih / Pakai voucher'}
            </button>

            {voucherModalOpen && (
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #F1F5F9', display: 'grid', gap: 8 }}>
                <div style={{ display: 'flex', gap: 6 }}>
                  <input
                    className="input-soft"
                    style={{ height: 36 }}
                    value={voucherInput}
                    onChange={(e) => setVoucherInput(e.target.value)}
                    placeholder="Kode (cth: HEMAT50)"
                  />
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleApplyVoucher(voucherInput)}
                  >
                    Pakai
                  </button>
                </div>
                {vouchers.map((v) => (
                  <button
                    key={v.code}
                    type="button"
                    onClick={() => handleApplyVoucher(v.code)}
                    style={{
                      textAlign: 'left',
                      padding: 8,
                      borderRadius: 8,
                      border: '1px solid #E2E8F0',
                      background: '#F8FAFC',
                      cursor: 'pointer',
                      fontSize: 12
                    }}
                  >
                    <strong>{v.code}</strong> — {v.title} (Min. {formatRupiah(v.minSpend)})
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="card" style={{ padding: 20 }}>
            <h3 style={{ margin: '0 0 14px', fontSize: 16, fontWeight: 800 }}>Ringkasan Pembayaran</h3>
            <div style={{ display: 'grid', gap: 9, fontSize: 13.5, marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="muted">Subtotal Produk</span>
                <span>{formatRupiah(subtotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="muted">Ongkos Kirim ({courier})</span>
                <span>{formatRupiah(shippingCost)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#15803D' }}>
                <span>Diskon Voucher</span>
                <span>-{formatRupiah(voucherDiscount)}</span>
              </div>
              <div
                style={{
                  borderTop: '1px solid #E2E8F0',
                  paddingTop: 10,
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 17,
                  fontWeight: 800
                }}
              >
                <span>Total Tagihan</span>
                <span>{formatRupiah(estimatedTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={handlePlaceOrder}
              className="btn btn-primary btn-full"
            >
              {submitting ? 'Membuat Pesanan...' : `Bayar ${formatRupiah(estimatedTotal)}`}
            </button>

            <p className="muted" style={{ fontSize: 11.5, textAlign: 'center', margin: '10px 0 0' }}>
              Dengan membayar, Anda menyetujui syarat pembelian MESGo.
            </p>
          </div>
        </div>
      </div>
    </StorefrontLayout>
  );
}

export function PaymentStatusPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const orderIdParam = searchParams.get('orderId');

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('mbanking');
  const [copied, setCopied] = useState(false);

  const [senderName, setSenderName] = useState('');
  const [senderBank, setSenderBank] = useState('BCA');
  const [proofFile, setProofFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState('');
  const [timeLeftText, setTimeLeftText] = useState('--:--:--');

  const loadOrder = async () => {
    setError('');
    try {
      let target = null;
      if (orderIdParam) {
        const res = await api.getOrder(orderIdParam);
        target = res.order;
      } else {
        const res = await api.getOrders();
        target =
          (res.orders || []).find((o) => o.status === 'Menunggu bayar') ||
          (res.orders || [])[0] ||
          null;
      }
      setOrder(target);
      if (target && !senderName) {
        setSenderName(target.buyerName || '');
      }
      if (target && target.paymentStatus === 'Lunas' && target.status !== 'Menunggu bayar') {
        navigate(`/pembayaran-berhasil?orderId=${encodeURIComponent(target.id)}`, { replace: true });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
  }, [orderIdParam]);

  useEffect(() => {
    if (!order?.expiresAt) return undefined;
    const tick = () => {
      const diff = new Date(order.expiresAt).getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeftText('00:00:00 (Kedaluwarsa)');
        return;
      }
      const h = String(Math.floor(diff / 3600000)).padStart(2, '0');
      const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
      const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
      setTimeLeftText(`${h}:${m}:${s}`);
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [order?.expiresAt]);

  const handleUploadProof = async (e) => {
    e.preventDefault();
    if (!proofFile) {
      setError('Pilih file foto/PDF bukti transfer terlebih dahulu.');
      return;
    }
    setError('');
    setMsg('');
    setUploading(true);
    try {
      const uploaded = await api.uploadFile(proofFile, 'payment');
      const res = await api.uploadPaymentProof({
        orderId: order.id,
        proofUrl: uploaded.url,
        senderName: senderName.trim(),
        senderBank: senderBank.trim()
      });
      setOrder(res.order);
      setMsg('Bukti transfer berhasil diunggah! Divisi Keuangan akan memverifikasi pembayaran Anda.');
      setProofFile(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleCancelOrder = async () => {
    setError('');
    try {
      const res = await api.cancelOrder(order.id);
      setOrder(res.order);
      setMsg('Pesanan berhasil dibatalkan dan stok dikembalikan.');
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <StorefrontLayout>
        <div className="card" style={{ padding: 28, textAlign: 'center' }}>Memuat status pembayaran...</div>
      </StorefrontLayout>
    );
  }

  if (!order) {
    return (
      <StorefrontLayout>
        <div className="card" style={{ padding: 36, textAlign: 'center' }}>
          <p className="muted">Tidak ada transaksi pembayaran aktif.</p>
          <Link to="/pesanan" className="btn btn-primary btn-sm">Lihat Riwayat Pesanan</Link>
        </div>
      </StorefrontLayout>
    );
  }

  return (
    <StorefrontLayout>
      <div style={{ maxWidth: 880, margin: '0 auto' }}>
        {/* Step Indicator */}
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 20, fontSize: 13, fontWeight: 700 }}>
          <span className="pill pill-green">01 Checkout</span>
          <span>→</span>
          <span className="pill pill-blue">02 Menunggu Pembayaran</span>
          <span>→</span>
          <span className="pill" style={{ background: '#E2E8F0', color: '#475569' }}>03 Diproses Penjual</span>
        </div>

        {msg && (
          <div className="card" style={{ padding: 12, marginBottom: 14, background: '#ECFDF5', color: '#065F46' }}>
            {msg}
          </div>
        )}
        {error && (
          <div className="card" style={{ padding: 12, marginBottom: 14, background: '#FEF2F2', color: '#B91C1C' }}>
            {error}
          </div>
        )}

        <div className="card" style={{ padding: 22, marginBottom: 18 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, marginBottom: 16 }}>
            <div>
              <div className="muted" style={{ fontSize: 12.5 }}>ID Pesanan: {order.id}</div>
              <h1 style={{ fontSize: 22, fontWeight: 800, margin: '2px 0' }}>
                Total Pembayaran: {formatRupiah(order.total)}
              </h1>
              <span className="pill pill-amber">{order.status} • {order.paymentStatus}</span>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="muted" style={{ fontSize: 12 }}>Batas Pembayaran (24 Jam)</div>
              <div style={{ fontWeight: 800, fontSize: 18, color: '#DC2626', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Clock size={16} /> {timeLeftText}
              </div>
            </div>
          </div>

          <div
            style={{
              background: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: 12,
              padding: 16,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 16
            }}
          >
            <div>
              <div className="muted" style={{ fontSize: 12 }}>{order.paymentMethod}</div>
              <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: '0.04em' }}>
                {order.vaNumber || '-'}
              </div>
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                navigator.clipboard?.writeText(order.vaNumber || '').catch(() => {});
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              }}
            >
              <Copy size={14} /> {copied ? 'Disalin' : 'Salin Nomor'}
            </button>
          </div>

          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            {[
              ['mbanking', 'Mobile Banking'],
              ['atm', 'ATM'],
              ['ibanking', 'Internet Banking']
            ].map(([k, label]) => (
              <button
                key={k}
                type="button"
                className={`btn btn-sm ${tab === k ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setTab(k)}
              >
                {label}
              </button>
            ))}
          </div>

          <ol style={{ margin: 0, paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
            {tab === 'mbanking' && (
              <>
                <li>Buka aplikasi m-Banking bank Anda lalu pilih menu Transfer / Virtual Account.</li>
                <li>Masukkan nomor rekening / VA <strong>{order.vaNumber}</strong> dan nominal tepat <strong>{formatRupiah(order.total)}</strong>.</li>
                <li>Simpan struk bukti transfer lalu unggah di form di bawah ini untuk diverifikasi tim Keuangan.</li>
              </>
            )}
            {tab === 'atm' && (
              <>
                <li>Masukkan kartu ATM &amp; PIN, pilih Transaksi Lainnya &gt; Pembayaran &gt; Virtual Account.</li>
                <li>Input nomor <strong>{order.vaNumber}</strong> dan konfirmasi nominal.</li>
              </>
            )}
            {tab === 'ibanking' && (
              <>
                <li>Login ke Internet Banking, pilih menu Pembayaran Tagihan / VA.</li>
                <li>Lakukan otorisasi token dan simpan resi transaksi digital.</li>
              </>
            )}
          </ol>
        </div>

        {/* Upload Bukti Transfer (Real backend proof flow!) */}
        {order.status === 'Menunggu bayar' && (
          <div className="card" style={{ padding: 22 }}>
            <h3 style={{ margin: '0 0 6px', fontSize: 17, fontWeight: 800 }}>Unggah Bukti Transfer</h3>
            <p className="muted" style={{ fontSize: 13, margin: '0 0 14px' }}>
              Status pesanan berubah menjadi <strong>Diproses</strong> setelah dikonfirmasi Divisi Keuangan atau webhook gateway resmi.
            </p>

            {order.payment?.proofUrl && (
              <div style={{ background: '#F8FAFC', borderRadius: 10, padding: 12, marginBottom: 14 }}>
                <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>
                  Bukti Terakhir Diunggah ({order.payment.senderName} • {order.payment.senderBank}):
                </div>
                <img
                  src={order.payment.proofUrl}
                  alt="Bukti bayar"
                  style={{ maxHeight: 160, borderRadius: 8, border: '1px solid #E2E8F0' }}
                />
                {order.payment.rejectionReason && (
                  <div style={{ color: '#B91C1C', fontSize: 12.5, marginTop: 6 }}>
                    Ditolak: {order.payment.rejectionReason}
                  </div>
                )}
              </div>
            )}

            <form onSubmit={handleUploadProof} style={{ display: 'grid', gap: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <input
                  className="input-soft"
                  placeholder="Nama Pengirim di Rekening"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  required
                />
                <input
                  className="input-soft"
                  placeholder="Bank / E-Wallet Pengirim"
                  value={senderBank}
                  onChange={(e) => setSenderBank(e.target.value)}
                  required
                />
              </div>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => setProofFile(e.target.files?.[0] || null)}
                required
              />
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <button type="submit" className="btn btn-primary" disabled={uploading}>
                  <Upload size={16} /> {uploading ? 'Mengunggah...' : 'Kirim Bukti Transfer'}
                </button>
                <button type="button" className="btn btn-outline" onClick={loadOrder}>
                  Cek Status Terbaru
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ color: '#B91C1C', borderColor: '#FECACA' }}
                  onClick={handleCancelOrder}
                >
                  Batalkan Pesanan
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </StorefrontLayout>
  );
}

export function PaymentSuccessPage() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        if (orderId) {
          const res = await api.getOrder(orderId);
          setOrder(res.order);
        } else {
          const res = await api.getOrders();
          const paid = (res.orders || []).find((o) => o.paymentStatus === 'Lunas') || res.orders?.[0];
          setOrder(paid || null);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [orderId]);

  if (loading) {
    return (
      <StorefrontLayout>
        <div className="card" style={{ padding: 28, textAlign: 'center' }}>Memuat detail konfirmasi...</div>
      </StorefrontLayout>
    );
  }

  return (
    <StorefrontLayout>
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        <div className="card" style={{ padding: 28, textAlign: 'center', marginBottom: 18 }}>
          <CheckCircle2 size={46} color="#16A34A" style={{ marginBottom: 10 }} />
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 6px' }}>Pembayaran Terkonfirmasi</h1>
          <p className="muted" style={{ margin: '0 0 18px' }}>
            {order
              ? `Pesanan ${order.id} telah lunas (${order.paymentMethod}) dan diteruskan ke penjual.`
              : 'Pesanan berhasil diproses.'}
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
            {order && (
              <Link to={`/pesanan/${order.id}`} className="btn btn-primary">
                Lacak Pesanan
              </Link>
            )}
            <Link to="/katalog" className="btn btn-outline">
              Belanja Lagi
            </Link>
          </div>
        </div>

        {order && (
          <div className="card" style={{ padding: 22, display: 'grid', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <strong>Rincian Pesanan ({order.id})</strong>
              <span className="pill pill-green">{order.status}</span>
            </div>
            <div className="muted" style={{ fontSize: 13 }}>
              Dikirim ke: <strong>{order.address?.recipient}</strong> — {order.address?.address}, {order.address?.city}
            </div>
            {order.items.map((it) => (
              <div key={it.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5 }}>
                <span>{it.name} ({it.variant}) × {it.qty}</span>
                <strong>{formatRupiah(it.unitPrice * it.qty)}</strong>
              </div>
            ))}
            <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: 10, display: 'flex', justifyContent: 'space-between', fontWeight: 800 }}>
              <span>Total Dibayar</span>
              <span>{formatRupiah(order.total)}</span>
            </div>
          </div>
        )}
      </div>
    </StorefrontLayout>
  );
}

export function OrderHistoryPage() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .getOrders({ status: statusFilter !== 'Semua' ? statusFilter : undefined })
      .then((res) => setOrders(res.orders || []))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  const statuses = ['Semua', 'Menunggu bayar', 'Diproses', 'Menunggu Pickup', 'Dalam Pengiriman', 'Selesai', 'Komplain', 'Dibatalkan'];

  return (
    <StorefrontLayout>
      <h1 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 14px' }}>Riwayat Pesanan Saya</h1>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
        {statuses.map((st) => (
          <button
            key={st}
            type="button"
            className={`btn btn-sm ${statusFilter === st ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setStatusFilter(st)}
          >
            {st}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="card" style={{ padding: 28, textAlign: 'center' }}>Memuat riwayat pesanan...</div>
      ) : orders.length === 0 ? (
        <div className="card" style={{ padding: 36, textAlign: 'center' }}>
          <p className="muted">Belum ada pesanan untuk status "{statusFilter}".</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 14 }}>
          {orders.map((ord) => (
            <div key={ord.id} className="card" style={{ padding: 18 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10, marginBottom: 12 }}>
                <div>
                  <strong style={{ fontSize: 15 }}>{ord.id}</strong>
                  <span className="muted" style={{ fontSize: 12, marginLeft: 10 }}>
                    {formatDateTime(ord.createdAt)} • {ord.sellerName}
                  </span>
                </div>
                <span
                  className={`pill ${
                    ord.status === 'Selesai'
                      ? 'pill-green'
                      : ord.status === 'Dibatalkan' || ord.status === 'Komplain'
                        ? 'pill-red'
                        : 'pill-blue'
                  }`}
                >
                  {ord.status}
                </span>
              </div>

              {ord.items.map((it) => (
                <div key={it.id} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                  <img src={it.image} alt={it.name} style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 8 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 13.5 }}>{it.name}</div>
                    <div className="muted" style={{ fontSize: 12 }}>{it.variant} × {it.qty}</div>
                  </div>
                  <strong>{formatRupiah(it.unitPrice * it.qty)}</strong>
                </div>
              ))}

              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid #F1F5F9', gap: 10 }}>
                <div>
                  <span className="muted" style={{ fontSize: 12.5 }}>Total: </span>
                  <strong style={{ fontSize: 15 }}>{formatRupiah(ord.total)}</strong>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {ord.status === 'Menunggu bayar' && (
                    <Link to={`/pembayaran?orderId=${ord.id}`} className="btn btn-primary btn-sm">
                      Bayar / Upload Bukti
                    </Link>
                  )}
                  {ord.status === 'Selesai' && (
                    <Link to={`/ulasan/${ord.id}`} className="btn btn-outline btn-sm">
                      <Star size={14} /> Beri Ulasan
                    </Link>
                  )}
                  <Link to={`/pesanan/${ord.id}`} className="btn btn-outline btn-sm">
                    Detail Pesanan
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </StorefrontLayout>
  );
}

export function OrderDetailPage() {
  const { id: orderId = '' } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('Barang Rusak / Cacat');
  const [description, setDescription] = useState('');
  const [evidenceFile, setEvidenceFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getOrder(orderId)
      .then((res) => setOrder(res.order))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [orderId]);

  const handleComplaint = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    setSubmitting(true);
    try {
      let evidenceUrl = null;
      if (evidenceFile) {
        const up = await api.uploadFile(evidenceFile, 'complaint');
        evidenceUrl = up.url;
      }
      await api.submitComplaint({
        orderId: order.id,
        category,
        description,
        evidenceUrl
      });
      setMsg('Komplain berhasil dikirim dan sedang ditinjau oleh tim CS.');
      const refreshed = await api.getOrder(order.id);
      setOrder(refreshed.order);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <StorefrontLayout>
        <div className="card" style={{ padding: 28, textAlign: 'center' }}>Memuat detail pesanan...</div>
      </StorefrontLayout>
    );
  }

  if (!order) {
    return (
      <StorefrontLayout>
        <div className="card" style={{ padding: 28, textAlign: 'center' }}>
          <p>{error || 'Pesanan tidak ditemukan.'}</p>
          <Link to="/pesanan" className="btn btn-primary btn-sm">Kembali</Link>
        </div>
      </StorefrontLayout>
    );
  }

  return (
    <StorefrontLayout>
      <div style={{ maxWidth: 920, margin: '0 auto', display: 'grid', gap: 18 }}>
        <div className="card" style={{ padding: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>Pesanan {order.id}</h1>
              <div className="muted" style={{ fontSize: 13 }}>
                Kurir: {order.courier} {order.trackingNumber ? `• Resi: ${order.trackingNumber}` : ''}
              </div>
            </div>
            <span className="pill pill-blue">{order.status}</span>
          </div>

          <div style={{ background: '#F8FAFC', borderRadius: 10, padding: 12, marginBottom: 14, fontSize: 13 }}>
            <strong>Alamat Pengiriman:</strong> {order.address?.recipient} ({order.address?.phone}) —{' '}
            {order.address?.address}, {order.address?.city}
          </div>

          {order.items.map((it) => (
            <div key={it.id} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
              <img src={it.image} alt={it.name} style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 8 }} />
              <div style={{ flex: 1 }}>
                <strong>{it.name}</strong>
                <div className="muted" style={{ fontSize: 12 }}>{it.variant} × {it.qty}</div>
              </div>
              <strong>{formatRupiah(it.unitPrice * it.qty)}</strong>
            </div>
          ))}
        </div>

        {/* Real Proof of Delivery Card */}
        {order.pod && (
          <div className="card" style={{ padding: 22 }}>
            <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 800 }}>
              <PackageCheck size={17} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              Bukti Serah Terima Pengiriman (POD)
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
              <img
                src={order.pod.photoUrl}
                alt="Bukti POD"
                style={{ width: 160, height: 120, objectFit: 'cover', borderRadius: 10, border: '1px solid #E2E8F0' }}
              />
              <div style={{ display: 'grid', gap: 4, fontSize: 13.5 }}>
                <div><strong>Diterima oleh:</strong> {order.pod.receiverName}</div>
                <div><strong>Koordinat GPS:</strong> {order.pod.gps}</div>
                <div><strong>Waktu Diterima:</strong> {formatDateTime(order.pod.deliveredAt)}</div>
                {order.pod.note && <div className="muted">Catatan: {order.pod.note}</div>}
              </div>
            </div>
          </div>
        )}

        {/* Timeline */}
        <div className="card" style={{ padding: 22 }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 800 }}>Linimasa Status</h3>
          <div style={{ display: 'grid', gap: 10 }}>
            {order.timeline.map((step, i) => (
              <div key={i} style={{ display: 'flex', gap: 12, fontSize: 13.5 }}>
                <span className="muted" style={{ minWidth: 110 }}>{step.time}</span>
                <span>{step.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Complaints History / Submission */}
        {order.complaints?.length > 0 && (
          <div className="card" style={{ padding: 22 }}>
            <h3 style={{ margin: '0 0 10px', fontSize: 16, fontWeight: 800 }}>Status Komplain</h3>
            {order.complaints.map((c) => (
              <div key={c.id} style={{ background: '#FEF2F2', borderRadius: 10, padding: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <strong>{c.id} • {c.category}</strong>
                  <span className="pill pill-amber">{c.status}</span>
                </div>
                <p style={{ margin: '0 0 6px', fontSize: 13 }}>{c.description}</p>
                {c.decisionNote && (
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#1E3A8A' }}>
                    Keputusan CS ({c.decision}): {c.decisionNote}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {msg && <div className="card" style={{ padding: 12, background: '#ECFDF5', color: '#065F46' }}>{msg}</div>}
        {error && <div className="card" style={{ padding: 12, background: '#FEF2F2', color: '#B91C1C' }}>{error}</div>}

        {order.status === 'Selesai' && (
          <div className="card" style={{ padding: 22 }}>
            <h3 style={{ margin: '0 0 6px', fontSize: 16, fontWeight: 800 }}>Ajukan Komplain / Retur (Maks. 7 Hari)</h3>
            <p className="muted" style={{ fontSize: 12.5, margin: '0 0 12px' }}>
              Sertakan alasan dan foto bukti jika produk tidak sesuai atau rusak saat diterima.
            </p>
            <form onSubmit={handleComplaint} style={{ display: 'grid', gap: 10 }}>
              <select
                className="input-soft"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option>Barang Rusak / Cacat</option>
                <option>Produk Tidak Sesuai</option>
                <option>Aksesori Kurang Lengkap</option>
                <option>Kendala Fungsi</option>
              </select>
              <textarea
                rows={3}
                className="input-soft"
                style={{ height: 'auto', padding: 12 }}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan kronologi dan keluhan minimal 10 karakter..."
                required
              />
              <input type="file" accept="image/*,video/*" onChange={(e) => setEvidenceFile(e.target.files?.[0] || null)} />
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Mengirim Komplain...' : 'Kirim Komplain ke CS'}
              </button>
            </form>
          </div>
        )}
      </div>
    </StorefrontLayout>
  );
}

export function ReviewPage() {
  const { id: orderId = '' } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [rating, setRating] = useState(5);
  const [tags, setTags] = useState(['Kualitas Premium']);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api
      .getOrder(orderId)
      .then((res) => {
        setOrder(res.order);
        if (res.order?.items?.[0]) setSelectedProductId(res.order.items[0].productId);
      })
      .catch((err) => setError(err.message));
  }, [orderId]);

  const toggleTag = (t) => {
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      await api.submitReview({
        orderId: order.id,
        productId: selectedProductId,
        rating,
        tags,
        comment
      });
      setMsg('Terima kasih! Ulasan Anda berhasil disimpan dan rating produk diperbarui.');
      setTimeout(() => navigate(`/produk/${selectedProductId}`), 1200);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <StorefrontLayout>
      <div className="card" style={{ maxWidth: 640, margin: '0 auto', padding: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, margin: '0 0 8px' }}>Beri Ulasan Produk</h1>
        {error && <div style={{ color: '#B91C1C', marginBottom: 12 }}>{error}</div>}
        {msg && <div style={{ color: '#065F46', marginBottom: 12 }}>{msg}</div>}

        {order && (
          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
            <div>
              <label style={{ fontWeight: 700, fontSize: 13, display: 'block', marginBottom: 6 }}>Pilih Produk</label>
              <select
                className="input-soft"
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
              >
                {order.items.map((it) => (
                  <option key={it.productId} value={it.productId}>
                    {it.name} ({it.variant})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontWeight: 700, fontSize: 13, display: 'block', marginBottom: 6 }}>Penilaian Bintang</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="btn btn-outline btn-sm"
                  >
                    <Star size={18} fill={star <= rating ? '#F59E0B' : 'none'} color="#F59E0B" />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label style={{ fontWeight: 700, fontSize: 13, display: 'block', marginBottom: 6 }}>Highlight Pengalaman</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {['Kualitas Premium', 'Pengiriman Cepat', 'Packing Rapi', 'Sesuai Deskripsi', 'Suara Jernih'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => toggleTag(t)}
                    className={`btn btn-sm ${tags.includes(t) ? 'btn-primary' : 'btn-outline'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label style={{ fontWeight: 700, fontSize: 13, display: 'block', marginBottom: 6 }}>Komentar Ulasan</label>
              <textarea
                rows={4}
                className="input-soft"
                style={{ height: 'auto', padding: 12 }}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Ceritakan pengalaman memakai produk ini..."
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full">Kirim Ulasan</button>
          </form>
        )}
      </div>
    </StorefrontLayout>
  );
}

export function ChatPage() {
  const [tab, setTab] = useState('chat');
  const [messages, setMessages] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [discussions, setDiscussions] = useState([]);
  const [text, setText] = useState('');

  const loadSupport = async () => {
    const res = await api.getSupport();
    setMessages(res.messages || []);
    setComplaints(res.complaints || []);
    setDiscussions(res.discussions || []);
  };

  useEffect(() => {
    loadSupport();
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    await api.sendSupportChat({ text: text.trim() });
    setText('');
    loadSupport();
  };

  return (
    <StorefrontLayout>
      <div style={{ maxWidth: 880, margin: '0 auto' }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 14px' }}>Pusat Pesan &amp; Bantuan CS</h1>
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <button type="button" className={`btn btn-sm ${tab === 'chat' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('chat')}>
            <MessageSquare size={14} /> Chat CS ({messages.length})
          </button>
          <button type="button" className={`btn btn-sm ${tab === 'complaints' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('complaints')}>
            Komplain Saya ({complaints.length})
          </button>
          <button type="button" className={`btn btn-sm ${tab === 'discussions' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('discussions')}>
            Diskusi Produk ({discussions.length})
          </button>
        </div>

        {tab === 'chat' && (
          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: 'grid', gap: 10, maxHeight: 360, overflowY: 'auto', marginBottom: 14 }}>
              {messages.map((m) => (
                <div
                  key={m.id}
                  style={{
                    padding: 12,
                    borderRadius: 12,
                    background: m.senderRole === 'pembeli' ? '#EFF6FF' : '#F1F5F9',
                    justifySelf: m.senderRole === 'pembeli' ? 'end' : 'start',
                    maxWidth: '80%'
                  }}
                >
                  <div style={{ fontSize: 11.5, fontWeight: 700, marginBottom: 2 }}>{m.senderName}</div>
                  <div style={{ fontSize: 13.5 }}>{m.text}</div>
                </div>
              ))}
            </div>
            <form onSubmit={handleSend} style={{ display: 'flex', gap: 8 }}>
              <input
                className="input-soft"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Tulis pesan untuk CS MESGo..."
              />
              <button type="submit" className="btn btn-primary">
                <Send size={15} /> Kirim
              </button>
            </form>
          </div>
        )}

        {tab === 'complaints' && (
          <div style={{ display: 'grid', gap: 12 }}>
            {complaints.length === 0 ? (
              <div className="card" style={{ padding: 24 }}>Belum ada komplain yang diajukan.</div>
            ) : (
              complaints.map((c) => (
                <div key={c.id} className="card" style={{ padding: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <strong>{c.orderId} • {c.category}</strong>
                    <span className="pill pill-blue">{c.status}</span>
                  </div>
                  <p style={{ margin: '0 0 6px', fontSize: 13 }}>{c.description}</p>
                  {c.decisionNote && <div className="muted" style={{ fontSize: 12.5 }}>Keputusan CS: {c.decisionNote}</div>}
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'discussions' && (
          <div style={{ display: 'grid', gap: 12 }}>
            {discussions.length === 0 ? (
              <div className="card" style={{ padding: 24 }}>Belum ada diskusi produk.</div>
            ) : (
              discussions.map((d) => (
                <div key={d.id} className="card" style={{ padding: 16 }}>
                  <div className="muted" style={{ fontSize: 12 }}>{d.productName}</div>
                  <div style={{ fontWeight: 700, margin: '4px 0' }}>{d.question}</div>
                  <div style={{ fontSize: 13, color: '#2563EB' }}>
                    {d.answer ? `Jawaban: ${d.answer}` : 'Menunggu jawaban penjual...'}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </StorefrontLayout>
  );
}

export function AccountSettingsPage() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [addresses, setAddresses] = useState([]);
  const [msg, setMsg] = useState('');
  const [newAddr, setNewAddr] = useState({
    label: '',
    recipient: '',
    phone: '',
    address: '',
    city: '',
    postalCode: ''
  });

  const loadAddresses = () => api.getAddresses().then((res) => setAddresses(res.addresses || []));

  useEffect(() => {
    loadAddresses();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setMsg('');
    await updateProfile({ name, phone });
    setMsg('Profil berhasil diperbarui.');
  };

  const handleSetPrimary = async (id) => {
    const res = await api.updateAddress({ id, isPrimary: true });
    setAddresses(res.addresses || []);
  };

  const handleAddAddr = async (e) => {
    e.preventDefault();
    const res = await api.createAddress({ ...newAddr, isPrimary: addresses.length === 0 });
    setAddresses(res.addresses || []);
    setNewAddr({ label: '', recipient: '', phone: '', address: '', city: '', postalCode: '' });
  };

  return (
    <StorefrontLayout>
      <div style={{ maxWidth: 880, margin: '0 auto', display: 'grid', gap: 20 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>Pengaturan Akun</h1>

        <div className="card" style={{ padding: 22 }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 800 }}>Data Profil Pembeli</h3>
          {msg && <div style={{ color: '#065F46', marginBottom: 10 }}>{msg}</div>}
          <form onSubmit={handleSaveProfile} style={{ display: 'grid', gap: 12 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600 }}>Email (Tetap)</label>
              <input className="input-soft" value={user?.email || ''} disabled />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600 }}>Nama Lengkap</label>
                <input className="input-soft" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600 }}>Nomor HP</label>
                <input className="input-soft" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ justifySelf: 'start' }}>
              Simpan Perubahan Profil
            </button>
          </form>
        </div>

        <div className="card" style={{ padding: 22 }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 800 }}>
            <MapPin size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} /> Buku Alamat Pengiriman
          </h3>
          <div style={{ display: 'grid', gap: 10, marginBottom: 18 }}>
            {addresses.map((a) => (
              <div
                key={a.id}
                style={{
                  border: a.isPrimary ? '1.5px solid #2563EB' : '1px solid #E2E8F0',
                  borderRadius: 10,
                  padding: 12,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <strong>{a.label}</strong> {a.isPrimary && <span className="pill pill-blue">Utama</span>}
                  <div style={{ fontSize: 13 }}>{a.recipient} • {a.phone}</div>
                  <div className="muted" style={{ fontSize: 12.5 }}>{a.address}, {a.city}</div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {!a.isPrimary && (
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => handleSetPrimary(a.id)}>
                      Jadikan Utama
                    </button>
                  )}
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={async () => {
                      const res = await api.deleteAddress(a.id);
                      setAddresses(res.addresses || []);
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddAddr} style={{ display: 'grid', gap: 10, background: '#F8FAFC', padding: 14, borderRadius: 12 }}>
            <strong style={{ fontSize: 13.5 }}>Tambah Alamat Baru</strong>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <input className="input-soft" placeholder="Label" value={newAddr.label} onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })} required />
              <input className="input-soft" placeholder="Penerima" value={newAddr.recipient} onChange={(e) => setNewAddr({ ...newAddr, recipient: e.target.value })} required />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <input className="input-soft" placeholder="Telepon" value={newAddr.phone} onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })} required />
              <input className="input-soft" placeholder="Kota" value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} required />
            </div>
            <input className="input-soft" placeholder="Alamat lengkap" value={newAddr.address} onChange={(e) => setNewAddr({ ...newAddr, address: e.target.value })} required />
            <button type="submit" className="btn btn-primary btn-sm" style={{ justifySelf: 'start' }}>Tambah Alamat</button>
          </form>
        </div>
      </div>
    </StorefrontLayout>
  );
}
