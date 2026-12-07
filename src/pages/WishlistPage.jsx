import { useSelector } from 'react-redux';
import SeoHead from '../components/common/SeoHead';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { EmptyState } from '../components/common/StateViews';
import ProductCard from '../components/product/ProductCard';

export default function WishlistPage() {
  const { items } = useSelector((s) => s.wishlist);

  return (
    <>
      <SeoHead title="Saved Wishlist" canonicalPath="/wishlist" />
      <div className="container-luxury" style={{ paddingBlock: '2.5rem 4rem' }}>
        <Breadcrumbs items={[{ label: 'Wishlist' }]} />
        <p className="eyebrow">Personal Curation</p>
        <h1 className="section-heading" style={{ marginBottom: '2rem' }}>Your Wishlist</h1>

        {!items.length ? (
          <EmptyState
            title="Your Wishlist Is Empty"
            description="Tap the heart icon on any piece of jewellery, accessory, or skincare formulation to keep it saved here."
            actionLabel="Explore Catalogue"
            actionTo="/shop"
          />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1.5rem' }}>
            {items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
