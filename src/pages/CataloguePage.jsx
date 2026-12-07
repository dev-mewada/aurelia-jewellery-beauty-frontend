import { useEffect, useState, useCallback, useMemo } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal } from 'lucide-react';
import { Drawer, IconButton } from '@mui/material';
import { X } from 'lucide-react';
import { catalogApi } from '../services/catalogApi';
import SeoHead from '../components/common/SeoHead';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Pagination from '../components/common/Pagination';
import { ProductGridSkeleton, EmptyState, ErrorState } from '../components/common/StateViews';
import { StaggerGrid, StaggerItem } from '../components/common/MotionPrimitives';
import ProductCard from '../components/product/ProductCard';
import FilterSidebar from '../components/product/FilterSidebar';
import {
  sortCategoriesByPriority,
  sortProductsByDepartmentPriority,
} from '../utils/categoryPriority';

const PAGE_SIZE = 12;

export default function CataloguePage({
  title = 'Atelier Catalogue',
  eyebrow = 'Collection',
  description = 'Explore fine jewellery, accessories, and botanical beauty curated by AURELIA & CO.',
  fixedDepartment = '',
  fixedCategory = '',
  presetFlag = '',
  isSearchPage = false,
}) {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const effectiveCategory = slug || fixedCategory || searchParams.get('category') || '';
  const effectiveDepartment = fixedDepartment || searchParams.get('department') || '';

  const filters = useMemo(
    () => ({
      page: Number(searchParams.get('page') || 1),
      limit: 12,
      q: searchParams.get('q') || '',
      department: effectiveDepartment,
      category: effectiveCategory,
      minPrice: searchParams.get('minPrice') || '',
      maxPrice: searchParams.get('maxPrice') || '',
      material: searchParams.get('material') || '',
      skinType: searchParams.get('skinType') || '',
      inStock: searchParams.get('inStock') || '',
      sort: searchParams.get('sort') || 'newest',
      ...(presetFlag === 'newArrival' ? { newArrival: 'true' } : {}),
      ...(presetFlag === 'bestSeller' ? { bestSeller: 'true' } : {}),
    }),
    [searchParams, effectiveDepartment, effectiveCategory, presetFlag]
  );

  useEffect(() => {
    catalogApi
      .getCategories()
      .then((list) => setCategories(sortCategoriesByPriority(list || [])))
      .catch(() => {});
  }, []);

  const shouldApplyJewelleryPriority = !effectiveDepartment && !effectiveCategory;

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    const cleanParams = Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v !== '' && v !== null && v !== undefined)
    );

    try {
      if (!shouldApplyJewelleryPriority) {
        const res = await catalogApi.getProducts(cleanParams);
        setProducts(res.products || []);
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
        return;
      }

      // On default All Products / un-scoped collections, enforce Jewellery -> Accessories -> Beauty
      // priority across the full filtered set while preserving existing sort inside each tier.
      const batchLimit = 60;
      const firstPage = await catalogApi.getProducts({
        ...cleanParams,
        page: 1,
        limit: batchLimit,
      });
      let allItems = [...(firstPage.products || [])];
      const apiTotalPages = Number(firstPage.pagination?.totalPages || 1);

      if (apiTotalPages > 1) {
        const extraPromises = [];
        for (let p = 2; p <= apiTotalPages; p += 1) {
          extraPromises.push(
            catalogApi.getProducts({ ...cleanParams, page: p, limit: batchLimit })
          );
        }
        const extraPages = await Promise.all(extraPromises);
        extraPages.forEach((pg) => {
          allItems = allItems.concat(pg.products || []);
        });
      }

      const prioritized = sortProductsByDepartmentPriority(allItems, filters.sort);
      const total = prioritized.length;
      const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
      const safePage = Math.min(Math.max(1, Number(filters.page || 1)), totalPages);
      const start = (safePage - 1) * PAGE_SIZE;

      setProducts(prioritized.slice(start, start + PAGE_SIZE));
      setPagination({ page: safePage, totalPages, total, limit: PAGE_SIZE });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters, shouldApplyJewelleryPriority]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const updateFilters = (patch) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([k, v]) => {
      if (v === '' || v === null || v === undefined) {
        next.delete(k);
      } else {
        next.set(k, String(v));
      }
    });
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearchParams({});
  };

  const activeCategoryObj = categories.find((c) => c.slug === effectiveCategory);
  const resolvedTitle = isSearchPage && filters.q
    ? `Search: "${filters.q}"`
    : activeCategoryObj?.name || title;

  return (
    <>
      <SeoHead
        title={resolvedTitle}
        description={activeCategoryObj?.seo_description || description}
      />

      <div className="container-luxury" style={{ paddingBlock: '2.5rem 4rem' }}>
        <Breadcrumbs items={[{ label: resolvedTitle }]} />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid #E5DCCD' }}>
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h1 className="section-heading">{resolvedTitle}</h1>
            <p style={{ color: '#49372F', maxWidth: 620, margin: '0.5rem 0 0' }}>
              {activeCategoryObj?.description || description}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: '0.84rem', color: '#49372F' }}>
              {pagination.total} {pagination.total === 1 ? 'piece' : 'pieces'}
            </span>
            <select
              aria-label="Sort products"
              value={filters.sort}
              onChange={(e) => updateFilters({ sort: e.target.value, page: 1 })}
              style={{ padding: '0.55rem 0.85rem', border: '1px solid #E5DCCD', background: '#FFFFFF' }}
            >
              <option value="newest">Newest Arrivals</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating_desc">Highest Rated</option>
              <option value="popular">Most Popular</option>
            </select>
            <button
              type="button"
              className="btn-luxury btn-luxury-outline mobile-filter-btn"
              onClick={() => setMobileFiltersOpen(true)}
              style={{ padding: '0.55rem 0.9rem', display: 'none' }}
            >
              <SlidersHorizontal size={15} /> Filters
            </button>
          </div>
        </div>

        <div className="catalogue-layout" style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '2rem', alignItems: 'start' }}>
          <div className="desktop-filter-sidebar">
            <FilterSidebar
              filters={filters}
              categories={categories}
              onChange={updateFilters}
              onReset={resetFilters}
            />
          </div>

          <div>
            {loading ? (
              <ProductGridSkeleton count={8} />
            ) : error ? (
              <ErrorState message={error} onRetry={loadProducts} />
            ) : !products.length ? (
              <EmptyState
                title="No Matching Pieces Yet"
                description="Try clearing a filter or check back soon as new pieces are added through our studio catalogue."
                actionLabel="Reset Filters"
                onAction={resetFilters}
              />
            ) : (
              <>
                <StaggerGrid
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(235px, 1fr))',
                    gap: '1.5rem',
                  }}
                >
                  {products.map((product) => (
                    <StaggerItem key={product.id}>
                      <ProductCard product={product} />
                    </StaggerItem>
                  ))}
                </StaggerGrid>
                <Pagination
                  page={pagination.page}
                  totalPages={pagination.totalPages}
                  onPageChange={(nextPage) => updateFilters({ page: nextPage })}
                />
              </>
            )}
          </div>
        </div>
      </div>

      <Drawer anchor="left" open={mobileFiltersOpen} onClose={() => setMobileFiltersOpen(false)}>
        <div style={{ width: 'min(320px, 85vw)', padding: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <strong>Filters</strong>
            <IconButton onClick={() => setMobileFiltersOpen(false)}>
              <X size={18} />
            </IconButton>
          </div>
          <FilterSidebar
            filters={filters}
            categories={categories}
            onChange={(patch) => {
              updateFilters(patch);
              setMobileFiltersOpen(false);
            }}
            onReset={() => {
              resetFilters();
              setMobileFiltersOpen(false);
            }}
          />
        </div>
      </Drawer>

      <style>{`
        @media (max-width: 959px) {
          .catalogue-layout { grid-template-columns: 1fr !important; }
          .desktop-filter-sidebar { display: none !important; }
          .mobile-filter-btn { display: inline-flex !important; }
        }
      `}</style>
    </>
  );
}
