import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import store from '../redux/store';
import apiClient from '../services/apiClient';
import { catalogApi } from '../services/catalogApi';
import { clearApiCache, setApiCacheEnabledInTest } from '../services/apiCache';
import CataloguePage from '../pages/CataloguePage';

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
});
