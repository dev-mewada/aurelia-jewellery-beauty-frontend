import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Trash2 } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { pushToast } from '../../redux/slices/uiSlice';
import SeoHead from '../../components/common/SeoHead';

export default function AdminCouponsPage() {
  const dispatch = useDispatch();
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState({
    code: '',
    description: '',
    discountType: 'percentage',
    discountValue: 10,
    minOrderAmount: 0,
  });

  const load = () => adminApi.getCoupons().then(setCoupons).catch(() => {});
  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await adminApi.createCoupon({
        ...form,
        discountValue: Number(form.discountValue),
        minOrderAmount: Number(form.minOrderAmount || 0),
      });
      setForm({ code: '', description: '', discountType: 'percentage', discountValue: 10, minOrderAmount: 0 });
      load();
      dispatch(pushToast({ severity: 'success', message: 'Coupon created.' }));
    } catch (err) {
      dispatch(pushToast({ severity: 'error', message: err.message }));
    }
  };

  return (
    <>
      <SeoHead title="Coupon Management" />
      <div style={{ display: 'grid', gap: '1.5rem' }}>
        <h1 className="section-heading" style={{ margin: 0 }}>Coupons</h1>
        <form onSubmit={handleCreate} style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.85rem' }}>
          <input required placeholder="CODE (e.g. AURELIA10)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
          <select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD', background: '#F5EFE6' }}>
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed (₹)</option>
          </select>
          <input required type="number" min="1" placeholder="Value" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
          <input type="number" min="0" placeholder="Min Order (₹)" value={form.minOrderAmount} onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
          <button type="submit" className="btn-luxury">Create Coupon</button>
        </form>

        <div style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid #E5DCCD', background: '#F5EFE6' }}>
                <th style={{ padding: '0.75rem' }}>Code</th>
                <th style={{ padding: '0.75rem' }}>Discount</th>
                <th style={{ padding: '0.75rem' }}>Min Order</th>
                <th style={{ padding: '0.75rem' }}>Used</th>
                <th style={{ padding: '0.75rem' }}>Status</th>
                <th style={{ padding: '0.75rem' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((c) => (
                <tr key={c.id} style={{ borderBottom: '1px solid #F5EFE6' }}>
                  <td style={{ padding: '0.75rem', fontWeight: 700 }}>{c.code}</td>
                  <td style={{ padding: '0.75rem' }}>{c.discount_type === 'percentage' ? `${c.discount_value}%` : `₹${c.discount_value}`}</td>
                  <td style={{ padding: '0.75rem' }}>₹{c.min_order_amount}</td>
                  <td style={{ padding: '0.75rem' }}>{c.used_count}</td>
                  <td style={{ padding: '0.75rem' }}>
                    <button
                      type="button"
                      onClick={() => adminApi.toggleCoupon(c.id, !c.is_active).then(load)}
                      style={{ background: 'none', border: '1px solid #C6A46A', padding: '3px 8px', cursor: 'pointer' }}
                    >
                      {c.is_active ? 'Active' : 'Disabled'}
                    </button>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <button type="button" onClick={() => adminApi.deleteCoupon(c.id).then(load)} style={{ background: 'none', border: 'none', color: '#9B2C2C', cursor: 'pointer' }}>
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
