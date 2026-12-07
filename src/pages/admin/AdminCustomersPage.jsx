import { useEffect, useState } from 'react';
import { adminApi } from '../../services/adminApi';
import SeoHead from '../../components/common/SeoHead';
import { formatCurrency } from '../../utils/formatters';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    adminApi.getCustomers({ limit: 50 }).then((r) => setCustomers(r.customers || [])).catch(() => {});
  }, []);

  return (
    <>
      <SeoHead title="Customer Management" />
      <div style={{ display: 'grid', gap: '1.5rem' }}>
        <h1 className="section-heading" style={{ margin: 0 }}>Customers</h1>
        <div style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid #E5DCCD', background: '#F5EFE6' }}>
                <th style={{ padding: '0.75rem' }}>Name</th>
                <th style={{ padding: '0.75rem' }}>Email</th>
                <th style={{ padding: '0.75rem' }}>Verified</th>
                <th style={{ padding: '0.75rem' }}>Orders</th>
                <th style={{ padding: '0.75rem' }}>Lifetime Spend</th>
              </tr>
            </thead>
            <tbody>
              {!customers.length ? (
                <tr><td colSpan={5} style={{ padding: '1.5rem', textAlign: 'center' }}>No customers registered yet.</td></tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.id} style={{ borderBottom: '1px solid #F5EFE6' }}>
                    <td style={{ padding: '0.75rem', fontWeight: 600 }}>{c.full_name}</td>
                    <td style={{ padding: '0.75rem' }}>{c.email}</td>
                    <td style={{ padding: '0.75rem' }}>{c.is_email_verified ? 'Verified' : 'Pending OTP'}</td>
                    <td style={{ padding: '0.75rem' }}>{c.order_count}</td>
                    <td style={{ padding: '0.75rem' }}>{formatCurrency(c.total_spent)}</td>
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
