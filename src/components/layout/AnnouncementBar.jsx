import { useEffect, useState } from 'react';
import { BRAND_CONFIG } from '../../theme/brand';

export default function AnnouncementBar() {
  const [index, setIndex] = useState(0);
  const items = BRAND_CONFIG.announcements;

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % items.length);
    }, 4500);
    return () => clearInterval(id);
  }, [items.length]);

  return (
    <div
      style={{
        background: '#202020',
        color: '#F5EFE6',
        fontSize: 'clamp(0.64rem, 1.8vw, 0.72rem)',
        letterSpacing: '0.11em',
        textTransform: 'uppercase',
        textAlign: 'center',
        padding: '0.48rem 0.75rem',
        lineHeight: 1.4,
        borderBottom: '1px solid rgba(198, 164, 106, 0.28)',
      }}
    >
      <span style={{ color: '#C6A46A', marginRight: 8 }}>✦</span>
      {items[index]}
    </div>
  );
}
