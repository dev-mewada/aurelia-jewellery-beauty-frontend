import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { authApi } from '../../services/authApi';
import { setUser } from '../../redux/slices/authSlice';
import { pushToast } from '../../redux/slices/uiSlice';
import SeoHead from '../../components/common/SeoHead';
import { getSafeRedirectPath } from '../../utils/formatters';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const onSubmit = async (values) => {
    setSubmitting(true);
    setServerError('');
    try {
      const data = await authApi.login(values);
      dispatch(setUser(data.user));
      dispatch(pushToast({ severity: 'success', message: `Welcome back, ${data.user.full_name}.` }));
      const defaultTarget = data.user.role === 'admin' ? '/admin' : '/account';
      const redirectTo = getSafeRedirectPath(location.state?.from, defaultTarget);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setServerError(err.message);
      if (err.code === 'EMAIL_NOT_VERIFIED') {
        navigate(`/verify-email?email=${encodeURIComponent(values.email)}`, {
          state: { from: location.state?.from },
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead title="Sign In" canonicalPath="/login" />
      <div className="container-luxury" style={{ paddingBlock: '4rem', maxWidth: 480 }}>
        <div style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '2.25rem' }}>
          <p className="eyebrow">Client Access</p>
          <h1 className="font-display" style={{ fontSize: '2.25rem', margin: '0.25rem 0 1.25rem' }}>
            Sign In
          </h1>

          {serverError && (
            <div style={{ background: '#FDF2F2', border: '1px solid #E2C3BF', color: '#9B2C2C', padding: '0.75rem', marginBottom: '1rem', fontSize: '0.88rem' }}>
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'grid', gap: '1rem' }}>
            <div>
              <label htmlFor="login-email" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 4 }}>
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                {...register('email', { required: 'Email is required.' })}
                style={{ width: '100%', padding: '0.68rem', border: '1px solid #E5DCCD' }}
              />
              {errors.email && <small style={{ color: '#9B2C2C' }}>{errors.email.message}</small>}
            </div>

            <div>
              <label htmlFor="login-password" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 4 }}>
                Password
              </label>
              <input
                id="login-password"
                type="password"
                {...register('password', { required: 'Password is required.' })}
                style={{ width: '100%', padding: '0.68rem', border: '1px solid #E5DCCD' }}
              />
              {errors.password && <small style={{ color: '#9B2C2C' }}>{errors.password.message}</small>}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
              <Link to="/forgot-password" style={{ textDecoration: 'underline', color: '#49372F' }}>
                Forgot Password?
              </Link>
              <Link to="/register" state={{ from: location.state?.from }} style={{ textDecoration: 'underline' }}>
                Create Account
              </Link>
            </div>

            <button type="submit" className="btn-luxury" disabled={submitting} style={{ marginTop: 6 }}>
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
