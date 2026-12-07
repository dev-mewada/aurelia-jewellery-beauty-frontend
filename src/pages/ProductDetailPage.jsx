import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart, ShoppingBag, Star, Plus, Minus, CheckCircle2 } from 'lucide-react';
import { Accordion, AccordionSummary, AccordionDetails } from '@mui/material';
import { ChevronDown } from 'lucide-react';
import { catalogApi } from '../services/catalogApi';
import { addCartItem } from '../redux/slices/cartSlice';
import { toggleWishlistItem } from '../redux/slices/wishlistSlice';
import { pushToast, setCartDrawerOpen } from '../redux/slices/uiSlice';
import { recordRecentlyViewed } from '../hooks/useRecentlyViewed';
import SeoHead from '../components/common/SeoHead';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { PageLoader, ErrorState } from '../components/common/StateViews';
import ProductGallery from '../components/product/ProductGallery';
import ProductCard from '../components/product/ProductCard';
import SmartRecommendations from '../components/ai/SmartRecommendations';
import { formatCurrency, getDiscountPercentage } from '../utils/formatters';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const user = useSelector((s) => s.auth.user);
  const wishlistItems = useSelector((s) => s.wishlist.items);

  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [addingToBag, setAddingToBag] = useState(false);
  const addingLockRef = useRef(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProduct = useCallback(() => {
    setLoading(true);
    setError('');
    catalogApi
      .getProductBySlug(slug)
      .then((res) => {
        setDetail(res);
        setSelectedVariantId(res.product?.variants?.[0]?.id || null);
        if (res.product?.id) recordRecentlyViewed(res.product.id);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    loadProduct();
    setQuantity(1);
  }, [loadProduct]);

  if (loading) return <PageLoader />;
  if (error || !detail?.product) {
    return (
      <div className="container-luxury" style={{ paddingBlock: '4rem' }}>
        <ErrorState title="Product Not Found" message={error} onRetry={loadProduct} />
      </div>
    );
  }

  const { product, relatedProducts = [], reviews = [] } = detail;
  const activeVariant = product.variants?.find((v) => v.id === selectedVariantId) || null;
  const basePrice = activeVariant?.price ?? product.price;
  const salePrice = activeVariant ? activeVariant.sale_price : product.sale_price;
  const finalPrice = salePrice && salePrice < basePrice ? salePrice : basePrice;
  const discount = getDiscountPercentage(basePrice, salePrice);
  const availableStock = activeVariant ? activeVariant.stock_quantity : product.stock_quantity;
  const isWishlisted = wishlistItems.some((w) => w.id === product.id);

  const handleAdd = async (goCheckout = false) => {
    if (!user) {
      dispatch(pushToast({ severity: 'info', message: 'Please login to add items to your cart.' }));
      navigate('/login', { state: { from: `${location.pathname}${location.search}` } });
      return;
    }
    if (addingLockRef.current || addingToBag) return;
    addingLockRef.current = true;
    setAddingToBag(true);
    try {
      await dispatch(
        addCartItem({ productId: product.id, variantId: activeVariant?.id || null, quantity })
      ).unwrap();
      if (goCheckout) {
        navigate('/checkout');
      } else {
        dispatch(pushToast({ severity: 'success', message: `${product.name} added to bag.` }));
        dispatch(setCartDrawerOpen(true));
      }
    } catch (err) {
      dispatch(pushToast({ severity: 'error', message: err }));
    } finally {
      addingLockRef.current = false;
      setAddingToBag(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const updatedReviews = await catalogApi.createReview(product.id, reviewForm);
      setDetail((prev) => ({ ...prev, reviews: updatedReviews }));
      setReviewForm({ rating: 5, title: '', comment: '' });
      dispatch(pushToast({ severity: 'success', message: 'Thank you for sharing your review.' }));
    } catch (err) {
      dispatch(pushToast({ severity: 'error', message: err.message }));
    } finally {
      setSubmittingReview(false);
    }
  };

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: product.sku,
    description: product.short_description || product.description,
    brand: { '@type': 'Brand', name: product.brand },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: finalPrice,
      availability: availableStock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <>
      <SeoHead
        title={product.seo_title || product.name}
        description={product.seo_description || product.short_description || product.description}
        canonicalPath={`/product/${product.slug}`}
        ogType="product"
        structuredData={productSchema}
      />

      <div className="container-luxury" style={{ paddingBlock: '2.5rem 4rem' }}>
        <Breadcrumbs
          items={[
            { label: product.category_name, to: `/category/${product.category_slug}` },
            { label: product.name },
          ]}
        />

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
            gap: '3rem',
            alignItems: 'start',
          }}
        >
          <ProductGallery images={product.images} productName={product.name} />

          <div>
            <p className="eyebrow">{product.category_name} · {product.sku}</p>
            <h1 className="font-display" style={{ fontSize: 'clamp(2rem, 3.5vw, 2.9rem)', margin: '0.35rem 0 0.75rem' }}>
              {product.name}
            </h1>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: '1rem' }}>
              <span style={{ fontSize: '1.45rem', fontWeight: 600 }}>{formatCurrency(finalPrice)}</span>
              {discount > 0 && (
                <>
                  <span style={{ textDecoration: 'line-through', color: '#8D7770' }}>
                    {formatCurrency(basePrice)}
                  </span>
                  <span style={{ background: '#49372F', color: '#FFFFFF', fontSize: '0.75rem', padding: '3px 8px' }}>
                    Save {discount}%
                  </span>
                </>
              )}
            </div>

            {product.review_count > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: '1rem', fontSize: '0.86rem' }}>
                <Star size={15} fill="#C6A46A" color="#C6A46A" />
                <strong>{Number(product.rating_avg).toFixed(1)}</strong>
                <span style={{ color: '#49372F' }}>({product.review_count} verified reviews)</span>
              </div>
            )}

            <p style={{ color: '#49372F', lineHeight: 1.7, marginBottom: '1.5rem' }}>
              {product.description}
            </p>

            {/* Variants */}
            {product.variants?.length > 0 && (
              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>
                  Select Option
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        setSelectedVariantId(v.id);
                        setQuantity((q) => Math.min(q, Math.max(1, v.stock_quantity || 1)));
                      }}
                      style={{
                        padding: '0.5rem 0.95rem',
                        border: selectedVariantId === v.id ? '2px solid #202020' : '1px solid #E5DCCD',
                        background: selectedVariantId === v.id ? '#F5EFE6' : '#FFFFFF',
                        cursor: 'pointer',
                        fontSize: '0.84rem',
                      }}
                    >
                      {v.variant_name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div style={{ fontSize: '0.84rem', marginBottom: '1.25rem', color: availableStock > 0 ? '#2E6B4F' : '#9B2C2C', fontWeight: 600 }}>
              {availableStock > 0 ? `In Stock (${availableStock} available)` : 'Currently Out of Stock'}
            </div>

            {/* Quantity & Actions */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', alignItems: 'center', marginBottom: '1.75rem' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid #202020', background: '#FFFFFF' }}>
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  style={{ background: 'none', border: 'none', padding: '0.75rem 0.9rem', cursor: 'pointer' }}
                >
                  <Minus size={14} />
                </button>
                <span style={{ paddingInline: 12, fontWeight: 600 }}>{quantity}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, availableStock), q + 1))}
                  style={{ background: 'none', border: 'none', padding: '0.75rem 0.9rem', cursor: 'pointer' }}
                >
                  <Plus size={14} />
                </button>
              </div>

              <button
                type="button"
                className="btn-luxury"
                disabled={availableStock < 1 || addingToBag}
                onClick={() => handleAdd(false)}
              >
                <ShoppingBag size={15} /> {availableStock < 1 ? 'Out of Stock' : addingToBag ? 'Adding...' : 'Add to Bag'}
              </button>

              <button
                type="button"
                className="btn-luxury btn-luxury-gold"
                disabled={availableStock < 1 || addingToBag}
                onClick={() => handleAdd(true)}
              >
                Buy Now
              </button>

              <button
                type="button"
                aria-label="Toggle wishlist"
                className="btn-luxury btn-luxury-outline"
                onClick={() => {
                  if (!user) {
                    dispatch(pushToast({ severity: 'info', message: 'Please login to save items to your wishlist.' }));
                    return navigate('/login', { state: { from: `${location.pathname}${location.search}` } });
                  }
                  dispatch(toggleWishlistItem({ productId: product.id, isWishlisted }));
                }}
                style={{ padding: '0.82rem' }}
              >
                <Heart size={16} fill={isWishlisted ? '#9B2C2C' : 'none'} color={isWishlisted ? '#9B2C2C' : 'currentColor'} />
              </button>
            </div>

            {/* Specifications & Skincare Accordions */}
            <Accordion defaultExpanded sx={{ border: '1px solid #E5DCCD', boxShadow: 'none' }}>
              <AccordionSummary expandIcon={<ChevronDown size={18} />}>
                <strong>Specifications &amp; Material Details</strong>
              </AccordionSummary>
              <AccordionDetails>
                <dl style={{ display: 'grid', gridTemplateColumns: '140px 1fr', gap: '0.45rem 1rem', margin: 0, fontSize: '0.88rem' }}>
                  {product.material && <><dt style={{ color: '#49372F' }}>Material</dt><dd style={{ margin: 0 }}>{product.material}</dd></>}
                  {product.color && <><dt style={{ color: '#49372F' }}>Finish / Tone</dt><dd style={{ margin: 0 }}>{product.color}</dd></>}
                  {product.size && <><dt style={{ color: '#49372F' }}>Size / Volume</dt><dd style={{ margin: 0 }}>{product.size}</dd></>}
                  {product.weight && <><dt style={{ color: '#49372F' }}>Weight</dt><dd style={{ margin: 0 }}>{product.weight}</dd></>}
                  {product.skin_type && <><dt style={{ color: '#49372F' }}>Skin Type</dt><dd style={{ margin: 0 }}>{product.skin_type}</dd></>}
                </dl>
              </AccordionDetails>
            </Accordion>

            {(product.ingredients || product.usage_instructions) && (
              <Accordion sx={{ border: '1px solid #E5DCCD', borderTop: 0, boxShadow: 'none' }}>
                <AccordionSummary expandIcon={<ChevronDown size={18} />}>
                  <strong>Ingredients &amp; Usage Ritual</strong>
                </AccordionSummary>
                <AccordionDetails sx={{ fontSize: '0.88rem', color: '#49372F', lineHeight: 1.6 }}>
                  {product.ingredients && <p><strong>Key Ingredients:</strong> {product.ingredients}</p>}
                  {product.usage_instructions && <p style={{ marginBottom: 0 }}><strong>How to Use:</strong> {product.usage_instructions}</p>}
                </AccordionDetails>
              </Accordion>
            )}
          </div>
        </div>

        {/* Reviews Section */}
        <section style={{ marginTop: '4rem', paddingTop: '3rem', borderTop: '1px solid #E5DCCD' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '2.5rem' }}>
            <div>
              <p className="eyebrow">Client Impressions</p>
              <h2 className="section-heading" style={{ marginBottom: '1.25rem' }}>Reviews</h2>
              {!reviews.length ? (
                <p style={{ color: '#49372F' }}>No client reviews yet. Be the first to review this piece.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {reviews.map((r) => (
                    <div key={r.id} style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '1rem 1.25rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <strong>{r.author_name}</strong>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.82rem' }}>
                          <Star size={13} fill="#C6A46A" color="#C6A46A" /> {r.rating}/5
                        </span>
                      </div>
                      {r.title && <div style={{ fontWeight: 600, marginBottom: 4 }}>{r.title}</div>}
                      <p style={{ margin: 0, color: '#49372F', fontSize: '0.88rem' }}>{r.comment}</p>
                      {Boolean(r.is_verified_purchase) && (
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.74rem', color: '#2E6B4F', marginTop: 8 }}>
                          <CheckCircle2 size={12} /> Verified Purchase
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '1.5rem' }}>
              <h3 className="font-display" style={{ fontSize: '1.6rem', margin: '0 0 1rem' }}>Write a Review</h3>
              {!user ? (
                <p style={{ color: '#49372F' }}>Please sign in to submit a verified client review.</p>
              ) : (
                <form onSubmit={handleReviewSubmit} style={{ display: 'grid', gap: '0.9rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: 4 }}>Rating</label>
                    <select
                      value={reviewForm.rating}
                      onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                      style={{ width: '100%', padding: '0.55rem', border: '1px solid #E5DCCD' }}
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>{n} Stars</option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    placeholder="Review headline"
                    value={reviewForm.title}
                    onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                    style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }}
                  />
                  <textarea
                    rows={3}
                    required
                    minLength={5}
                    placeholder="Share craftsmanship, wearability, or skincare finish..."
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                    style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }}
                  />
                  <button type="submit" className="btn-luxury" disabled={submittingReview}>
                    {submittingReview ? 'Submitting...' : 'Publish Review'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>

        {relatedProducts.length > 0 && (
          <section style={{ marginTop: '4rem' }}>
            <p className="eyebrow">Pairings</p>
            <h2 className="section-heading" style={{ marginBottom: '1.5rem' }}>Related Pieces</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1.5rem' }}>
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      <SmartRecommendations productId={product.id} title="You May Also Adore" />
    </>
  );
}
