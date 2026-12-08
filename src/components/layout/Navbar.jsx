import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Badge, IconButton, Menu, MenuItem } from '@mui/material';
import { Menu as MenuIcon, Heart, ShoppingBag, User, Sparkles } from 'lucide-react';
import { BRAND_CONFIG } from '../../theme/brand';
import {
  setCartDrawerOpen,
  setMobileMenuOpen,
  setBeautyFinderOpen,
} from '../../redux/slices/uiSlice';
import { logoutUser } from '../../redux/slices/authSlice';
import { resetCart } from '../../redux/slices/cartSlice';
import { resetWishlist } from '../../redux/slices/wishlistSlice';
import AnnouncementBar from './AnnouncementBar';
import SearchBar from './SearchBar';
import MegaMenu from './MegaMenu';

export default function Navbar() {
  const dispatch = useDispatch();
  const [megaDept, setMegaDept] = useState(null);
  const [accountAnchor, setAccountAnchor] = useState(null);

  const user = useSelector((s) => s.auth.user);
  const cartCount = useSelector((s) => s.cart.summary.itemCount);
  const wishlistCount = useSelector((s) => s.wishlist.count);
  const reduced = useReducedMotion();

  const navLinkStyle = ({ isActive }) => ({
    fontSize: '0.82rem',
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
    fontWeight: isActive ? 600 : 500,
    color: isActive ? '#49372F' : '#202020',
    borderBottom: isActive ? '1.5px solid #C6A46A' : '1.5px solid transparent',
    paddingBlock: 4,
    whiteSpace: 'nowrap',
    transition: reduced ? 'none' : 'color 0.25s ease, border-color 0.25s ease',
  });

  const handleLogout = async () => {
    setAccountAnchor(null);
    await dispatch(logoutUser());
    dispatch(resetCart());
    dispatch(resetWishlist());
  };

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        background: 'rgba(255, 255, 255, 0.96)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid #E5DCCD',
      }}
    >
      <AnnouncementBar />
      <div
        className="container-luxury"
        onMouseLeave={() => setMegaDept(null)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setMegaDept(null);
        }}
        style={{ position: 'relative' }}
      >
        <div
          className="navbar-inner"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 'clamp(0.6rem, 1.5vw, 1.25rem)',
            minHeight: 74,
          }}
        >
          {/* Left: Mobile trigger + Brand */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0, flexShrink: 0 }}>
            <IconButton
              aria-label="Open menu"
              className="mobile-nav-trigger"
              onClick={() => dispatch(setMobileMenuOpen(true))}
              sx={{ display: { xs: 'inline-flex', lg: 'none' }, color: '#202020', p: { xs: '6px', sm: '8px' } }}
            >
              <MenuIcon size={21} />
            </IconButton>
            <Link
              to="/"
              className="font-display navbar-brand-logo"
              style={{
                fontSize: 'clamp(1.12rem, 2.2vw, 1.75rem)',
                fontWeight: 600,
                letterSpacing: '0.18em',
                color: '#202020',
                whiteSpace: 'nowrap',
              }}
            >
              {BRAND_CONFIG.name}
            </Link>
          </div>

          {/* Center: Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="desktop-nav-links"
            style={{ display: 'flex', alignItems: 'center', gap: 'clamp(0.8rem, 1.35vw, 1.5rem)' }}
          >
            <NavLink to="/" end style={navLinkStyle}>Home</NavLink>
            <NavLink to="/jewellery" style={navLinkStyle} onMouseEnter={() => setMegaDept('jewellery')}>
              Jewellery
            </NavLink>
            <NavLink to="/beauty" style={navLinkStyle} onMouseEnter={() => setMegaDept('beauty')}>
              Beauty
            </NavLink>
            <NavLink to="/accessories" style={navLinkStyle} onMouseEnter={() => setMegaDept('accessories')}>
              Accessories
            </NavLink>
            <NavLink to="/shop" style={navLinkStyle}>Shop All</NavLink>
            <NavLink to="/women-jewellery" style={navLinkStyle}>Women</NavLink>
            <NavLink to="/men-jewellery" style={navLinkStyle}>Men</NavLink>
          </nav>

          {/* Right: Search + AI + Account + Wishlist + Bag */}
          <div className="navbar-actions" style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            <div className="desktop-search-box" style={{ display: 'none' }}>
              <SearchBar />
            </div>

            <IconButton
              aria-label="AI Beauty Finder"
              title="AI Beauty Finder"
              onClick={() => dispatch(setBeautyFinderOpen(true))}
              sx={{ color: '#49372F', display: { xs: 'none', sm: 'inline-flex' } }}
            >
              <Sparkles size={19} />
            </IconButton>

            <IconButton
              aria-label="Wishlist"
              component={Link}
              to="/wishlist"
              sx={{ color: '#202020' }}
            >
              <Badge badgeContent={wishlistCount} color="secondary" overlap="circular">
                <Heart size={19} />
              </Badge>
            </IconButton>

            <IconButton
              aria-label="Account"
              onClick={(e) => setAccountAnchor(e.currentTarget)}
              sx={{ color: '#202020' }}
            >
              <User size={19} />
            </IconButton>

            <Menu
              anchorEl={accountAnchor}
              open={Boolean(accountAnchor)}
              onClose={() => setAccountAnchor(null)}
            >
              {user ? [
                <MenuItem key="name" disabled sx={{ fontWeight: 600, opacity: '1 !important' }}>
                  {user.full_name}
                </MenuItem>,
                <MenuItem key="acc" component={Link} to="/account" onClick={() => setAccountAnchor(null)}>
                  My Account
                </MenuItem>,
                <MenuItem key="orders" component={Link} to="/my-orders" onClick={() => setAccountAnchor(null)}>
                  My Orders
                </MenuItem>,
                <MenuItem key="addr" component={Link} to="/account/addresses" onClick={() => setAccountAnchor(null)}>
                  Addresses
                </MenuItem>,
                ...(user.role === 'admin'
                  ? [
                      <MenuItem key="admin" component={Link} to="/admin" onClick={() => setAccountAnchor(null)} sx={{ color: '#49372F', fontWeight: 600 }}>
                        Admin Dashboard
                      </MenuItem>,
                    ]
                  : []),
                <MenuItem key="logout" onClick={handleLogout}>
                  Sign Out
                </MenuItem>,
              ] : [
                <MenuItem key="login" component={Link} to="/login" onClick={() => setAccountAnchor(null)}>
                  Sign In
                </MenuItem>,
                <MenuItem key="reg" component={Link} to="/register" onClick={() => setAccountAnchor(null)}>
                  Create Account
                </MenuItem>,
              ]}
            </Menu>

            <IconButton
              aria-label="Open shopping bag"
              onClick={() => dispatch(setCartDrawerOpen(true))}
              sx={{ color: '#202020' }}
            >
              <motion.span
                key={cartCount}
                initial={reduced ? false : { scale: 0.82 }}
                animate={{ scale: 1 }}
                transition={{ duration: reduced ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                style={{ display: 'inline-flex' }}
              >
                <Badge badgeContent={cartCount} color="secondary" overlap="circular">
                  <ShoppingBag size={19} />
                </Badge>
              </motion.span>
            </IconButton>
          </div>
        </div>

        <AnimatePresence>
          {megaDept && (
            <MegaMenu
              activeDepartment={megaDept}
              onClose={() => setMegaDept(null)}
              onOpenBeautyFinder={() => dispatch(setBeautyFinderOpen(true))}
            />
          )}
        </AnimatePresence>
      </div>

      <style>{`
        @media (max-width: 1023px) {
          .desktop-nav-links { display: none !important; }
        }
        @media (min-width: 1024px) {
          .mobile-nav-trigger { display: none !important; }
          .desktop-nav-links a { font-size: 0.78rem !important; letter-spacing: 0.1em !important; }
        }
        @media (min-width: 900px) {
          .desktop-search-box { display: block !important; width: clamp(190px, 18vw, 270px); }
        }
        @media (min-width: 1280px) {
          .desktop-nav-links a { font-size: 0.82rem !important; letter-spacing: 0.12em !important; }
          .desktop-search-box { width: 270px; }
        }
      `}</style>
    </header>
  );
}
