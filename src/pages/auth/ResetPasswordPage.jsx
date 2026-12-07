import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { authApi } from '../../services/authApi';
import { pushToast } from '../../redux/slices/uiSlice';
import SeoHead from '../../components/common/SeoHead';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await authApi.resetPassword({ email, otp, newPassword });
      dispatch(pushToast({ severity: 'success', message: res.message }));
      navigate('/login');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead title="Reset Password" canonicalPath="/reset-password" />
      <div className="container-luxury" style={{ paddingBlock: '4rem', maxWidth: 460 }}>
        <div style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '2.25rem' }}>
          <p className="eyebrow">Account Recovery</p>
          <h1 className="font-display" style={{ fontSize: '2.1rem', margin: '0.25rem 0 1rem' }}>
            Reset Password
          </h1>
          {error && (
            <div style={{ background: '#FDF2F2', border: '1px solid #E2C3BF', color: '#9B2C2C', padding: '0.75rem', marginBottom: '1rem', fontSize: '0.88rem' }}>
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
            <input type="email" required placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} style={{ padding: '0.68rem', border: '1px solid #E5DCCD' }} />
            <input type="text" required maxLength={6} placeholder="6-digit OTP" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} style={{ padding: '0.68rem', border: '1px solid #E5DCCD', letterSpacing: '0.25em' }} />
            <input type="password" required placeholder="New strong password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} style={{ padding: '0.68rem', border: '1px solid #E5DCCD' }} />
            <button type="submit" className="btn-luxury" disabled={submitting}>
              {submitting ? 'Updating...' : 'Reset Password'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
