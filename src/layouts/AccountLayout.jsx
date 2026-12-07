import { NavLink, Outlet } from 'react-router-dom';
import { User, Package, MapPin, Heart } from 'lucide-react';

export default function AccountLayout() {
  const linkStyle = ({ isActive }) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '0.75rem 1rem',
    background: isActive ? '#202020' : '#FFFFFF',
    color: isActive ? '#F5EFE6' : '#202020',
    border: '1px solid #E5DCCD',
    fontSize: '0.88rem',
    fontWeight: 500,
  });

  return (
    <div className="container-luxury" style={{ paddingBlock: '3rem' }}>
      <p className="eyebrow">Client Sanctuary</p>
      <h1 className="section-heading" style={{ marginBottom: '2rem' }}>
        Your Account
      </h1>
      <div className="account-layout-grid">
        <aside style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <NavLink to="/account" end style={linkStyle}>
            <User size={16} /> Profile &amp; Security
          </NavLink>
          <NavLink to="/my-orders" style={linkStyle}>
            <Package size={16} /> My Orders
          </NavLink>
          <NavLink to="/account/addresses" style={linkStyle}>
            <MapPin size={16} /> Saved Addresses
          </NavLink>
          <NavLink to="/wishlist" style={linkStyle}>
            <Heart size={16} /> Wishlist
          </NavLink>
        </aside>
        <div style={{ minWidth: 0 }}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
