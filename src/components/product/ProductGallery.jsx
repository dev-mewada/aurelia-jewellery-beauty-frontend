import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, RotateCw } from 'lucide-react';
import { createEditorialSvgPlaceholder } from '../../utils/formatters';

const ROTATE_INTERVAL_MS = 3400;

export default function ProductGallery({ images = [], productName = '' }) {
  const motionReduced = useReducedMotion();
  const mediaReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reduced = Boolean(motionReduced || mediaReduced);

  const gallery = useMemo(
    () =>
      images.length > 0
        ? images
        : [{ id: 'fallback', image_url: createEditorialSvgPlaceholder(productName), alt_text: productName }],
    [images, productName]
  );

  const hasMultiple = gallery.length > 1;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState('center center');
  const touchStartXRef = useRef(null);

  // Reset active slide when product changes and preload gallery images cleanly
  useEffect(() => {
    setActiveIndex(0);
    if (typeof window === 'undefined' || !gallery.length) return undefined;
    const preloaded = gallery.slice(0, 4).map((item) => {
      const img = new window.Image();
      img.src = item.image_url;
      return img;
    });
    return () => {
      preloaded.length = 0;
    };
  }, [gallery]);

  const goTo = useCallback(
    (nextIdx) => {
      if (!gallery.length) return;
      const wrapped = ((nextIdx % gallery.length) + gallery.length) % gallery.length;
      setActiveIndex(wrapped);
    },
    [gallery.length]
  );

  const handleNext = useCallback(() => {
    goTo(activeIndex + 1);
  }, [activeIndex, goTo]);

  const handlePrev = useCallback(() => {
    goTo(activeIndex - 1);
  }, [activeIndex, goTo]);

  // Automatic 360-degree showcase rotation across all available gallery views.
  // Pauses cleanly on desktop hover and resumes automatically after manual interaction.
  useEffect(() => {
    if (!hasMultiple || isHovered || reduced) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % gallery.length);
    }, ROTATE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [hasMultiple, isHovered, reduced, gallery.length, activeIndex]);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin(`${x}% ${y}%`);
  };

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartXRef.current === null || !hasMultiple) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartXRef.current;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(delta) > 36) {
      if (delta < 0) handleNext();
      else handlePrev();
    }
  };

  return (
    <div
      data-testid="product-gallery"
      className={hasMultiple ? 'product-gallery-grid product-gallery-grid--multi' : 'product-gallery-grid'}
    >
      {hasMultiple && (
        <div
          role="tablist"
          aria-label="Product gallery angles"
          className="product-gallery-thumbs"
        >
          {gallery.map((img, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={img.id || idx}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => goTo(idx)}
                aria-label={`View image ${idx + 1}`}
                data-testid={`gallery-thumb-${idx}`}
                style={{
                  padding: 0,
                  border: isActive ? '2px solid #C6A46A' : '1px solid #E5DCCD',
                  background: '#FFFFFF',
                  cursor: 'pointer',
                  aspectRatio: '4 / 5',
                  overflow: 'hidden',
                  transition: reduced ? 'none' : 'border-color 0.25s ease, transform 0.25s ease',
                  transform: isActive && !reduced ? 'scale(1.02)' : 'scale(1)',
                }}
              >
                <img
                  src={img.image_url}
                  alt={img.alt_text || `${productName} view ${idx + 1}`}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '4px' }}
                />
              </button>
            );
          })}
        </div>
      )}

      <div
        data-testid="gallery-stage"
        className="product-gallery-stage"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onMouseMove={handleMouseMove}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        style={{
          position: 'relative',
          overflow: 'hidden',
          aspectRatio: '4 / 5',
          background: 'radial-gradient(circle at center, #FFFFFF 55%, #F8F3EB 100%)',
          border: '1px solid #E5DCCD',
          cursor: isHovered ? 'zoom-in' : 'default',
        }}
      >
        {gallery.map((item, idx) => {
          const isActive = idx === activeIndex;
          return (
            <div
              key={item.id || idx}
              aria-hidden={!isActive}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                opacity: isActive ? 1 : 0,
                zIndex: isActive ? 2 : 1,
                pointerEvents: isActive ? 'auto' : 'none',
                transition: reduced
                  ? 'none'
                  : 'opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <img
                src={item.image_url}
                alt={item.alt_text || productName}
                data-testid={isActive ? 'gallery-main-image' : undefined}
                loading={idx === 0 ? 'eager' : 'lazy'}
                onError={(e) => {
                  e.currentTarget.src = createEditorialSvgPlaceholder(productName);
                }}
                className={
                  isActive && !isHovered && !reduced ? 'gallery-showcase-ambient' : undefined
                }
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  padding: 'clamp(0.5rem, 1.5vw, 1.25rem)',
                  transformOrigin: zoomOrigin,
                  transform: isActive && isHovered ? 'scale(1.55)' : 'scale(1)',
                  transition: isHovered
                    ? 'transform 0.14s ease-out'
                    : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              />
            </div>
          );
        })}

        {/* Showcase Status Badge */}
        {hasMultiple ? (
          <div
            data-testid="gallery-showcase-badge"
            style={{
              position: 'absolute',
              top: 12,
              left: 12,
              zIndex: 4,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '4px 10px',
              background: 'rgba(20, 20, 20, 0.78)',
              color: '#F5EFE6',
              border: '1px solid rgba(198, 164, 106, 0.55)',
              fontSize: '0.68rem',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              pointerEvents: 'none',
            }}
          >
            {isHovered || reduced ? <Pause size={11} color="#C6A46A" /> : <RotateCw size={11} color="#C6A46A" />}
            <span>{reduced ? 'Gallery' : isHovered ? 'Paused · Zoom' : '360° Showcase'}</span>
          </div>
        ) : (
          <div
            data-testid="gallery-single-badge"
            style={{
              position: 'absolute',
              top: 12,
              left: 12,
              zIndex: 4,
              padding: '4px 10px',
              background: 'rgba(20, 20, 20, 0.72)',
              color: '#F5EFE6',
              border: '1px solid rgba(198, 164, 106, 0.4)',
              fontSize: '0.68rem',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              pointerEvents: 'none',
            }}
          >
            Studio View
          </div>
        )}

        {/* Manual Previous / Next & Indicator Controls */}
        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous product view"
              data-testid="gallery-prev-btn"
              style={{
                position: 'absolute',
                left: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                zIndex: 4,
                width: 36,
                height: 36,
                borderRadius: '50%',
                border: '1px solid rgba(198, 164, 106, 0.55)',
                background: 'rgba(255, 255, 255, 0.9)',
                color: '#202020',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 6px 16px rgba(32, 32, 32, 0.12)',
              }}
            >
              <ChevronLeft size={18} />
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next product view"
              data-testid="gallery-next-btn"
              style={{
                position: 'absolute',
                right: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                zIndex: 4,
                width: 36,
                height: 36,
                borderRadius: '50%',
                border: '1px solid rgba(198, 164, 106, 0.55)',
                background: 'rgba(255, 255, 255, 0.9)',
                color: '#202020',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 6px 16px rgba(32, 32, 32, 0.12)',
              }}
            >
              <ChevronRight size={18} />
            </button>

            <div
              style={{
                position: 'absolute',
                bottom: 12,
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 4,
                display: 'flex',
                gap: 6,
                padding: '5px 10px',
                background: 'rgba(20, 20, 20, 0.68)',
                borderRadius: 99,
              }}
            >
              {gallery.map((item, idx) => (
                <button
                  key={item.id || idx}
                  type="button"
                  aria-label={`Go to slide ${idx + 1}`}
                  onClick={() => goTo(idx)}
                  style={{
                    width: idx === activeIndex ? 18 : 7,
                    height: 7,
                    padding: 0,
                    border: 'none',
                    borderRadius: 99,
                    background: idx === activeIndex ? '#C6A46A' : 'rgba(245, 239, 230, 0.45)',
                    cursor: 'pointer',
                    transition: reduced ? 'none' : 'all 0.3s ease',
                  }}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
