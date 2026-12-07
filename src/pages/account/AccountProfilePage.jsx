import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { authApi } from '../../services/authApi';
import { setUser } from '../../redux/slices/authSlice';
import { pushToast } from '../../redux/slices/uiSlice';
import SeoHead from '../../components/common/SeoHead';

export default function AccountProfilePage() {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authApi.updateProfile({ fullName, phone });
      dispatch(setUser(res.user));
      dispatch(pushToast({ severity: 'success', message: 'Profile updated.' }));
    } catch (err) {
      dispatch(pushToast({ severity: 'error', message: err.message }));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <SeoHead title="My Profile" canonicalPath="/account" />
      <div style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '2rem' }}>
        <h2 className="font-display" style={{ fontSize: '1.75rem', margin: '0 0 1.25rem' }}>
          Profile Details
        </h2>
        <form onSubmit={handleSave} style={{ display: 'grid', gap: '1rem', maxWidth: 460 }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>Full Name</label>
            <input required value={fullName} onChange={(e) => setFullName(e.target.value)} style={{ width: '100%', padding: '0.65rem', border: '1px solid #E5DCCD' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>Email Address</label>
            <input disabled value={user?.email || ''} style={{ width: '100%', padding: '0.65rem', border: '1px solid #E5DCCD', background: '#F5EFE6' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>Phone</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} style={{ width: '100%', padding: '0.65rem', border: '1px solid #E5DCCD' }} />
          </div>
          <div>
            <button type="submit" className="btn-luxury" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
