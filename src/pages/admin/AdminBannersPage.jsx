import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Trash2 } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { pushToast } from '../../redux/slices/uiSlice';
import SeoHead from '../../components/common/SeoHead';

export default function AdminBannersPage() {
  const dispatch = useDispatch();
  const [banners, setBanners] = useState([]);
  const [form, setForm] = useState({ title: '', subtitle: '', placement: 'hero', ctaLabel: 'Explore', ctaLink: '/shop', imageUrl: '' });

  const load = () => adminApi.getBanners().then(setBanners).catch(() => {});
  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await adminApi.createBanner(form);
      setForm({ title: '', subtitle: '', placement: 'hero', ctaLabel: 'Explore', ctaLink: '/shop', imageUrl: '' });
      load();
      dispatch(pushToast({ severity: 'success', message: 'Banner published.' }));
    } catch (err) {
      dispatch(pushToast({ severity: 'error', message: err.message }));
    }
  };

  return (
    <>
      <SeoHead title="Banner Management" />
      <div style={{ display: 'grid', gap: '1.5rem' }}>
        <h1 className="section-heading" style={{ margin: 0 }}>Editorial Banners</h1>
        <form onSubmit={handleCreate} style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.85rem' }}>
          <input required placeholder="Headline" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
          <input placeholder="Subtitle" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
          <select value={form.placement} onChange={(e) => setForm({ ...form, placement: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD', background: '#F5EFE6' }}>
            <option value="hero">Hero</option>
            <option value="editorial">Editorial</option>
            <option value="department">Department</option>
          </select>
          <input placeholder="CTA Link (/shop)" value={form.ctaLink} onChange={(e) => setForm({ ...form, ctaLink: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
          <button type="submit" className="btn-luxury">Add Banner</button>
        </form>

        <div style={{ display: 'grid', gap: '1rem' }}>
          {banners.map((b) => (
            <div key={b.id} style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span className="eyebrow">{b.placement}</span>
                <div style={{ fontWeight: 600 }}>{b.title}</div>
                <div style={{ fontSize: '0.84rem', color: '#49372F' }}>{b.subtitle}</div>
              </div>
              <button type="button" onClick={() => adminApi.deleteBanner(b.id).then(load)} style={{ background: 'none', border: 'none', color: '#9B2C2C', cursor: 'pointer' }}>
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
