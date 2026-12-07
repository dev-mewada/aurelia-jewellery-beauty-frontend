import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { adminApi } from '../../services/adminApi';
import { pushToast } from '../../redux/slices/uiSlice';
import SeoHead from '../../components/common/SeoHead';
import { formatCurrency } from '../../utils/formatters';

const STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'];

export default function AdminOrdersPage() {
  const dispatch = useDispatch();
  const [orders, setOrders] = useState([]);
  const [filterStatus, setFilterStatus] = useState('');

  const load = useCallback((status = filterStatus) => {
    adminApi.getOrders({ ...(status ? { status } : {}), limit: 50 }).then((r) => setOrders(r.orders || [])).catch(() => {});
  }, [filterStatus]);

  useEffect(() => { load(filterStatus); }, [load, filterStatus]);

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      await adminApi.updateOrderStatus(orderId, nextStatus);
      dispatch(pushToast({ severity: 'success', message: `Order updated to ${nextStatus}.` }));
      load();
    } catch (err) {
      dispatch(pushToast({ severity: 'error', message: err.message }));
    }
  };

  return (
    <>
      <SeoHead title="Order Management" />
      <div style={{ display: 'grid', gap: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <h1 className="section-heading" style={{ margin: 0 }}>Orders</h1>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ padding: '0.55rem', border: '1px solid #E5DCCD', background: '#FFFFFF' }}
          >
            <option value="">All Statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s.toUpperCase()}</option>)}
          </select>
        </div>

        <div style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid #E5DCCD', background: '#F5EFE6' }}>
                <th style={{ padding: '0.75rem' }}>Order #</th>
                <th style={{ padding: '0.75rem' }}>Customer</th>
                <th style={{ padding: '0.75rem' }}>Shipping</th>
                <th style={{ padding: '0.75rem' }}>Total</th>
                <th style={{ padding: '0.75rem' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {!orders.length ? (
                <tr><td colSpan={5} style={{ padding: '1.5rem', textAlign: 'center' }}>No orders found.</td></tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.id} style={{ borderBottom: '1px solid #F5EFE6' }}>
                    <td style={{ padding: '0.75rem', fontWeight: 600 }}>{o.order_number}</td>
                    <td style={{ padding: '0.75rem' }}>{o.customer_name}<div style={{ fontSize: '0.78rem', color: '#49372F' }}>{o.customer_email}</div></td>
                    <td style={{ padding: '0.75rem' }}>{o.shipping_city}, {o.shipping_state}<div style={{ fontSize: '0.78rem', color: '#49372F' }}>{o.shipping_phone}</div></td>
                    <td style={{ padding: '0.75rem' }}>{formatCurrency(o.total_amount)}</td>
                    <td style={{ padding: '0.75rem' }}>
                      <select
                        value={o.status}
                        onChange={(e) => handleStatusChange(o.id, e.target.value)}
                        style={{ padding: '0.4rem', border: '1px solid #E5DCCD', background: '#F5EFE6' }}
                      >
                        {STATUSES.map((s) => <option key={s} value={s}>{s.toUpperCase()}</option>)}
                      </select>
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
