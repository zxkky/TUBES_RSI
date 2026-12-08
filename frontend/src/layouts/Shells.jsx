import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Search,
  MessageCircle,
  ShoppingCart,
  Bell,
  ChevronDown,
  Home,
  Grid,
  Tag,
  ClipboardList,
  User,
  Package,
  BarChart3,
  Truck,
  Wallet,
  Headphones,
  AlertTriangle,
  Settings,
  Megaphone,
  Warehouse,
  HelpCircle,
  LogOut
} from 'lucide-react';

export function MesgoBrand({ size = 32, dark = false }) {
  return (
    <span className="navbar-brand" style={{ color: dark ? '#0F1729' : '#2563EB' }}>
      <span className="brand-icon" style={{ width: size, height: size }}>
        <ShoppingBag size={Math.round(size * 0.56)} />
      </span>
      <span>MESGo</span>
    </span>
  );
}

export function StorefrontLayout({ children, cartCount = 0, user, onSwitchPortal }) {
  const { pathname } = useLocation();
  const nav = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQ, setSearchQ] = useState('');

  const initials = (user?.name || 'Ayu Pratiwi')
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  return (
    <div>
      <header className="navbar">
        <div className="navbar-inner">
          <Link to="/home"><MesgoBrand /></Link>

          <nav className="navbar-nav">
            <Link to="/home" className={pathname === '/home' ? 'active' : ''}>Beranda</Link>
            <Link to="/katalog" className={pathname === '/katalog' ? 'active' : ''}>Kategori</Link>
            <Link to="/promo" className={pathname === '/promo' ? 'active' : ''}>Promo</Link>
            <Link to="/tentang" className={pathname === '/tentang' ? 'active' : ''}>Tentang</Link>
          </nav>

          <div className="navbar-actions">
            {searchOpen ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  nav(`/katalog?q=${encodeURIComponent(searchQ)}`);
                  setSearchOpen(false);
                }}
                style={{ display: 'flex', gap: 6 }}
              >
                <input
                  className="form-control"
                  style={{ padding: '6px 10px', width: 180, fontSize: 13 }}
                  placeholder="Cari produk..."
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  autoFocus
                />
              </form>
            ) : (
              <button className="icon-btn" title="Cari Produk" onClick={() => setSearchOpen(true)}>
                <Search size={18} />
              </button>
            )}
            <Link to="/chat" className="icon-btn" title="Chat & Diskusi">
              <MessageCircle size={18} />
            </Link>
            <Link to="/keranjang" className="icon-btn" title="Keranjang Belanja">
              <ShoppingCart size={18} />
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </Link>

            <button className="user-trigger" onClick={() => setMenuOpen(!menuOpen)}>
              <div className="user-avatar">{initials}</div>
              <span style={{ fontWeight: 600, fontSize: 13 }}>{(user?.name || 'Ayu').split(' ')[0]}</span>
              <ChevronDown size={14} style={{ color: 'var(--muted)' }} />
            </button>

            {menuOpen && (
              <div className="user-menu" onMouseLeave={() => setMenuOpen(false)}>
                <div className="user-menu-head">
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{user?.name || 'Ayu Pratiwi'}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>{user?.email || 'ayu.pratiwi@example.com'}</div>
                </div>
                <Link to="/profil" className="user-menu-item" onClick={() => setMenuOpen(false)}>Profil &amp; Keamanan</Link>
                <Link to="/pesanan" className="user-menu-item" onClick={() => setMenuOpen(false)}>Riwayat Pesanan</Link>
                <Link to="/wishlist" className="user-menu-item" onClick={() => setMenuOpen(false)}>Wishlist Saya</Link>
                <Link to="/alamat" className="user-menu-item" onClick={() => setMenuOpen(false)}>Alamat Pengiriman</Link>
                <Link to="/bantuan" className="user-menu-item" onClick={() => setMenuOpen(false)}>Pusat Bantuan</Link>
                <hr className="user-menu-sep" />
                <div style={{ padding: '4px 10px', fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>Portal Workspace</div>
                <button className="user-menu-item" onClick={() => { setMenuOpen(false); onSwitchPortal('penjual'); }}>Seller Center (Penjual)</button>
                <button className="user-menu-item" onClick={() => { setMenuOpen(false); onSwitchPortal('internal'); }}>Workspace Internal</button>
                <button className="user-menu-item" onClick={() => { setMenuOpen(false); onSwitchPortal('kurir'); }}>Portal Mitra Kurir</button>
                <hr className="user-menu-sep" />
                <Link to="/login" className="user-menu-item" style={{ color: 'var(--red)' }} onClick={() => setMenuOpen(false)}>
                  <span>Keluar</span>
                  <LogOut size={14} />
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="page-wrapper">
        <main className="page-content">{children}</main>
      </div>

      <footer className="sf-footer">
        <div className="footer-inner">
          <span className="footer-left">© 2026 MESGo • Belanja aman, setiap hari.</span>
          <div className="footer-right">
            <Link to="/bantuan">Pusat bantuan</Link>
            <Link to="/kebijakan">Kebijakan privasi</Link>
            <Link to="/kebijakan">Syarat &amp; ketentuan</Link>
            <Link to="/tentang">Tentang MESGo</Link>
          </div>
        </div>
      </footer>

      <nav className="mob-bottom-nav">
        <Link to="/home" className={`mob-tab ${pathname === '/home' ? 'active' : ''}`}><Home size={18} />Beranda</Link>
        <Link to="/katalog" className={`mob-tab ${pathname === '/katalog' ? 'active' : ''}`}><Grid size={18} />Katalog</Link>
        <Link to="/promo" className={`mob-tab ${pathname === '/promo' ? 'active' : ''}`}><Tag size={18} />Promo</Link>
        <Link to="/pesanan" className={`mob-tab ${pathname.startsWith('/pesanan') ? 'active' : ''}`}><ClipboardList size={18} />Pesanan</Link>
        <Link to="/profil" className={`mob-tab ${pathname === '/profil' ? 'active' : ''}`}><User size={18} />Akun</Link>
      </nav>
    </div>
  );
}

const SELLER_MENU = [
  { to: '/seller', label: 'Kelola Produk & Media', icon: Package },
  { to: '/seller/pesanan', label: 'Pesanan Masuk', icon: ClipboardList },
  { to: '/seller/performa', label: 'Performa Toko', icon: BarChart3 }
];

const INTERNAL_MENU = [
  { to: '/internal', label: 'Executive Summary', icon: BarChart3 },
  { to: '/internal/marketing', label: 'Marketing & Pemasaran', icon: Megaphone },
  { to: '/internal/gudang', label: 'Gudang / Inventory', icon: Warehouse },
  { to: '/internal/kurir', label: 'Penugasan Kurir', icon: Truck },
  { to: '/internal/keuangan', label: 'Keuangan / Financial', icon: Wallet },
  { to: '/internal/support', label: 'Inbox Live Support', icon: Headphones },
  { to: '/internal/komplain', label: 'Tiket Komplain & Retur', icon: AlertTriangle }
];

const COURIER_MENU = [
  { to: '/courier', label: 'Pengiriman Aktif', icon: Truck },
  { to: '/courier/pickup', label: 'Menunggu Pickup (2)', icon: Package },
  { to: '/courier/riwayat', label: 'Riwayat & Bukti POD', icon: ClipboardList },
  { to: '/courier/profil', label: 'Profil Kurir', icon: User }
];

export function WorkspaceLayout({ portal = 'internal', breadcrumb, onSwitchPortal, children }) {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const menu = portal === 'seller' ? SELLER_MENU : portal === 'courier' ? COURIER_MENU : INTERNAL_MENU;
  const tag = portal === 'seller' ? 'SELLER CENTER' : portal === 'courier' ? 'WORKSPACE KURIR' : 'WORKSPACE INTERNAL';
  const subLabel = portal === 'seller' ? 'MESGo Official' : portal === 'courier' ? 'Operasional Kurir' : 'Operasional';
  const avatarText = portal === 'seller' ? 'MO' : portal === 'courier' ? 'KR' : 'DS';
  const userName = portal === 'seller' ? 'MESGo Official' : portal === 'courier' ? 'Budi Santoso' : 'Dina Sari';
  const avatarBg = portal === 'courier' || portal === 'internal' ? 'var(--teal)' : 'var(--blue)';

  return (
    <div className="internal-layout">
      <aside className="sidebar">
        <Link to="/home" className="sidebar-brand">
          <div className="brand-icon"><ShoppingBag size={16} /></div>
          <span>MESGo</span>
        </Link>

        <div className="sidebar-label">{tag}</div>
        <div className="sidebar-label" style={{ paddingTop: 2, color: 'var(--blue)' }}>{subLabel}</div>

        <nav className="sidebar-menu">
          {menu.map((m) => {
            const Icon = m.icon;
            const active =
              pathname === m.to ||
              (m.to !== '/internal' && m.to !== '/seller' && m.to !== '/courier' && pathname.startsWith(m.to));
            return (
              <Link key={m.to} to={m.to} className={`sidebar-item ${active ? 'active' : ''}`}>
                <Icon size={17} />
                <span>{m.label}</span>
              </Link>
            );
          })}
        </nav>

        <hr className="sidebar-divider" />
        <nav className="sidebar-menu">
          {portal === 'internal' && (
            <Link to="/internal/pengaturan" className={`sidebar-item ${pathname === '/internal/pengaturan' ? 'active' : ''}`}>
              <Settings size={17} /><span>Pengaturan workspace</span>
            </Link>
          )}
          <Link to="/bantuan" className="sidebar-item">
            <HelpCircle size={17} /><span>Pusat bantuan</span>
          </Link>
          <Link to="/home" className="sidebar-item">
            <Home size={17} /><span>Kembali ke Toko MESGo</span>
          </Link>
        </nav>

        <div className="sidebar-footer-box">
          {portal === 'courier'
            ? 'Mitra resmi: JNE REG, J&T Express, SiCepat BEST.'
            : 'Akses internal terbatas. Aktivitas tercatat untuk keamanan.'}
        </div>
      </aside>

      <div className="internal-main">
        <header className="internal-topbar">
          <div style={{ fontSize: 14, color: 'var(--muted)' }}>{breadcrumb}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, position: 'relative' }}>
            <span className="pill pill-muted">Data simulasi</span>
            <Link to="/internal/komplain" className="icon-btn" title="Notifikasi"><Bell size={18} /></Link>
            <button className="user-trigger" onClick={() => setMenuOpen(!menuOpen)}>
              <div className="user-avatar" style={{ background: avatarBg }}>{avatarText}</div>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{userName}</span>
              <ChevronDown size={14} style={{ color: 'var(--muted)' }} />
            </button>

            {menuOpen && (
              <div className="user-menu" onMouseLeave={() => setMenuOpen(false)}>
                <div className="user-menu-head">
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{userName}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>{tag}</div>
                </div>
                <button className="user-menu-item" onClick={() => { setMenuOpen(false); onSwitchPortal('pembeli'); }}>Storefront Pembeli</button>
                <button className="user-menu-item" onClick={() => { setMenuOpen(false); onSwitchPortal('penjual'); }}>Seller Center (Penjual)</button>
                <button className="user-menu-item" onClick={() => { setMenuOpen(false); onSwitchPortal('internal'); }}>Workspace Internal</button>
                <button className="user-menu-item" onClick={() => { setMenuOpen(false); onSwitchPortal('kurir'); }}>Portal Mitra Kurir</button>
                <hr className="user-menu-sep" />
                <Link to="/login" className="user-menu-item" style={{ color: 'var(--red)' }} onClick={() => setMenuOpen(false)}>
                  <span>Keluar</span>
                  <LogOut size={14} />
                </Link>
              </div>
            )}
          </div>
        </header>

        <div className="internal-content">{children}</div>
      </div>

      <nav className="mob-bottom-nav">
        {menu.slice(0, 5).map((m) => {
          const Icon = m.icon;
          const active = pathname === m.to;
          return (
            <Link key={m.to} to={m.to} className={`mob-tab ${active ? 'active' : ''}`}>
              <Icon size={18} />
              <span>{m.label.split(' ')[0]}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
