import { useCallback, useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { shoppingApi } from '../../services/shoppingApi';
import { pushToast } from '../../redux/slices/uiSlice';
import SeoHead from '../../components/common/SeoHead';
import { PageLoader, ErrorState } from '../../components/common/StateViews';
import { formatCurrency } from '../../utils/formatters';

export default function OrderDetailPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    shoppingApi
      .getOrderById(id)
      .then(setOrder)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCancel = async () => {
    try {
      await shoppingApi.cancelOrder(order.id, 'Cancelled by customer');
      dispatch(pushToast({ severity: 'info', message: 'Order cancelled and stock restored.' }));
      load();
    } catch (err) {
      dispatch(pushToast({ severity: 'error', message: err.message }));
    }
  };

  if (loading) return <PageLoader />;
  if (error || !order) return <ErrorState message={error} onRetry={load} />;

  return (
    <>
      <SeoHead title={`Order ${order.order_number}`} canonicalPath={`/order/${order.id}`} />
      <div style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '2rem', display: 'grid', gap: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid #E5DCCD', paddingBottom: '1rem' }}>
          <div>
            <p className="eyebrow">Order Reference</p>
            <h2 className="font-display" style={{ fontSize: '1.9rem', margin: 0 }}>{order.order_number}</h2>
            <div style={{ fontSize: '0.84rem', color: '#49372F' }}>
              Placed on {new Date(order.created_at).toLocaleString()}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ padding: '6px 12px', background: '#F5EFE6', border: '1px solid #C6A46A', textTransform: 'uppercase', fontSize: '0.78rem', fontWeight: 600 }}>
              {order.status}
            </span>
            {['pending', 'confirmed'].includes(order.status) && (
              <button type="button" className="btn-luxury btn-luxury-outline" onClick={handleCancel} style={{ padding: '0.5rem 0.9rem' }}>
                Cancel Order
              </button>
            )}
          </div>
        </div>

        <div style={{ display: 'grid', gap: 10 }}>
          {order.items?.map((item) => (
            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F5EFE6', paddingBottom: 8 }}>
              <div>
                <strong>{item.product_name_snapshot}</strong>
                {item.variant_label_snapshot && <span style={{ color: '#49372F' }}> ({item.variant_label_snapshot})</span>}
                <div style={{ fontSize: '0.8rem', color: '#49372F' }}>
                  SKU: {item.sku_snapshot} · Qty: {item.quantity}
                </div>
              </div>
              <strong>{formatCurrency(item.line_total)}</strong>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', background: '#F5EFE6', padding: '1.25rem' }}>
          <div>
            <p className="eyebrow" style={{ marginBottom: 6 }}>Shipping Destination</p>
            <div style={{ fontSize: '0.88rem', lineHeight: 1.55 }}>
              <strong>{order.shipping_name}</strong><br />
              {order.shipping_line1}{order.shipping_line2 ? `, ${order.shipping_line2}` : ''}<br />
              {order.shipping_city}, {order.shipping_state} {order.shipping_postal_code}<br />
              {order.shipping_country} · {order.shipping_phone}
            </div>
          </div>
          <div style={{ display: 'grid', gap: 4, fontSize: '0.88rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><span>{formatCurrency(order.subtotal_amount)}</span></div>
            {Number(order.discount_amount) > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#2E6B4F' }}><span>Discount</span><span>-{formatCurrency(order.discount_amount)}</span></div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Shipping</span><span>{formatCurrency(order.shipping_amount)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Tax</span><span>{formatCurrency(order.tax_amount)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.05rem', borderTop: '1px solid #E5DCCD', paddingTop: 6 }}>
              <span>Total ({order.payment_method})</span><span>{formatCurrency(order.total_amount)}</span>
            </div>
          </div>
        </div>

        <div>
          <Link to="/my-orders" style={{ textDecoration: 'underline', fontSize: '0.88rem' }}>
            ← Back to All Orders
          </Link>
        </div>
      </div>
    </>
  );
}
