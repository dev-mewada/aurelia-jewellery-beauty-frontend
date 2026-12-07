import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { adminApi } from '../../services/adminApi';
import SeoHead from '../../components/common/SeoHead';
import { PageLoader } from '../../components/common/StateViews';
import { formatCurrency } from '../../utils/formatters';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dates, setDates] = useState({ startDate: '', endDate: '' });

  const load = (params = {}) => {
    setLoading(true);
    adminApi
      .getDashboard(params)
      .then(setStats)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  if (loading && !stats) return <PageLoader />;

  const kpis = stats?.kpis || {};
  const cards = [
    { label: 'Total Revenue', value: formatCurrency(kpis.total_revenue || 0) },
    { label: 'Total Orders', value: kpis.total_orders ?? 0 },
    { label: 'Pending Orders', value: kpis.pending_orders ?? 0 },
    { label: 'Active Products', value: kpis.total_products ?? 0 },
    { label: 'Customers', value: kpis.total_customers ?? 0 },
    { label: 'Low Stock Alerts', value: kpis.low_stock_count ?? 0 },
  ];

  const maxRev = Math.max(1, ...(stats?.salesSeries || []).map((d) => Number(d.revenue || 0)));

  return (
    <>
      <SeoHead title="Admin Dashboard" />
      <div style={{ display: 'grid', gap: '1.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', alignItems: 'flex-end' }}>
          <div>
            <p className="eyebrow">Executive Overview</p>
            <h1 className="section-heading">Atelier Operations</h1>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <input type="date" value={dates.startDate} onChange={(e) => setDates({ ...dates, startDate: e.target.value })} style={{ padding: '0.45rem', border: '1px solid #E5DCCD' }} />
            <input type="date" value={dates.endDate} onChange={(e) => setDates({ ...dates, endDate: e.target.value })} style={{ padding: '0.45rem', border: '1px solid #E5DCCD' }} />
            <button type="button" className="btn-luxury" style={{ padding: '0.5rem 1rem' }} onClick={() => load(dates.startDate && dates.endDate ? dates : {})}>
              Filter
            </button>
            <Link to="/admin/products/new" className="btn-luxury btn-luxury-gold" style={{ padding: '0.5rem 1rem' }}>
              + Add Product
            </Link>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '1rem' }}>
          {cards.map((c) => (
            <div key={c.label} style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '1.25rem' }}>
              <div style={{ fontSize: '0.74rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: '#49372F' }}>{c.label}</div>
              <div className="font-display" style={{ fontSize: '2rem', fontWeight: 600, marginTop: 6 }}>{c.value}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '1.5rem' }}>
          <div style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '1.5rem' }}>
            <h2 className="font-display" style={{ fontSize: '1.45rem', margin: '0 0 1rem' }}>30-Day Sales Momentum</h2>
            {!stats?.salesSeries?.length ? (
              <p style={{ color: '#49372F' }}>No sales recorded yet in the last 30 days.</p>
            ) : (
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 160, paddingTop: 12 }}>
                {stats.salesSeries.map((pt) => {
                  const pct = Math.max(8, Math.round((Number(pt.revenue) / maxRev) * 100));
                  return (
                    <div key={pt.day} title={`${pt.day}: ${formatCurrency(pt.revenue)}`} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${pct}%` }}
                        transition={{ duration: 0.5 }}
                        style={{ width: '100%', maxWidth: 26, background: '#C6A46A' }}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '1.5rem' }}>
            <h2 className="font-display" style={{ fontSize: '1.45rem', margin: '0 0 1rem' }}>Low Stock Warnings</h2>
            {!stats?.lowStockProducts?.length ? (
              <p style={{ color: '#49372F' }}>All active products are adequately stocked.</p>
            ) : (
              <div style={{ display: 'grid', gap: 8 }}>
                {stats.lowStockProducts.map((p) => (
                  <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F5EFE6', paddingBottom: 6, fontSize: '0.88rem' }}>
                    <span>{p.name} ({p.sku})</span>
                    <strong style={{ color: '#9B2C2C' }}>{p.stock_quantity} left</strong>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '1.5rem', overflowX: 'auto' }}>
          <h2 className="font-display" style={{ fontSize: '1.45rem', margin: '0 0 1rem' }}>Recent Orders</h2>
          {!stats?.recentOrders?.length ? (
            <p style={{ color: '#49372F' }}>No orders placed yet.</p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid #E5DCCD' }}>
                  <th style={{ padding: '0.6rem' }}>Order #</th>
                  <th style={{ padding: '0.6rem' }}>Customer</th>
                  <th style={{ padding: '0.6rem' }}>Status</th>
                  <th style={{ padding: '0.6rem' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((o) => (
                  <tr key={o.id} style={{ borderBottom: '1px solid #F5EFE6' }}>
                    <td style={{ padding: '0.6rem', fontWeight: 600 }}>{o.order_number}</td>
                    <td style={{ padding: '0.6rem' }}>{o.customer_name}</td>
                    <td style={{ padding: '0.6rem', textTransform: 'uppercase' }}>{o.status}</td>
                    <td style={{ padding: '0.6rem' }}>{formatCurrency(o.total_amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
