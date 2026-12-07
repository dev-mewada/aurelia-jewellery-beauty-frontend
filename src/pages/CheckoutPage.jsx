import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { shoppingApi } from '../services/shoppingApi';
import { fetchCart } from '../redux/slices/cartSlice';
import { pushToast } from '../redux/slices/uiSlice';
import SeoHead from '../components/common/SeoHead';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { EmptyState } from '../components/common/StateViews';
import { formatCurrency } from '../utils/formatters';

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, summary } = useSelector((s) => s.cart);

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [useNewAddress, setUseNewAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    recipientName: '',
    phone: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    isDefault: true,
  });

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [customerNotes, setCustomerNotes] = useState('');
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    Promise.all([
      shoppingApi.getAddresses().catch(() => []),
      shoppingApi.getPaymentMethods().catch(() => [{ code: 'COD', label: 'Cash on Delivery', enabled: true }]),
    ]).then(([addrList, methods]) => {
      setAddresses(addrList);
      setPaymentMethods(methods);
      if (addrList.length > 0) {
        const def = addrList.find((a) => a.is_default) || addrList[0];
        setSelectedAddressId(String(def.id));
      } else {
        setUseNewAddress(true);
      }
    });
  }, []);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    try {
      const res = await shoppingApi.validateCoupon(couponInput.trim().toUpperCase());
      setAppliedCoupon(res);
      dispatch(pushToast({ severity: 'success', message: `Coupon ${res.code} applied (-${formatCurrency(res.discountAmount)}).` }));
    } catch (err) {
      setAppliedCoupon(null);
      dispatch(pushToast({ severity: 'error', message: err.message }));
    }
  };

  const discount = appliedCoupon?.discountAmount || 0;
  const discountedSub = Math.max(0, summary.subtotal - discount);
  const shipping = discountedSub >= 2999 ? 0 : 149;
  const tax = Number((discountedSub * 0.03).toFixed(2));
  const finalTotal = Number((discountedSub + shipping + tax).toFixed(2));

  const handleCheckout = async (e) => {
    e.preventDefault();
    setPlacing(true);
    try {
      const payload = {
        ...(useNewAddress ? { shippingAddress: newAddress } : { addressId: Number(selectedAddressId) }),
        couponCode: appliedCoupon?.code || undefined,
        paymentMethod,
        customerNotes,
      };
      const order = await shoppingApi.checkout(payload);
      await dispatch(fetchCart());
      dispatch(pushToast({ severity: 'success', message: `Order ${order.order_number} confirmed!` }));
      navigate(`/order/${order.id}`);
    } catch (err) {
      dispatch(pushToast({ severity: 'error', message: err.message }));
    } finally {
      setPlacing(false);
    }
  };

  if (!items.length) {
    return (
      <div className="container-luxury" style={{ paddingBlock: '3rem' }}>
        <EmptyState
          title="Nothing to Check Out"
          description="Your shopping bag is currently empty."
          actionLabel="Explore Catalogue"
          actionTo="/shop"
        />
      </div>
    );
  }

  return (
    <>
      <SeoHead title="Secure Checkout" canonicalPath="/checkout" />
      <div className="container-luxury" style={{ paddingBlock: '2.5rem 4rem' }}>
        <Breadcrumbs items={[{ label: 'Shopping Bag', to: '/cart' }, { label: 'Checkout' }]} />
        <p className="eyebrow">Insured Delivery</p>
        <h1 className="section-heading" style={{ marginBottom: '2rem' }}>Checkout</h1>

        <form onSubmit={handleCheckout} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', alignItems: 'start' }}>
          <div style={{ display: 'grid', gap: '1.5rem' }}>
            {/* Shipping Address */}
            <section style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 className="font-display" style={{ fontSize: '1.55rem', margin: 0 }}>1. Shipping Address</h2>
                {addresses.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setUseNewAddress((v) => !v)}
                    style={{ background: 'none', border: 'none', color: '#49372F', textDecoration: 'underline', cursor: 'pointer' }}
                  >
                    {useNewAddress ? 'Use Saved Address' : '+ Add New Address'}
                  </button>
                )}
              </div>

              {!useNewAddress && addresses.length > 0 ? (
                <div style={{ display: 'grid', gap: 10 }}>
                  {addresses.map((addr) => (
                    <label
                      key={addr.id}
                      style={{
                        display: 'flex',
                        gap: 10,
                        padding: '0.85rem',
                        border: String(addr.id) === selectedAddressId ? '1.5px solid #202020' : '1px solid #E5DCCD',
                        background: String(addr.id) === selectedAddressId ? '#F5EFE6' : '#FFFFFF',
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="radio"
                        name="addressId"
                        checked={String(addr.id) === selectedAddressId}
                        onChange={() => setSelectedAddressId(String(addr.id))}
                      />
                      <div style={{ fontSize: '0.88rem' }}>
                        <strong>{addr.recipient_name}</strong> ({addr.label}) · {addr.phone}
                        <div style={{ color: '#49372F' }}>
                          {addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}, {addr.city}, {addr.state} — {addr.postal_code}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                  <input required placeholder="Recipient Full Name" value={newAddress.recipientName} onChange={(e) => setNewAddress({ ...newAddress, recipientName: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
                  <input required placeholder="Phone Number" value={newAddress.phone} onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
                  <input required placeholder="Address Line 1" value={newAddress.line1} onChange={(e) => setNewAddress({ ...newAddress, line1: e.target.value })} style={{ gridColumn: '1 / -1', padding: '0.6rem', border: '1px solid #E5DCCD' }} />
                  <input placeholder="Address Line 2 (Optional)" value={newAddress.line2} onChange={(e) => setNewAddress({ ...newAddress, line2: e.target.value })} style={{ gridColumn: '1 / -1', padding: '0.6rem', border: '1px solid #E5DCCD' }} />
                  <input required placeholder="City" value={newAddress.city} onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
                  <input required placeholder="State" value={newAddress.state} onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
                  <input required placeholder="Postal Code" value={newAddress.postalCode} onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
                  <input required placeholder="Country" value={newAddress.country} onChange={(e) => setNewAddress({ ...newAddress, country: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
                </div>
              )}
            </section>

            {/* Payment Method */}
            <section style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '1.5rem' }}>
              <h2 className="font-display" style={{ fontSize: '1.55rem', margin: '0 0 1rem' }}>2. Payment Method</h2>
              <div style={{ display: 'grid', gap: 10 }}>
                {paymentMethods.map((m) => (
                  <label
                    key={m.code}
                    style={{
                      display: 'flex',
                      gap: 10,
                      padding: '0.85rem',
                      border: paymentMethod === m.code ? '1.5px solid #202020' : '1px solid #E5DCCD',
                      opacity: m.enabled ? 1 : 0.6,
                      cursor: m.enabled ? 'pointer' : 'not-allowed',
                    }}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      disabled={!m.enabled}
                      checked={paymentMethod === m.code}
                      onChange={() => setPaymentMethod(m.code)}
                    />
                    <div>
                      <strong>{m.label}</strong>
                      <div style={{ fontSize: '0.82rem', color: '#49372F' }}>{m.description}</div>
                    </div>
                  </label>
                ))}
              </div>
              <textarea
                rows={2}
                placeholder="Delivery instructions or gift note (optional)"
                value={customerNotes}
                onChange={(e) => setCustomerNotes(e.target.value)}
                style={{ width: '100%', marginTop: 14, padding: '0.6rem', border: '1px solid #E5DCCD' }}
              />
            </section>
          </div>

          {/* Summary */}
          <aside style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '1.75rem' }}>
            <h2 className="font-display" style={{ fontSize: '1.6rem', margin: '0 0 1rem' }}>Order Summary</h2>
            <div style={{ display: 'grid', gap: 8, marginBottom: '1rem', fontSize: '0.88rem' }}>
              {items.map((it) => (
                <div key={it.item_id} style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <span>{it.name} × {it.quantity}</span>
                  <strong>{formatCurrency(it.line_total)}</strong>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 8, marginBottom: '1.25rem' }}>
              <input
                type="text"
                placeholder="Coupon code"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                style={{ flex: 1, padding: '0.55rem', border: '1px solid #E5DCCD' }}
              />
              <button type="button" className="btn-luxury btn-luxury-outline" onClick={handleApplyCoupon} style={{ padding: '0.55rem 0.9rem' }}>
                Apply
              </button>
            </div>

            <div style={{ display: 'grid', gap: 6, fontSize: '0.9rem', borderTop: '1px solid #E5DCCD', paddingTop: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><span>{formatCurrency(summary.subtotal)}</span></div>
              {discount > 0 && <div style={{ display: 'flex', justifyContent: 'space-between', color: '#2E6B4F' }}><span>Discount ({appliedCoupon.code})</span><span>-{formatCurrency(discount)}</span></div>}
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Shipping</span><span>{shipping === 0 ? 'Complimentary' : formatCurrency(shipping)}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Tax (3%)</span><span>{formatCurrency(tax)}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.12rem', paddingTop: 10, borderTop: '1px solid #E5DCCD' }}>
                <span>Total</span><span>{formatCurrency(finalTotal)}</span>
              </div>
            </div>

            <button type="submit" className="btn-luxury btn-luxury-gold" disabled={placing} style={{ width: '100%', marginTop: '1.25rem' }}>
              {placing ? 'Confirming Order...' : `Place Order (${paymentMethod})`}
            </button>
          </aside>
        </form>
      </div>
    </>
  );
}
