import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Dialog, DialogContent, IconButton } from '@mui/material';
import { X, ShoppingBag } from 'lucide-react';
import { catalogApi } from '../../services/catalogApi';
import { addCartItem } from '../../redux/slices/cartSlice';
import { pushToast, setCartDrawerOpen, setQuickViewSlug } from '../../redux/slices/uiSlice';
import { formatCurrency, getEffectivePrice, getProductImage } from '../../utils/formatters';

export default function QuickViewModal() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const slug = useSelector((s) => s.ui.quickViewSlug);
  const user = useSelector((s) => s.auth.user);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState(false);
  const addingLockRef = useRef(false);

  useEffect(() => {
    if (!slug) {
      setProduct(null);
      return;
    }
    setLoading(true);
    catalogApi
      .getProductBySlug(slug)
      .then((res) => setProduct(res.product))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  const close = () => dispatch(setQuickViewSlug(null));

  const handleAdd = async () => {
    if (!user) {
      close();
      dispatch(pushToast({ severity: 'info', message: 'Please login to add items to your cart.' }));
      navigate('/login', { state: { from: `${location.pathname}${location.search}` } });
      return;
    }
    if (addingLockRef.current || adding) return;
    addingLockRef.current = true;
    setAdding(true);
    try {
      await dispatch(addCartItem({ productId: product.id, quantity: 1 })).unwrap();
      close();
      dispatch(setCartDrawerOpen(true));
    } catch (err) {
      dispatch(pushToast({ severity: 'error', message: err }));
    } finally {
      addingLockRef.current = false;
      setAdding(false);
    }
  };

  return (
    <Dialog open={Boolean(slug)} onClose={close} maxWidth="md" fullWidth>
      <DialogContent sx={{ p: { xs: 2, md: 3 }, bgcolor: '#FFFFFF', position: 'relative' }}>
        <IconButton aria-label="Close quick view" onClick={close} sx={{ position: 'absolute', right: 12, top: 12 }}>
          <X size={20} />
        </IconButton>

        {loading || !product ? (
          <div style={{ paddingBlock: '3rem', textAlign: 'center', color: '#49372F' }}>
            {loading ? 'Loading product preview...' : 'Preview unavailable.'}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: 'clamp(1.25rem, 3vw, 2rem)', alignItems: 'center' }}>
            <img
              src={getProductImage(product)}
              alt={product.name}
              style={{ width: '100%', aspectRatio: '4 / 5', objectFit: 'cover', background: '#F5EFE6' }}
            />
            <div>
              <p className="eyebrow">{product.category_name}</p>
              <h2 className="font-display" style={{ fontSize: '2rem', margin: '0.3rem 0 0.75rem' }}>
                {product.name}
              </h2>
              <div style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: '1rem' }}>
                {formatCurrency(getEffectivePrice(product))}
              </div>
              <p style={{ color: '#49372F', fontSize: '0.92rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                {product.short_description || product.description}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <button
                  type="button"
                  className="btn-luxury"
                  disabled={product.stock_quantity < 1 || adding}
                  onClick={handleAdd}
                >
                  <ShoppingBag size={15} /> {product.stock_quantity < 1 ? 'Sold Out' : adding ? 'Adding...' : 'Add to Bag'}
                </button>
                <Link to={`/product/${product.slug}`} onClick={close} className="btn-luxury btn-luxury-outline">
                  Full Details
                </Link>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
