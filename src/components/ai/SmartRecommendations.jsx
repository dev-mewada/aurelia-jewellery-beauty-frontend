import { useEffect, useState } from 'react';
import { aiApi } from '../../services/aiApi';
import { getRecentlyViewedIds } from '../../hooks/useRecentlyViewed';
import ProductCard from '../product/ProductCard';
import { sortProductsByDepartmentPriority } from '../../utils/categoryPriority';

export default function SmartRecommendations({ productId = null, title = 'Curated For You' }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    let active = true;
    const recentIds = getRecentlyViewedIds();
    aiApi
      .getRecommendations({
        ...(productId ? { productId } : {}),
        ...(recentIds.length ? { recentIds: recentIds.join(',') } : {}),
      })
      .then((res) => {
        if (active) setItems(sortProductsByDepartmentPriority(res.items || []));
      })
      .catch(() => {
        if (active) setItems([]);
      });
    return () => {
      active = false;
    };
  }, [productId]);

  if (!items.length) return null;

  return (
    <section style={{ paddingBlock: '3.5rem' }}>
      <div className="container-luxury">
        <p className="eyebrow">Intelligent Curation</p>
        <h2 className="section-heading" style={{ marginBottom: '1.75rem' }}>
          {title}
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
            gap: '1.5rem',
          }}
        >
          {items.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
