import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import SeoHead from '../../components/common/SeoHead';
import { PageLoader } from '../../components/common/StateViews';

export default function AdminAiInsightsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    adminApi
      .getAiInsights()
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  if (loading && !data) return <PageLoader />;

  return (
    <>
      <SeoHead title="Admin AI Insights" />
      <div style={{ display: 'grid', gap: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p className="eyebrow">Executive Intelligence</p>
            <h1 className="section-heading" style={{ margin: 0 }}>AI Business Insights</h1>
          </div>
          <button type="button" className="btn-luxury btn-luxury-gold" onClick={load}>
            <Sparkles size={15} /> Refresh Analysis
          </button>
        </div>

        <div style={{ background: '#FFFFFF', border: '1px solid #C6A46A', padding: '1.75rem', lineHeight: 1.7 }}>
          <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.14em', color: '#49372F', marginBottom: 8 }}>
            Provider Status: {data?.configured ? `Active (${data.provider})` : 'Unconfigured — Metrics Only'}
          </div>
          <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{data?.summary}</p>
        </div>
      </div>
    </>
  );
}
