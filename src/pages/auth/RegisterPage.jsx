import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { authApi } from '../../services/authApi';
import { pushToast } from '../../redux/slices/uiSlice';
import SeoHead from '../../components/common/SeoHead';

export default function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const onSubmit = async (values) => {
    setSubmitting(true);
    setServerError('');
    try {
      await authApi.register(values);
      dispatch(pushToast({ severity: 'success', message: '6-digit verification OTP sent to your email.' }));
      navigate(`/verify-email?email=${encodeURIComponent(values.email)}`, {
        state: { from: location.state?.from },
      });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead title="Create Account" canonicalPath="/register" />
      <div className="container-luxury" style={{ paddingBlock: '4rem', maxWidth: 500 }}>
        <div style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '2.25rem' }}>
          <p className="eyebrow">Atelier Membership</p>
          <h1 className="font-display" style={{ fontSize: '2.25rem', margin: '0.25rem 0 1.25rem' }}>
            Create Account
          </h1>

          {serverError && (
            <div style={{ background: '#FDF2F2', border: '1px solid #E2C3BF', color: '#9B2C2C', padding: '0.75rem', marginBottom: '1rem', fontSize: '0.88rem' }}>
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'grid', gap: '1rem' }}>
            <div>
              <label htmlFor="reg-name" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 4 }}>
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                {...register('fullName', { required: 'Full name is required.', minLength: { value: 2, message: 'At least 2 characters.' } })}
                style={{ width: '100%', padding: '0.68rem', border: '1px solid #E5DCCD' }}
              />
              {errors.fullName && <small style={{ color: '#9B2C2C' }}>{errors.fullName.message}</small>}
            </div>

            <div>
              <label htmlFor="reg-email" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 4 }}>
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                {...register('email', { required: 'Valid email is required.' })}
                style={{ width: '100%', padding: '0.68rem', border: '1px solid #E5DCCD' }}
              />
              {errors.email && <small style={{ color: '#9B2C2C' }}>{errors.email.message}</small>}
            </div>

            <div>
              <label htmlFor="reg-phone" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 4 }}>
                Phone (Optional)
              </label>
              <input
                id="reg-phone"
                type="tel"
                {...register('phone')}
                style={{ width: '100%', padding: '0.68rem', border: '1px solid #E5DCCD' }}
              />
            </div>

            <div>
              <label htmlFor="reg-password" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 4 }}>
                Password (min 8 chars, upper, lower &amp; number)
              </label>
              <input
                id="reg-password"
                type="password"
                {...register('password', {
                  required: 'Password is required.',
                  minLength: { value: 8, message: 'Minimum 8 characters.' },
                  validate: {
                    upper: (v) => /[A-Z]/.test(v) || 'Include at least one uppercase letter.',
                    lower: (v) => /[a-z]/.test(v) || 'Include at least one lowercase letter.',
                    number: (v) => /[0-9]/.test(v) || 'Include at least one number.',
                  },
                })}
                style={{ width: '100%', padding: '0.68rem', border: '1px solid #E5DCCD' }}
              />
              {errors.password && <small style={{ color: '#9B2C2C' }}>{errors.password.message}</small>}
            </div>

            <button type="submit" className="btn-luxury" disabled={submitting} style={{ marginTop: 6 }}>
              {submitting ? 'Sending OTP...' : 'Register & Send OTP'}
            </button>

            <div style={{ fontSize: '0.84rem', textAlign: 'center', color: '#49372F' }}>
              Already have an account? <Link to="/login" style={{ textDecoration: 'underline', color: '#202020' }}>Sign In</Link>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
