import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Plus, Minus, Trash2 } from 'lucide-react';
import { updateCartItemQty, removeCartItem } from '../redux/slices/cartSlice';
import { pushToast } from '../redux/slices/uiSlice';
import SeoHead from '../components/common/SeoHead';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { EmptyState } from '../components/common/StateViews';
import { formatCurrency, createEditorialSvgPlaceholder } from '../utils/formatters';

export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, summary } = useSelector((s) => s.cart);

  const handleQty = async (itemId, qty) => {
    try {
      await dispatch(updateCartItemQty({ itemId, quantity: qty })).unwrap();
    } catch (err) {
      dispatch(pushToast({ severity: 'error', message: err }));
    }
  };

  return (
    <>
      <SeoHead title="Shopping Bag" canonicalPath="/cart" />
      <div className="container-luxury" style={{ paddingBlock: '2.5rem 4rem' }}>
        <Breadcrumbs items={[{ label: 'Shopping Bag' }]} />
        <p className="eyebrow">Your Selection</p>
        <h1 className="section-heading" style={{ marginBottom: '2rem' }}>Shopping Bag</h1>

        {!items.length ? (
          <EmptyState
            title="Your Shopping Bag Is Empty"
            description="Discover handcrafted jewellery, accessories, and radiant skincare to begin your order."
            actionLabel="Continue Shopping"
            actionTo="/shop"
          />
        ) : (
          <div className="cart-layout-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {items.map((item) => (
                <div
                  key={item.item_id}
                  style={{
                    background: '#FFFFFF',
                    border: '1px solid #E5DCCD',
                    padding: '1.25rem',
                    display: 'grid',
                    gridTemplateColumns: '96px 1fr auto',
                    gap: '1.25rem',
                    alignItems: 'center',
                  }}
                >
                  <img
                    src={item.image_url || createEditorialSvgPlaceholder(item.name)}
                    alt={item.name}
                    style={{ width: 96, height: 116, objectFit: 'cover', background: '#F5EFE6' }}
                  />
                  <div>
                    <Link to={`/product/${item.slug}`} className="font-display" style={{ fontSize: '1.35rem', fontWeight: 600 }}>
                      {item.name}
                    </Link>
                    {item.variant_name && <div style={{ fontSize: '0.82rem', color: '#49372F' }}>{item.variant_name}</div>}
                    <div style={{ fontSize: '0.88rem', marginTop: 4 }}>{formatCurrency(item.unit_price)} each</div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid #E5DCCD', marginTop: 10 }}>
                      <button type="button" onClick={() => handleQty(item.item_id, item.quantity - 1)} style={{ background: 'none', border: 'none', padding: '5px 9px', cursor: 'pointer' }}>
                        <Minus size={13} />
                      </button>
                      <span style={{ paddingInline: 10, fontSize: '0.85rem' }}>{item.quantity}</span>
                      <button type="button" onClick={() => handleQty(item.item_id, item.quantity + 1)} style={{ background: 'none', border: 'none', padding: '5px 9px', cursor: 'pointer' }}>
                        <Plus size={13} />
                      </button>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 600, fontSize: '1rem' }}>{formatCurrency(item.line_total)}</div>
                    <button
                      type="button"
                      onClick={() => dispatch(removeCartItem(item.item_id))}
                      style={{ background: 'none', border: 'none', color: '#9B2C2C', cursor: 'pointer', marginTop: 10 }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '1.75rem' }}>
              <h2 className="font-display" style={{ fontSize: '1.65rem', margin: '0 0 1.25rem' }}>Order Summary</h2>
              <div style={{ display: 'grid', gap: '0.75rem', fontSize: '0.92rem', paddingBottom: '1rem', borderBottom: '1px solid #E5DCCD' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Subtotal</span>
                  <span>{formatCurrency(summary.subtotal)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Shipping</span>
                  <span>{summary.shippingAmount === 0 ? 'Complimentary' : formatCurrency(summary.shippingAmount)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Estimated Tax (3%)</span>
                  <span>{formatCurrency(summary.taxAmount)}</span>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.08rem', marginBlock: '1.15rem' }}>
                <span>Estimated Total</span>
                <span>{formatCurrency(summary.estimatedTotal)}</span>
              </div>
              <button type="button" className="btn-luxury" style={{ width: '100%' }} onClick={() => navigate('/checkout')}>
                Proceed to Checkout
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
