import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { authApi } from '../../services/authApi';
import { pushToast } from '../../redux/slices/uiSlice';
import SeoHead from '../../components/common/SeoHead';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await authApi.forgotPassword({ email });
      dispatch(pushToast({ severity: 'info', message: res.message }));
      navigate(`/reset-password?email=${encodeURIComponent(email)}`);
    } catch (err) {
      dispatch(pushToast({ severity: 'error', message: err.message }));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead title="Forgot Password" canonicalPath="/forgot-password" />
      <div className="container-luxury" style={{ paddingBlock: '4rem', maxWidth: 460 }}>
        <div style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '2.25rem' }}>
          <p className="eyebrow">Account Recovery</p>
          <h1 className="font-display" style={{ fontSize: '2.1rem', margin: '0.25rem 0 0.75rem' }}>
            Forgot Password
          </h1>
          <p style={{ color: '#49372F', fontSize: '0.88rem', marginBottom: '1.25rem' }}>
            Enter your verified email address to receive a 6-digit password reset code.
          </p>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
            <input
              type="email"
              required
              placeholder="Your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ padding: '0.68rem', border: '1px solid #E5DCCD' }}
            />
            <button type="submit" className="btn-luxury" disabled={submitting}>
              {submitting ? 'Sending Code...' : 'Send Reset OTP'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
