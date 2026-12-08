import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { DEPARTMENT_TAXONOMY } from '../../theme/brand';

export default function MegaMenu({ activeDepartment, onClose, onOpenBeautyFinder }) {
  const reduced = useReducedMotion();
  const active = DEPARTMENT_TAXONOMY.find((d) => d.key === activeDepartment);
  if (!active) return null;

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduced ? undefined : { opacity: 0, y: -8 }}
      transition={{ duration: reduced ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
      onMouseLeave={onClose}
      style={{
        position: 'absolute',
        top: '100%',
        left: 0,
        right: 0,
        maxHeight: 'calc(100vh - 110px)',
        overflowY: 'auto',
        background: '#FFFFFF',
        borderTop: '2px solid #C6A46A',
        borderBottom: '1px solid #E5DCCD',
        boxShadow: '0 24px 48px rgba(32,32,32,0.1)',
        zIndex: 1100,
        paddingBlock: '2rem',
      }}
    >
      <div
        className="container-luxury"
        style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.85fr) minmax(260px, 1fr)', gap: '2.5rem', alignItems: 'start' }}
      >
        <div>
          <p className="eyebrow" style={{ marginBottom: 14 }}>
            {active.label} Directory
          </p>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(140px, 1fr))',
              gap: '0.75rem 1.5rem',
            }}
          >
            {active.sublinks.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={onClose}
                className="link-luxury"
                style={{
                  fontSize: '0.92rem',
                  color: '#202020',
                  paddingBlock: '0.25rem',
                  borderBottom: '1px solid transparent',
                }}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        <div
          style={{
            background: '#F5EFE6',
            border: '1px solid #E5DCCD',
            padding: '1.5rem',
          }}
        >
          <p className="eyebrow">Curated Discovery</p>
          <h4 className="font-display" style={{ fontSize: '1.45rem', margin: '0.4rem 0 0.6rem' }}>
            {active.key === 'beauty' ? 'Personalized Skin & Glow Ritual' : `Explore ${active.label}`}
          </h4>
          <p style={{ fontSize: '0.85rem', color: '#49372F', lineHeight: 1.5, margin: '0 0 1rem' }}>
            {active.key === 'beauty'
              ? 'Match your skin preferences with verified botanical formulations in our live catalogue.'
              : 'Browse newly curated pieces, best sellers, and signature essentials crafted to endure.'}
          </p>
          {active.key === 'beauty' ? (
            <button
              type="button"
              className="btn-luxury btn-luxury-gold"
              onClick={() => {
                onClose();
                onOpenBeautyFinder();
              }}
              style={{ width: '100%' }}
            >
              <Sparkles size={15} /> Launch Beauty Finder
            </button>
          ) : (
            <Link to={active.path} onClick={onClose} className="btn-luxury" style={{ width: '100%' }}>
              Shop {active.label}
            </Link>
          )}
        </div>
      </div>
    </motion.div>
  );
}
