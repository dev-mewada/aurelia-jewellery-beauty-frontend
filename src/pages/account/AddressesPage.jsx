import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Trash2 } from 'lucide-react';
import { shoppingApi } from '../../services/shoppingApi';
import { pushToast } from '../../redux/slices/uiSlice';
import SeoHead from '../../components/common/SeoHead';

const EMPTY_FORM = {
  label: 'Home',
  recipientName: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  isDefault: false,
};

export default function AddressesPage() {
  const dispatch = useDispatch();
  const [addresses, setAddresses] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = () => {
    shoppingApi.getAddresses().then(setAddresses).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await shoppingApi.createAddress(form);
      setForm(EMPTY_FORM);
      load();
      dispatch(pushToast({ severity: 'success', message: 'Address saved.' }));
    } catch (err) {
      dispatch(pushToast({ severity: 'error', message: err.message }));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await shoppingApi.deleteAddress(id);
      load();
      dispatch(pushToast({ severity: 'info', message: 'Address removed.' }));
    } catch (err) {
      dispatch(pushToast({ severity: 'error', message: err.message }));
    }
  };

  return (
    <>
      <SeoHead title="Saved Addresses" canonicalPath="/account/addresses" />
      <div style={{ display: 'grid', gap: '1.5rem' }}>
        <div style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '1.75rem' }}>
          <h2 className="font-display" style={{ fontSize: '1.65rem', margin: '0 0 1rem' }}>Saved Addresses</h2>
          {!addresses.length ? (
            <p style={{ color: '#49372F' }}>No saved delivery addresses yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {addresses.map((a) => (
                <div key={a.id} style={{ border: '1px solid #E5DCCD', padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: '0.9rem' }}>
                    <strong>{a.recipient_name}</strong> ({a.label}) {Boolean(a.is_default) && <span style={{ color: '#C6A46A' }}>· Default</span>}
                    <div style={{ color: '#49372F' }}>{a.line1}{a.line2 ? `, ${a.line2}` : ''}, {a.city}, {a.state} — {a.postal_code}</div>
                    <div style={{ fontSize: '0.82rem', color: '#49372F' }}>Phone: {a.phone}</div>
                  </div>
                  <button type="button" onClick={() => handleDelete(a.id)} style={{ background: 'none', border: 'none', color: '#9B2C2C', cursor: 'pointer' }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '1.75rem' }}>
          <h3 className="font-display" style={{ fontSize: '1.5rem', margin: '0 0 1rem' }}>Add New Address</h3>
          <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
            <input required placeholder="Label (Home, Studio)" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
            <input required placeholder="Recipient Name" value={form.recipientName} onChange={(e) => setForm({ ...form, recipientName: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
            <input required placeholder="Phone Number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
            <input required placeholder="Postal Code" value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
            <input required placeholder="Address Line 1" value={form.line1} onChange={(e) => setForm({ ...form, line1: e.target.value })} style={{ gridColumn: '1 / -1', padding: '0.6rem', border: '1px solid #E5DCCD' }} />
            <input placeholder="Address Line 2 (Optional)" value={form.line2} onChange={(e) => setForm({ ...form, line2: e.target.value })} style={{ gridColumn: '1 / -1', padding: '0.6rem', border: '1px solid #E5DCCD' }} />
            <input required placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
            <input required placeholder="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
            <label style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.86rem' }}>
              <input type="checkbox" checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} />
              Set as default shipping address
            </label>
            <div style={{ gridColumn: '1 / -1' }}>
              <button type="submit" className="btn-luxury" disabled={saving}>
                {saving ? 'Saving...' : 'Save Address'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
