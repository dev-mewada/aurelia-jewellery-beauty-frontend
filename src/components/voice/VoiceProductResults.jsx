import { Link } from 'react-router-dom';
import { formatCurrency, getEffectivePrice } from '../../utils/formatters';

export default function VoiceProductResults({ products = [], comparison = null, onNavigate }) {
  if (!Array.isArray(products) || products.length === 0) return null;

  return (
    <div style={{ marginTop: '0.6rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
      {Array.isArray(comparison) && comparison.length === 2 && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(115px, 1fr))',
            gap: '0.4rem',
            padding: '0.5rem',
            background: '#1E1C19',
            border: '1px solid rgba(198, 164, 106, 0.35)',
            borderRadius: '6px',
            fontSize: '0.7rem',
            color: '#E5DCCD',
          }}
        >
          {comparison.map((item) => (
            <div key={`cmp-${item.id}`}>
              <div style={{ fontWeight: 600, color: '#F5EFE6' }}>{item.name}</div>
              <div>{formatCurrency(getEffectivePrice(item))}</div>
              <div style={{ color: '#C6A46A' }}>{item.material || item.category_name}</div>
              <div>Stock: {item.stock_quantity}</div>
            </div>
          ))}
        </div>
      )}

      {products.map((product) => {
        const effective = getEffectivePrice(product);
        const onSale = product.sale_price !== null && Number(product.sale_price) < Number(product.price);
        return (
          <Link
            key={product.id}
            to={`/product/${product.slug}`}
            onClick={onNavigate}
            data-testid={`voice-product-card-${product.id}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              padding: '0.5rem',
              background: '#FFFFFF',
              color: '#202020',
              border: '1px solid #C6A46A',
              borderRadius: '8px',
              textDecoration: 'none',
            }}
          >
            {product.primary_image && (
              <img
                src={product.primary_image}
                alt={product.name}
                style={{
                  width: 48,
                  height: 48,
                  objectFit: 'cover',
                  borderRadius: '4px',
                  flexShrink: 0,
                }}
              />
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontWeight: 600,
                  fontSize: '0.8rem',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {product.name}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#49372F', marginTop: 2 }}>
                {product.category_name} • Stock: {product.stock_quantity}
              </div>
            </div>
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#202020' }}>
                {formatCurrency(effective)}
              </div>
              {onSale && (
                <div
                  style={{
                    fontSize: '0.68rem',
                    color: '#8C7A66',
                    textDecoration: 'line-through',
                  }}
                >
                  {formatCurrency(product.price)}
                </div>
              )}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
