import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, useReducedMotion } from 'framer-motion';
import { Heart, Eye, ShoppingBag, Star } from 'lucide-react';
import { addCartItem } from '../../redux/slices/cartSlice';
import { toggleWishlistItem } from '../../redux/slices/wishlistSlice';
import { pushToast, setCartDrawerOpen, setQuickViewSlug } from '../../redux/slices/uiSlice';
import {
  formatCurrency,
  getEffectivePrice,
  getDiscountPercentage,
  getProductImage,
  createEditorialSvgPlaceholder,
} from '../../utils/formatters';

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const reduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const [adding, setAdding] = useState(false);
  const addingLockRef = useRef(false);

  const user = useSelector((s) => s.auth.user);
  const wishlistItems = useSelector((s) => s.wishlist.items);
  const isWishlisted = wishlistItems.some((item) => item.id === product.id);

  const primaryImg = getProductImage(product);
  const secondaryImg = product.images?.[1]?.image_url || primaryImg;
  const effectivePrice = getEffectivePrice(product);
  const discount = getDiscountPercentage(product.price, product.sale_price);
  const inStock = Number(product.stock_quantity || 0) > 0;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!user) {
      dispatch(pushToast({ severity: 'info', message: 'Please login to add items to your cart.' }));
      navigate('/login', { state: { from: `${location.pathname}${location.search}` } });
      return;
    }
    if (addingLockRef.current || adding) return;
    addingLockRef.current = true;
    setAdding(true);
    try {
      await dispatch(addCartItem({ productId: product.id, quantity: 1 })).unwrap();
      dispatch(pushToast({ severity: 'success', message: `${product.name} added to bag.` }));
      dispatch(setCartDrawerOpen(true));
    } catch (err) {
      dispatch(pushToast({ severity: 'error', message: err }));
    } finally {
      addingLockRef.current = false;
      setAdding(false);
    }
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!user) {
      dispatch(pushToast({ severity: 'info', message: 'Please login to save items to your wishlist.' }));
      navigate('/login', { state: { from: `${location.pathname}${location.search}` } });
      return;
    }
    try {
      await dispatch(toggleWishlistItem({ productId: product.id, isWishlisted })).unwrap();
      dispatch(
        pushToast({
          severity: 'success',
          message: isWishlisted ? 'Removed from wishlist.' : 'Saved to wishlist.',
        })
      );
    } catch (err) {
      dispatch(pushToast({ severity: 'error', message: err }));
    }
  };

  return (
    <motion.article
      className="editorial-card"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      whileHover={reduced ? undefined : { y: -5 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      style={{ display: 'flex', flexDirection: 'column', position: 'relative', height: '100%' }}
    >
      <div style={{ position: 'relative', overflow: 'hidden', aspectRatio: '4 / 5', background: '#FAF7F2' }}>
        <Link to={`/product/${product.slug}`} style={{ display: 'block', width: '100%', height: '100%', position: 'relative' }}>
          <img
            src={primaryImg}
            alt={product.name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = createEditorialSvgPlaceholder(product.name, product.category_name);
            }}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transition: reduced
                ? 'none'
                : 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease',
              transform: hovered && !reduced ? 'scale(1.06)' : 'scale(1)',
              opacity: hovered && secondaryImg !== primaryImg && !reduced ? 0 : 1,
            }}
          />
          {secondaryImg && secondaryImg !== primaryImg && (
            <img
              src={secondaryImg}
              alt={`${product.name} alternate angle`}
              loading="lazy"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transition: reduced
                  ? 'none'
                  : 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease',
                transform: hovered && !reduced ? 'scale(1.06)' : 'scale(1.02)',
                opacity: hovered && !reduced ? 1 : 0,
                pointerEvents: 'none',
              }}
            />
          )}
        </Link>

        {/* Badges */}
        <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {discount > 0 && (
            <span style={{ background: '#49372F', color: '#FFFFFF', fontSize: '0.7rem', padding: '3px 8px', letterSpacing: '0.1em' }}>
              -{discount}%
            </span>
          )}
          {product.is_best_seller && (
            <span style={{ background: '#C6A46A', color: '#202020', fontSize: '0.68rem', fontWeight: 600, padding: '3px 8px', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              Best Seller
            </span>
          )}
          {!inStock && (
            <span style={{ background: '#202020', color: '#FFFFFF', fontSize: '0.68rem', padding: '3px 8px', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              Sold Out
            </span>
          )}
        </div>

        {/* Action Buttons */}
        <div style={{ position: 'absolute', top: 12, right: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <motion.button
            type="button"
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            onClick={handleWishlist}
            whileTap={reduced ? undefined : { scale: 0.85 }}
            animate={isWishlisted && !reduced ? { scale: [1, 1.18, 1] } : undefined}
            transition={{ duration: 0.28 }}
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              border: '1px solid #E5DCCD',
              background: 'rgba(255,255,255,0.92)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: isWishlisted ? '#9B2C2C' : '#202020',
            }}
          >
            <Heart size={15} fill={isWishlisted ? '#9B2C2C' : 'none'} />
          </motion.button>
          <motion.button
            type="button"
            aria-label="Quick view product"
            onClick={() => dispatch(setQuickViewSlug(product.slug))}
            whileTap={reduced ? undefined : { scale: 0.9 }}
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              border: '1px solid #E5DCCD',
              background: 'rgba(255,255,255,0.92)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#202020',
            }}
          >
            <Eye size={15} />
          </motion.button>
        </div>
      </div>

      <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', flex: 1, gap: 6 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', color: '#49372F', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
          <span>{product.category_name || product.department}</span>
          {Number(product.review_count) > 0 && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
              <Star size={12} fill="#C6A46A" color="#C6A46A" /> {Number(product.rating_avg).toFixed(1)}
            </span>
          )}
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="font-display"
          style={{ fontSize: '1.22rem', fontWeight: 600, lineHeight: 1.25, color: '#202020' }}
        >
          {product.name}
        </Link>

        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 'auto', paddingTop: 4 }}>
          <span style={{ fontWeight: 600, fontSize: '0.96rem', color: '#202020' }}>
            {formatCurrency(effectivePrice)}
          </span>
          {discount > 0 && (
            <span style={{ fontSize: '0.82rem', color: '#8D7770', textDecoration: 'line-through' }}>
              {formatCurrency(product.price)}
            </span>
          )}
        </div>

        <button
          type="button"
          className="btn-luxury"
          disabled={!inStock || adding}
          onClick={handleAddToCart}
          style={{ width: '100%', padding: '0.62rem 1rem', marginTop: 8, fontSize: '0.74rem' }}
        >
          <ShoppingBag size={14} />
          {!inStock ? 'Out of Stock' : adding ? 'Adding...' : 'Add to Bag'}
        </button>
      </div>
    </motion.article>
  );
}
