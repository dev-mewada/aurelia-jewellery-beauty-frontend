import { Link } from 'react-router-dom';
import { Sparkles, AlertTriangle } from 'lucide-react';

export function EmptyState({
  eyebrow = 'Atelier Collection',
  title = 'No items found',
  description = 'Try adjusting your filters or explore another curated collection.',
  actionLabel = 'Explore Catalogue',
  actionTo = '/shop',
  onAction = null,
}) {
  return (
    <div
      style={{
        background: 'var(--color-white)',
        border: '1px solid var(--color-border)',
        padding: '3.5rem 1.5rem',
        textAlign: 'center',
      }}
    >
      <Sparkles size={28} color="#C6A46A" style={{ marginBottom: 12 }} />
      <p className="eyebrow">{eyebrow}</p>
      <h3 className="font-display" style={{ fontSize: '1.9rem', margin: '0.4rem 0' }}>
        {title}
      </h3>
      <p style={{ color: 'var(--color-brown)', maxWidth: 460, margin: '0 auto 1.5rem' }}>
        {description}
      </p>
      {onAction ? (
        <button type="button" className="btn-luxury" onClick={onAction}>
          {actionLabel}
        </button>
      ) : (
        <Link to={actionTo} className="btn-luxury">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

export function ErrorState({ title = 'Unable to load content', message, onRetry }) {
  return (
    <div
      style={{
        background: 'var(--color-white)',
        border: '1px solid #E2C3BF',
        padding: '2.5rem 1.5rem',
        textAlign: 'center',
      }}
    >
      <AlertTriangle size={28} color="#9B2C2C" style={{ marginBottom: 10 }} />
      <h3 className="font-display" style={{ fontSize: '1.7rem', margin: '0 0 0.5rem' }}>
        {title}
      </h3>
      <p style={{ color: 'var(--color-brown)', margin: '0 auto 1.25rem', maxWidth: 460 }}>
        {message || 'A network or server error occurred while fetching this data.'}
      </p>
      {onRetry && (
        <button type="button" className="btn-luxury btn-luxury-outline" onClick={onRetry}>
          Try Again
        </button>
      )}
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
        gap: '1.5rem',
      }}
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          style={{
            background: '#FFFFFF',
            border: '1px solid var(--color-border)',
            padding: '0.75rem',
          }}
        >
          <div className="skeleton-shimmer" style={{ aspectRatio: '4 / 5', width: '100%' }} />
          <div className="skeleton-shimmer" style={{ height: 14, width: '60%', marginTop: 14 }} />
          <div className="skeleton-shimmer" style={{ height: 18, width: '85%', marginTop: 8 }} />
          <div className="skeleton-shimmer" style={{ height: 16, width: '35%', marginTop: 10 }} />
        </div>
      ))}
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="container-luxury" style={{ paddingBlock: '5rem' }}>
      <div className="skeleton-shimmer" style={{ height: 32, width: 240, marginBottom: 24 }} />
      <ProductGridSkeleton count={4} />
    </div>
  );
}
