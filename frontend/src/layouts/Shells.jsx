import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  CheckCircle2,
  CreditCard,
  Heart,
  Inbox,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Package,
  Search,
  ShoppingBag,
  Store,
  Tag,
  Truck,
  User,
  Warehouse,
  X
} from 'lucide-react';
import { getDefaultRouteForUser, useAuth } from '../context/AuthContext';

export function getInitials(name = 'MG') {
  const parts = String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'MG';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function MesgoBrand({ to = '/', dark = true, standalone = false }) {
  if (standalone) {
    return (
      <Link
        to={to}
        style={{
          display: 'inline-block',
          fontSize: 24,
          fontWeight: 800,
          letterSpacing: '-0.03em',
          color: '#2563EB',
          textDecoration: 'none'
        }}
      >
        MESGo
      </Link>
    );
  }

  return (
    <Link to={to} className="brand-link">
      <span className="brand-badge">
        <ShoppingBag size={17} strokeWidth={2.2} />
      </span>
      <span
        className="brand-text"
        style={{ color: dark ? '#0F1729' : '#2563EB' }}
      >
        MESGo
      </span>
    </Link>
  );
}

export function StorefrontLayout({ children, fullBleed = false }) {
  const { user, cartCount, logout } = useAuth();
  const [searchInput, setSearchInput] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchInput.trim();
    navigate(q ? `/katalog?q=${encodeURIComponent(q)}` : '/katalog');
    setMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="sf-root">
      <header className="sf-header">
        <div className="sf-header-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
            <MesgoBrand to="/" dark />
            <nav className="sf-nav hide-mobile">
              <NavLink to="/" end className={({ isActive }) => `sf-nav-link ${isActive ? 'active' : ''}`}>
                Beranda
              </NavLink>
              <NavLink to="/katalog" className={({ isActive }) => `sf-nav-link ${isActive ? 'active' : ''}`}>
                Katalog
              </NavLink>
              <NavLink to="/promo" className={({ isActive }) => `sf-nav-link ${isActive ? 'active' : ''}`}>
                Promo
              </NavLink>
              {(!user || user.role === 'pembeli') && (
                <NavLink to="/pesanan" className={({ isActive }) => `sf-nav-link ${isActive ? 'active' : ''}`}>
                  Pesanan
                </NavLink>
              )}
              <NavLink to="/bantuan" className={({ isActive }) => `sf-nav-link ${isActive ? 'active' : ''}`}>
                Bantuan
              </NavLink>
            </nav>
          </div>

          <div className="sf-actions">
            <form onSubmit={handleSearch} className="sf-search hide-mobile">
              <Search size={15} className="sf-search-icon" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Cari gadget, audio, SKU..."
                aria-label="Cari produk"
              />
            </form>

            {user?.role === 'pembeli' ? (
              <>
                <Link to="/wishlist" className="icon-btn" title="Wishlist" aria-label="Wishlist">
                  <Heart size={18} />
                </Link>
                <Link to="/chat" className="icon-btn" title="Chat CS" aria-label="Chat CS">
                  <MessageSquare size={18} />
                </Link>
                <Link to="/keranjang" className="icon-btn" title="Keranjang" aria-label="Keranjang">
                  <ShoppingBag size={18} />
                  {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                </Link>
                <Link
                  to="/pengaturan"
                  className="btn btn-outline btn-sm hide-mobile"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <User size={14} />
                  <span>{user.name.split(' ')[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="icon-btn hide-mobile"
                  title="Keluar"
                  aria-label="Keluar"
                >
                  <LogOut size={16} />
                </button>
              </>
            ) : user ? (
              <div className="hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Link to={getDefaultRouteForUser(user)} className="btn btn-primary btn-sm">
                  Workspace Saya
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn btn-outline btn-sm"
                  aria-label="Keluar"
                >
                  Keluar
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Link to="/login" className="btn btn-outline btn-sm">
                  Masuk
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm hide-mobile">
                  Daftar
                </Link>
              </div>
            )}

            <button
              type="button"
              className="icon-btn show-mobile-only"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="sf-mobile-drawer">
            <form onSubmit={handleSearch} className="sf-search" style={{ width: '100%', marginBottom: 12 }}>
              <Search size={15} className="sf-search-icon" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Cari gadget, audio, SKU..."
              />
            </form>
            <div style={{ display: 'grid', gap: 8 }}>
              <Link to="/" onClick={() => setMobileMenuOpen(false)}>Beranda</Link>
              <Link to="/katalog" onClick={() => setMobileMenuOpen(false)}>Katalog</Link>
              <Link to="/promo" onClick={() => setMobileMenuOpen(false)}>Promo</Link>
              <Link to="/bantuan" onClick={() => setMobileMenuOpen(false)}>Bantuan</Link>
              {user?.role === 'pembeli' ? (
                <>
                  <Link to="/pesanan" onClick={() => setMobileMenuOpen(false)}>Riwayat Pesanan</Link>
                  <Link to="/pengaturan" onClick={() => setMobileMenuOpen(false)}>Pengaturan Akun ({user.name})</Link>
                  <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                    Keluar
                  </button>
                </>
              ) : user ? (
                <Link to={getDefaultRouteForUser(user)} onClick={() => setMobileMenuOpen(false)}>
                  Masuk Workspace ({user.name})
                </Link>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)}>Masuk</Link>
                  <Link to="/register" onClick={() => setMobileMenuOpen(false)}>Daftar Akun</Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className={fullBleed ? 'sf-main-bleed' : 'sf-main'}>{children}</main>

      <footer className="sf-footer">
        <div className="sf-footer-inner">
          <div>
            <MesgoBrand to="/" dark />
            <p className="muted" style={{ marginTop: 10, maxWidth: 290, fontSize: 13 }}>
              Platform e-commerce teknologi dan perangkat produktivitas dengan jaminan pengiriman terintegrasi.
            </p>
          </div>
          <div>
            <div className="footer-heading">Belanja</div>
            <div className="footer-links">
              <Link to="/katalog">Semua Produk</Link>
              <Link to="/promo">Promo &amp; Voucher</Link>
              <Link to="/bantuan">Pusat Bantuan</Link>
            </div>
          </div>
          <div>
            <div className="footer-heading">Informasi</div>
            <div className="footer-links">
              <Link to="/kebijakan">Kebijakan Pengembalian</Link>
              <Link to="/tentang">Tentang MESGo</Link>
              <Link to="/chat">Hubungi CS</Link>
            </div>
          </div>
          <div>
            <div className="footer-heading">Akun Pembeli</div>
            <div className="footer-links">
              {user ? (
                <>
                  <Link to={getDefaultRouteForUser(user)}>Halaman Utama</Link>
                  {user.role === 'pembeli' && <Link to="/pesanan">Pesanan Saya</Link>}
                </>
              ) : (
                <>
                  <Link to="/login">Masuk Akun</Link>
                  <Link to="/register">Daftar Baru</Link>
                  <Link to="/lupa-password">Lupa Password</Link>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="sf-footer-bottom">
          <span>© {new Date().getFullYear()} MESGo Platform. Seluruh hak cipta dilindungi.</span>
          <span>Pembayaran Aman • MySQL + Prisma</span>
        </div>
      </footer>
    </div>
  );
}

const DIVISION_LABELS = {
  marketing: 'Divisi Marketing',
  gudang: 'Divisi Gudang',
  keuangan: 'Divisi Keuangan',
  cs: 'Divisi Customer Service'
};

function getSidebarItems(user, pickupCount = 0) {
  if (!user) return [];
  if (user.role === 'penjual') {
    return [
      { to: '/seller', label: 'Dashboard Toko', icon: Store, end: true },
      { to: '/seller/produk', label: 'Daftar Produk', icon: Package },
      { to: '/seller/diskusi', label: 'Diskusi Produk', icon: MessageSquare },
      { to: '/seller/pesanan', label: 'Pesanan Toko', icon: ShoppingBag }
    ];
  }
  if (user.role === 'kurir') {
    return [
      { to: '/courier', label: 'Tugas Pengiriman', icon: Truck, badge: pickupCount, end: true },
      { to: '/courier/rute', label: 'Detail & Rute Paket', icon: MapPin },
      { to: '/courier/riwayat', label: 'Riwayat Pengiriman', icon: CheckCircle2 }
    ];
  }
  if (user.role === 'internal') {
    const base = [{ to: '/internal', label: 'Executive Summary', icon: BarChart3, end: true }];
    if (user.division === 'marketing') {
      base.push({ to: '/internal/promo', label: 'Kampanye & Voucher', icon: Tag });
    } else if (user.division === 'gudang') {
      base.push(
        { to: '/internal/stok', label: 'Stok & Audit Gudang', icon: Warehouse },
        { to: '/internal/pesanan', label: 'Penugasan Kurir', icon: Truck }
      );
    } else if (user.division === 'keuangan') {
      base.push({ to: '/internal/keuangan', label: 'Verifikasi Pembayaran', icon: CreditCard });
    } else if (user.division === 'cs') {
      base.push({ to: '/internal/inbox', label: 'Inbox CS & Komplain', icon: Inbox });
    }
    return base;
  }
  return [];
}

export function WorkspaceLayout({ title, subtitle, actions, pickupCount = 0, children }) {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = getSidebarItems(user, pickupCount);
  const roleLabel =
    user?.role === 'penjual'
      ? user.storeName || 'Seller Center'
      : user?.role === 'kurir'
        ? 'Portal Kurir'
        : user?.role === 'internal'
          ? `Internal • ${DIVISION_LABELS[user.division] || 'Workspace'}`
          : 'Workspace';

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="ws-root">
      <aside className={`ws-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="ws-sidebar-top">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <MesgoBrand to={getDefaultRouteForUser(user)} dark />
            <button
              type="button"
              className="icon-btn show-mobile-only"
              onClick={() => setSidebarOpen(false)}
              aria-label="Tutup Menu"
            >
              <X size={16} />
            </button>
          </div>
          <div className="ws-role-pill">{roleLabel}</div>
        </div>

        <nav className="ws-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `ws-nav-item ${isActive ? 'active' : ''}`}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                  <Icon size={17} />
                  <span>{item.label}</span>
                </span>
                {item.badge > 0 && <span className="pill pill-blue">{item.badge}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="ws-sidebar-footer">
          <div className="ws-user-card">
            <div className="ws-avatar">{getInitials(user?.name)}</div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.name || 'Pengguna'}
              </div>
              <div className="muted" style={{ fontSize: 11, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.email || roleLabel}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-outline btn-full btn-sm"
            style={{ marginTop: 10, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
          >
            <LogOut size={14} />
            <span>Keluar Akun</span>
          </button>
        </div>
      </aside>

      {sidebarOpen && <div className="ws-backdrop" onClick={() => setSidebarOpen(false)} />}

      <div className="ws-main">
        <header className="ws-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              type="button"
              className="icon-btn show-mobile-only"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka Menu"
            >
              <Menu size={18} />
            </button>
            <div>
              <h1 style={{ fontSize: 19, fontWeight: 800, margin: 0 }}>{title}</h1>
              {subtitle && <p className="muted" style={{ fontSize: 12.5, margin: '2px 0 0' }}>{subtitle}</p>}
            </div>
          </div>
          {actions && <div className="ws-header-actions">{actions}</div>}
        </header>

        <div className="ws-content">{children}</div>
      </div>
    </div>
  );
}
