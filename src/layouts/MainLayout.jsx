import { Suspense, lazy } from 'react';
import { Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import AiAssistantWidget from '../components/ai/AiAssistantWidget';

const MobileDrawer = lazy(() => import('../components/layout/MobileDrawer'));
const CartDrawer = lazy(() => import('../components/layout/CartDrawer'));
const QuickViewModal = lazy(() => import('../components/product/QuickViewModal'));
const VisualSearchModal = lazy(() => import('../components/ai/VisualSearchModal'));
const BeautyFinderModal = lazy(() => import('../components/ai/BeautyFinderModal'));
const VoiceAssistant = lazy(() => import('../components/voice/VoiceAssistant'));

export default function MainLayout() {
  const mobileMenuOpen = useSelector((s) => s.ui.mobileMenuOpen);
  const cartDrawerOpen = useSelector((s) => s.ui.cartDrawerOpen);
  const quickViewSlug = useSelector((s) => s.ui.quickViewSlug);
  const visualSearchOpen = useSelector((s) => s.ui.visualSearchOpen);
  const beautyFinderOpen = useSelector((s) => s.ui.beautyFinderOpen);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <Suspense fallback={null}>
        {mobileMenuOpen && <MobileDrawer />}
        {cartDrawerOpen && <CartDrawer />}
        {Boolean(quickViewSlug) && <QuickViewModal />}
        {visualSearchOpen && <VisualSearchModal />}
        {beautyFinderOpen && <BeautyFinderModal />}
      </Suspense>
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
      <AiAssistantWidget />
      <Suspense fallback={null}>
        <VoiceAssistant />
      </Suspense>
      <Footer />
    </div>
  );
}
