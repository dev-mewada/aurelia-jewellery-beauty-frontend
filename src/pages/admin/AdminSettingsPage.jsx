import { useEffect, useState } from 'react';
import { adminApi } from '../../services/adminApi';
import SeoHead from '../../components/common/SeoHead';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    adminApi.getSettings().then(setSettings).catch(() => {});
  }, []);

  return (
    <>
      <SeoHead title="System Settings" />
      <div style={{ display: 'grid', gap: '1.5rem', maxWidth: 780 }}>
        <h1 className="section-heading" style={{ margin: 0 }}>Platform Configuration Status</h1>
        {settings && (
          <div style={{ display: 'grid', gap: '1rem' }}>
            <div style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '1.25rem' }}>
              <p className="eyebrow">Brand Identity</p>
              <div><strong>{settings.brand.name}</strong> — {settings.brand.tagline}</div>
            </div>
            <div style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '1.25rem' }}>
              <p className="eyebrow">Database Isolation</p>
              <div>Database: <strong>{settings.database.databaseName}</strong> · SSL: {settings.database.sslEnabled ? 'Enabled (TLS)' : 'Disabled'} · Configured: {settings.database.configured ? 'Yes' : 'Incomplete'}</div>
            </div>
            <div style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '1.25rem' }}>
              <p className="eyebrow">Brevo Transactional Email</p>
              <div>Provider: {settings.email.provider} · Configured: {settings.email.configured ? 'Yes' : 'Missing API Key / Verified Sender'}</div>
            </div>
            <div style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '1.25rem' }}>
              <p className="eyebrow">AI Service Layer</p>
              <div>Status: {settings.ai.configured ? `Active (${settings.ai.provider})` : 'Unavailable — Configure AI_PROVIDER & AI_API_KEY in backend/.env'}</div>
            </div>
            <div style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '1.25rem' }}>
              <p className="eyebrow">Payments</p>
              <div>Active Method: {settings.payment.defaultMethod} · Razorpay: {settings.payment.razorpayConfigured ? 'Configured' : 'Standby for future phase'}</div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
