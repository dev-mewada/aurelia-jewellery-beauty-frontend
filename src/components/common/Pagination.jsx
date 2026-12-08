import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, totalPages, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null;

  const pages = [];
  for (let i = 1; i <= totalPages; i += 1) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== '...') {
      pages.push('...');
    }
  }

  return (
    <nav aria-label="Pagination" style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: '2.5rem' }}>
      <button
        type="button"
        aria-label="Previous page"
        className="btn-luxury btn-luxury-outline"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        style={{ padding: '0.5rem 0.9rem' }}
      >
        <ChevronLeft size={16} />
      </button>
      {pages.map((p, idx) =>
        p === '...' ? (
          <span key={`ellipsis-${idx}`} style={{ alignSelf: 'center', paddingInline: 6 }}>
            ...
          </span>
        ) : (
          <button
            key={p}
            type="button"
            aria-current={p === page ? 'page' : undefined}
            className={`btn-luxury ${p === page ? '' : 'btn-luxury-outline'}`}
            onClick={() => onPageChange(p)}
            style={{ padding: '0.5rem 0.95rem', minWidth: 42 }}
          >
            {p}
          </button>
        )
      )}
      <button
        type="button"
        aria-label="Next page"
        className="btn-luxury btn-luxury-outline"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        style={{ padding: '0.5rem 0.9rem' }}
      >
        <ChevronRight size={16} />
      </button>
    </nav>
  );
}
