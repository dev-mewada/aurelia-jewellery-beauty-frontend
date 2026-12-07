import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import store from '../redux/store';
import { DEPARTMENT_TAXONOMY } from '../theme/brand';
import {
  getDepartmentPriority,
  sortCategoriesByPriority,
  sortProductsByDepartmentPriority,
} from '../utils/categoryPriority';
import { catalogApi } from '../services/catalogApi';
import { aiApi } from '../services/aiApi';
import Navbar from '../components/layout/Navbar';
import HomePage from '../pages/HomePage';
import CataloguePage from '../pages/CataloguePage';

if (typeof globalThis.IntersectionObserver === 'undefined') {
  globalThis.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

const MIXED_PRODUCTS = [
  { id: 101, name: 'Botanical Face Serum', slug: 'botanical-face-serum', department: 'beauty', category_name: 'Serum', price: 2450, sale_price: null, stock_quantity: 12, images: [] },
  { id: 102, name: 'Saffiano Silk Tote Bag', slug: 'saffiano-silk-tote', department: 'accessories', category_name: 'Bags', price: 11200, sale_price: null, stock_quantity: 8, images: [] },
  { id: 103, name: 'Aurelia Dome Gold Ring', slug: 'aurelia-dome-ring', department: 'jewellery', category_name: 'Rings', price: 5400, sale_price: 4690, stock_quantity: 15, images: [] },
  { id: 104, name: 'Herringbone Gold Necklace', slug: 'herringbone-necklace', department: 'jewellery', category_name: 'Necklaces', price: 8800, sale_price: null, stock_quantity: 9, images: [] },
];

describe('Jewellery-First Priority Experience', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('orders departments and categories as Priority 1 Jewellery -> Priority 2 Accessories -> Priority 3 Beauty', () => {
    expect(getDepartmentPriority('jewellery')).toBe(0);
    expect(getDepartmentPriority('accessories')).toBe(1);
    expect(getDepartmentPriority('beauty')).toBe(2);
    expect(DEPARTMENT_TAXONOMY.map((d) => d.key)).toEqual(['jewellery', 'accessories', 'beauty']);

    const sortedCats = sortCategoriesByPriority([
      { id: 3, department: 'beauty', name: 'Serum', slug: 'serums', display_order: 1 },
      { id: 2, department: 'accessories', name: 'Bags', slug: 'bags', display_order: 1 },
      { id: 1, department: 'jewellery', name: 'Rings', slug: 'rings', display_order: 2 },
    ]);
    expect(sortedCats.map((c) => c.department)).toEqual(['jewellery', 'accessories', 'beauty']);
  });

  it('sorts mixed products by Jewellery -> Accessories -> Beauty while keeping internal sort', () => {
    const asc = sortProductsByDepartmentPriority(MIXED_PRODUCTS, 'price_asc');
    expect(asc.map((p) => p.id)).toEqual([103, 104, 102, 101]);

    const desc = sortProductsByDepartmentPriority(MIXED_PRODUCTS, 'price_desc');
    expect(desc.map((p) => p.id)).toEqual([104, 103, 102, 101]);
  });

  it('renders Jewellery as the first shopping link after Home in Navbar, followed by Beauty and Accessories', () => {
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/']}>
          <Navbar />
        </MemoryRouter>
      </Provider>
    );

    const nav = screen.getByRole('navigation', { name: 'Primary Navigation' });
    const navTexts = Array.from(nav.querySelectorAll('a')).map((a) => a.textContent.trim());
    expect(navTexts.slice(0, 4)).toEqual(['Home', 'Jewellery', 'Beauty', 'Accessories']);
  });

  it('renders "Discover Jewellery" as the first homepage product section before Accessories and Beauty', async () => {
    vi.spyOn(catalogApi, 'getProducts').mockImplementation(async (params = {}) => {
      if (params.department === 'jewellery') {
        return { products: MIXED_PRODUCTS.filter((p) => p.department === 'jewellery'), pagination: { total: 2, page: 1, totalPages: 1 } };
      }
      if (params.department === 'accessories') {
        return { products: MIXED_PRODUCTS.filter((p) => p.department === 'accessories'), pagination: { total: 1, page: 1, totalPages: 1 } };
      }
      if (params.department === 'beauty') {
        return { products: MIXED_PRODUCTS.filter((p) => p.department === 'beauty'), pagination: { total: 1, page: 1, totalPages: 1 } };
      }
      return { products: MIXED_PRODUCTS, pagination: { total: 4, page: 1, totalPages: 1 } };
    });
    vi.spyOn(catalogApi, 'getBanners').mockResolvedValue([]);
    vi.spyOn(aiApi, 'getRecommendations').mockResolvedValue({ items: [] });

    render(
      <Provider store={store}>
        <HelmetProvider>
          <MemoryRouter initialEntries={['/']}>
            <HomePage />
          </MemoryRouter>
        </HelmetProvider>
      </Provider>
    );

    await waitFor(() => expect(screen.getByRole('heading', { name: 'Discover Jewellery' })).toBeInTheDocument());
    const headings = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent.trim());
    expect(headings.indexOf('Discover Jewellery')).toBeGreaterThan(-1);
    expect(headings.indexOf('Discover Jewellery')).toBeLessThan(headings.indexOf('Refined Accessories'));
    expect(headings.indexOf('Refined Accessories')).toBeLessThan(headings.indexOf('Botanical Beauty'));
  });

  it('shows Jewellery products first on default All Products page and filters cleanly on explicit Beauty page', async () => {
    const getProdSpy = vi.spyOn(catalogApi, 'getProducts').mockImplementation(async (params = {}) => {
      if (params.department === 'beauty') {
        return {
          products: MIXED_PRODUCTS.filter((p) => p.department === 'beauty'),
          pagination: { total: 1, page: 1, totalPages: 1 },
        };
      }
      return { products: MIXED_PRODUCTS, pagination: { total: 4, page: 1, totalPages: 1 } };
    });
    vi.spyOn(catalogApi, 'getCategories').mockResolvedValue([
      { id: 3, department: 'beauty', name: 'Serum', slug: 'serums', display_order: 1 },
      { id: 1, department: 'jewellery', name: 'Rings', slug: 'rings', display_order: 2 },
    ]);

    const { container, unmount } = render(
      <Provider store={store}>
        <HelmetProvider>
          <MemoryRouter initialEntries={['/shop']}>
            <Routes>
              <Route path="/shop" element={<CataloguePage title="Shop All" />} />
            </Routes>
          </MemoryRouter>
        </HelmetProvider>
      </Provider>
    );

    await waitFor(() => expect(screen.getByText('Aurelia Dome Gold Ring')).toBeInTheDocument());
    const renderedSlugs = Array.from(container.querySelectorAll('article.editorial-card')).map((card) =>
      card.querySelector('a[href^="/product/"]')?.getAttribute('href')
    );
    expect(renderedSlugs).toEqual([
      '/product/aurelia-dome-ring',
      '/product/herringbone-necklace',
      '/product/saffiano-silk-tote',
      '/product/botanical-face-serum',
    ]);

    unmount();
    getProdSpy.mockClear();

    render(
      <Provider store={store}>
        <HelmetProvider>
          <MemoryRouter initialEntries={['/beauty']}>
            <Routes>
              <Route path="/beauty" element={<CataloguePage title="Beauty" fixedDepartment="beauty" />} />
            </Routes>
          </MemoryRouter>
        </HelmetProvider>
      </Provider>
    );

    await waitFor(() => expect(screen.getByText('Botanical Face Serum')).toBeInTheDocument());
    expect(screen.queryByText('Aurelia Dome Gold Ring')).not.toBeInTheDocument();
    expect(getProdSpy).toHaveBeenCalledWith(expect.objectContaining({ department: 'beauty' }));
  });
});
