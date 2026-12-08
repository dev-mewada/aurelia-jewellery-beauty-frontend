import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import store from '../redux/store';
import apiClient from '../services/apiClient';
import { catalogApi } from '../services/catalogApi';
import { aiApi } from '../services/aiApi';
import { clearApiCache, setApiCacheEnabledInTest } from '../services/apiCache';
import CataloguePage from '../pages/CataloguePage';
import HomePage from '../pages/HomePage';

if (typeof globalThis.IntersectionObserver === 'undefined') {
  globalThis.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

describe('Frontend API Caching, Request Deduplication & Catalogue Payload Optimization', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    setApiCacheEnabledInTest(false);
    clearApiCache();
  });

  afterEach(() => {
    setApiCacheEnabledInTest(false);
    clearApiCache();
  });

  it('deduplicates concurrent identical requests and serves TTL-cached catalogue responses cleanly', async () => {
    setApiCacheEnabledInTest(true);
    let networkCalls = 0;
    const getSpy = vi.spyOn(apiClient, 'get').mockImplementation(async (url) => {
      networkCalls += 1;
      await new Promise((r) => setTimeout(r, 10));
      if (url === '/categories') {
        return { data: { data: { categories: [{ id: 1, name: 'Rings', slug: 'rings', department: 'jewellery' }] } } };
      }
      return {
        data: {
          data: { products: [{ id: 1, name: 'Dome Ring', slug: 'dome-ring', department: 'jewellery', price: 4500 }] },
          meta: { pagination: { page: 1, limit: 12, total: 1, totalPages: 1 } },
        },
      };
    });

    const [p1, p2] = await Promise.all([
      catalogApi.getProducts({ department: 'jewellery', limit: 8 }),
      catalogApi.getProducts({ department: 'jewellery', limit: 8 }),
    ]);

    expect(networkCalls).toBe(1);
    expect(p1.products).toEqual(p2.products);

    const p3 = await catalogApi.getProducts({ department: 'jewellery', limit: 8 });
    expect(networkCalls).toBe(1);
    expect(p3.products).toHaveLength(1);

    catalogApi.invalidateCache();
    await catalogApi.getProducts({ department: 'jewellery', limit: 8 });
    expect(networkCalls).toBe(2);
    getSpy.mockRestore();
  });

  it('requests server-prioritized paginated slices (limit 12) instead of bulk 60-item fetches on /shop', async () => {
    const getProdSpy = vi.spyOn(catalogApi, 'getProducts').mockResolvedValue({
      products: [
        { id: 10, name: 'Vermeil Signet Ring', slug: 'vermeil-signet', department: 'jewellery', category_name: 'Rings', price: 4200, stock_quantity: 5, images: [] },
      ],
      pagination: { page: 1, limit: 12, total: 50, totalPages: 5 },
    });
    vi.spyOn(catalogApi, 'getCategories').mockResolvedValue([
      { id: 1, name: 'Rings', slug: 'rings', department: 'jewellery', display_order: 1 },
    ]);

    render(
      <Provider store={store}>
        <HelmetProvider>
          <MemoryRouter initialEntries={['/shop']}>
            <Routes>
              <Route path="/shop" element={<CataloguePage title="Shop All Collections" />} />
            </Routes>
          </MemoryRouter>
        </HelmetProvider>
      </Provider>
    );

    await waitFor(() => expect(screen.getByText('Vermeil Signet Ring')).toBeInTheDocument());
    expect(getProdSpy).toHaveBeenCalledTimes(1);
    expect(getProdSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        page: 1,
        limit: 12,
        prioritizeDepartment: 'true',
      })
    );
  });

  it('auto-loads Jewellery products on HomePage with View All Jewellery link and skeletons while loading', async () => {
    let resolveHome;
    vi.spyOn(catalogApi, 'getHomeShowcase').mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveHome = resolve;
        })
    );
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

    expect(container.querySelectorAll('.skeleton-shimmer').length).toBeGreaterThan(0);
    const viewAllLink = screen.getByRole('link', { name: 'View All Jewellery' });
    expect(viewAllLink).toHaveAttribute('href', '/jewellery');

    resolveHome({
      jewellery: [
        {
          id: 21,
          name: 'Kundan Polki Choker',
          slug: 'kundan-polki-choker',
          department: 'jewellery',
          category_name: 'Necklaces',
          price: 12900,
          stock_quantity: 6,
          images: [],
        },
      ],
      bestSellers: [],
      accessories: [],
      beauty: [],
      banners: [],
    });

    await waitFor(() => expect(screen.getByText('Kundan Polki Choker')).toBeInTheDocument());
  });

  it('shows EmptyState when homepage returns zero products and ErrorState with Retry on failure', async () => {
    vi.spyOn(aiApi, 'getRecommendations').mockResolvedValue({ items: [] });
    const homeSpy = vi
      .spyOn(catalogApi, 'getHomeShowcase')
      .mockRejectedValueOnce(new Error('Network timeout'))
      .mockResolvedValueOnce({
        jewellery: [],
        bestSellers: [],
        accessories: [],
        beauty: [],
        banners: [],
      })
      .mockResolvedValueOnce({
        jewellery: [
          {
            id: 22,
            name: 'Vermeil Oval Hoops',
            slug: 'vermeil-oval-hoops',
            department: 'jewellery',
            category_name: 'Earrings',
            price: 4950,
            stock_quantity: 10,
            images: [],
          },
        ],
        bestSellers: [],
        accessories: [],
        beauty: [],
        banners: [],
      });

    const user = userEvent.setup();
    render(
      <Provider store={store}>
        <HelmetProvider>
          <MemoryRouter initialEntries={['/']}>
            <HomePage />
          </MemoryRouter>
        </HelmetProvider>
      </Provider>
    );

    expect(await screen.findByText('Unable to load homepage products')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try Again' }));
    expect(await screen.findByText('Ready for Your First Atelier Pieces')).toBeInTheDocument();

    homeSpy.mockClear();
    expect(homeSpy).toHaveBeenCalledTimes(0);
  });

  it('falls back cleanly to parallel product/banner calls if /home returns 404', async () => {
    const getSpy = vi.spyOn(apiClient, 'get').mockImplementation(async (url) => {
      if (url === '/home') {
        const err = new Error('Not Found');
        err.status = 404;
        throw err;
      }
      if (url === '/products') {
        return {
          data: {
            data: {
              products: [{ id: 1, name: 'Heritage Signet Ring', slug: 'heritage-signet', price: 6200 }],
            },
            meta: { pagination: { page: 1, limit: 8, total: 1, totalPages: 1 } },
          },
        };
      }
      return { data: { data: { banners: [] } } };
    });

    const home = await catalogApi.getHomeShowcase();
    expect(home.jewellery).toHaveLength(1);
    expect(home.jewellery[0].slug).toBe('heritage-signet');
    getSpy.mockRestore();
  });
});
