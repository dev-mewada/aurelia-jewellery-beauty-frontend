import { Suspense, lazy, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCurrentUser, clearUser } from './redux/slices/authSlice';
import { fetchCart, resetCart } from './redux/slices/cartSlice';
import { fetchWishlist, resetWishlist } from './redux/slices/wishlistSlice';
import { pushToast } from './redux/slices/uiSlice';
import { ensureCsrfToken, setUnauthorizedHandler } from './services/apiClient';
import MainLayout from './layouts/MainLayout';
import AccountLayout from './layouts/AccountLayout';
import AdminLayout from './layouts/AdminLayout';
import ToastContainer from './components/common/ToastContainer';
import { PageLoader } from './components/common/StateViews';
import { ProtectedRoute, AdminRoute, GuestOnlyRoute } from './components/guards/RouteGuards';

const HomePage = lazy(() => import('./pages/HomePage'));
const CataloguePage = lazy(() => import('./pages/CataloguePage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const WishlistPage = lazy(() => import('./pages/WishlistPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));

const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const VerifyOtpPage = lazy(() => import('./pages/auth/VerifyOtpPage'));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/auth/ResetPasswordPage'));

const AccountProfilePage = lazy(() => import('./pages/account/AccountProfilePage'));
const AddressesPage = lazy(() => import('./pages/account/AddressesPage'));
const MyOrdersPage = lazy(() => import('./pages/account/MyOrdersPage'));
const OrderDetailPage = lazy(() => import('./pages/account/OrderDetailPage'));

const InfoPage = lazy(() => import('./pages/info/InfoPage'));
const NotFoundPage = lazy(() => import('./pages/info/NotFoundPage'));

const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminProductsPage = lazy(() => import('./pages/admin/AdminProductsPage'));
const AdminProductFormPage = lazy(() => import('./pages/admin/AdminProductFormPage'));
const AdminCategoriesPage = lazy(() => import('./pages/admin/AdminCategoriesPage'));
const AdminInventoryPage = lazy(() => import('./pages/admin/AdminInventoryPage'));
const AdminOrdersPage = lazy(() => import('./pages/admin/AdminOrdersPage'));
const AdminCustomersPage = lazy(() => import('./pages/admin/AdminCustomersPage'));
const AdminCouponsPage = lazy(() => import('./pages/admin/AdminCouponsPage'));
const AdminReviewsPage = lazy(() => import('./pages/admin/AdminReviewsPage'));
const AdminBannersPage = lazy(() => import('./pages/admin/AdminBannersPage'));
const AdminAiInsightsPage = lazy(() => import('./pages/admin/AdminAiInsightsPage'));
const AdminAnalyticsPage = lazy(() => import('./pages/admin/AdminAnalyticsPage'));
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage'));

export default function App() {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      dispatch(clearUser());
      dispatch(resetCart());
      dispatch(resetWishlist());
      dispatch(pushToast({ severity: 'info', message: 'Your session expired. Please sign in again.' }));
    });
    ensureCsrfToken();
    dispatch(fetchCurrentUser());
    return () => setUnauthorizedHandler(null);
  }, [dispatch]);

  const userId = user?.id;
  useEffect(() => {
    if (userId) {
      dispatch(fetchCart());
      dispatch(fetchWishlist());
    } else {
      dispatch(resetCart());
      dispatch(resetWishlist());
    }
  }, [userId, dispatch]);

  return (
    <>
      <ToastContainer />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/shop" element={<CataloguePage title="Shop All Collections" eyebrow="Complete Atelier" />} />
            <Route path="/new-arrivals" element={<CataloguePage title="New Arrivals" eyebrow="Fresh Additions" presetFlag="newArrival" />} />
            <Route path="/best-sellers" element={<CataloguePage title="Best Sellers" eyebrow="Client Favorites" presetFlag="bestSeller" />} />

            {/* Jewellery Department & Categories */}
            <Route path="/jewellery" element={<CataloguePage title="Fine & Demi-Fine Jewellery" eyebrow="Jewellery House" fixedDepartment="jewellery" />} />
            <Route path="/men-jewellery" element={<CataloguePage title="Men's Jewellery" eyebrow="Jewellery" fixedCategory="men-jewellery" />} />
            <Route path="/men" element={<CataloguePage title="Men's Jewellery" eyebrow="Jewellery" fixedCategory="men-jewellery" />} />
            <Route path="/women-jewellery" element={<CataloguePage title="Women's Jewellery" eyebrow="Jewellery" fixedCategory="women-jewellery" />} />
            <Route path="/women" element={<CataloguePage title="Women's Jewellery" eyebrow="Jewellery" fixedCategory="women-jewellery" />} />
            <Route path="/girls-jewellery" element={<CataloguePage title="Girls' Jewellery" eyebrow="Jewellery" fixedCategory="girls-jewellery" />} />
            <Route path="/girls" element={<CataloguePage title="Girls' Jewellery" eyebrow="Jewellery" fixedCategory="girls-jewellery" />} />
            <Route path="/kids-jewellery" element={<CataloguePage title="Kids' Jewellery" eyebrow="Jewellery" fixedCategory="kids-jewellery" />} />
            <Route path="/kids" element={<CataloguePage title="Kids' Jewellery" eyebrow="Jewellery" fixedCategory="kids-jewellery" />} />
            <Route path="/earrings" element={<CataloguePage title="Earrings" eyebrow="Jewellery" fixedCategory="earrings" />} />
            <Route path="/necklaces" element={<CataloguePage title="Necklaces" eyebrow="Jewellery" fixedCategory="necklaces" />} />
            <Route path="/rings" element={<CataloguePage title="Rings" eyebrow="Jewellery" fixedCategory="rings" />} />
            <Route path="/bracelets" element={<CataloguePage title="Bracelets" eyebrow="Jewellery" fixedCategory="bracelets" />} />
            <Route path="/bangles" element={<CataloguePage title="Bangles" eyebrow="Jewellery" fixedCategory="bangles" />} />
            <Route path="/watches" element={<CataloguePage title="Watches" eyebrow="Jewellery" fixedCategory="watches" />} />

            {/* Accessories & Beauty Departments */}
            <Route path="/accessories" element={<CataloguePage title="Luxury Accessories" eyebrow="Accessories" fixedDepartment="accessories" />} />
            <Route path="/beauty" element={<CataloguePage title="Beauty & Skincare" eyebrow="Botanical Beauty" fixedDepartment="beauty" />} />
            <Route path="/skincare" element={<CataloguePage title="Skincare Rituals" eyebrow="Beauty" fixedCategory="skincare" />} />
            <Route path="/face-wash" element={<CataloguePage title="Face Wash & Cleansers" eyebrow="Skincare" fixedCategory="face-wash" />} />
            <Route path="/moisturizers" element={<CataloguePage title="Moisturizers" eyebrow="Skincare" fixedCategory="moisturizers" />} />
            <Route path="/face-creams" element={<CataloguePage title="Face Creams" eyebrow="Skincare" fixedCategory="face-cream" />} />
            <Route path="/serums" element={<CataloguePage title="Active Serums" eyebrow="Skincare" fixedCategory="serums" />} />
            <Route path="/sunscreen" element={<CataloguePage title="Daily Sunscreen" eyebrow="Skincare" fixedCategory="sunscreen" />} />
            <Route path="/makeup" element={<CataloguePage title="Luminous Makeup" eyebrow="Beauty" fixedCategory="makeup" />} />

            <Route path="/category/:slug" element={<CataloguePage title="Category" eyebrow="Curated Category" />} />
            <Route path="/search" element={<CataloguePage title="Search Results" eyebrow="Catalogue Search" isSearchPage />} />
            <Route path="/product/:slug" element={<ProductDetailPage />} />

            {/* Guest Auth Routes */}
            <Route element={<GuestOnlyRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/verify-email" element={<VerifyOtpPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
            </Route>

            {/* Protected Customer Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route element={<AccountLayout />}>
                <Route path="/account" element={<AccountProfilePage />} />
                <Route path="/account/profile" element={<AccountProfilePage />} />
                <Route path="/account/addresses" element={<AddressesPage />} />
                <Route path="/my-orders" element={<MyOrdersPage />} />
                <Route path="/order/:id" element={<OrderDetailPage />} />
              </Route>
            </Route>

            {/* Editorial & Legal Info Pages */}
            <Route path="/about" element={<InfoPage pageKey="about" />} />
            <Route path="/contact" element={<InfoPage pageKey="contact" />} />
            <Route path="/faq" element={<InfoPage pageKey="faq" />} />
            <Route path="/privacy-policy" element={<InfoPage pageKey="privacy-policy" />} />
            <Route path="/terms" element={<InfoPage pageKey="terms" />} />
            <Route path="/return-policy" element={<InfoPage pageKey="return-policy" />} />
            <Route path="/shipping-policy" element={<InfoPage pageKey="shipping-policy" />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Protected Admin Routes */}
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboardPage />} />
              <Route path="products" element={<AdminProductsPage />} />
              <Route path="products/new" element={<AdminProductFormPage />} />
              <Route path="products/:id/edit" element={<AdminProductFormPage />} />
              <Route path="categories" element={<AdminCategoriesPage />} />
              <Route path="inventory" element={<AdminInventoryPage />} />
              <Route path="orders" element={<AdminOrdersPage />} />
              <Route path="customers" element={<AdminCustomersPage />} />
              <Route path="coupons" element={<AdminCouponsPage />} />
              <Route path="reviews" element={<AdminReviewsPage />} />
              <Route path="banners" element={<AdminBannersPage />} />
              <Route path="ai-insights" element={<AdminAiInsightsPage />} />
              <Route path="analytics" element={<AdminAnalyticsPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}
