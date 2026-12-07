import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { adminApi } from '../../services/adminApi';
import { pushToast } from '../../redux/slices/uiSlice';
import SeoHead from '../../components/common/SeoHead';

export default function AdminCategoriesPage() {
  const dispatch = useDispatch();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: '', department: 'jewellery', description: '', displayOrder: 0 });

  const load = () => adminApi.getCategories().then(setCategories).catch(() => {});
  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await adminApi.createCategory(form);
      setForm({ name: '', department: 'jewellery', description: '', displayOrder: 0 });
      load();
      dispatch(pushToast({ severity: 'success', message: 'Category created.' }));
    } catch (err) {
      dispatch(pushToast({ severity: 'error', message: err.message }));
    }
  };

  return (
    <>
      <SeoHead title="Manage Categories" />
      <div style={{ display: 'grid', gap: '1.5rem' }}>
        <h1 className="section-heading" style={{ margin: 0 }}>Categories</h1>
        <form onSubmit={handleCreate} style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.85rem' }}>
          <input required placeholder="Category Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
          <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD', background: '#F5EFE6' }}>
            <option value="jewellery">Jewellery</option>
            <option value="beauty">Beauty</option>
            <option value="accessories">Accessories</option>
          </select>
          <input placeholder="Short description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
          <button type="submit" className="btn-luxury">Add Category</button>
        </form>

        <div style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid #E5DCCD', background: '#F5EFE6' }}>
                <th style={{ padding: '0.75rem' }}>Name</th>
                <th style={{ padding: '0.75rem' }}>Slug</th>
                <th style={{ padding: '0.75rem' }}>Department</th>
                <th style={{ padding: '0.75rem' }}>Products</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id} style={{ borderBottom: '1px solid #F5EFE6' }}>
                  <td style={{ padding: '0.75rem', fontWeight: 600 }}>{c.name}</td>
                  <td style={{ padding: '0.75rem' }}>{c.slug}</td>
                  <td style={{ padding: '0.75rem', textTransform: 'uppercase' }}>{c.department}</td>
                  <td style={{ padding: '0.75rem' }}>{c.product_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
