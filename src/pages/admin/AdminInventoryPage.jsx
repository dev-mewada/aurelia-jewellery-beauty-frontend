import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { adminApi } from '../../services/adminApi';
import { pushToast } from '../../redux/slices/uiSlice';
import SeoHead from '../../components/common/SeoHead';
import Pagination from '../../components/common/Pagination';

const PAGE_LIMIT = 20;

export default function AdminInventoryPage() {
  const dispatch = useDispatch();
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_LIMIT, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [deltaMap, setDeltaMap] = useState({});

  const load = useCallback(
    (targetPage = page, searchTerm = appliedQuery) => {
      setLoading(true);
      return adminApi
        .getProducts({
          page: targetPage,
          limit: PAGE_LIMIT,
          ...(searchTerm ? { q: searchTerm } : {}),
        })
        .then((res) => {
          setProducts(res.products || []);
          setPagination(res.pagination || { page: targetPage, limit: PAGE_LIMIT, total: 0, totalPages: 1 });
        })
        .catch((err) => {
          dispatch(pushToast({ severity: 'error', message: err.message }));
        })
        .finally(() => setLoading(false));
    },
    [page, appliedQuery, dispatch]
  );

  useEffect(() => {
    load(page, appliedQuery);
  }, [page, appliedQuery, load]);

  const handleAdjust = async (productId) => {
    const delta = Number(deltaMap[productId] || 0);
    if (!delta) return;
    try {
      await adminApi.adjustInventory({ productId, quantityDelta: delta, note: 'Admin stock console adjustment' });
      dispatch(pushToast({ severity: 'success', message: 'Inventory adjusted.' }));
      setDeltaMap((prev) => ({ ...prev, [productId]: '' }));
      load(page, appliedQuery);
    } catch (err) {
      dispatch(pushToast({ severity: 'error', message: err.message }));
    }
  };

  return (
    <>
      <SeoHead title="Inventory Management" />
      <div style={{ display: 'grid', gap: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
          <div>
            <h1 className="section-heading" style={{ margin: 0 }}>Inventory Management</h1>
            <p style={{ margin: '0.25rem 0 0', fontSize: '0.84rem', color: '#49372F' }}>
              Showing page {pagination.page} of {pagination.totalPages} ({pagination.total} total SKUs)
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPage(1);
              setAppliedQuery(query.trim());
            }}
            style={{ display: 'flex', gap: 8 }}
          >
            <input
              placeholder="Filter SKU or product..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ padding: '0.55rem 0.75rem', border: '1px solid #E5DCCD', background: '#FFFFFF' }}
            />
            <button type="submit" className="btn-luxury btn-luxury-outline" style={{ padding: '0.55rem 0.9rem' }}>
              Filter
            </button>
          </form>
        </div>

        <div style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid #E5DCCD', background: '#F5EFE6' }}>
                <th style={{ padding: '0.75rem' }}>Product</th>
                <th style={{ padding: '0.75rem' }}>SKU</th>
                <th style={{ padding: '0.75rem' }}>Current Stock</th>
                <th style={{ padding: '0.75rem' }}>Adjust (+/-)</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} style={{ padding: '1.5rem', textAlign: 'center' }}>Loading inventory...</td></tr>
              ) : !products.length ? (
                <tr><td colSpan={4} style={{ padding: '1.5rem', textAlign: 'center' }}>No products match this inventory view.</td></tr>
              ) : (
                products.map((p) => (
                  <tr key={p.id} style={{ borderBottom: '1px solid #F5EFE6' }}>
                    <td style={{ padding: '0.75rem', fontWeight: 600 }}>{p.name}</td>
                    <td style={{ padding: '0.75rem' }}>{p.sku}</td>
                    <td style={{ padding: '0.75rem', color: p.stock_quantity <= 5 ? '#9B2C2C' : '#2E6B4F', fontWeight: 600 }}>{p.stock_quantity}</td>
                    <td style={{ padding: '0.75rem', display: 'flex', gap: 8 }}>
                      <input
                        type="number"
                        placeholder="+10 or -2"
                        value={deltaMap[p.id] ?? ''}
                        onChange={(e) => setDeltaMap({ ...deltaMap, [p.id]: e.target.value })}
                        style={{ width: 100, padding: '0.4rem', border: '1px solid #E5DCCD' }}
                      />
                      <button type="button" className="btn-luxury btn-luxury-outline" style={{ padding: '0.4rem 0.85rem' }} onClick={() => handleAdjust(p.id)}>
                        Apply
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          onPageChange={(nextPage) => setPage(nextPage)}
        />
      </div>
    </>
  );
}
