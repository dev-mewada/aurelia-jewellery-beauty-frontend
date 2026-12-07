import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Plus, Edit3, Trash2 } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { pushToast } from '../../redux/slices/uiSlice';
import SeoHead from '../../components/common/SeoHead';
import { formatCurrency } from '../../utils/formatters';

export default function AdminProductsPage() {
  const dispatch = useDispatch();
  const [products, setProducts] = useState([]);
  const [q, setQ] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback((search = appliedQuery) => {
    setLoading(true);
    adminApi
      .getProducts({ limit: 50, ...(search ? { q: search } : {}) })
      .then((res) => setProducts(res.products || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [appliedQuery]);

  useEffect(() => {
    load(appliedQuery);
  }, [load, appliedQuery]);

  const handleDeactivate = async (id) => {
    try {
      await adminApi.deleteProduct(id);
      dispatch(pushToast({ severity: 'info', message: 'Product deactivated.' }));
      load();
    } catch (err) {
      dispatch(pushToast({ severity: 'error', message: err.message }));
    }
  };

  return (
    <>
      <SeoHead title="Manage Products" />
      <div style={{ display: 'grid', gap: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
          <h1 className="section-heading" style={{ margin: 0 }}>Products</h1>
          <Link to="/admin/products/new" className="btn-luxury">
            <Plus size={16} /> Add Product
          </Link>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setAppliedQuery(q.trim());
          }}
          style={{ display: 'flex', gap: 10, maxWidth: 420 }}
        >
          <input
            placeholder="Search SKU or product name..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            style={{ flex: 1, padding: '0.6rem', border: '1px solid #E5DCCD', background: '#FFFFFF' }}
          />
          <button type="submit" className="btn-luxury btn-luxury-outline" style={{ padding: '0.6rem 1rem' }}>
            Search
          </button>
        </form>

        <div style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid #E5DCCD', background: '#F5EFE6' }}>
                <th style={{ padding: '0.8rem' }}>Product</th>
                <th style={{ padding: '0.8rem' }}>SKU</th>
                <th style={{ padding: '0.8rem' }}>Category</th>
                <th style={{ padding: '0.8rem' }}>Price</th>
                <th style={{ padding: '0.8rem' }}>Stock</th>
                <th style={{ padding: '0.8rem' }}>Status</th>
                <th style={{ padding: '0.8rem' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} style={{ padding: '1.5rem', textAlign: 'center' }}>Loading...</td></tr>
              ) : !products.length ? (
                <tr><td colSpan={7} style={{ padding: '1.5rem', textAlign: 'center' }}>No products created yet. Click &ldquo;Add Product&rdquo; to publish your first product.</td></tr>
              ) : (
                products.map((p) => (
                  <tr key={p.id} style={{ borderBottom: '1px solid #F5EFE6' }}>
                    <td style={{ padding: '0.8rem', fontWeight: 600 }}>{p.name}</td>
                    <td style={{ padding: '0.8rem' }}>{p.sku}</td>
                    <td style={{ padding: '0.8rem' }}>{p.category_name}</td>
                    <td style={{ padding: '0.8rem' }}>{formatCurrency(p.sale_price || p.price)}</td>
                    <td style={{ padding: '0.8rem' }}>{p.stock_quantity}</td>
                    <td style={{ padding: '0.8rem' }}>{p.is_active ? 'Active' : 'Inactive'}</td>
                    <td style={{ padding: '0.8rem', display: 'flex', gap: 10 }}>
                      <Link to={`/admin/products/${p.id}/edit`} aria-label={`Edit ${p.name}`}>
                        <Edit3 size={16} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDeactivate(p.id)}
                        style={{ background: 'none', border: 'none', color: '#9B2C2C', cursor: 'pointer' }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
