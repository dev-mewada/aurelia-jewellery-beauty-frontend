import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Sparkles, Camera, ShieldCheck, Truck, Gem } from 'lucide-react';
import { catalogApi } from '../services/catalogApi';
import { setBeautyFinderOpen, setVisualSearchOpen } from '../redux/slices/uiSlice';
import SeoHead from '../components/common/SeoHead';
import { ScrollReveal, StaggerGrid, StaggerItem } from '../components/common/MotionPrimitives';
import { ProductGridSkeleton, EmptyState } from '../components/common/StateViews';
import ProductCard from '../components/product/ProductCard';
import SmartRecommendations from '../components/ai/SmartRecommendations';
import { BRAND_CONFIG } from '../theme/brand';
import { sortProductsByDepartmentPriority } from '../utils/categoryPriority';

const CURATED_DEPARTMENTS = [
  { title: 'Rings', subtitle: 'Sculpted Domes & Signets', to: '/rings', tone: '#F5EFE6' },
  { title: 'Necklaces', subtitle: 'Herringbone & Layered Collars', to: '/necklaces', tone: '#EBE2D3' },
  { title: 'Earrings', subtitle: 'Vermeil Hoops & Pearl Drops', to: '/earrings', tone: '#F5EFE6' },
  { title: 'Bracelets', subtitle: 'Tennis Links & Chains', to: '/bracelets', tone: '#EBE2D3' },
  { title: 'Pendants', subtitle: 'Medallions & Keepsake Lockets', to: '/pendants', tone: '#F5EFE6' },
  { title: "Women's & Men's Jewellery", subtitle: 'Fine & Demi-Fine Collections', to: '/jewellery', tone: '#EBE2D3' },
  { title: 'Luxury Accessories', subtitle: 'Bags, Eyewear & Silk', to: '/accessories', tone: '#F5EFE6' },
  { title: 'Botanical Beauty', subtitle: 'Serums, Skincare & Makeup', to: '/beauty', tone: '#D9B8B0' },
];

export default function HomePage() {
  const dispatch = useDispatch();
  const reduced = useReducedMotion();
  const [loading, setLoading] = useState(true);
  const [bestSellers, setBestSellers] = useState([]);
  const [jewellery, setJewellery] = useState([]);
  const [accessories, setAccessories] = useState([]);
  const [beauty, setBeauty] = useState([]);
  const [banners, setBanners] = useState([]);

  useEffect(() => {
    let active = true;
    Promise.all([
      catalogApi.getProducts({ department: 'jewellery', limit: 8 }).catch(() => ({ products: [] })),
      catalogApi.getProducts({ bestSeller: 'true', limit: 12 }).catch(() => ({ products: [] })),
      catalogApi.getProducts({ department: 'accessories', limit: 4 }).catch(() => ({ products: [] })),
      catalogApi.getProducts({ department: 'beauty', limit: 4 }).catch(() => ({ products: [] })),
      catalogApi.getBanners('hero').catch(() => []),
    ])
      .then(([jew, best, acc, beau, heroBanners]) => {
        if (!active) return;
        setJewellery(jew.products || []);
        setBestSellers(sortProductsByDepartmentPriority(best.products || []));
        setAccessories(acc.products || []);
        setBeauty(beau.products || []);
        setBanners(heroBanners || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const activeHero = banners[0];

  return (
    <>
      <SeoHead
        title="Fine Jewellery, Accessories & Botanical Beauty"
        description={`${BRAND_CONFIG.name} — Sculpted luxury jewellery, modern accessories, and clean ritual skincare powered by intelligent discovery.`}
        canonicalPath="/"
      />

      {/* Editorial Hero Section */}
      <section
        style={{
          background: 'linear-gradient(135deg, #202020 0%, #342923 58%, #49372F 100%)',
          color: '#F5EFE6',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {!reduced && <div className="hero-gold-sheen" aria-hidden="true" />}
        <div
          className="container-luxury"
          style={{
            paddingBlock: 'clamp(4rem, 9vw, 7.5rem)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: '3rem',
            alignItems: 'center',
            position: 'relative',
            zIndex: 1,
          }}
        >
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="eyebrow" style={{ color: '#C6A46A' }}>
              Digital Runway · Edition 2026
            </p>
            <h1
              className="font-display"
              style={{
                fontSize: 'clamp(2.8rem, 6vw, 4.9rem)',
                fontWeight: 500,
                lineHeight: 1.02,
                margin: '0.6rem 0 1.25rem',
              }}
            >
              {activeHero?.title || 'Sculpted Light & Ritual Beauty'}
            </h1>
            <p
              style={{
                color: '#D9B8B0',
                fontSize: 'clamp(0.98rem, 1.4vw, 1.12rem)',
                lineHeight: 1.7,
                maxWidth: 520,
                marginBottom: '2rem',
              }}
            >
              {activeHero?.subtitle ||
                'Architectural gold-vermeil jewellery, tailored accessories, and barrier-first skincare curated with real-time AI discovery.'}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
              <Link to={activeHero?.cta_link || '/jewellery'} className="btn-luxury btn-luxury-gold">
                {activeHero?.cta_label || 'Explore Jewellery'} <ArrowRight size={16} />
              </Link>
              <Link
                to="/shop"
                className="btn-luxury btn-luxury-outline"
                style={{ color: '#F5EFE6', borderColor: '#C6A46A' }}
              >
                Shop All
              </Link>
              <button
                type="button"
                className="btn-luxury btn-luxury-outline"
                onClick={() => dispatch(setBeautyFinderOpen(true))}
                style={{ color: '#F5EFE6', borderColor: 'rgba(245,239,230,0.4)' }}
              >
                <Sparkles size={15} /> AI Beauty Finder
              </button>
              <button
                type="button"
                className="btn-luxury btn-luxury-outline"
                onClick={() => dispatch(setVisualSearchOpen(true))}
                style={{ color: '#F5EFE6', borderColor: 'rgba(245,239,230,0.4)' }}
              >
                <Camera size={15} /> Visual Search
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={reduced ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            style={{
              background: 'rgba(245, 239, 230, 0.05)',
              border: '1px solid rgba(198, 164, 106, 0.4)',
              padding: '2.5rem',
              display: 'grid',
              gap: '1.5rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(198,164,106,0.25)', paddingBottom: '1rem' }}>
              <span className="eyebrow" style={{ color: '#C6A46A' }}>Atelier Pillars</span>
              <span style={{ fontSize: '0.78rem', color: '#D9B8B0' }}>Jewellery · Beauty · Care</span>
            </div>
            <div style={{ display: 'grid', gap: '1.1rem' }}>
              <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <Gem size={20} color="#C6A46A" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div className="font-display" style={{ fontSize: '1.25rem' }}>Fine &amp; Demi-Fine Craft</div>
                  <div style={{ fontSize: '0.84rem', color: '#D9B8B0' }}>
                    Pieces for Women, Men, Girls &amp; Kids in hallmark finishes.
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <Sparkles size={20} color="#C6A46A" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div className="font-display" style={{ fontSize: '1.25rem' }}>Botanical Skincare Rituals</div>
                  <div style={{ fontSize: '0.84rem', color: '#D9B8B0' }}>
                    Transparent ingredient lists across serums, SPF, cleansers, and creams.
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <ShieldCheck size={20} color="#C6A46A" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div className="font-display" style={{ fontSize: '1.25rem' }}>Insured COD &amp; Verified Checkout</div>
                  <div style={{ fontSize: '0.84rem', color: '#D9B8B0' }}>
                    Real-time stock reservation, email OTP security, and live order tracking.
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Shop by Category */}
      <section style={{ paddingBlock: 'var(--section-py)' }}>
        <div className="container-luxury">
          <ScrollReveal>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16, marginBottom: '2rem' }}>
              <div>
                <p className="eyebrow">Curated Departments</p>
                <h2 className="section-heading">Shop by Category</h2>
              </div>
              <Link to="/shop" style={{ fontSize: '0.84rem', letterSpacing: '0.12em', textTransform: 'uppercase', borderBottom: '1px solid #C6A46A' }}>
                View All Departments
              </Link>
            </div>
          </ScrollReveal>

          <StaggerGrid
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '1.25rem',
            }}
          >
            {CURATED_DEPARTMENTS.map((dept) => (
              <StaggerItem key={dept.to}>
                <Link
                  to={dept.to}
                  className="editorial-card"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    minHeight: 165,
                    padding: '1.5rem',
                    background: dept.tone,
                  }}
                >
                  <div>
                    <p className="eyebrow" style={{ marginBottom: 6 }}>Collection</p>
                    <h3 className="font-display" style={{ fontSize: '1.55rem', margin: 0 }}>
                      {dept.title}
                    </h3>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 18, fontSize: '0.82rem', color: '#49372F' }}>
                    <span>{dept.subtitle}</span>
                    <ArrowRight size={15} />
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* Primary Product Section: Discover Jewellery */}
      <section style={{ paddingBottom: 'var(--section-py)' }}>
        <div className="container-luxury">
          <ScrollReveal>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.75rem', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <p className="eyebrow">Signature Fine &amp; Demi-Fine</p>
                <h2 className="section-heading">Discover Jewellery</h2>
              </div>
              <Link to="/jewellery" className="btn-luxury btn-luxury-outline" style={{ padding: '0.6rem 1.2rem' }}>
                Explore Jewellery
              </Link>
            </div>
          </ScrollReveal>

          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : jewellery.length > 0 ? (
            <StaggerGrid style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1.5rem' }}>
              {jewellery.map((p) => (
                <StaggerItem key={p.id}>
                  <ProductCard product={p} />
                </StaggerItem>
              ))}
            </StaggerGrid>
          ) : (
            <EmptyState
              eyebrow="Live Catalogue"
              title="Ready for Your First Atelier Pieces"
              description="No products have been published yet. Sign in as an administrator to publish authentic jewellery, accessories, or beauty products directly to the database."
              actionLabel="Browse Categories"
              actionTo="/shop"
            />
          )}
        </div>
      </section>

      {/* Best Sellers (Jewellery-first) + Accessories + Beauty Split */}
      {(bestSellers.length > 0 || accessories.length > 0 || beauty.length > 0) && (
        <section style={{ background: '#FFFFFF', paddingBlock: 'var(--section-py)', borderTop: '1px solid #E5DCCD', borderBottom: '1px solid #E5DCCD' }}>
          <div className="container-luxury" style={{ display: 'grid', gap: '3.5rem' }}>
            {bestSellers.length > 0 && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.5rem' }}>
                  <div>
                    <p className="eyebrow">Client Favorites</p>
                    <h2 className="section-heading">Best Sellers</h2>
                  </div>
                  <Link to="/best-sellers" style={{ textDecoration: 'underline' }}>Explore Best Sellers</Link>
                </div>
                <div className="horizontal-scroll-row">
                  {bestSellers.slice(0, 6).map((p) => <ProductCard key={p.id} product={p} />)}
                </div>
              </div>
            )}

            {accessories.length > 0 && (
              <ScrollReveal>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.5rem' }}>
                  <div>
                    <p className="eyebrow">Leather, Eyewear &amp; Silk</p>
                    <h2 className="section-heading">Refined Accessories</h2>
                  </div>
                  <Link to="/accessories" className="link-luxury" style={{ textDecoration: 'underline' }}>Shop Accessories</Link>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1.5rem' }}>
                  {accessories.map((p) => <ProductCard key={p.id} product={p} />)}
                </div>
              </ScrollReveal>
            )}

            {beauty.length > 0 && (
              <ScrollReveal delay={0.05}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.5rem' }}>
                  <div>
                    <p className="eyebrow">Skin &amp; Complexion</p>
                    <h2 className="section-heading">Botanical Beauty</h2>
                  </div>
                  <Link to="/beauty" className="link-luxury" style={{ textDecoration: 'underline' }}>Shop Beauty</Link>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1.5rem' }}>
                  {beauty.map((p) => <ProductCard key={p.id} product={p} />)}
                </div>
              </ScrollReveal>
            )}
          </div>
        </section>
      )}

      {/* Editorial Campaign & Promise Band */}
      <section style={{ paddingBlock: 'var(--section-py)' }}>
        <div className="container-luxury">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '1.5rem',
            }}
          >
            <div style={{ background: '#202020', color: '#F5EFE6', padding: '2.25rem' }}>
              <Truck size={22} color="#C6A46A" />
              <h3 className="font-display" style={{ fontSize: '1.65rem', margin: '0.75rem 0 0.5rem' }}>
                Insured Complimentary Delivery
              </h3>
              <p style={{ color: '#D9B8B0', fontSize: '0.9rem', lineHeight: 1.6, margin: 0 }}>
                Complimentary shipping on orders over ₹2,999 with tamper-evident atelier packaging and Cash on Delivery across India.
              </p>
            </div>
            <div style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '2.25rem' }}>
              <Sparkles size={22} color="#C6A46A" />
              <h3 className="font-display" style={{ fontSize: '1.65rem', margin: '0.75rem 0 0.5rem' }}>
                AI Beauty &amp; Style Concierge
              </h3>
              <p style={{ color: '#49372F', fontSize: '0.9rem', lineHeight: 1.6, margin: 0 }}>
                Use our Beauty Ritual Finder, Visual Reference Search, and Concierge assistant grounded exclusively in live stock and real prices.
              </p>
            </div>
            <div style={{ background: '#EBE2D3', border: '1px solid #E5DCCD', padding: '2.25rem' }}>
              <ShieldCheck size={22} color="#49372F" />
              <h3 className="font-display" style={{ fontSize: '1.65rem', margin: '0.75rem 0 0.5rem' }}>
                Verified Authenticity &amp; Care
              </h3>
              <p style={{ color: '#49372F', fontSize: '0.9rem', lineHeight: 1.6, margin: 0 }}>
                14-day easy returns on unworn pieces, verified purchaser reviews, and dedicated concierge support.
              </p>
            </div>
          </div>
        </div>
      </section>

      <SmartRecommendations title="Personalized Discovery" />
    </>
  );
}
