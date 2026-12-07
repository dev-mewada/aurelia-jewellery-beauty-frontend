import { Suspense, lazy } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import MobileDrawer from '../components/layout/MobileDrawer';
import CartDrawer from '../components/layout/CartDrawer';
import Footer from '../components/layout/Footer';
import QuickViewModal from '../components/product/QuickViewModal';
import AiAssistantWidget from '../components/ai/AiAssistantWidget';
import VisualSearchModal from '../components/ai/VisualSearchModal';
import BeautyFinderModal from '../components/ai/BeautyFinderModal';

const VoiceAssistant = lazy(() => import('../components/voice/VoiceAssistant'));

export default function MainLayout() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <MobileDrawer />
      <CartDrawer />
      <QuickViewModal />
      <VisualSearchModal />
      <BeautyFinderModal />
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
