import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Heart, Play, Smartphone, Headphones, Home as HomeIcon, Shirt, CheckCircle2 } from 'lucide-react';
import { api, formatRp } from '../../services/api';

export function HomePage({ onRefreshCart, showToast }) {
  const nav = useNavigate();
  const [products, setProducts] = useState([]);

  useEffect(() => {
    api.getProducts().then((d) => setProducts(d.products || []));
  }, []);

  async function flashBuy(p) {
    await api.addToCart({ productId: p.id, variant: p.variants[0] || 'Putih', qty: 1 });
    await onRefreshCart();
    showToast(`${p.name} ditambahkan ke keranjang`);
    nav(`/produk/${p.id}`);
  }

  return (
    <div>
      {/* HERO BANNER — Figma Desktop - Home */}
      <section className="hero">
        <div>
          <span className="pill" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', marginBottom: 14 }}>PROMO AKHIR TAHUN</span>
          <h1 className="hero-title">Diskon Akhir Tahun</h1>
          <p className="hero-sub">Hingga 70% untuk semua kategori. Belanja sekarang!</p>
          <Link to="/promo" className="hero-btn">Lihat Semua Promo</Link>
        </div>
        <div className="hero-img-box">
          <img
            src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80"
            alt="Diskon Akhir Tahun"
          />
        </div>
      </section>

      {/* PRODUK TERBARU */}
      <section style={{ marginBottom: 40 }}>
        <div className="section-row">
          <h2 className="section-title">Produk Terbaru</h2>
          <Link to="/katalog" className="section-link">Lihat Semua</Link>
        </div>
        <div className="product-grid">
          {products.slice(0, 3).map((p) => (
            <div key={p.id} className="product-card">
              <Link to={`/produk/${p.id}`} className="product-img">
                <img src={p.image} alt={p.name} />
              </Link>
              <div className="product-info">
                <span className="pill" style={{ fontSize: 10 }}>{p.badge || 'BARU'}</span>
                <div className="product-name">{p.name}</div>
                <div className="product-cat">{p.category}</div>
                <div style={{ marginTop: 10 }}>
                  <span className="product-price">{formatRp(p.price)}</span>
                </div>
              </div>
              <div className="product-actions">
                <Link to={`/produk/${p.id}`} className="btn btn-primary btn-sm btn-full">Lihat Detail</Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* KATEGORI PRODUK */}
      <section style={{ marginBottom: 40 }}>
        <div className="section-row">
          <h2 className="section-title">Kategori Produk</h2>
          <Link to="/katalog" className="section-link">Lihat Semua</Link>
        </div>
        <div className="cat-grid">
          {[
            { name: 'Gadget', count: 128, Icon: Smartphone },
            { name: 'Audio', count: 64, Icon: Headphones },
            { name: 'Rumah Tangga', count: 91, Icon: HomeIcon },
            { name: 'Fashion', count: 156, Icon: Shirt }
          ].map((c) => {
            const Icon = c.Icon;
            return (
              <Link key={c.name} to={`/katalog?category=${encodeURIComponent(c.name)}`} className="cat-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Icon size={24} style={{ color: 'var(--blue)' }} />
                  <span className="cat-count">{c.count}</span>
                </div>
                <div className="cat-name">{c.name}</div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FLASH SALE */}
      <section>
        <div className="section-row">
          <h2 className="section-title">Flash Sale</h2>
          <Link to="/katalog" className="section-link">Lihat Semua</Link>
        </div>
        <div className="flash-grid">
          <div className="flash-box">
            <div className="fs-label">Hari Ini &nbsp;&nbsp;&nbsp; 18:30 WIB</div>
            <div className="fs-title">Flash Sale 70%</div>
            <div className="fs-desc">Produk terlaris dengan harga spesial untuk pembelian cepat.</div>
            <div className="fs-timer">Sisa 12 menit • 3 produk tersisa</div>
          </div>
          <div className="card" style={{ padding: '4px 24px' }}>
            {products.slice(0, 3).map((p) => (
              <div key={p.id} className="flash-item">
                <div className="flash-thumb"><img src={p.image} alt={p.name} /></div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{p.name}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 2, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 15, fontWeight: 700 }}>{formatRp(p.price)}</span>
                    <span style={{ fontSize: 12, color: 'var(--muted)', textDecoration: 'line-through' }}>{formatRp(p.originalPrice)}</span>
                    <span style={{ fontSize: 11, color: 'var(--green)', fontWeight: 600 }}>Diskon {p.discountPercent}%</span>
                  </div>
                </div>
                <button className="btn btn-primary btn-sm" onClick={() => flashBuy(p)}>Beli Sekarang</button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export function KatalogPage({ onRefreshCart, showToast }) {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('Semua');
  const [maxPrice, setMaxPrice] = useState('all');
  const [sort, setSort] = useState('popular');
  const [q, setQ] = useState('');
  const [wishlistIds, setWishlistIds] = useState([]);

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const cat = sp.get('category') || 'Semua';
    const sq = sp.get('q') || '';
    setCategory(cat);
    setQ(sq);
    load(cat, sq);
    api.getWishlist().then((w) => setWishlistIds(w.ids || []));
  }, []);

  async function load(cat = category, query = q) {
    const params = new URLSearchParams();
    if (cat !== 'Semua') params.set('category', cat);
    if (query) params.set('q', query);
    const d = await api.getProducts(params.toString());
    setProducts(d.products || []);
  }

  let visible = products.filter((p) => {
    if (maxPrice === 'lt100') return p.price < 100000;
    if (maxPrice === '100-500') return p.price >= 100000 && p.price <= 500000;
    if (maxPrice === '500-2m') return p.price > 500000 && p.price <= 2000000;
    if (maxPrice === 'gt2m') return p.price > 2000000;
    return true;
  });

  if (sort === 'low') visible = [...visible].sort((a, b) => a.price - b.price);
  else if (sort === 'high') visible = [...visible].sort((a, b) => b.price - a.price);

  return (
    <div>
      <div className="breadcrumb"><Link to="/home">Beranda</Link> / <span>Katalog &amp; Pencarian</span></div>
      <h1 className="page-title">Katalog Produk</h1>
      <p className="page-subtitle">Jelajahi pilihan produk MESGo untuk keseharianmu.</p>

      <div className="split-left">
        <aside className="card card-sm">
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>Cari produk</div>
          <input
            className="form-control"
            style={{ marginBottom: 16, fontSize: 13, padding: '8px 12px' }}
            placeholder="Cari nama produk..."
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              load(category, e.target.value);
            }}
          />

          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>Kategori</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16, fontSize: 13 }}>
            {['Semua', 'Audio', 'Gadget', 'Rumah Tangga', 'Fashion'].map((c) => (
              <label key={c} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', color: category === c ? 'var(--blue)' : 'var(--muted)', fontWeight: category === c ? 600 : 400 }}>
                <input
                  type="radio"
                  name="cat"
                  checked={category === c}
                  onChange={() => {
                    setCategory(c);
                    load(c, q);
                  }}
                />
                {c}
              </label>
            ))}
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '14px 0' }} />

          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>Harga</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16, fontSize: 13, color: 'var(--muted)' }}>
            {[
              { id: 'all', label: 'Semua harga' },
              { id: 'lt100', label: '< Rp 100.000' },
              { id: '100-500', label: 'Rp 100rb – 500rb' },
              { id: '500-2m', label: 'Rp 500rb – 2jt' },
              { id: 'gt2m', label: '> Rp 2.000.000' }
            ].map((r) => (
              <label key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input type="radio" name="price" checked={maxPrice === r.id} onChange={() => setMaxPrice(r.id)} />
                {r.label}
              </label>
            ))}
          </div>

          <button
            className="btn btn-primary btn-sm btn-full"
            onClick={() => {
              setCategory('Semua');
              setMaxPrice('all');
              setQ('');
              load('Semua', '');
            }}
          >
            Reset filter
          </button>
        </aside>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>Menampilkan {visible.length} produk</span>
            <select className="form-control" style={{ width: 185, padding: '8px 12px', fontSize: 13 }} value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="popular">Paling Populer</option>
              <option value="low">Harga Terendah</option>
              <option value="high">Harga Tertinggi</option>
            </select>
          </div>

          <div className="product-grid">
            {visible.map((p) => {
              const wished = wishlistIds.includes(p.id);
              return (
                <div key={p.id} className="product-card">
                  <Link to={`/produk/${p.id}`} className="product-img"><img src={p.image} alt={p.name} /></Link>
                  <div className="product-info">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="pill" style={{ fontSize: 10 }}>{p.badge || 'BARU'}</span>
                      <button
                        className="icon-btn"
                        style={{ width: 28, height: 28, color: wished ? 'var(--red)' : 'var(--muted)' }}
                        onClick={async () => {
                          const r = await api.toggleWishlist(p.id);
                          setWishlistIds(r.ids);
                          showToast(wished ? 'Dihapus dari wishlist' : 'Disimpan ke wishlist');
                        }}
                      >
                        <Heart size={14} fill={wished ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                    <div className="product-name">{p.name}</div>
                    <div className="product-cat">{p.category} • MESGo Official • Jakarta Selatan</div>
                    <div style={{ fontSize: 12, color: '#F59E0B', marginTop: 8 }}>
                      ★★★★★ <span style={{ color: 'var(--muted)' }}>{p.rating} ({p.reviewsCount})</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', marginTop: 8 }}>
                      <span className="product-price">{formatRp(p.price)}</span>
                      <span className="product-oldprice">{formatRp(p.originalPrice)}</span>
                    </div>
                  </div>
                  <div className="product-actions">
                    <Link to={`/produk/${p.id}`} className="btn btn-primary btn-sm" style={{ flex: 1 }}>Lihat Detail</Link>
                    <button
                      className="btn btn-sm"
                      onClick={async () => {
                        await api.addToCart({ productId: p.id, variant: p.variants[0] || 'Putih', qty: 1 });
                        await onRefreshCart();
                        showToast(`${p.name} ditambahkan ke keranjang`);
                      }}
                    >
                      + 🛒
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProductDetailPage({ onRefreshCart, showToast }) {
  const { id } = useParams();
  const nav = useNavigate();
  const [product, setProduct] = useState(null);
  const [variant, setVariant] = useState('Putih');
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState('desc');
  const [discussions, setDiscussions] = useState([]);
  const [question, setQuestion] = useState('');
  const [showVideo, setShowVideo] = useState(false);

  useEffect(() => {
    api.getProducts().then((d) => {
      const found = d.products.find((x) => x.id === id) || d.products[0];
      setProduct(found);
      if (found?.variants?.length) setVariant(found.variants[0]);
    });
    api.getSupport().then((s) => setDiscussions(s.discussions || []));
  }, [id]);

  if (!product) return <div className="card">Memuat detail produk...</div>;

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/home">Beranda</Link> / <Link to={`/katalog?category=${product.category}`}>{product.category}</Link> / <span>{product.name}</span>
      </div>
      <h1 className="page-title">Detail Produk</h1>
      <p className="page-subtitle">Temukan suara terbaik untuk setiap momen.</p>

      <div className="detail-layout">
        {/* LEFT COLUMN: Image + Thumbs + Video + Description/Specs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="main-img-box">
            <img src={product.image} alt={product.name} />
            <span className="img-badge">FOTO HD</span>
          </div>

          <div className="video-preview" onClick={() => setShowVideo(true)}>
            <div className="play-btn"><Play size={16} fill="#fff" /></div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>Kenali {product.name} • Video produk</div>
              <div style={{ fontSize: 12, opacity: 0.75, marginTop: 2 }}>00:00 / {product.videoDuration || '02:34'} • HD</div>
            </div>
          </div>

          <div className="card">
            <div style={{ display: 'flex', gap: 18, marginBottom: 14, borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
              <button type="button" style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: tab === 'desc' ? 'var(--blue)' : 'var(--muted)' }} onClick={() => setTab('desc')}>Deskripsi</button>
              <button type="button" style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: tab === 'disc' ? 'var(--blue)' : 'var(--muted)' }} onClick={() => setTab('disc')}>Diskusi produk ({discussions.length}) →</button>
            </div>

            {tab === 'desc' ? (
              <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.7 }}>{product.description}</p>
            ) : (
              <div>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!question.trim()) return;
                    const { discussion } = await api.postSupport({
                      type: 'discussion',
                      productId: product.id,
                      productName: product.name,
                      question
                    });
                    setDiscussions([discussion, ...discussions]);
                    setQuestion('');
                    showToast('Pertanyaan dikirim ke penjual');
                  }}
                  style={{ display: 'flex', gap: 8, marginBottom: 12 }}
                >
                  <input className="form-control" placeholder="Tulis pertanyaan..." value={question} onChange={(e) => setQuestion(e.target.value)} />
                  <button className="btn btn-primary btn-sm" type="submit">Kirim</button>
                </form>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {discussions.map((d) => (
                    <div key={d.id} className="card-sm" style={{ background: 'var(--bg)' }}>
                      <div style={{ fontWeight: 700, fontSize: 12 }}>{d.user} • {d.productName}</div>
                      <div style={{ fontSize: 13, margin: '4px 0' }}>{d.question}</div>
                      {d.reply && <div style={{ fontSize: 12, color: 'var(--blue)', fontWeight: 600 }}>{d.reply}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: 12, fontSize: 16 }}>Spesifikasi</h3>
            {Object.entries(product.specs || {}).map(([k, v]) => (
              <div key={k} className="spec-row">
                <span style={{ color: 'var(--muted)' }}>{k}</span>
                <span style={{ fontWeight: 500 }}>{v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN: Purchase Panel */}
        <div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <span className="pill">{product.badge || 'BARU'}</span>
            <span className="pill pill-muted">{product.category.toUpperCase()}</span>
          </div>
          <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 6 }}>{product.name}</h2>
          <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 12 }}>Suara jernih. Fokus lebih dalam. Bebas kabel.</p>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
            <span style={{ color: '#F59E0B', fontSize: 14 }}>★★★★★</span>
            <span style={{ fontSize: 14, fontWeight: 600 }}>{product.rating}</span>
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>• {product.reviewsCount} ulasan • {product.soldCount}+ terjual</span>
            <button
              className="btn btn-sm"
              style={{ marginLeft: 'auto' }}
              onClick={async () => {
                await api.toggleWishlist(product.id);
                showToast('Wishlist diperbarui');
              }}
            >
              <Heart size={14} /> Favorit
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 22 }}>
            <span style={{ fontSize: 28, fontWeight: 700 }}>{formatRp(product.price)}</span>
            <span style={{ color: 'var(--muted)', textDecoration: 'line-through', fontSize: 15 }}>{formatRp(product.originalPrice)}</span>
            <span className="pill pill-green">Hemat {product.discountPercent}%</span>
          </div>

          <div className="card" style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>Pilih varian: <span style={{ color: 'var(--muted)', fontWeight: 400 }}>{variant}</span></div>
            <div style={{ display: 'flex', gap: 10, marginBottom: 18 }}>
              {product.variants.map((v) => (
                <button
                  key={v}
                  className="btn btn-sm"
                  style={{ borderRadius: 999, borderColor: variant === v ? 'var(--blue)' : 'var(--border)', color: variant === v ? 'var(--blue)' : 'var(--dark)' }}
                  onClick={() => setVariant(v)}
                >
                  {v}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>Kuantitas</span>
              <button className="qty-btn" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
              <span style={{ fontWeight: 600, minWidth: 20, textAlign: 'center' }}>{qty}</span>
              <button className="qty-btn" onClick={() => setQty(qty + 1)}>+</button>
              <span style={{ fontSize: 12, color: 'var(--muted)' }}>Stok tersedia: {product.stock}</span>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button
                className="btn btn-outline"
                style={{ flex: 1 }}
                onClick={async () => {
                  await api.addToCart({ productId: product.id, variant, qty });
                  await onRefreshCart();
                  showToast('Ditambahkan ke keranjang');
                }}
              >
                + Tambah ke Keranjang
              </button>
              <button
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={async () => {
                  await api.addToCart({ productId: product.id, variant, qty });
                  await onRefreshCart();
                  nav('/checkout');
                }}
              >
                Beli Sekarang
              </button>
            </div>
            <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 12 }}>Garansi resmi 12 bulan • Pengembalian 7 hari</p>
          </div>

          <div className="card-sm" style={{ background: 'var(--bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 13 }}>MESGo Official</div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}><CheckCircle2 size={13} style={{ color: 'var(--green)', verticalAlign: 'middle' }} /> Toko terverifikasi • Jakarta Selatan • Online</div>
            </div>
            <Link to="/chat" className="btn btn-outline btn-sm">Chat penjual</Link>
          </div>
        </div>
      </div>

      {showVideo && (
        <div className="modal-backdrop" onClick={() => setShowVideo(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginBottom: 10 }}>Video Demo Produk — {product.name}</h3>
            <div style={{ background: '#0F1729', color: '#fff', borderRadius: 12, padding: 48, textAlign: 'center', marginBottom: 14 }}>
              <Play size={36} />
              <div style={{ marginTop: 8, fontWeight: 600 }}>Pemutar Video HD ({product.videoDuration || '02:34'})</div>
            </div>
            <button className="btn btn-primary btn-full" onClick={() => setShowVideo(false)}>Tutup Video</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function WishlistPage({ onRefreshCart, showToast }) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    api.getWishlist().then((d) => setItems(d.wishlist || []));
  }, []);

  return (
    <div>
      <div className="breadcrumb"><Link to="/home">Beranda</Link> / <span>Wishlist</span></div>
      <h1 className="page-title">Wishlist saya</h1>
      <p className="page-subtitle">Simpan yang kamu suka. Belanja saat waktunya tiba.</p>

      {items.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <h3 style={{ marginBottom: 10 }}>Wishlist masih kosong</h3>
          <Link to="/katalog" className="btn btn-primary">Jelajahi Produk</Link>
        </div>
      ) : (
        <div className="product-grid">
          {items.map((p) => (
            <div key={p.id} className="product-card">
              <Link to={`/produk/${p.id}`} className="product-img"><img src={p.image} alt={p.name} /></Link>
              <div className="product-info">
                <div className="product-name">{p.name}</div>
                <div className="product-cat">Stok tersedia • {p.stock} unit</div>
                <div className="product-price" style={{ marginTop: 8 }}>{formatRp(p.price)}</div>
              </div>
              <div className="product-actions">
                <button
                  className="btn btn-primary btn-sm"
                  style={{ flex: 1 }}
                  onClick={async () => {
                    await api.addToCart({ productId: p.id, variant: p.variants[0] || 'Putih', qty: 1 });
                    await onRefreshCart();
                    showToast(`${p.name} ditambahkan ke keranjang`);
                  }}
                >
                  Tambah ke keranjang
                </button>
                <button
                  className="btn btn-sm"
                  onClick={async () => {
                    await api.toggleWishlist(p.id);
                    setItems(items.filter((x) => x.id !== p.id));
                  }}
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function PromoPage({ showToast }) {
  const [vouchers, setVouchers] = useState([]);
  useEffect(() => {
    api.getVouchers().then((d) => setVouchers(d.vouchers || []));
  }, []);

  return (
    <div>
      <div className="breadcrumb"><Link to="/home">Beranda</Link> / <span>Promo &amp; Voucher</span></div>
      <h1 className="page-title">Promo &amp; Voucher MESGo</h1>
      <p className="page-subtitle">Klaim dan gunakan kode voucher resmi untuk potongan harga maupun subsidi ongkos kirim.</p>

      <div className="hero" style={{ marginBottom: 28 }}>
        <div>
          <span className="pill" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', marginBottom: 12 }}>PROMO AKHIR TAHUN</span>
          <h2 className="hero-title" style={{ fontSize: 26 }}>Diskon Hingga 70% + Voucher Belanja</h2>
          <p className="hero-sub">Berlaku untuk kategori Audio, Gadget, Rumah Tangga, dan Fashion di MESGo Official.</p>
          <Link to="/home" className="hero-btn">Belanja Sekarang</Link>
        </div>
      </div>

      <div className="grid-3">
        {vouchers.map((v, idx) => {
          const pillCls = idx === 0 ? 'pill-blue' : idx === 1 ? 'pill-orange' : 'pill-muted';
          const codeColor = idx === 0 ? 'var(--blue)' : idx === 1 ? 'var(--orange)' : 'var(--dark)';
          return (
            <div key={v.code} className="voucher-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className={`pill ${pillCls}`}>{v.title}</span>
                <span style={{ color: 'var(--green)', fontWeight: 600, fontSize: 12 }}>{v.status}</span>
              </div>
              <div style={{ fontSize: 22, fontWeight: 700 }}>
                {v.type === 'percent' ? `Diskon ${v.value}%` : `Diskon ${formatRp(v.value)}`}
              </div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>
                {v.minSpend > 0 ? `Minimum belanja ${formatRp(v.minSpend)}` : 'Tanpa minimum belanja'}
              </div>
              <p style={{ fontSize: 13, color: 'var(--muted)' }}>{v.description}</p>
              <div className="voucher-code-box">
                <span style={{ fontSize: 15, fontWeight: 700, color: codeColor, letterSpacing: '0.08em' }}>{v.code}</span>
                <button
                  type="button"
                  style={{ background: 'none', border: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
                  onClick={() => {
                    navigator.clipboard?.writeText(v.code).catch(() => {});
                    showToast(`Kode ${v.code} disalin!`);
                  }}
                >
                  Salin kode
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card" style={{ background: 'var(--bg)', marginTop: 24 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 10 }}>Syarat &amp; Ketentuan Penggunaan Voucher</h3>
        <ul style={{ paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, color: 'var(--muted)' }}>
          <li>Satu pesanan hanya dapat menggunakan <b>maksimal 1 voucher</b> sekaligus.</li>
          <li>Voucher hanya berlaku untuk produk dari <b>MESGo Official</b>.</li>
        </ul>
      </div>
    </div>
  );
}
