import { useState } from 'react';
import { createEditorialSvgPlaceholder } from '../../utils/formatters';

export default function ProductGallery({ images = [], productName = '' }) {
  const gallery =
    images.length > 0
      ? images
      : [{ id: 'fallback', image_url: createEditorialSvgPlaceholder(productName), alt_text: productName }];
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomOrigin, setZoomOrigin] = useState('center center');
  const [zoomed, setZoomed] = useState(false);

  const current = gallery[activeIndex] || gallery[0];

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin(`${x}% ${y}%`);
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: gallery.length > 1 ? '82px 1fr' : '1fr', gap: '1rem' }}>
      {gallery.length > 1 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {gallery.map((img, idx) => (
            <button
              key={img.id || idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`View image ${idx + 1}`}
              style={{
                padding: 0,
                border: idx === activeIndex ? '2px solid #C6A46A' : '1px solid #E5DCCD',
                background: '#FFFFFF',
                cursor: 'pointer',
                aspectRatio: '4 / 5',
                overflow: 'hidden',
              }}
            >
              <img
                src={img.image_url}
                alt={img.alt_text || `${productName} view ${idx + 1}`}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </button>
          ))}
        </div>
      )}

      <div
        onMouseEnter={() => setZoomed(true)}
        onMouseLeave={() => setZoomed(false)}
        onMouseMove={handleMouseMove}
        style={{
          position: 'relative',
          overflow: 'hidden',
          aspectRatio: '4 / 5',
          background: '#FFFFFF',
          border: '1px solid #E5DCCD',
          cursor: 'zoom-in',
        }}
      >
        <img
          src={current.image_url}
          alt={current.alt_text || productName}
          onError={(e) => {
            e.currentTarget.src = createEditorialSvgPlaceholder(productName);
          }}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transformOrigin: zoomOrigin,
            transform: zoomed ? 'scale(1.65)' : 'scale(1)',
            transition: zoomed ? 'transform 0.1s ease-out' : 'transform 0.35s ease',
          }}
        />
      </div>
    </div>
  );
}
