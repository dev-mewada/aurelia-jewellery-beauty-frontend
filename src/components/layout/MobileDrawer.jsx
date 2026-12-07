import { Link } from 'react-router-dom';
import { Drawer, IconButton } from '@mui/material';
import { X, Sparkles, Camera } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { BRAND_CONFIG, DEPARTMENT_TAXONOMY } from '../../theme/brand';
import {
  setMobileMenuOpen,
  setBeautyFinderOpen,
  setVisualSearchOpen,
} from '../../redux/slices/uiSlice';
import SearchBar from './SearchBar';

export default function MobileDrawer() {
  const dispatch = useDispatch();
  const open = useSelector((s) => s.ui.mobileMenuOpen);
  const user = useSelector((s) => s.auth.user);
  const close = () => dispatch(setMobileMenuOpen(false));

  return (
    <Drawer anchor="left" open={open} onClose={close} PaperProps={{ sx: { width: 'min(340px, 88vw)', bgcolor: '#F5EFE6' } }}>
      <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span className="font-display" style={{ fontSize: '1.35rem', letterSpacing: '0.16em', fontWeight: 600 }}>
            {BRAND_CONFIG.name}
          </span>
          <IconButton aria-label="Close navigation menu" onClick={close}>
            <X size={20} />
          </IconButton>
        </div>

        <SearchBar onNavigate={close} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <Link to="/" onClick={close} style={{ fontWeight: 600 }}>Home</Link>
          <Link to="/jewellery" onClick={close} style={{ fontWeight: 600, color: '#49372F' }}>Jewellery</Link>
          <Link to="/beauty" onClick={close} style={{ fontWeight: 600 }}>Beauty</Link>
          <Link to="/accessories" onClick={close} style={{ fontWeight: 600 }}>Accessories</Link>
          <Link to="/shop" onClick={close} style={{ fontWeight: 500, fontSize: '0.92rem' }}>Shop All</Link>
          {DEPARTMENT_TAXONOMY.map((dept) => (
            <div key={dept.key} style={{ borderTop: '1px solid #E5DCCD', paddingTop: '0.75rem' }}>
              <Link to={dept.path} onClick={close} className="eyebrow" style={{ display: 'block', marginBottom: 6 }}>
                {dept.label}
              </Link>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem' }}>
                {dept.sublinks.map((s) => (
                  <Link key={s.path} to={s.path} onClick={close} style={{ fontSize: '0.84rem', color: '#49372F' }}>
                    {s.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div style={{ borderTop: '1px solid #E5DCCD', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <button
            type="button"
            className="btn-luxury btn-luxury-outline"
            onClick={() => {
              close();
              dispatch(setBeautyFinderOpen(true));
            }}
          >
            <Sparkles size={15} /> AI Beauty Finder
          </button>
          <button
            type="button"
            className="btn-luxury btn-luxury-outline"
            onClick={() => {
              close();
              dispatch(setVisualSearchOpen(true));
            }}
          >
            <Camera size={15} /> AI Visual Search
          </button>
          {user ? (
            <>
              <Link to="/account" onClick={close} className="btn-luxury">
                My Account
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin" onClick={close} className="btn-luxury btn-luxury-gold">
                  Admin Dashboard
                </Link>
              )}
            </>
          ) : (
            <Link to="/login" onClick={close} className="btn-luxury">
              Sign In / Register
            </Link>
          )}
        </div>
      </div>
    </Drawer>
  );
}
