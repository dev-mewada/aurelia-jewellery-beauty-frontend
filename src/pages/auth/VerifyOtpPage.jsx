import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { authApi } from '../../services/authApi';
import { setUser } from '../../redux/slices/authSlice';
import { pushToast } from '../../redux/slices/uiSlice';
import SeoHead from '../../components/common/SeoHead';
import { getSafeRedirectPath } from '../../utils/formatters';

export default function VerifyOtpPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [otp, setOtp] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await authApi.verifyOtp({ email, otp });
      dispatch(setUser(res.user));
      dispatch(pushToast({ severity: 'success', message: 'Email verified. Welcome to AURELIA & CO.' }));
      navigate(getSafeRedirectPath(location.state?.from, '/account'), { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setError('');
    try {
      await authApi.resendOtp({ email, purpose: 'register' });
      setCooldown(60);
      dispatch(pushToast({ severity: 'info', message: 'A fresh 6-digit OTP has been dispatched.' }));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <SeoHead title="Verify Email OTP" canonicalPath="/verify-email" />
      <div className="container-luxury" style={{ paddingBlock: '4rem', maxWidth: 480 }}>
        <div style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '2.25rem' }}>
          <p className="eyebrow">Security Verification</p>
          <h1 className="font-display" style={{ fontSize: '2.1rem', margin: '0.25rem 0 0.75rem' }}>
            Verify Email Address
          </h1>
          <p style={{ color: '#49372F', fontSize: '0.88rem', marginBottom: '1.25rem' }}>
            Enter the 6-digit code sent to your email. Codes expire after 5 minutes.
          </p>

          {error && (
            <div style={{ background: '#FDF2F2', border: '1px solid #E2C3BF', color: '#9B2C2C', padding: '0.75rem', marginBottom: '1rem', fontSize: '0.88rem' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleVerify} style={{ display: 'grid', gap: '1rem' }}>
            <input
              type="email"
              required
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ padding: '0.68rem', border: '1px solid #E5DCCD' }}
            />
            <input
              type="text"
              required
              inputMode="numeric"
              maxLength={6}
              placeholder="6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              style={{ padding: '0.75rem', border: '1px solid #E5DCCD', letterSpacing: '0.35em', textAlign: 'center', fontSize: '1.2rem' }}
            />
            <button type="submit" className="btn-luxury" disabled={submitting || otp.length !== 6}>
              {submitting ? 'Verifying...' : 'Verify & Activate'}
            </button>
            <button
              type="button"
              className="btn-luxury btn-luxury-outline"
              disabled={cooldown > 0 || !email}
              onClick={handleResend}
            >
              {cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend Verification Code'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
