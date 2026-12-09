import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Headphones,
  Heart,
  HelpCircle,
  Keyboard,
  Laptop,
  Play,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Tag,
  Truck,
  Watch,
  X,
  ZoomIn
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { StorefrontLayout } from '../../layouts/Shells';
import { api, formatRupiah } from '../../services/api';

const CATEGORY_ICONS = {
  Audio: Headphones,
  Wearables: Watch,
  Periferal: Keyboard,
  Aksesori: Laptop
};

const COLOR_DOT_MAP = {
  Putih: '#F8FAFC',
  Hitam: '#0F1729',
  Silver: '#CBD5E1',
  'Abu-abu': '#64748B',
  'Space Grey': '#475569',
  Biru: '#2563EB',
  Coklat: '#78350F'
};

function ProductCardClean({ product, isWishlisted, onToggleWishlist }) {
  const discountPct =
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  return (
    <div className="product-card-clean">
      <Link
        to={`/produk/${product.id}`}
        style={{ display: 'block', position: 'relative', aspectRatio: '4 / 3', background: '#F1F5F9', overflow: 'hidden' }}
      >
        <img
          src={product.image}
          alt={product.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
        {product.stock <= 0 && (
          <span
            className="pill pill-red"
            style={{ position: 'absolute', top: 10, right: 10, fontSize: 11, fontWeight: 700 }}
          >
            Habis
          </span>
        )}
      </Link>

      <div style={{ padding: 14, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
            <span className="badge-baru-text">
              {product.badge || (discountPct > 0 ? `HEMAT ${discountPct}%` : 'BARU')}
            </span>
            <span className="muted" style={{ fontSize: 11.5 }}>{product.category}</span>
          </div>

          <Link
            to={`/produk/${product.id}`}
            style={{
              display: 'block',
              color: '#0F1729',
              textDecoration: 'none',
              fontWeight: 700,
              fontSize: 14.5,
              lineHeight: 1.35,
              marginBottom: 4
            }}
          >
            {product.name}
          </Link>

          <div className="muted" style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 5 }}>
            <Star size={12} fill="#F59E0B" color="#F59E0B" />
            <span>{Number(product.rating || 0).toFixed(1)}</span>
            <span>•</span>
            <span>{product.sold} terjual</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 4 }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: 16, color: '#0F1729' }}>
              {formatRupiah(product.price)}
            </div>
            {product.originalPrice > product.price && (
              <div className="muted" style={{ fontSize: 11.5, textDecoration: 'line-through' }}>
                {formatRupiah(product.originalPrice)}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onToggleWishlist(product.id);
            }}
            aria-label={`Favorit ${product.name}`}
            style={{
              width: 34,
              height: 34,
              borderRadius: 9,
              border: '1px solid #E2E8F0',
              background: isWishlisted ? '#FEF2F2' : '#FFFFFF',
              color: isWishlisted ? '#DC2626' : '#64748B',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer'
            }}
          >
            <Heart size={16} fill={isWishlisted ? '#DC2626' : 'none'} />
          </button>
        </div>
      </div>
    </div>
  );
}

export function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.getProducts();
        if (active) setProducts(res.products || []);
      } catch {
        if (active) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (user?.role !== 'pembeli') {
      setWishlistIds([]);
      return;
    }
    api
      .getWishlist()
      .then((res) => setWishlistIds(res.productIds || []))
      .catch(() => setWishlistIds([]));
  }, [user]);

  const handleToggleWishlist = async (productId) => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'pembeli') return;
    try {
      const res = await api.toggleWishlist(productId);
      setWishlistIds(res.productIds || []);
    } catch {
      // ignore silently
    }
  };

  const categories = useMemo(() => {
    const map = new Map();
    for (const p of products) {
      map.set(p.category, (map.get(p.category) || 0) + 1);
    }
    return ['Audio', 'Wearables', 'Periferal', 'Aksesori'].map((cat) => ({
      name: cat,
      count: map.get(cat) || 0,
      icon: CATEGORY_ICONS[cat] || Tag
    }));
  }, [products]);

  const latestProducts = products.slice(0, 4);
  const flashProducts = products.filter((p) => p.isFlashSale).slice(0, 3);

  return (
    <StorefrontLayout fullBleed>
      {/* Full-Bleed Hero Banner (Figma 1:1 - No top/side padding, No Promo Akhir Tahun pill) */}
      <section className="hero-bleed">
        <div className="hero-bleed-inner">
          <div>
            <h1 style={{ fontSize: 38, fontWeight: 800, lineHeight: 1.15, margin: '0 0 14px', letterSpacing: '-0.02em' }}>
              Teknologi Pilihan untuk Produktivitas Setiap Hari
            </h1>
            <p style={{ color: '#CBD5E1', fontSize: 15.5, lineHeight: 1.6, margin: '0 0 24px', maxWidth: 520 }}>
              Belanja perangkat audio, smartwatch, dan aksesori resmi bergaransi dengan pelacakan kurir real-time hingga depan pintu.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <Link to="/katalog" className="btn btn-primary" style={{ background: '#FFFFFF', color: '#0F1729' }}>
                Jelajahi Katalog <ArrowRight size={16} />
              </Link>
              <Link
                to="/promo"
                className="btn btn-outline"
                style={{ borderColor: 'rgba(255,255,255,0.35)', color: '#FFFFFF', background: 'rgba(255,255,255,0.08)' }}
              >
                Lihat Promo &amp; Voucher
              </Link>
            </div>
          </div>

          <div
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.16)',
              borderRadius: 16,
              padding: 14,
              backdropFilter: 'blur(8px)'
            }}
          >
            <img
              src={
                products[0]?.image ||
                'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80'
              }
              alt="Produk unggulan MESGo"
              style={{ width: '100%', height: 240, objectFit: 'cover', borderRadius: 12, display: 'block' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14.5 }}>
                  {products[0]?.name || 'Earphone Wireless ANC'}
                </div>
                <div style={{ color: '#CBD5E1', fontSize: 12.5 }}>Garansi Resmi 12 Bulan • Ready Stock</div>
              </div>
              <Link to={products[0] ? `/produk/${products[0].id}` : '/katalog'} className="btn btn-primary btn-sm">
                Cek Produk
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="container-1280" style={{ paddingTop: 32, paddingBottom: 16 }}>
        {/* Kategori Produk */}
        <section style={{ marginBottom: 34 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>Kategori Produk</h2>
            <Link to="/katalog" style={{ color: '#2563EB', fontSize: 13.5, fontWeight: 700, textDecoration: 'none' }}>
              Semua Kategori →
            </Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
            {categories.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link key={cat.name} to={`/katalog?category=${encodeURIComponent(cat.name)}`} className="cat-tile-figma">
                  <span className="cat-icon-box">
                    <Icon size={19} />
                  </span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 14.5 }}>{cat.name}</div>
                    <div className="muted" style={{ fontSize: 12 }}>{cat.count} produk tersedia</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Produk Terbaru */}
        <section style={{ marginBottom: 36 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>Produk Terbaru</h2>
              <p className="muted" style={{ fontSize: 13, margin: '2px 0 0' }}>
                Pilihan terbaru langsung dari toko resmi terverifikasi.
              </p>
            </div>
            <Link to="/katalog" style={{ color: '#2563EB', fontSize: 13.5, fontWeight: 700, textDecoration: 'none' }}>
              Lihat Semua →
            </Link>
          </div>

          {loading ? (
            <div className="card" style={{ padding: 24, textAlign: 'center' }}>Memuat katalog produk...</div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 16 }}>
              {latestProducts.map((product) => (
                <ProductCardClean
                  key={product.id}
                  product={product}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={handleToggleWishlist}
                />
              ))}
            </div>
          )}
        </section>

        {/* Flash Sale Block (Figma 1:1) */}
        <section>
          <div className="flash-banner-wrap">
            <div className="flash-left-box">
              <div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
                  <span className="flash-pill-dark">Hari Ini</span>
                  <span className="flash-pill-dark">
                    <Clock size={12} /> Sisa 12 menit
                  </span>
                </div>
                <h3 style={{ fontSize: 22, fontWeight: 800, margin: '0 0 8px' }}>Flash Sale Pilihan</h3>
                <p style={{ color: '#DBEAFE', fontSize: 13, lineHeight: 1.5, margin: 0 }}>
                  Penawaran harga spesial harian dengan kuota terbatas sebelum stok habis.
                </p>
              </div>
              <Link
                to="/katalog?flashSale=true"
                className="btn"
                style={{ background: '#FFFFFF', color: '#1D4ED8', fontWeight: 700, marginTop: 18, justifyContent: 'center' }}
              >
                Lihat Semua Flash Sale
              </Link>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14 }}>
              {flashProducts.map((item) => {
                const disc =
                  item.originalPrice > item.price
                    ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
                    : 15;
                return (
                  <Link
                    key={item.id}
                    to={`/produk/${item.id}`}
                    style={{
                      border: '1px solid #E2E8F0',
                      borderRadius: 12,
                      padding: 12,
                      textDecoration: 'none',
                      color: '#0F1729',
                      background: '#F8FAFC',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: 10
                    }}
                  >
                    <div>
                      <img
                        src={item.image}
                        alt={item.name}
                        style={{ width: '100%', height: 130, objectFit: 'cover', borderRadius: 8, marginBottom: 10 }}
                      />
                      <span className="pill pill-blue" style={{ fontSize: 11, fontWeight: 700, marginBottom: 6 }}>
                        Diskon {disc}%
                      </span>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{item.name}</div>
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 15.5, color: '#0F1729' }}>
                        {formatRupiah(item.price)}
                      </div>
                      {item.originalPrice > item.price && (
                        <div className="muted" style={{ fontSize: 11.5, textDecoration: 'line-through' }}>
                          {formatRupiah(item.originalPrice)}
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </StorefrontLayout>
  );
}

export function CatalogPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [loading, setLoading] = useState(true);

  const selectedCategory = searchParams.get('category') || 'Semua';
  const queryText = searchParams.get('q') || '';
  const sortBy = searchParams.get('sort') || 'popular';
  const flashOnly = searchParams.get('flashSale') === 'true';

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getProducts({
        category: selectedCategory !== 'Semua' ? selectedCategory : undefined,
        q: queryText || undefined,
        sort: sortBy,
        flashSale: flashOnly ? 'true' : undefined
      })
      .then((res) => {
        if (active) setProducts(res.products || []);
      })
      .catch(() => {
        if (active) setProducts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedCategory, queryText, sortBy, flashOnly]);

  useEffect(() => {
    if (user?.role === 'pembeli') {
      api
        .getWishlist()
        .then((res) => setWishlistIds(res.productIds || []))
        .catch(() => {});
    }
  }, [user]);

  const handleToggleWishlist = async (productId) => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'pembeli') return;
    try {
      const res = await api.toggleWishlist(productId);
      setWishlistIds(res.productIds || []);
    } catch {
      // ignore
    }
  };

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'Semua' || value === 'false') next.delete(key);
    else next.set(key, value);
    setSearchParams(next);
  };

  return (
    <StorefrontLayout>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 14, marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 4px' }}>Katalog Produk MESGo</h1>
          <p className="muted" style={{ fontSize: 13.5, margin: 0 }}>
            {products.length} produk ditemukan {queryText ? `untuk "${queryText}"` : ''}
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <select
            className="input-soft"
            style={{ width: 'auto', height: 38, background: '#FFFFFF', border: '1px solid #E2E8F0' }}
            value={sortBy}
            onChange={(e) => updateParam('sort', e.target.value)}
          >
            <option value="popular">Urutkan: Terlaris</option>
            <option value="newest">Terbaru</option>
            <option value="price_asc">Harga Terendah</option>
            <option value="price_desc">Harga Tertinggi</option>
            <option value="rating">Rating Tertinggi</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 22 }}>
        {['Semua', 'Audio', 'Wearables', 'Periferal', 'Aksesori'].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => updateParam('category', cat)}
            className={`btn btn-sm ${selectedCategory === cat ? 'btn-primary' : 'btn-outline'}`}
          >
            {cat}
          </button>
        ))}
        <button
          type="button"
          onClick={() => updateParam('flashSale', flashOnly ? 'false' : 'true')}
          className={`btn btn-sm ${flashOnly ? 'btn-primary' : 'btn-outline'}`}
        >
          ⚡ Flash Sale
        </button>
      </div>

      {loading ? (
        <div className="card" style={{ padding: 28, textAlign: 'center' }}>Memuat katalog produk...</div>
      ) : products.length === 0 ? (
        <div className="card" style={{ padding: 36, textAlign: 'center' }}>
          <p style={{ fontWeight: 700, marginBottom: 8 }}>Tidak ada produk sesuai filter Anda.</p>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setSearchParams({})}>
            Reset Filter
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 18 }}>
          {products.map((p) => (
            <ProductCardClean
              key={p.id}
              product={p}
              isWishlisted={wishlistIds.includes(p.id)}
              onToggleWishlist={handleToggleWishlist}
            />
          ))}
        </div>
      )}
    </StorefrontLayout>
  );
}

export function ProductDetailPage() {
  const { id } = useParams();
  const { user, refreshCartCount } = useAuth();
  const navigate = useNavigate();

  const [detail, setDetail] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [selectedColor, setSelectedColor] = useState('');
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState('deskripsi');
  const [wishlisted, setWishlisted] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [questionText, setQuestionText] = useState('');
  const [asking, setAsking] = useState(false);

  const loadDetail = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getProductDetail(id);
      setDetail(res.product);
      setReviews(res.reviews || []);
      setDiscussions(res.discussions || []);
      const colors = Array.isArray(res.product?.colors) ? res.product.colors : ['Default'];
      setSelectedColor(colors[0] || 'Default');
      setActivePhotoIdx(0);
      setQty(1);
    } catch (err) {
      setError(err.message || 'Produk tidak ditemukan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [id]);

  useEffect(() => {
    if (user?.role === 'pembeli' && detail) {
      api
        .getWishlist()
        .then((res) => setWishlisted((res.productIds || []).includes(detail.id)))
        .catch(() => {});
    }
  }, [user, detail?.id]);

  const handleToggleWishlist = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'pembeli') return;
    const res = await api.toggleWishlist(detail.id);
    setWishlisted((res.productIds || []).includes(detail.id));
  };

  const handleAddToCart = async (goCheckout = false) => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'pembeli') {
      setFeedback('Masuk sebagai pembeli untuk menambahkan ke keranjang.');
      return;
    }
    setFeedback('');
    try {
      await api.addToCart({
        productId: detail.id,
        variant: selectedColor || 'Default',
        qty
      });
      await refreshCartCount();
      if (goCheckout) {
        navigate('/checkout');
      } else {
        setFeedback('Produk berhasil ditambahkan ke keranjang.');
      }
    } catch (err) {
      setFeedback(err.message || 'Gagal menambah keranjang.');
    }
  };

  const handleAskDiscussion = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (!questionText.trim()) return;
    setAsking(true);
    try {
      await api.askDiscussion({ productId: detail.id, question: questionText.trim() });
      setQuestionText('');
      const res = await api.getProductDetail(detail.id);
      setDiscussions(res.discussions || []);
    } catch (err) {
      setFeedback(err.message);
    } finally {
      setAsking(false);
    }
  };

  if (loading) {
    return (
      <StorefrontLayout>
        <div className="card" style={{ padding: 32, textAlign: 'center' }}>Memuat detail produk...</div>
      </StorefrontLayout>
    );
  }

  if (error || !detail) {
    return (
      <StorefrontLayout>
        <div className="card" style={{ padding: 32, textAlign: 'center' }}>
          <p style={{ fontWeight: 700 }}>{error || 'Produk tidak ditemukan.'}</p>
          <Link to="/katalog" className="btn btn-primary btn-sm">Kembali ke Katalog</Link>
        </div>
      </StorefrontLayout>
    );
  }

  const gallery = Array.isArray(detail.gallery) && detail.gallery.length > 0 ? detail.gallery : [detail.image];
  while (gallery.length < 3) gallery.push(detail.image);
  const thumbLabels = [`Utama • 1 / 3`, 'Detail', 'Casing'];
  const discountPct =
    detail.originalPrice > detail.price
      ? Math.round(((detail.originalPrice - detail.price) / detail.originalPrice) * 100)
      : 0;
  const specs = Array.isArray(detail.specs) ? detail.specs : [];
  const colors = Array.isArray(detail.colors) && detail.colors.length > 0 ? detail.colors : ['Default'];

  return (
    <StorefrontLayout>
      <div className="muted" style={{ fontSize: 12.5, marginBottom: 16 }}>
        <Link to="/" style={{ color: '#64748B', textDecoration: 'none' }}>Beranda</Link> /{' '}
        <Link to="/katalog" style={{ color: '#64748B', textDecoration: 'none' }}>Katalog</Link> /{' '}
        <span>{detail.category}</span> / <strong style={{ color: '#0F1729' }}>{detail.name}</strong>
      </div>

      <div className="pdp-grid">
        {/* Left Column: Main HD Photo + 3-Thumbnail Gallery + 16:9 Video Preview */}
        <div>
          <div className="pdp-main-img-wrap">
            <span
              className="pill"
              style={{
                position: 'absolute',
                top: 12,
                left: 12,
                background: 'rgba(15,23,41,0.75)',
                color: '#FFFFFF',
                fontSize: 11,
                fontWeight: 700
              }}
            >
              FOTO HD
            </span>
            <img src={gallery[activePhotoIdx] || detail.image} alt={detail.name} />
            <button
              type="button"
              className="pdp-zoom-btn"
              onClick={() => setZoomOpen(true)}
              aria-label="Perbesar foto"
            >
              <ZoomIn size={18} />
            </button>
          </div>

          <div className="pdp-thumbs-row">
            <button
              type="button"
              className="icon-btn"
              onClick={() => setActivePhotoIdx((idx) => (idx - 1 + 3) % 3)}
              aria-label="Foto sebelumnya"
            >
              <ChevronLeft size={16} />
            </button>

            {gallery.slice(0, 3).map((imgUrl, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActivePhotoIdx(idx)}
                className={`pdp-thumb-btn ${activePhotoIdx === idx ? 'active' : ''}`}
              >
                <img
                  src={imgUrl}
                  alt={thumbLabels[idx]}
                  style={{ width: '100%', height: 64, objectFit: 'cover', display: 'block' }}
                />
                <div style={{ fontSize: 11, fontWeight: 600, padding: '4px 6px', color: activePhotoIdx === idx ? '#2563EB' : '#475569' }}>
                  {thumbLabels[idx]}
                </div>
              </button>
            ))}

            <button
              type="button"
              className="icon-btn"
              onClick={() => setActivePhotoIdx((idx) => (idx + 1) % 3)}
              aria-label="Foto berikutnya"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* 16:9 Video Preview Card */}
          <div className="pdp-video-card">
            <img
              src={detail.image}
              alt={`Video preview ${detail.name}`}
              style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.45 }}
            />
            <button
              type="button"
              onClick={() => setVideoModalOpen(true)}
              aria-label="Putar preview video"
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: 56,
                height: 56,
                borderRadius: '999px',
                border: 'none',
                background: '#2563EB',
                color: '#FFFFFF',
                display: 'grid',
                placeItems: 'center',
                cursor: 'pointer',
                boxShadow: '0 8px 20px rgba(37,99,235,0.45)'
              }}
            >
              <Play size={22} fill="#FFFFFF" />
            </button>
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                padding: '8px 14px',
                background: 'linear-gradient(transparent, rgba(15,23,41,0.9))',
                color: '#FFFFFF',
                fontSize: 12,
                display: 'flex',
                justifyContent: 'space-between'
              }}
            >
              <span>Video Ulasan &amp; Unboxing {detail.name}</span>
              <span>00:00 / 02:34 • HD</span>
            </div>
          </div>
        </div>

        {/* Right Column: Clean un-boxed product info */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span className="pill pill-blue" style={{ fontSize: 12, fontWeight: 700 }}>
              {detail.badge || 'BARU'} • {detail.category}
            </span>
            <button
              type="button"
              onClick={handleToggleWishlist}
              className="btn btn-outline btn-sm"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <Heart size={15} fill={wishlisted ? '#DC2626' : 'none'} color={wishlisted ? '#DC2626' : '#475569'} />
              <span>{wishlisted ? 'Tersimpan' : 'Favorit'}</span>
            </button>
          </div>

          <h1 style={{ fontSize: 26, fontWeight: 800, margin: '0 0 8px', lineHeight: 1.25 }}>{detail.name}</h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13.5, marginBottom: 16 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700 }}>
              <Star size={15} fill="#F59E0B" color="#F59E0B" /> {Number(detail.rating || 0).toFixed(1)}
            </span>
            <span className="muted">({reviews.length} ulasan)</span>
            <span className="muted">•</span>
            <span className="muted">{detail.sold} terjual</span>
            <span className="muted">•</span>
            <span style={{ fontWeight: 600, color: '#2563EB' }}>{detail.sellerName}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
            <span style={{ fontSize: 30, fontWeight: 800, color: '#0F1729' }}>{formatRupiah(detail.price)}</span>
            {detail.originalPrice > detail.price && (
              <>
                <span className="muted" style={{ fontSize: 16, textDecoration: 'line-through' }}>
                  {formatRupiah(detail.originalPrice)}
                </span>
                <span className="pill pill-red" style={{ fontWeight: 700 }}>
                  Hemat {discountPct}%
                </span>
              </>
            )}
          </div>

          <div style={{ marginBottom: 18 }}>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>Pilih Varian Warna</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedColor(c)}
                  className={`color-chip-btn ${selectedColor === c ? 'active' : ''}`}
                >
                  <span
                    style={{
                      width: 11,
                      height: 11,
                      borderRadius: '999px',
                      background: COLOR_DOT_MAP[c] || '#94A3B8',
                      border: '1px solid rgba(15,23,41,0.2)'
                    }}
                  />
                  <span>{c}</span>
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Jumlah</div>
              <div style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid #CBD5E1', borderRadius: 10, background: '#FFFFFF' }}>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  style={{ width: 34, height: 36, border: 'none', background: 'transparent', cursor: 'pointer', fontWeight: 700 }}
                >
                  -
                </button>
                <span style={{ minWidth: 34, textAlign: 'center', fontWeight: 700 }}>{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(Math.max(1, detail.stock), q + 1))}
                  style={{ width: 34, height: 36, border: 'none', background: 'transparent', cursor: 'pointer', fontWeight: 700 }}
                >
                  +
                </button>
              </div>
            </div>
            <div style={{ paddingTop: 22 }}>
              <span className={`pill ${detail.stock > 5 ? 'pill-green' : detail.stock > 0 ? 'pill-amber' : 'pill-red'}`}>
                {detail.stock > 0 ? `Stok tersedia: ${detail.stock} unit` : 'Stok Habis'}
              </span>
            </div>
          </div>

          {feedback && (
            <div
              style={{
                background: '#EFF6FF',
                border: '1px solid #BFDBFE',
                color: '#1E40AF',
                borderRadius: 10,
                padding: '10px 12px',
                fontSize: 13,
                marginBottom: 14
              }}
            >
              {feedback}
            </div>
          )}

          <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
            <button
              type="button"
              disabled={detail.stock <= 0}
              onClick={() => handleAddToCart(false)}
              className="btn btn-primary"
              style={{ flex: 1 }}
            >
              <ShoppingBag size={17} /> Tambah ke Keranjang
            </button>
            <button
              type="button"
              disabled={detail.stock <= 0}
              onClick={() => handleAddToCart(true)}
              className="btn btn-outline"
              style={{ flex: 1 }}
            >
              Beli Langsung
            </button>
          </div>

          <div style={{ display: 'grid', gap: 8, padding: 14, borderRadius: 12, background: '#F1F5F9', fontSize: 12.5 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldCheck size={16} color="#2563EB" />
              <span>Garansi pengembalian 7 hari &amp; proteksi keaslian produk MESGo</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Truck size={16} color="#2563EB" />
              <span>Dikirim cepat dari gudang resmi {detail.sellerName} (SKU: {detail.sku})</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 2-Col Row: Deskripsi/Ulasan/Diskusi side-by-side with Spesifikasi (Figma 1:1) */}
      <div className="pdp-bottom-grid">
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid #E2E8F0', paddingBottom: 12, marginBottom: 16 }}>
            {[
              ['deskripsi', 'Deskripsi'],
              ['ulasan', `Ulasan (${reviews.length})`],
              ['diskusi', 'Diskusi produk →']
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`btn btn-sm ${activeTab === key ? 'btn-primary' : 'btn-outline'}`}
              >
                {label}
              </button>
            ))}
          </div>

          {activeTab === 'deskripsi' && (
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 8px' }}>Deskripsi Produk</h3>
              <p style={{ lineHeight: 1.7, color: '#334155', margin: 0 }}>{detail.description}</p>
            </div>
          )}

          {activeTab === 'ulasan' && (
            <div style={{ display: 'grid', gap: 12 }}>
              {reviews.length === 0 ? (
                <p className="muted" style={{ margin: 0 }}>Belum ada ulasan pembeli untuk produk ini.</p>
              ) : (
                reviews.map((rev) => (
                  <div key={rev.id} style={{ borderBottom: '1px solid #F1F5F9', paddingBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <strong>{rev.buyer}</strong>
                      <span style={{ color: '#F59E0B', fontWeight: 700 }}>★ {rev.rating}.0</span>
                    </div>
                    {Array.isArray(rev.tags) && rev.tags.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
                        {rev.tags.map((t) => (
                          <span key={t} className="pill pill-blue" style={{ fontSize: 11 }}>{t}</span>
                        ))}
                      </div>
                    )}
                    <p style={{ margin: 0, fontSize: 13.5, color: '#334155' }}>{rev.comment}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'diskusi' && (
            <div>
              {user?.role === 'pembeli' && (
                <form onSubmit={handleAskDiscussion} style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                  <input
                    type="text"
                    className="input-soft"
                    value={questionText}
                    onChange={(e) => setQuestionText(e.target.value)}
                    placeholder="Tanyakan seputar stok, garansi, atau kompatibilitas..."
                  />
                  <button type="submit" className="btn btn-primary btn-sm" disabled={asking}>
                    Tanya
                  </button>
                </form>
              )}

              <div style={{ display: 'grid', gap: 12 }}>
                {discussions.length === 0 ? (
                  <p className="muted" style={{ margin: 0 }}>Belum ada diskusi pada produk ini.</p>
                ) : (
                  discussions.map((d) => (
                    <div key={d.id} style={{ background: '#F8FAFC', borderRadius: 10, padding: 12 }}>
                      <div style={{ fontWeight: 700, fontSize: 13 }}>{d.authorName} bertanya:</div>
                      <div style={{ fontSize: 13.5, marginTop: 2 }}>{d.question}</div>
                      {d.answer ? (
                        <div style={{ marginTop: 8, paddingLeft: 12, borderLeft: '3px solid #2563EB', fontSize: 13 }}>
                          <strong style={{ color: '#2563EB' }}>Jawaban Penjual:</strong> {d.answer}
                        </div>
                      ) : (
                        <div className="muted" style={{ fontSize: 12, marginTop: 6 }}>Menunggu jawaban penjual...</div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 12px' }}>Spesifikasi</h3>
          {specs.length === 0 ? (
            <p className="muted" style={{ margin: 0 }}>Tidak ada data spesifikasi tambahan.</p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
              <tbody>
                {specs.map(([k, v]) => (
                  <tr key={k} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td className="muted" style={{ padding: '9px 4px', width: '44%' }}>{k}</td>
                    <td style={{ padding: '9px 4px', fontWeight: 600 }}>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Lightbox Zoom Modal */}
      {zoomOpen && (
        <div
          onClick={() => setZoomOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 80,
            background: 'rgba(15,23,41,0.85)',
            display: 'grid',
            placeItems: 'center',
            padding: 24
          }}
        >
          <div style={{ position: 'relative', maxWidth: 680, width: '100%' }} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              style={{
                position: 'absolute',
                top: 10,
                right: 10,
                width: 36,
                height: 36,
                borderRadius: 999,
                border: 'none',
                background: '#FFFFFF',
                cursor: 'pointer'
              }}
            >
              <X size={18} />
            </button>
            <img
              src={gallery[activePhotoIdx] || detail.image}
              alt={detail.name}
              style={{ width: '100%', borderRadius: 16, display: 'block' }}
            />
          </div>
        </div>
      )}

      {/* Video Demo Modal */}
      {videoModalOpen && (
        <div
          onClick={() => setVideoModalOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 80,
            background: 'rgba(15,23,41,0.85)',
            display: 'grid',
            placeItems: 'center',
            padding: 24
          }}
        >
          <div
            className="card"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: 620, width: '100%', padding: 20, background: '#0F1729', color: '#FFFFFF' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <strong>Pratinjau Produk: {detail.name}</strong>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setVideoModalOpen(false)}>
                Tutup
              </button>
            </div>
            <div style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', background: '#1E293B', padding: 24, textAlign: 'center' }}>
              <img
                src={detail.image}
                alt={detail.name}
                style={{ width: 240, height: 240, objectFit: 'cover', borderRadius: 12, marginBottom: 12 }}
              />
              <div style={{ fontSize: 13.5, color: '#CBD5E1' }}>
                Video demo HD menampilkan kelengkapan paket penjualan resmi {detail.sellerName}.
              </div>
            </div>
          </div>
        </div>
      )}
    </StorefrontLayout>
  );
}

export function PromoPage() {
  const [vouchers, setVouchers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedCode, setCopiedCode] = useState('');

  const loadVouchers = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getVouchers();
      setVouchers(res.vouchers || []);
    } catch (err) {
      setError(err.message || 'Gagal memuat daftar promo.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVouchers();
  }, []);

  const handleCopy = (code) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(''), 1800);
  };

  return (
    <StorefrontLayout>
      <div style={{ marginBottom: 24 }}>
        <span className="pill pill-blue" style={{ marginBottom: 8 }}>
          <Sparkles size={13} /> Promo &amp; Voucher Aktif
        </span>
        <h1 style={{ fontSize: 26, fontWeight: 800, margin: '6px 0 4px' }}>Hemat Lebih Banyak di MESGo</h1>
        <p className="muted" style={{ margin: 0 }}>
          Salin kode voucher dan gunakan langsung di halaman checkout untuk potongan otomatis.
        </p>
      </div>

      {loading ? (
        <div className="card" style={{ padding: 28, textAlign: 'center' }}>Memuat daftar voucher...</div>
      ) : error ? (
        <div className="card" style={{ padding: 28, textAlign: 'center' }}>
          <p style={{ color: '#B91C1C', fontWeight: 600 }}>{error}</p>
          <button type="button" onClick={loadVouchers} className="btn btn-outline btn-sm">
            <RefreshCw size={14} /> Coba Lagi
          </button>
        </div>
      ) : vouchers.length === 0 ? (
        <div className="card" style={{ padding: 28, textAlign: 'center' }}>
          Saat ini belum ada voucher aktif. Cek kembali nanti!
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 16 }}>
          {vouchers.map((v) => {
            const pctUsed = Math.min(100, Math.round((v.used / Math.max(1, v.quota)) * 100));
            return (
              <div key={v.code} className="card" style={{ padding: 20, display: 'grid', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="pill pill-blue" style={{ fontWeight: 800 }}>{v.code}</span>
                  <span className="muted" style={{ fontSize: 12 }}>Min. belanja {formatRupiah(v.minSpend)}</span>
                </div>
                <div>
                  <h3 style={{ margin: '0 0 4px', fontSize: 17, fontWeight: 800 }}>{v.title}</h3>
                  <div className="muted" style={{ fontSize: 12.5 }}>
                    Kuota terpakai {v.used} / {v.quota}
                  </div>
                </div>
                <div style={{ height: 6, borderRadius: 999, background: '#E2E8F0', overflow: 'hidden' }}>
                  <div style={{ width: `${pctUsed}%`, height: '100%', background: '#2563EB' }} />
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" onClick={() => handleCopy(v.code)} className="btn btn-outline btn-sm" style={{ flex: 1 }}>
                    <Copy size={14} /> {copiedCode === v.code ? 'Tersalin!' : 'Salin Kode'}
                  </button>
                  <Link to="/katalog" className="btn btn-primary btn-sm" style={{ flex: 1, justifyContent: 'center' }}>
                    Belanja Sekarang
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </StorefrontLayout>
  );
}

export function HelpPage() {
  const faqs = [
    ['Bagaimana alur pembayaran dan konfirmasi?', 'Anda dapat mengunggah bukti transfer pada halaman Status Pembayaran agar diverifikasi divisi Keuangan, atau melalui webhook gateway terotorisasi.'],
    ['Berapa batas waktu pembayaran pesanan?', 'Pesanan dengan status Menunggu bayar harus diselesaikan dalam 24 jam. Jika lewat batas, sistem otomatis membatalkan pesanan dan mengembalikan stok.'],
    ['Bagaimana cara mengajukan komplain atau retur?', 'Buka halaman Detail Pesanan berstatus Selesai dalam 7 hari setelah paket diterima, lalu ajukan komplain dengan bukti foto agar diputuskan tim CS.'],
    ['Bagaimana verifikasi pickup oleh kurir?', 'Kurir memverifikasi serah terima paket dari gudang menggunakan OTP pickup atau nomor resi sebelum mengantar ke pembeli.']
  ];

  return (
    <StorefrontLayout>
      <div style={{ maxWidth: 820, margin: '0 auto' }}>
        <div style={{ marginBottom: 24 }}>
          <span className="pill pill-blue" style={{ marginBottom: 8 }}>
            <HelpCircle size={13} /> Pusat Bantuan
          </span>
          <h1 style={{ fontSize: 26, fontWeight: 800, margin: '6px 0 4px' }}>Pertanyaan yang Sering Diajukan</h1>
          <p className="muted">Temukan informasi seputar pemesanan, pengiriman, dan garansi MESGo.</p>
        </div>

        <div style={{ display: 'grid', gap: 12 }}>
          {faqs.map(([q, a]) => (
            <div key={q} className="card" style={{ padding: 18 }}>
              <h3 style={{ fontSize: 15.5, fontWeight: 700, margin: '0 0 6px' }}>{q}</h3>
              <p className="muted" style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6 }}>{a}</p>
            </div>
          ))}
        </div>
      </div>
    </StorefrontLayout>
  );
}

export function PolicyPage() {
  return (
    <StorefrontLayout>
      <div className="card" style={{ maxWidth: 820, margin: '0 auto', padding: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 12px' }}>Kebijakan Pengembalian &amp; Garansi MESGo</h1>
        <p className="muted" style={{ lineHeight: 1.7 }}>
          MESGo melindungi setiap transaksi pembeli dengan jaminan produk sesuai deskripsi serta batas pengajuan komplain selama 7 hari kalender terhitung sejak status pesanan berubah menjadi Selesai oleh kurir (Proof of Delivery).
        </p>
        <ul style={{ lineHeight: 1.8, color: '#334155', paddingLeft: 20 }}>
          <li>Sertakan foto atau video unboxing melalui formulir komplain di detail pesanan.</li>
          <li>Divisi Customer Service (CS) akan meninjau bukti pengiriman (POD) dan bukti pembeli untuk memutuskan Retur, Refund, atau Penolakan secara transparan.</li>
          <li>Pesanan yang belum dibayar melewati 24 jam akan dibatalkan otomatis dan kuota stok/voucher dikembalikan.</li>
        </ul>
      </div>
    </StorefrontLayout>
  );
}

export function AboutPage() {
  return (
    <StorefrontLayout>
      <div className="card" style={{ maxWidth: 820, margin: '0 auto', padding: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 12px' }}>Tentang MESGo</h1>
        <p className="muted" style={{ lineHeight: 1.7 }}>
          MESGo adalah platform perdagangan elektronik end-to-end yang menghubungkan Pembeli, Penjual terverifikasi, tim Internal lintas divisi (Marketing, Gudang, Keuangan, CS), serta Kurir dalam satu alur transaksi terotorisasi penuh dan persisten di MySQL.
        </p>
      </div>
    </StorefrontLayout>
  );
}
