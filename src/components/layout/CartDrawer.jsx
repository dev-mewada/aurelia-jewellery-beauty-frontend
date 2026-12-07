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
  const hasFooter = Boolean(user && items.length > 0);

  const handleQty = async (itemId, nextQty) => {
    try {
      await dispatch(updateCartItemQty({ itemId, quantity: nextQty })).unwrap();
    } catch (err) {
      dispatch(pushToast({ severity: 'error', message: err }));
    }
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={close}
      PaperProps={{
        'data-testid': 'cart-drawer-paper',
        sx: {
          width: 'min(420px, 92vw)',
          maxWidth: '100vw',
          height: '100dvh',
          maxHeight: '100dvh',
          bgcolor: '#FFFFFF',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        },
      }}
    >
      <div
        data-testid="cart-drawer-container"
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          minHeight: 0,
          overflow: 'hidden',
        }}
      >
        {/* Fixed Header */}
        <div
          data-testid="cart-drawer-header"
          className="cart-drawer-header"
          style={{
            flexShrink: 0,
            padding: '1.15rem 1.35rem',
            borderBottom: '1px solid #E5DCCD',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#FFFFFF',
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

        {/* Independently Scrollable Item List */}
        <div
          data-testid="cart-drawer-scroll"
          className={hasFooter ? 'cart-drawer-scroll cart-drawer-scroll--with-footer' : 'cart-drawer-scroll'}
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            WebkitOverflowScrolling: 'touch',
            padding: '1.2rem 1.35rem',
          }}
        >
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
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              {items.map((item) => (
                <div
                  key={item.item_id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '72px 1fr',
                    gap: '0.85rem',
                    paddingBottom: '1rem',
                    borderBottom: '1px solid #F5EFE6',
                  }}
                >
                  <img
                    src={item.image_url || createEditorialSvgPlaceholder(item.name)}
                    alt={item.name}
                    style={{ width: 72, height: 88, objectFit: 'cover', background: '#F5EFE6' }}
                  />
                  <div style={{ minWidth: 0 }}>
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

        {/* Dedicated Sticky Bottom Footer */}
        {hasFooter && (
          <div
            data-testid="cart-drawer-footer"
            className="cart-drawer-footer"
            style={{
              flexShrink: 0,
              position: 'relative',
              zIndex: 2,
              padding: '1.15rem 1.35rem calc(1.15rem + env(safe-area-inset-bottom, 0px))',
              borderTop: '1px solid #E5DCCD',
              background: '#F5EFE6',
              boxShadow: '0 -8px 24px rgba(32, 32, 32, 0.06)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.9rem' }}>
              <span>Subtotal</span>
              <strong>{formatCurrency(summary.subtotal)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14, fontSize: '0.8rem', color: '#49372F' }}>
              <span>Estimated Shipping</span>
              <span>{summary.shippingAmount === 0 ? 'Complimentary' : formatCurrency(summary.shippingAmount)}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <Link
                to="/cart"
                onClick={close}
                className="btn-luxury btn-luxury-outline"
                data-testid="cart-drawer-view-bag"
                style={{ padding: '0.78rem 0.9rem', textAlign: 'center' }}
              >
                View Bag
              </Link>
              <button
                type="button"
                className="btn-luxury"
                data-testid="cart-drawer-checkout"
                onClick={() => {
                  close();
                  navigate('/checkout');
                }}
                style={{ padding: '0.78rem 0.9rem' }}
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
