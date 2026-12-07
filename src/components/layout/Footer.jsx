import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { BRAND_CONFIG } from '../../theme/brand';
import { catalogApi } from '../../services/catalogApi';
import { pushToast } from '../../redux/slices/uiSlice';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const dispatch = useDispatch();

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await catalogApi.subscribeNewsletter(email.trim());
      dispatch(pushToast({ severity: 'success', message: res.message }));
      setEmail('');
    } catch (err) {
      dispatch(pushToast({ severity: 'error', message: err.message }));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer style={{ background: '#202020', color: '#F5EFE6', marginTop: 'auto', borderTop: '1px solid #35302B' }}>
      <div className="container-luxury" style={{ paddingBlock: '4rem 2.5rem' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '2.5rem',
            paddingBottom: '3rem',
            borderBottom: '1px solid rgba(245, 239, 230, 0.12)',
          }}
        >
          <div>
            <div className="font-display" style={{ fontSize: '1.65rem', letterSpacing: '0.2em', fontWeight: 600 }}>
              {BRAND_CONFIG.name}
            </div>
            <p style={{ color: '#D9B8B0', fontSize: '0.86rem', lineHeight: 1.7, marginTop: '0.75rem' }}>
              {BRAND_CONFIG.tagline} Modern fine jewellery, enduring accessories, and ritual skincare crafted for timeless radiance.
            </p>
          </div>

          <div>
            <p className="eyebrow" style={{ color: '#C6A46A', marginBottom: 14 }}>Departments</p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.88rem' }}>
              <li><Link to="/jewellery">Fine Jewellery</Link></li>
              <li><Link to="/rings">Rings &amp; Necklaces</Link></li>
              <li><Link to="/earrings">Earrings &amp; Bracelets</Link></li>
              <li><Link to="/accessories">Accessories</Link></li>
              <li><Link to="/beauty">Beauty &amp; Skincare</Link></li>
            </ul>
          </div>

          <div>
            <p className="eyebrow" style={{ color: '#C6A46A', marginBottom: 14 }}>Client Care</p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.88rem' }}>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/contact">Contact Concierge</Link></li>
              <li><Link to="/faq">Frequently Asked Questions</Link></li>
              <li><Link to="/shipping-policy">Shipping Policy</Link></li>
              <li><Link to="/return-policy">Return &amp; Refund Policy</Link></li>
              <li><Link to="/privacy-policy">Privacy Policy</Link></li>
              <li><Link to="/terms">Terms &amp; Conditions</Link></li>
            </ul>
          </div>

          <div>
            <p className="eyebrow" style={{ color: '#C6A46A', marginBottom: 14 }}>Atelier Dispatch</p>
            <p style={{ fontSize: '0.85rem', color: '#D9B8B0', lineHeight: 1.6, margin: '0 0 1rem' }}>
              Receive private collection previews, skincare formulation notes, and seasonal runway invitations.
            </p>
            <form onSubmit={handleSubscribe} style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              <input
                type="email"
                required
                placeholder="Your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  flex: '1 1 160px',
                  minWidth: 0,
                  padding: '0.68rem 0.8rem',
                  background: '#2C2A28',
                  border: '1px solid #49372F',
                  color: '#F5EFE6',
                  fontSize: '0.85rem',
                }}
              />
              <button
                type="submit"
                disabled={submitting}
                className="btn-luxury btn-luxury-gold"
                style={{ padding: '0.68rem 1rem' }}
              >
                {submitting ? '...' : 'Join'}
              </button>
            </form>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            paddingTop: '1.5rem',
            fontSize: '0.78rem',
            color: '#D9B8B0',
          }}
        >
          <span>© {new Date().getFullYear()} {BRAND_CONFIG.name}. All rights reserved.</span>
          <span>Secure Checkout · Cash on Delivery · Encrypted Sessions</span>
        </div>
      </div>
    </footer>
  );
}
