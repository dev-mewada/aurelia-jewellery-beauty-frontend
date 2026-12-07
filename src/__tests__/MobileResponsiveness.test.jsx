import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import store from '../redux/store';
import { setUser, clearUser } from '../redux/slices/authSlice';
import { syncCartSnapshot, resetCart } from '../redux/slices/cartSlice';
import { setCartDrawerOpen } from '../redux/slices/uiSlice';
import { catalogApi } from '../services/catalogApi';
import { shoppingApi } from '../services/shoppingApi';
import { aiApi } from '../services/aiApi';
import Navbar from '../components/layout/Navbar';
import CartDrawer from '../components/layout/CartDrawer';
import HomePage from '../pages/HomePage';
import CataloguePage from '../pages/CataloguePage';
import CartPage from '../pages/CartPage';
import CheckoutPage from '../pages/CheckoutPage';
import ProductDetailPage from '../pages/ProductDetailPage';

if (typeof globalThis.IntersectionObserver === 'undefined') {
  globalThis.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

const SAMPLE_PRODUCTS = [
  {
    id: 1,
    name: 'Aurelia Dome Gold Ring',
    slug: 'aurelia-dome-gold-ring',
    sku: 'AUR-RNG-001',
    department: 'jewellery',
    category_name: 'Rings',
    category_slug: 'rings',
    price: 5400,
    sale_price: 4690,
    stock_quantity: 12,
    material: '18k Gold Vermeil',
    rating_avg: 4.9,
    review_count: 8,
    images: [{ id: 11, image_url: 'https://example.com/ring.jpg', alt_text: 'Ring' }],
    variants: [],
  },
  {
    id: 2,
    name: 'Botanical Elixir Serum',
    slug: 'botanical-elixir-serum',
    sku: 'AUR-BTY-002',
    department: 'beauty',
    category_name: 'Serums',
    category_slug: 'serums',
    price: 2950,
    sale_price: null,
    stock_quantity: 10,
    material: 'Glass Dropper Flacon',
    rating_avg: 4.8,
    review_count: 5,
    images: [{ id: 12, image_url: 'https://example.com/serum.jpg', alt_text: 'Serum' }],
    variants: [],
  },
];

describe('Mobile Responsiveness & Responsive Grid Classes', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    act(() => {
      store.dispatch(clearUser());
      store.dispatch(resetCart());
      store.dispatch(setCartDrawerOpen(false));
    });
  });

  it('applies responsive header & Shopping Bag drawer classes for narrow mobile viewports', async () => {
    act(() => {
      store.dispatch(setUser({ id: 7, full_name: 'Ananya', role: 'customer' }));
      store.dispatch(
        syncCartSnapshot({
          items: [
            {
              item_id: 21,
              product_id: 1,
              name: 'Aurelia Dome Gold Ring',
              slug: 'aurelia-dome-gold-ring',
              quantity: 1,
              unit_price: 4690,
              line_total: 4690,
              image_url: null,
            },
          ],
          summary: {
            itemCount: 1,
            subtotal: 4690,
            shippingAmount: 0,
            taxAmount: 140.7,
            estimatedTotal: 4830.7,
          },
        })
      );
      store.dispatch(setCartDrawerOpen(true));
    });

    const { container } = render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/']}>
          <Navbar />
          <CartDrawer />
        </MemoryRouter>
      </Provider>
    );

    expect(container.querySelector('.navbar-brand-logo')).not.toBeNull();
    expect(container.querySelector('.navbar-actions')).not.toBeNull();
    expect(await screen.findByTestId('cart-drawer-header')).toHaveClass('cart-drawer-header');
    expect(screen.getByTestId('cart-drawer-footer')).toHaveClass('cart-drawer-footer');
    expect(screen.getByTestId('cart-drawer-scroll')).toHaveClass('cart-drawer-scroll--with-footer');
  });

  it('renders 2-column responsive product & category grid classes on HomePage and compact ProductCard elements', async () => {
    vi.spyOn(catalogApi, 'getProducts').mockResolvedValue({
      products: SAMPLE_PRODUCTS,
      pagination: { total: 2, page: 1, totalPages: 1 },
    });
    vi.spyOn(catalogApi, 'getBanners').mockResolvedValue([]);
    vi.spyOn(aiApi, 'getRecommendations').mockResolvedValue({ items: [] });

    const { container } = render(
      <Provider store={store}>
        <HelmetProvider>
          <MemoryRouter initialEntries={['/']}>
            <HomePage />
          </MemoryRouter>
        </HelmetProvider>
      </Provider>
    );

    await waitFor(() => expect(screen.getByRole('heading', { name: 'Discover Jewellery' })).toBeInTheDocument());
    expect(container.querySelector('.category-grid-responsive')).not.toBeNull();
    expect(container.querySelectorAll('.product-grid-responsive').length).toBeGreaterThanOrEqual(1);
    expect(container.querySelector('.product-card-body')).not.toBeNull();
    expect(container.querySelector('.product-card-title')).not.toBeNull();
    expect(container.querySelector('.product-card-cta')).not.toBeNull();
  });

  it('uses responsive product grid class on CataloguePage', async () => {
    vi.spyOn(catalogApi, 'getProducts').mockResolvedValue({
      products: SAMPLE_PRODUCTS,
      pagination: { total: 2, page: 1, totalPages: 1 },
    });
    vi.spyOn(catalogApi, 'getCategories').mockResolvedValue([
      { id: 1, department: 'jewellery', name: 'Rings', slug: 'rings', display_order: 1 },
    ]);

    const { container } = render(
      <Provider store={store}>
        <HelmetProvider>
          <MemoryRouter initialEntries={['/shop']}>
            <CataloguePage />
          </MemoryRouter>
        </HelmetProvider>
      </Provider>
    );

    await waitFor(() => expect(screen.getByText('Aurelia Dome Gold Ring')).toBeInTheDocument());
    expect(container.querySelector('.product-grid-responsive')).not.toBeNull();
  });

  it('uses mobile-adaptive cart item card classes on CartPage and responsive form grid on CheckoutPage', async () => {
    act(() => {
      store.dispatch(setUser({ id: 7, full_name: 'Ananya', role: 'customer' }));
      store.dispatch(
        syncCartSnapshot({
          items: [
            {
              item_id: 21,
              product_id: 1,
              name: 'Aurelia Dome Gold Ring',
              slug: 'aurelia-dome-gold-ring',
              quantity: 1,
              unit_price: 4690,
              line_total: 4690,
              image_url: null,
            },
          ],
          summary: {
            itemCount: 1,
            subtotal: 4690,
            shippingAmount: 0,
            taxAmount: 140.7,
            estimatedTotal: 4830.7,
          },
        })
      );
    });

    const { container: cartContainer } = render(
      <Provider store={store}>
        <HelmetProvider>
          <MemoryRouter initialEntries={['/cart']}>
            <CartPage />
          </MemoryRouter>
        </HelmetProvider>
      </Provider>
    );

    expect(cartContainer.querySelector('.cart-item-card')).not.toBeNull();
    expect(cartContainer.querySelector('.cart-item-card__meta')).not.toBeNull();

    vi.spyOn(shoppingApi, 'getAddresses').mockResolvedValue([]);
    vi.spyOn(shoppingApi, 'getPaymentMethods').mockResolvedValue([
      { code: 'COD', label: 'Cash on Delivery', enabled: true },
    ]);

    const { container: checkoutContainer } = render(
      <Provider store={store}>
        <HelmetProvider>
          <MemoryRouter initialEntries={['/checkout']}>
            <CheckoutPage />
          </MemoryRouter>
        </HelmetProvider>
      </Provider>
    );

    await waitFor(() => expect(checkoutContainer.querySelector('.form-grid-2')).not.toBeNull());
  });

  it('uses responsive specification definition list class on ProductDetailPage', async () => {
    vi.spyOn(catalogApi, 'getProductBySlug').mockResolvedValue({
      product: SAMPLE_PRODUCTS[0],
      relatedProducts: [SAMPLE_PRODUCTS[1]],
      reviews: [],
    });
    vi.spyOn(aiApi, 'getRecommendations').mockResolvedValue({ items: [] });

    const { container } = render(
      <Provider store={store}>
        <HelmetProvider>
          <MemoryRouter initialEntries={['/product/aurelia-dome-gold-ring']}>
            <Routes>
              <Route path="/product/:slug" element={<ProductDetailPage />} />
            </Routes>
          </MemoryRouter>
        </HelmetProvider>
      </Provider>
    );

    await waitFor(() => expect(screen.getByRole('heading', { name: 'Aurelia Dome Gold Ring' })).toBeInTheDocument());
    expect(container.querySelector('.spec-dl')).not.toBeNull();
    expect(container.querySelector('.product-grid-responsive')).not.toBeNull();
  });
});
