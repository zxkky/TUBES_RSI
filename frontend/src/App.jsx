import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ForgotPasswordPage, LoginPage, RegisterPage } from './pages/auth/AuthPages';
import {
  AboutPage,
  CatalogPage,
  HelpPage,
  HomePage,
  PolicyPage,
  ProductDetailPage,
  PromoPage
} from './pages/buyer/BuyerShopPages';
import {
  AccountSettingsPage,
  CartPage,
  ChatPage,
  CheckoutPage,
  OrderDetailPage,
  OrderHistoryPage,
  PaymentStatusPage,
  PaymentSuccessPage,
  ReviewPage,
  WishlistPage
} from './pages/buyer/BuyerOrderPages';
import {
  SellerDashboardPage,
  SellerDiscussionsPage,
  SellerOrdersPage,
  SellerProductsPage
} from './pages/seller/SellerPages';
import {
  InternalAssignPage,
  InternalFinancePage,
  InternalInboxPage,
  InternalPromoPage,
  InternalStockPage,
  InternalSummaryPage
} from './pages/internal/InternalPages';
import {
  CourierDashboardPage,
  CourierHistoryPage,
  CourierRoutePage
} from './pages/courier/CourierPages';

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Auth */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/lupa-password" element={<ForgotPasswordPage />} />

        {/* Storefront Public */}
        <Route path="/" element={<HomePage />} />
        <Route path="/katalog" element={<CatalogPage />} />
        <Route path="/produk/:id" element={<ProductDetailPage />} />
        <Route path="/promo" element={<PromoPage />} />
        <Route path="/bantuan" element={<HelpPage />} />
        <Route path="/kebijakan" element={<PolicyPage />} />
        <Route path="/tentang" element={<AboutPage />} />

        {/* Buyer Protected */}
        <Route
          path="/wishlist"
          element={
            <ProtectedRoute roles={['pembeli']}>
              <WishlistPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/keranjang"
          element={
            <ProtectedRoute roles={['pembeli']}>
              <CartPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute roles={['pembeli']}>
              <CheckoutPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pembayaran"
          element={
            <ProtectedRoute roles={['pembeli']}>
              <PaymentStatusPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pembayaran-berhasil"
          element={
            <ProtectedRoute roles={['pembeli']}>
              <PaymentSuccessPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pesanan"
          element={
            <ProtectedRoute roles={['pembeli']}>
              <OrderHistoryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pesanan/:id"
          element={
            <ProtectedRoute roles={['pembeli']}>
              <OrderDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ulasan/:id"
          element={
            <ProtectedRoute roles={['pembeli']}>
              <ReviewPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/chat"
          element={
            <ProtectedRoute roles={['pembeli']}>
              <ChatPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pengaturan"
          element={
            <ProtectedRoute roles={['pembeli']}>
              <AccountSettingsPage />
            </ProtectedRoute>
          }
        />

        {/* Seller Protected */}
        <Route
          path="/seller"
          element={
            <ProtectedRoute roles={['penjual']}>
              <SellerDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/seller/produk"
          element={
            <ProtectedRoute roles={['penjual']}>
              <SellerProductsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/seller/diskusi"
          element={
            <ProtectedRoute roles={['penjual']}>
              <SellerDiscussionsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/seller/pesanan"
          element={
            <ProtectedRoute roles={['penjual']}>
              <SellerOrdersPage />
            </ProtectedRoute>
          }
        />

        {/* Internal Protected by Role + Division */}
        <Route
          path="/internal"
          element={
            <ProtectedRoute roles={['internal']}>
              <InternalSummaryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/internal/promo"
          element={
            <ProtectedRoute roles={['internal']} divisions={['marketing']}>
              <InternalPromoPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/internal/stok"
          element={
            <ProtectedRoute roles={['internal']} divisions={['gudang']}>
              <InternalStockPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/internal/pesanan"
          element={
            <ProtectedRoute roles={['internal']} divisions={['gudang']}>
              <InternalAssignPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/internal/keuangan"
          element={
            <ProtectedRoute roles={['internal']} divisions={['keuangan']}>
              <InternalFinancePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/internal/inbox"
          element={
            <ProtectedRoute roles={['internal']} divisions={['cs']}>
              <InternalInboxPage />
            </ProtectedRoute>
          }
        />

        {/* Courier Protected */}
        <Route
          path="/courier"
          element={
            <ProtectedRoute roles={['kurir']}>
              <CourierDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/courier/rute"
          element={
            <ProtectedRoute roles={['kurir']}>
              <CourierRoutePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/courier/riwayat"
          element={
            <ProtectedRoute roles={['kurir']}>
              <CourierHistoryPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
