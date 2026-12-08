import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import store from '../redux/store';
import { setUser, clearUser } from '../redux/slices/authSlice';
import { syncCartSnapshot, resetCart } from '../redux/slices/cartSlice';
import { catalogApi } from '../services/catalogApi';
import { shoppingApi } from '../services/shoppingApi';
import { aiApi } from '../services/aiApi';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import HomePage from '../pages/HomePage';
import CataloguePage from '../pages/CataloguePage';
import ProductDetailPage from '../pages/ProductDetailPage';
import CheckoutPage from '../pages/CheckoutPage';
import LoginPage from '../pages/auth/LoginPage';

if (typeof globalThis.IntersectionObserver === 'undefined') {
  globalThis.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

const SAMPLE_PRODUCT = {
  id: 1,
  name: 'Solitaire Vermeil Signet',
  slug: 'solitaire-vermeil-signet',
  sku: 'AUR-101',
  department: 'jewellery',
  category_name: 'Rings',
  category_slug: 'rings',
  price: 6800,
  sale_price: 5900,
  stock_quantity: 8,
  material: '18k Gold Vermeil',
  rating_avg: 4.9,
  review_count: 12,
  images: [{ id: 1, image_url: 'https://example.com/ring.jpg', alt_text: 'Ring' }],
  variants: [],
};

describe('Premium Desktop UI Redesign & Layout Classes', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    act(() => {
      store.dispatch(clearUser());
      store.dispatch(resetCart());
    });
  });

  it('renders HomePage hero, Jewellery grid, and Footer desktop layout classes cleanly', async () => {
    vi.spyOn(catalogApi, 'getHomeShowcase').mockResolvedValue({
      jewellery: [SAMPLE_PRODUCT],
      bestSellers: [],
      accessories: [],
      beauty: [],
      banners: [],
    });
    vi.spyOn(aiApi, 'getRecommendations').mockResolvedValue({ items: [] });

    const { container } = render(
      <Provider store={store}>
        <HelmetProvider>
          <MemoryRouter initialEntries={['/']}>
            <Navbar />
            <HomePage />
            <Footer />
          </MemoryRouter>
        </HelmetProvider>
      </Provider>
    );

    await waitFor(() => expect(screen.getByText('Solitaire Vermeil Signet')).toBeInTheDocument());
    expect(container.querySelector('.home-hero-grid')).not.toBeNull();
    expect(container.querySelector('.product-grid-responsive')).not.toBeNull();
    expect(container.querySelector('.category-grid-responsive')).not.toBeNull();
    expect(container.querySelector('.footer-grid-desktop')).not.toBeNull();
    expect(screen.getByRole('link', { name: 'View All Jewellery' })).toHaveAttribute('href', '/jewellery');
  });

  it('renders sticky desktop sidebar and grid classes on CataloguePage, ProductDetailPage, CheckoutPage, and LoginPage', async () => {
    vi.spyOn(catalogApi, 'getCategories').mockResolvedValue([
      { id: 1, name: 'Rings', slug: 'rings', department: 'jewellery', display_order: 1 },
    ]);
    vi.spyOn(catalogApi, 'getProducts').mockResolvedValue({
      products: [SAMPLE_PRODUCT],
      pagination: { page: 1, limit: 12, total: 1, totalPages: 1 },
    });
    vi.spyOn(catalogApi, 'getProductBySlug').mockResolvedValue({
      product: SAMPLE_PRODUCT,
      relatedProducts: [],
      reviews: [],
    });
    vi.spyOn(aiApi, 'getRecommendations').mockResolvedValue({ items: [] });

    const { container: catContainer, unmount } = render(
      <Provider store={store}>
        <HelmetProvider>
          <MemoryRouter initialEntries={['/jewellery']}>
            <CataloguePage fixedDepartment="jewellery" title="Fine Jewellery" />
          </MemoryRouter>
        </HelmetProvider>
      </Provider>
    );

    await waitFor(() => expect(screen.getByText('Solitaire Vermeil Signet')).toBeInTheDocument());
    expect(catContainer.querySelector('.catalogue-layout')).not.toBeNull();
    expect(catContainer.querySelector('.desktop-filter-sidebar')).not.toBeNull();
    unmount();

    const { container: pdpContainer, unmount: unmountPdp } = render(
      <Provider store={store}>
        <HelmetProvider>
          <MemoryRouter initialEntries={['/product/solitaire-vermeil-signet']}>
            <Routes>
              <Route path="/product/:slug" element={<ProductDetailPage />} />
            </Routes>
          </MemoryRouter>
        </HelmetProvider>
      </Provider>
    );

    await waitFor(() => expect(screen.getByRole('heading', { name: 'Solitaire Vermeil Signet' })).toBeInTheDocument());
    expect(pdpContainer.querySelector('.pdp-main-grid')).not.toBeNull();
    expect(pdpContainer.querySelector('.pdp-reviews-grid')).not.toBeNull();
    unmountPdp();

    act(() => {
      store.dispatch(setUser({ id: 5, full_name: 'Aria', role: 'customer' }));
      store.dispatch(
        syncCartSnapshot({
          items: [{ item_id: 1, product_id: 1, name: 'Solitaire Vermeil Signet', slug: 'solitaire-vermeil-signet', quantity: 1, line_total: 5900 }],
          summary: { itemCount: 1, subtotal: 5900, shippingAmount: 0, taxAmount: 177, estimatedTotal: 6077 },
        })
      );
    });
    vi.spyOn(shoppingApi, 'getAddresses').mockResolvedValue([]);
    vi.spyOn(shoppingApi, 'getPaymentMethods').mockResolvedValue([{ code: 'COD', label: 'Cash on Delivery', enabled: true }]);

    const { container: chkContainer, unmount: unmountChk } = render(
      <Provider store={store}>
        <HelmetProvider>
          <MemoryRouter initialEntries={['/checkout']}>
            <CheckoutPage />
          </MemoryRouter>
        </HelmetProvider>
      </Provider>
    );

    await waitFor(() => expect(chkContainer.querySelector('.checkout-layout-grid')).not.toBeNull());
    expect(chkContainer.querySelector('.summary-sticky-desktop')).not.toBeNull();
    unmountChk();

    const { container: loginContainer } = render(
      <Provider store={store}>
        <HelmetProvider>
          <MemoryRouter initialEntries={['/login']}>
            <LoginPage />
          </MemoryRouter>
        </HelmetProvider>
      </Provider>
    );
    expect(loginContainer.querySelector('.auth-card-luxury')).not.toBeNull();
  });
});
