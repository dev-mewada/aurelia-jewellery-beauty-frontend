import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import store from '../redux/store';
import { setUser, clearUser } from '../redux/slices/authSlice';
import { resetCart } from '../redux/slices/cartSlice';
import { resetWishlist } from '../redux/slices/wishlistSlice';
import { BRAND_CONFIG } from '../theme/brand';
import { formatCurrency, getDiscountPercentage, getEffectivePrice } from '../utils/formatters';
import {
  resolveApiBaseUrl,
  LIVE_BACKEND_API_URL,
} from '../services/apiClient';
import { authApi } from '../services/authApi';
import { shoppingApi } from '../services/shoppingApi';
import { catalogApi } from '../services/catalogApi';
import { adminApi } from '../services/adminApi';
import { aiApi } from '../services/aiApi';
import ProductCard from '../components/product/ProductCard';
import ProductDetailPage from '../pages/ProductDetailPage';
import CataloguePage from '../pages/CataloguePage';
import LoginPage from '../pages/auth/LoginPage';
import AdminInventoryPage from '../pages/admin/AdminInventoryPage';
import { ProtectedRoute, AdminRoute, GuestOnlyRoute } from '../components/guards/RouteGuards';

function LocationProbe() {
  const location = useLocation();
  return <div data-testid="location-probe">{`${location.pathname}${location.search}`}</div>;
}

describe('AURELIA & CO. Frontend Unit, Auth-Cart & Route Integration Tests', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    store.dispatch(clearUser());
    store.dispatch(resetCart());
    store.dispatch(resetWishlist());
  });

  it('resolves production live backend URL vs local development URL cleanly', () => {
    expect(resolveApiBaseUrl('', true)).toBe(LIVE_BACKEND_API_URL);
    expect(resolveApiBaseUrl('', false)).toBe('http://localhost:5000/api');
    expect(resolveApiBaseUrl('https://aurelia-jewellery-beauty-backend.onrender.com', true)).toBe(
      LIVE_BACKEND_API_URL
    );
    expect(resolveApiBaseUrl('https://aurelia-jewellery-beauty-backend.onrender.com/api/', true)).toBe(
      LIVE_BACKEND_API_URL
    );
  });

  it('computes prices and discounts accurately', () => {
    expect(getDiscountPercentage(5000, 4000)).toBe(20);
    expect(getEffectivePrice({ price: 5000, sale_price: 4000 })).toBe(4000);
    expect(formatCurrency(2500)).toContain('2,500');
    expect(BRAND_CONFIG.palette.cream).toBe('#F5EFE6');
  });

  it('enforces login before Add to Cart on ProductCard and preserves return URL', async () => {
    const addSpy = vi.spyOn(shoppingApi, 'addToCart');
    const product = {
      id: 1,
      name: 'Champagne Vermeil Hoop',
      slug: 'champagne-vermeil-hoop',
      category_name: 'Earrings',
      price: 4000,
      sale_price: 3200,
      stock_quantity: 8,
      is_best_seller: true,
      rating_avg: 4.9,
      review_count: 12,
      images: [],
    };

    const user = userEvent.setup();
    render(
      <Provider store={store}>
        <HelmetProvider>
          <MemoryRouter initialEntries={['/earrings?sort=price_asc']}>
            <Routes>
              <Route path="/earrings" element={<ProductCard product={product} />} />
              <Route
                path="/login"
                element={
                  <>
                    <LoginPage />
                    <LocationProbe />
                  </>
                }
              />
            </Routes>
          </MemoryRouter>
        </HelmetProvider>
      </Provider>
    );

    await user.click(screen.getByRole('button', { name: /add to bag/i }));
    expect(addSpy).not.toHaveBeenCalled();
    expect(screen.getByTestId('location-probe')).toHaveTextContent('/login');
  });

  it('redirects guest to Login on ProductDetailPage, returns after login, and deduplicates rapid clicks', async () => {
    const productDetail = {
      product: {
        id: 22,
        name: 'Solitaire Vermeil Ring',
        slug: 'solitaire-vermeil-ring',
        sku: 'AUR-RING-22',
        category_name: 'Rings',
        category_slug: 'rings',
        description: 'Hand-finished ring crafted in 18k gold vermeil.',
        price: 5400,
        sale_price: null,
        stock_quantity: 5,
        variants: [],
        images: [],
      },
      relatedProducts: [],
      reviews: [],
    };
    vi.spyOn(catalogApi, 'getProductBySlug').mockResolvedValue(productDetail);
    vi.spyOn(aiApi, 'getRecommendations').mockResolvedValue({ items: [] });
    vi.spyOn(authApi, 'login').mockResolvedValue({
      user: { id: 9, full_name: 'Anya Rao', email: 'anya@example.com', role: 'customer' },
      token: 'jwt-cookie',
    });
    const addSpy = vi.spyOn(shoppingApi, 'addToCart').mockImplementation(
      () =>
        new Promise((resolve) =>
          setTimeout(
            () =>
              resolve({
                items: [{ item_id: 1, product_id: 22, quantity: 1, line_total: 5400 }],
                summary: { itemCount: 1, subtotal: 5400, shippingAmount: 0, taxAmount: 162, estimatedTotal: 5562 },
              }),
            40
          )
        )
    );

    const user = userEvent.setup();
    render(
      <Provider store={store}>
        <HelmetProvider>
          <MemoryRouter initialEntries={['/product/solitaire-vermeil-ring']}>
            <Routes>
              <Route path="/product/:slug" element={<ProductDetailPage />} />
              <Route element={<GuestOnlyRoute />}>
                <Route path="/login" element={<LoginPage />} />
              </Route>
            </Routes>
          </MemoryRouter>
        </HelmetProvider>
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Solitaire Vermeil Ring' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /add to bag/i }));
    expect(addSpy).not.toHaveBeenCalled();
    expect(screen.getByRole('heading', { name: /sign in/i })).toBeInTheDocument();

    await user.type(screen.getByLabelText(/email address/i), 'anya@example.com');
    await user.type(screen.getByLabelText(/password/i), 'StrongPass1');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Solitaire Vermeil Ring' })).toBeInTheDocument();
    });
    expect(addSpy).not.toHaveBeenCalled();

    const addButton = screen.getByRole('button', { name: /add to bag/i });
    await Promise.all([user.click(addButton), user.click(addButton)]);

    await waitFor(() => {
      expect(store.getState().cart.summary.itemCount).toBe(1);
    });
    expect(addSpy).toHaveBeenCalledTimes(1);
  });

  it('handles API unavailability gracefully on CataloguePage', async () => {
    vi.spyOn(catalogApi, 'getCategories').mockResolvedValue([]);
    vi.spyOn(catalogApi, 'getProducts').mockRejectedValue(
      new Error('Unable to reach server. Please check your connection and try again.')
    );

    render(
      <Provider store={store}>
        <HelmetProvider>
          <MemoryRouter initialEntries={['/shop']}>
            <CataloguePage title="Shop All" />
          </MemoryRouter>
        </HelmetProvider>
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/unable to load content/i)).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });

  it('paginates AdminInventoryPage cleanly across >60 products', async () => {
    const getProductsMock = vi.spyOn(adminApi, 'getProducts').mockImplementation(async ({ page = 1 }) => ({
      products: Array.from({ length: 20 }, (_, i) => ({
        id: (page - 1) * 20 + i + 1,
        name: `Atelier Item ${(page - 1) * 20 + i + 1}`,
        sku: `AUR-${(page - 1) * 20 + i + 1}`,
        stock_quantity: 9,
      })),
      pagination: { page, limit: 20, total: 65, totalPages: 4 },
    }));

    const user = userEvent.setup();
    render(
      <Provider store={store}>
        <HelmetProvider>
          <MemoryRouter>
            <AdminInventoryPage />
          </MemoryRouter>
        </HelmetProvider>
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('Atelier Item 1')).toBeInTheDocument();
    });
    expect(screen.getByText(/Showing page 1 of 4 \(65 total SKUs\)/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /next page/i }));

    await waitFor(() => {
      expect(screen.getByText('Atelier Item 21')).toBeInTheDocument();
    });
    expect(getProductsMock).toHaveBeenLastCalledWith({ page: 2, limit: 20 });
  });

  it('guards protected customer & admin routes cleanly', () => {
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/checkout']}>
          <Routes>
            <Route element={<ProtectedRoute />}>
              <Route path="/checkout" element={<div>Secret Checkout</div>} />
            </Route>
            <Route path="/login" element={<div>Login Screen</div>} />
          </Routes>
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByText('Login Screen')).toBeInTheDocument();
    expect(screen.queryByText('Secret Checkout')).not.toBeInTheDocument();

    store.dispatch(setUser({ id: 2, role: 'customer', full_name: 'Client' }));
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/admin']}>
          <Routes>
            <Route element={<AdminRoute />}>
              <Route path="/admin" element={<div>Admin Portal</div>} />
            </Route>
            <Route path="/" element={<div>Storefront Home</div>} />
          </Routes>
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByText('Storefront Home')).toBeInTheDocument();
    expect(screen.queryByText('Admin Portal')).not.toBeInTheDocument();
  });
});
