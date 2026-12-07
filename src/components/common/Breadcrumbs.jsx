import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function Breadcrumbs({ items = [] }) {
  return (
    <nav aria-label="Breadcrumb" style={{ marginBottom: '1.25rem' }}>
      <ol
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 6,
          listStyle: 'none',
          margin: 0,
          padding: 0,
          fontSize: '0.82rem',
          color: 'var(--color-brown)',
        }}
      >
        <li>
          <Link to="/" style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>
            Home
          </Link>
        </li>
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.label}-${idx}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <ChevronRight size={14} />
              {isLast || !item.to ? (
                <span aria-current="page" style={{ color: 'var(--color-charcoal)', fontWeight: 500 }}>
                  {item.label}
                </span>
              ) : (
                <Link to={item.to} style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
