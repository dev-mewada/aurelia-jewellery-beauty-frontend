import { useEffect, useState } from 'react';
import { adminApi } from '../../services/adminApi';
import SeoHead from '../../components/common/SeoHead';
import { formatCurrency } from '../../utils/formatters';

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    adminApi.getDashboard().then(setStats).catch(() => {});
  }, []);

  return (
    <>
      <SeoHead title="Sales Analytics" />
      <div style={{ display: 'grid', gap: '1.5rem' }}>
        <h1 className="section-heading" style={{ margin: 0 }}>Category &amp; Sales Analytics</h1>
        <div style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '1.5rem' }}>
          <h2 className="font-display" style={{ fontSize: '1.5rem', margin: '0 0 1rem' }}>Category Performance</h2>
          {!stats?.categorySales?.length ? (
            <p style={{ color: '#49372F' }}>Category sales metrics will populate automatically as orders are placed.</p>
          ) : (
            <div style={{ display: 'grid', gap: 12 }}>
              {stats.categorySales.map((cat) => (
                <div key={cat.category_name} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F5EFE6', paddingBottom: 8 }}>
                  <div>
                    <strong>{cat.category_name}</strong> <span style={{ fontSize: '0.78rem', color: '#49372F' }}>({cat.department})</span>
                  </div>
                  <div>{cat.units_sold} units · <strong>{formatCurrency(cat.revenue)}</strong></div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
