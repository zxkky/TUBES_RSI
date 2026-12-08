import React, { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { api } from './services/api';
import { StorefrontLayout, WorkspaceLayout } from './layouts/Shells';
import { LoginPage, RegisterPage, ForgotPasswordPage, ResetPasswordPage } from './pages/auth/AuthPages';
import { HomePage, KatalogPage, ProductDetailPage, WishlistPage, PromoPage } from './pages/buyer/BuyerShopPages';
import {
  CartPage,
  CheckoutPage,
  PaymentStatusPage,
  PaymentSuccessPage,
  OrderHistoryPage,
  OrderDetailPage,
  ChatPage,
  ReviewPage,
  ProfilePage,
  AddressPage,
  HelpPage,
  PolicyPage,
  AboutPage
} from './pages/buyer/BuyerOrderPages';
import { SellerProductsPage, SellerOrdersPage, SellerPerformancePage } from './pages/seller/SellerPages';
import {
  InternalSummaryPage,
  InternalMarketingPage,
  InternalWarehousePage,
  InternalCourierAssignPage,
  InternalFinancePage,
  InternalSupportPage,
  InternalComplaintsPage,
  InternalSettingsPage
} from './pages/internal/InternalPages';
import {
  CourierLoginPage,
  CourierDashboardPage,
  CourierPickupPage,
  CourierRoutePage,
  CourierHistoryPage,
  CourierProfilePage
} from './pages/courier/CourierPages';

export default function App() {
  const nav = useNavigate();
  const [user, setUser] = useState({ id: 'USR-001', name: 'Ayu Pratiwi', email: 'ayu.pratiwi@example.com', phone: '0812-3456-7890', role: 'pembeli' });
  const [cartCount, setCartCount] = useState(0);
  const [toast, setToast] = useState('');

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3000);
  }

  async function refreshCart() {
    try {
      const d = await api.getCart();
      setCartCount((d.cart || []).reduce((s, c) => s + c.qty, 0));
    } catch {
      // backend might still be starting
    }
  }

  useEffect(() => {
    refreshCart();
  }, []);

  async function onSwitchPortal(role) {
    const emailMap = {
      pembeli: 'ayu.pratiwi@example.com',
      penjual: 'seller@mesgo.id',
      internal: 'dina.sari@mesgo.id',
      kurir: 'kurir.sicepat@mesgo.id'
    };
    try {
      const res = await api.login({ email: emailMap[role] || emailMap.pembeli });
      setUser(res.user);
    } catch {
      // ignore if offline
    }
    if (role === 'penjual') nav('/seller');
    else if (role === 'internal') nav('/internal');
    else if (role === 'kurir') nav('/courier');
    else nav('/home');
  }

  const wrapStore = (node) => (
    <StorefrontLayout cartCount={cartCount} user={user} onSwitchPortal={onSwitchPortal}>
      {node}
    </StorefrontLayout>
  );
  const wrapSeller = (crumb, node) => (
    <WorkspaceLayout portal="seller" breadcrumb={`Seller Center / ${crumb}`} onSwitchPortal={onSwitchPortal}>
      {node}
    </WorkspaceLayout>
  );
  const wrapInternal = (crumb, node) => (
    <WorkspaceLayout portal="internal" breadcrumb={`Workspace / ${crumb}`} onSwitchPortal={onSwitchPortal}>
      {node}
    </WorkspaceLayout>
  );
  const wrapCourier = (crumb, node) => (
    <WorkspaceLayout portal="courier" breadcrumb={`Workspace Kurir / ${crumb}`} onSwitchPortal={onSwitchPortal}>
      {node}
    </WorkspaceLayout>
  );

  return (
    <>
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/login" element={<LoginPage onAuth={setUser} showToast={showToast} />} />
        <Route path="/register" element={<RegisterPage onAuth={setUser} showToast={showToast} />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage showToast={showToast} />} />
        <Route path="/reset-password" element={<ResetPasswordPage showToast={showToast} />} />

        {/* Pembeli Storefront */}
        <Route path="/home" element={wrapStore(<HomePage onRefreshCart={refreshCart} showToast={showToast} />)} />
        <Route path="/katalog" element={wrapStore(<KatalogPage onRefreshCart={refreshCart} showToast={showToast} />)} />
        <Route path="/produk/:id" element={wrapStore(<ProductDetailPage onRefreshCart={refreshCart} showToast={showToast} />)} />
        <Route path="/wishlist" element={wrapStore(<WishlistPage onRefreshCart={refreshCart} showToast={showToast} />)} />
        <Route path="/promo" element={wrapStore(<PromoPage showToast={showToast} />)} />
        <Route path="/keranjang" element={wrapStore(<CartPage onRefreshCart={refreshCart} showToast={showToast} />)} />
        <Route path="/checkout" element={wrapStore(<CheckoutPage onRefreshCart={refreshCart} showToast={showToast} />)} />
        <Route path="/pembayaran/:orderId" element={wrapStore(<PaymentStatusPage showToast={showToast} />)} />
        <Route path="/pembayaran-berhasil/:orderId" element={wrapStore(<PaymentSuccessPage />)} />
        <Route path="/pesanan" element={wrapStore(<OrderHistoryPage />)} />
        <Route path="/pesanan/:orderId" element={wrapStore(<OrderDetailPage showToast={showToast} />)} />
        <Route path="/chat" element={wrapStore(<ChatPage showToast={showToast} />)} />
        <Route path="/ulasan" element={wrapStore(<ReviewPage showToast={showToast} />)} />
        <Route path="/profil" element={wrapStore(<ProfilePage user={user} onAuth={setUser} showToast={showToast} />)} />
        <Route path="/alamat" element={wrapStore(<AddressPage showToast={showToast} />)} />
        <Route path="/bantuan" element={wrapStore(<HelpPage />)} />
        <Route path="/kebijakan" element={wrapStore(<PolicyPage />)} />
        <Route path="/tentang" element={wrapStore(<AboutPage />)} />

        {/* Penjual Seller Center */}
        <Route path="/seller" element={wrapSeller('Kelola Produk & Diskusi', <SellerProductsPage showToast={showToast} />)} />
        <Route path="/seller/pesanan" element={wrapSeller('Pesanan Masuk', <SellerOrdersPage showToast={showToast} />)} />
        <Route path="/seller/performa" element={wrapSeller('Performa Toko', <SellerPerformancePage />)} />

        {/* Internal Operations */}
        <Route path="/internal" element={wrapInternal('Executive Summary', <InternalSummaryPage showToast={showToast} />)} />
        <Route path="/internal/marketing" element={wrapInternal('Marketing & Pemasaran', <InternalMarketingPage showToast={showToast} />)} />
        <Route path="/internal/gudang" element={wrapInternal('Gudang / Inventory', <InternalWarehousePage showToast={showToast} />)} />
        <Route path="/internal/kurir" element={wrapInternal('Penugasan & Serah Terima Kurir', <InternalCourierAssignPage showToast={showToast} />)} />
        <Route path="/internal/keuangan" element={wrapInternal('Keuangan / Financial', <InternalFinancePage />)} />
        <Route path="/internal/support" element={wrapInternal('Inbox Live Support', <InternalSupportPage showToast={showToast} />)} />
        <Route path="/internal/komplain" element={wrapInternal('Tiket Komplain & Retur', <InternalComplaintsPage showToast={showToast} />)} />
        <Route path="/internal/pengaturan" element={wrapInternal('Pengaturan Workspace', <InternalSettingsPage />)} />

        {/* Kurir Pengiriman */}
        <Route path="/courier/login" element={<CourierLoginPage onAuth={setUser} showToast={showToast} />} />
        <Route path="/courier" element={wrapCourier('Pengiriman & Resi', <CourierDashboardPage showToast={showToast} />)} />
        <Route path="/courier/pickup" element={wrapCourier('Menunggu Pickup', <CourierPickupPage showToast={showToast} />)} />
        <Route path="/courier/rute/:orderId" element={wrapCourier('Detail & Rute Paket', <CourierRoutePage showToast={showToast} />)} />
        <Route path="/courier/riwayat" element={wrapCourier('Riwayat & Bukti POD', <CourierHistoryPage />)} />
        <Route path="/courier/profil" element={wrapCourier('Profil Kurir', <CourierProfilePage />)} />
      </Routes>
      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
