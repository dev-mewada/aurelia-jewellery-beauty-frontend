import { NavLink, Outlet, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Boxes,
  ShoppingCart,
  Users,
  TicketPercent,
  MessageSquareQuote,
  Image as ImageIcon,
  Sparkles,
  BarChart3,
  Settings,
  ArrowLeft,
} from 'lucide-react';
import { BRAND_CONFIG } from '../theme/brand';

const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/inventory', label: 'Inventory', icon: Boxes },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/coupons', label: 'Coupons', icon: TicketPercent },
  { to: '/admin/reviews', label: 'Reviews', icon: MessageSquareQuote },
  { to: '/admin/banners', label: 'Banners', icon: ImageIcon },
  { to: '/admin/ai-insights', label: 'AI Insights', icon: Sparkles },
  { to: '/admin/analytics', label: 'Sales Analytics', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
  return (
    <div className="admin-shell" style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '250px 1fr', background: '#F5EFE6' }}>
      <aside
        className="admin-sidebar"
        style={{
          background: '#202020',
          color: '#F5EFE6',
          padding: '1.5rem 1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.35rem',
        }}
      >
        <div style={{ padding: '0 0.5rem 1.25rem', borderBottom: '1px solid #35302B', marginBottom: 8 }}>
          <div className="font-display" style={{ fontSize: '1.35rem', letterSpacing: '0.16em' }}>
            {BRAND_CONFIG.name}
          </div>
          <div style={{ fontSize: '0.7rem', color: '#C6A46A', letterSpacing: '0.18em', textTransform: 'uppercase' }}>
            Atelier Admin
          </div>
        </div>

        {ADMIN_NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '0.65rem 0.85rem',
              borderRadius: 4,
              fontSize: '0.86rem',
              color: isActive ? '#202020' : '#F5EFE6',
              background: isActive ? '#C6A46A' : 'transparent',
              fontWeight: isActive ? 600 : 400,
            })}
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}

        <Link
          to="/"
          style={{
            marginTop: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '0.7rem 0.85rem',
            color: '#D9B8B0',
            fontSize: '0.84rem',
            borderTop: '1px solid #35302B',
          }}
        >
          <ArrowLeft size={15} /> Return to Storefront
        </Link>
      </aside>

      <main style={{ padding: 'clamp(1rem, 3vw, 2rem)', minWidth: 0 }}>
        <Outlet />
      </main>
      <style>{`
        @media (max-width: 899px) {
          .admin-shell { grid-template-columns: 1fr !important; }
          .admin-sidebar { flex-direction: row !important; flex-wrap: wrap; gap: 0.4rem !important; }
        }
      `}</style>
    </div>
  );
}
