import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { shoppingApi } from '../../services/shoppingApi';
import SeoHead from '../../components/common/SeoHead';
import { EmptyState, PageLoader } from '../../components/common/StateViews';
import { formatCurrency } from '../../utils/formatters';

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    shoppingApi
      .getMyOrders()
      .then(setOrders)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  return (
    <>
      <SeoHead title="My Orders" canonicalPath="/my-orders" />
      <div style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '1.75rem' }}>
        <h2 className="font-display" style={{ fontSize: '1.75rem', margin: '0 0 1.25rem' }}>Order History</h2>
        {!orders.length ? (
          <EmptyState
            title="No Orders Placed Yet"
            description="Once you place an order, you can track fulfillment and delivery updates right here."
            actionLabel="Start Shopping"
            actionTo="/shop"
          />
        ) : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {orders.map((order) => (
              <div key={order.id} style={{ border: '1px solid #E5DCCD', padding: '1.15rem', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 700 }}>{order.order_number}</div>
                  <div style={{ fontSize: '0.82rem', color: '#49372F' }}>
                    {new Date(order.created_at).toLocaleDateString()} · {order.items?.length || 0} item(s) · {order.payment_method}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <span style={{ padding: '4px 10px', background: '#F5EFE6', border: '1px solid #C6A46A', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                    {order.status}
                  </span>
                  <strong>{formatCurrency(order.total_amount)}</strong>
                  <Link to={`/order/${order.id}`} className="btn-luxury btn-luxury-outline" style={{ padding: '0.45rem 0.9rem' }}>
                    Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
