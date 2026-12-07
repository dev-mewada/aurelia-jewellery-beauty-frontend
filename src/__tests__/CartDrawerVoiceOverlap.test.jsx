import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import store from '../redux/store';
import { setUser, clearUser } from '../redux/slices/authSlice';
import { syncCartSnapshot, resetCart } from '../redux/slices/cartSlice';
import { setCartDrawerOpen, setAssistantOpen } from '../redux/slices/uiSlice';
import CartDrawer from '../components/layout/CartDrawer';
import AiAssistantWidget from '../components/ai/AiAssistantWidget';
import VoiceAssistant from '../components/voice/VoiceAssistant';
import { voiceAssistantService } from '../services/voiceAssistantService';
import { shoppingApi } from '../services/shoppingApi';
import { aiApi } from '../services/aiApi';

function RouteProbe() {
  const loc = useLocation();
  return <div data-testid="drawer-route-probe">{loc.pathname}</div>;
}

function renderDockAndDrawer() {
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/shop']}>
        <Routes>
          <Route
            path="*"
            element={
              <>
                <CartDrawer />
                <AiAssistantWidget />
                <VoiceAssistant />
                <RouteProbe />
              </>
            }
          />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
}

describe('Shopping Bag Drawer & Floating Assistant Overlap Fix', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    act(() => {
      store.dispatch(clearUser());
      store.dispatch(resetCart());
      store.dispatch(setCartDrawerOpen(false));
      store.dispatch(setAssistantOpen(false));
    });
    vi.spyOn(voiceAssistantService, 'getStatus').mockResolvedValue({
      configured: false,
      provider: 'none',
    });
    vi.spyOn(aiApi, 'getStatus').mockResolvedValue({ configured: false });
  });

  it('keeps default dock position when CartDrawer is closed and repositions safely when CartDrawer opens with items', async () => {
    act(() => {
      store.dispatch(setUser({ id: 10, full_name: 'Meera', role: 'customer' }));
      store.dispatch(
        syncCartSnapshot({
          items: [
            {
              item_id: 1,
              product_id: 11,
              name: 'Aurelia Dome Ring',
              slug: 'aurelia-dome-ring',
              quantity: 1,
              line_total: 4690,
              image_url: null,
            },
          ],
          summary: {
            itemCount: 1,
            subtotal: 4690,
            shippingAmount: 0,
            taxAmount: 140.7,
            estimatedTotal: 4830.7,
          },
        })
      );
    });

    renderDockAndDrawer();

    const voiceDock = screen.getByTestId('voice-dock-root');
    const conciergeDock = screen.getByTestId('concierge-dock-root');

    expect(voiceDock.className).toBe('voice-dock-root');
    expect(conciergeDock.className).toBe('concierge-dock-root');

    act(() => {
      store.dispatch(setCartDrawerOpen(true));
    });

    expect(await screen.findByTestId('cart-drawer-header')).toBeInTheDocument();
    const scrollArea = screen.getByTestId('cart-drawer-scroll');
    expect(scrollArea.style.overflowY).toBe('auto');
    expect(scrollArea.style.minHeight).toBe('0');
    expect(scrollArea.className).toContain('cart-drawer-scroll--with-footer');

    const footer = screen.getByTestId('cart-drawer-footer');
    expect(footer).toHaveTextContent('Subtotal');
    expect(footer).toHaveTextContent('Estimated Shipping');
    expect(screen.getByTestId('cart-drawer-view-bag')).toBeInTheDocument();
    expect(screen.getByTestId('cart-drawer-checkout')).toBeInTheDocument();

    expect(voiceDock.className).toContain('voice-dock-root--drawer-open');
    expect(voiceDock.className).toContain('voice-dock-root--has-footer');
    expect(conciergeDock.className).toContain('concierge-dock-root--drawer-open');
    expect(conciergeDock.className).toContain('concierge-dock-root--has-footer');
  });

  it('keeps VIEW BAG and CHECKOUT clickable and preserves quantity/remove controls', async () => {
    const updateSpy = vi.spyOn(shoppingApi, 'updateCartItem').mockResolvedValue({
      items: [
        {
          item_id: 2,
          product_id: 12,
          name: 'Silk Hair Serum',
          slug: 'silk-hair-serum',
          quantity: 2,
          line_total: 3700,
          image_url: null,
        },
      ],
      summary: { itemCount: 2, subtotal: 3700, shippingAmount: 0, taxAmount: 111, estimatedTotal: 3811 },
    });

    act(() => {
      store.dispatch(setUser({ id: 10, full_name: 'Meera', role: 'customer' }));
      store.dispatch(
        syncCartSnapshot({
          items: [
            {
              item_id: 2,
              product_id: 12,
              name: 'Silk Hair Serum',
              slug: 'silk-hair-serum',
              quantity: 1,
              line_total: 1850,
              image_url: null,
            },
          ],
          summary: { itemCount: 1, subtotal: 1850, shippingAmount: 149, taxAmount: 55.5, estimatedTotal: 2054.5 },
        })
      );
    });

    const user = userEvent.setup();
    renderDockAndDrawer();

    act(() => {
      store.dispatch(setCartDrawerOpen(true));
    });

    const plusBtn = await screen.findByRole('button', { name: 'Increase quantity' });
    await user.click(plusBtn);
    await waitFor(() => expect(updateSpy).toHaveBeenCalledWith(2, 2));

    await user.click(screen.getByTestId('cart-drawer-view-bag'));
    await waitFor(() => expect(screen.getByTestId('drawer-route-probe')).toHaveTextContent('/cart'));
    expect(store.getState().ui.cartDrawerOpen).toBe(false);

    act(() => {
      store.dispatch(setCartDrawerOpen(true));
    });
    await user.click(await screen.findByTestId('cart-drawer-checkout'));
    await waitFor(() => expect(screen.getByTestId('drawer-route-probe')).toHaveTextContent('/checkout'));
    expect(store.getState().ui.cartDrawerOpen).toBe(false);
  });

  it('omits --has-footer offset on empty cart and lets user switch cleanly from drawer to Voice Assistant', async () => {
    act(() => {
      store.dispatch(setUser({ id: 10, full_name: 'Meera', role: 'customer' }));
    });
    const user = userEvent.setup();
    renderDockAndDrawer();

    act(() => {
      store.dispatch(setCartDrawerOpen(true));
    });
    expect(await screen.findByTestId('cart-drawer-header')).toBeInTheDocument();
    expect(screen.queryByTestId('cart-drawer-footer')).not.toBeInTheDocument();
    expect(screen.getByTestId('voice-dock-root').className).not.toContain('voice-dock-root--has-footer');

    await user.click(screen.getByTestId('voice-assistant-trigger'));
    await waitFor(() => expect(store.getState().ui.cartDrawerOpen).toBe(false));
    expect(screen.getByTestId('voice-assistant-panel')).toBeInTheDocument();
  });
});
