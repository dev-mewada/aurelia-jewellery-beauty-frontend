import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Drawer, IconButton } from '@mui/material';
import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import { setCartDrawerOpen, pushToast } from '../../redux/slices/uiSlice';
import { updateCartItemQty, removeCartItem } from '../../redux/slices/cartSlice';
import { formatCurrency, createEditorialSvgPlaceholder } from '../../utils/formatters';

export default function CartDrawer() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const open = useSelector((s) => s.ui.cartDrawerOpen);
  const user = useSelector((s) => s.auth.user);
  const { items, summary } = useSelector((s) => s.cart);

  const close = () => dispatch(setCartDrawerOpen(false));

  const handleQty = async (itemId, nextQty) => {
    try {
      await dispatch(updateCartItemQty({ itemId, quantity: nextQty })).unwrap();
    } catch (err) {
      dispatch(pushToast({ severity: 'error', message: err }));
    }
  };

  return (
    <Drawer anchor="right" open={open} onClose={close} PaperProps={{ sx: { width: 'min(420px, 92vw)', bgcolor: '#FFFFFF' } }}>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div
          style={{
            padding: '1.25rem 1.5rem',
            borderBottom: '1px solid #E5DCCD',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <p className="eyebrow" style={{ margin: 0 }}>Shopping Bag</p>
            <h3 className="font-display" style={{ margin: 0, fontSize: '1.5rem' }}>
              {summary.itemCount} {summary.itemCount === 1 ? 'Piece' : 'Pieces'}
            </h3>
          </div>
          <IconButton aria-label="Close shopping bag" onClick={close}>
            <X size={20} />
          </IconButton>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem 1.5rem' }}>
          {!user ? (
            <div style={{ textAlign: 'center', paddingBlock: '3rem' }}>
              <ShoppingBag size={32} color="#C6A46A" style={{ marginBottom: 12 }} />
              <p style={{ color: '#49372F', marginBottom: '1.25rem' }}>
                Sign in to save pieces across devices and proceed to checkout.
              </p>
              <Link to="/login" onClick={close} className="btn-luxury">
                Sign In
              </Link>
            </div>
          ) : !items.length ? (
            <div style={{ textAlign: 'center', paddingBlock: '3rem' }}>
              <ShoppingBag size={32} color="#C6A46A" style={{ marginBottom: 12 }} />
              <p style={{ color: '#49372F', marginBottom: '1.25rem' }}>
                Your shopping bag is currently empty.
              </p>
              <Link to="/shop" onClick={close} className="btn-luxury btn-luxury-outline">
                Explore Collections
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
              {items.map((item) => (
                <div
                  key={item.item_id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '76px 1fr',
                    gap: '0.9rem',
                    paddingBottom: '1rem',
                    borderBottom: '1px solid #F5EFE6',
                  }}
                >
                  <img
                    src={item.image_url || createEditorialSvgPlaceholder(item.name)}
                    alt={item.name}
                    style={{ width: 76, height: 92, objectFit: 'cover', background: '#F5EFE6' }}
                  />
                  <div>
                    <Link
                      to={`/product/${item.slug}`}
                      onClick={close}
                      style={{ fontWeight: 600, fontSize: '0.92rem', display: 'block' }}
                    >
                      {item.name}
                    </Link>
                    {item.variant_name && (
                      <div style={{ fontSize: '0.78rem', color: '#49372F', marginTop: 2 }}>
                        {item.variant_name}
                      </div>
                    )}
                    <div style={{ fontSize: '0.88rem', fontWeight: 600, marginTop: 6 }}>
                      {formatCurrency(item.line_total)}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid #E5DCCD' }}>
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => handleQty(item.item_id, item.quantity - 1)}
                          style={{ background: 'none', border: 'none', padding: '4px 8px', cursor: 'pointer' }}
                        >
                          <Minus size={13} />
                        </button>
                        <span style={{ paddingInline: 8, fontSize: '0.82rem' }}>{item.quantity}</span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => handleQty(item.item_id, item.quantity + 1)}
                          style={{ background: 'none', border: 'none', padding: '4px 8px', cursor: 'pointer' }}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <button
                        type="button"
                        aria-label="Remove item"
                        onClick={() => dispatch(removeCartItem(item.item_id))}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9B2C2C' }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {user && items.length > 0 && (
          <div style={{ padding: '1.25rem 1.5rem', borderTop: '1px solid #E5DCCD', background: '#F5EFE6' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.9rem' }}>
              <span>Subtotal</span>
              <strong>{formatCurrency(summary.subtotal)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14, fontSize: '0.8rem', color: '#49372F' }}>
              <span>Estimated Shipping</span>
              <span>{summary.shippingAmount === 0 ? 'Complimentary' : formatCurrency(summary.shippingAmount)}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <Link to="/cart" onClick={close} className="btn-luxury btn-luxury-outline" style={{ padding: '0.75rem 0.9rem' }}>
                View Bag
              </Link>
              <button
                type="button"
                className="btn-luxury"
                onClick={() => {
                  close();
                  navigate('/checkout');
                }}
                style={{ padding: '0.75rem 0.9rem' }}
              >
                Checkout
              </button>
            </div>
          </div>
        )}
      </div>
    </Drawer>
  );
}
