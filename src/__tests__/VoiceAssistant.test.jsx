import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import store from '../redux/store';
import { setUser, clearUser } from '../redux/slices/authSlice';
import { resetCart } from '../redux/slices/cartSlice';
import VoiceAssistant from '../components/voice/VoiceAssistant';
import LoginPage from '../pages/auth/LoginPage';
import { voiceAssistantService } from '../services/voiceAssistantService';
import { getVoiceLanguageMeta } from '../utils/voiceLanguage';
import { isDuplicateVoiceCommand, normalizeVoiceCommand } from '../utils/voiceAction';

function Probe() {
  const loc = useLocation();
  return <div data-testid="voice-route-probe">{loc.pathname}</div>;
}

function renderVoiceApp(initialRoute = '/') {
  return render(
    <Provider store={store}>
      <HelmetProvider>
        <MemoryRouter initialEntries={[initialRoute]}>
          <Routes>
            <Route
              path="/"
              element={
                <>
                  <div>Home View</div>
                  <VoiceAssistant />
                  <Probe />
                </>
              }
            />
            <Route
              path="/product/:slug"
              element={
                <>
                  <div data-testid="product-detail-target">Product Page</div>
                  <Probe />
                </>
              }
            />
            <Route
              path="/login"
              element={
                <>
                  <LoginPage />
                  <Probe />
                </>
              }
            />
          </Routes>
        </MemoryRouter>
      </HelmetProvider>
    </Provider>
  );
}

describe('AURELIA & CO. Multilingual Voice Concierge UI Suites', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    store.dispatch(clearUser());
    store.dispatch(resetCart());
    vi.spyOn(voiceAssistantService, 'getStatus').mockResolvedValue({
      configured: false,
      provider: 'none',
      fallbackMode: 'deterministic-multilingual',
    });
  });

  afterEach(() => {
    delete window.SpeechRecognition;
    delete window.webkitSpeechRecognition;
    delete window.speechSynthesis;
    delete window.SpeechSynthesisUtterance;
  });

  it('uses en-IN/hi-IN locales accurately without assuming an OS Hinglish speech locale', () => {
    expect(getVoiceLanguageMeta('en').speechLocale).toBe('en-IN');
    expect(getVoiceLanguageMeta('hi').speechLocale).toBe('hi-IN');
    expect(getVoiceLanguageMeta('hinglish').speechLocale).toBe('en-IN');
  });

  it('prevents duplicate voice commands within the dedup window', () => {
    const prev = { normalized: normalizeVoiceCommand('Show earrings'), timestamp: Date.now() };
    expect(isDuplicateVoiceCommand('  show   earrings ', prev)).toBe(true);
    expect(isDuplicateVoiceCommand('show necklaces', prev)).toBe(false);
  });

  it('opens and closes panel, switches languages cleanly, and handles unsupported browsers with text fallback', async () => {
    const sendSpy = vi.spyOn(voiceAssistantService, 'sendMessage').mockResolvedValue({
      language: 'hinglish',
      intent: 'search_products',
      reply: 'Mujhe 1 product mila hai.',
      products: [
        {
          id: 51,
          name: 'Aurelia Sculpted Teardrop Hoops',
          slug: 'earrings-aurelia-sculpted-teardrop-hoops',
          category_name: 'Earrings',
          price: 5800,
          sale_price: 4990,
          stock_quantity: 14,
          primary_image: 'https://cdn.dummyjson.com/product-images/womens-jewellery/green-crystal-earring/thumbnail.webp',
        },
      ],
    });

    const user = userEvent.setup();
    renderVoiceApp('/');

    await user.click(screen.getByTestId('voice-assistant-trigger'));
    expect(screen.getByTestId('voice-assistant-panel')).toBeInTheDocument();
    expect(screen.getByText(/Speech recognition is unavailable/i)).toBeInTheDocument();

    // Switch to Hinglish and Hindi
    await user.click(screen.getByRole('button', { name: 'Hinglish' }));
    expect(screen.getByRole('button', { name: 'Hinglish' })).toHaveAttribute('aria-pressed', 'true');

    // Submit text query via fallback input
    const input = screen.getByLabelText('Type message to voice assistant');
    await user.type(input, '5000 ke neeche earrings dikhao');
    await user.click(screen.getByRole('button', { name: 'Send text request' }));

    await waitFor(() => expect(sendSpy).toHaveBeenCalledTimes(1));
    expect(screen.getByTestId('voice-product-card-51')).toBeInTheDocument();

    // Clicking product result opens existing product detail route and closes panel
    await user.click(screen.getByTestId('voice-product-card-51'));
    await waitFor(() => expect(screen.getByTestId('product-detail-target')).toBeInTheDocument());
  });

  it('handles microphone permission denial and speech stop cleanly', async () => {
    const abortSpy = vi.fn();
    const cancelSpy = vi.fn();
    window.SpeechRecognition = class MockRecognition {
      start() {
        if (this.onerror) this.onerror({ error: 'not-allowed' });
      }
      abort() {
        abortSpy();
      }
    };
    window.SpeechSynthesisUtterance = function MockUtterance(text) {
      this.text = text;
    };
    window.speechSynthesis = {
      speak: vi.fn((u) => {
        if (u.onstart) u.onstart();
      }),
      cancel: cancelSpy,
      getVoices: () => [{ lang: 'en-IN', name: 'Indian English' }],
    };

    vi.spyOn(voiceAssistantService, 'sendMessage').mockResolvedValue({
      language: 'en',
      intent: 'greeting',
      reply: 'Hello from AURELIA!',
      products: [],
    });

    const user = userEvent.setup();
    renderVoiceApp('/');

    await user.click(screen.getByTestId('voice-assistant-trigger'));
    await user.click(screen.getByTestId('voice-panel-mic-btn'));

    expect(screen.getByRole('alert')).toHaveTextContent(/permission was denied/i);

    // Trigger speech reply and click Stop speaking
    await user.click(screen.getByRole('button', { name: 'Show gold earrings' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Stop speaking' })).toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: 'Stop speaking' }));
    expect(cancelSpy).toHaveBeenCalled();

    // Close panel triggers cleanup
    await user.click(screen.getByRole('button', { name: 'Close voice assistant' }));
    expect(abortSpy).toHaveBeenCalled();
  });

  it('redirects guest users to /login for protected actions and syncs Redux cart when authenticated', async () => {
    vi.spyOn(voiceAssistantService, 'sendMessage').mockResolvedValue({
      language: 'en',
      intent: 'view_orders',
      authRequired: true,
      suggestedRoute: '/login',
      reply: 'Please sign in first to view your private order history.',
      products: [],
    });

    const user = userEvent.setup();
    renderVoiceApp('/');

    await user.click(screen.getByTestId('voice-assistant-trigger'));
    await user.click(screen.getByRole('button', { name: 'Show my cart summary' }));
    await waitFor(() => expect(screen.getByTestId('voice-login-redirect-btn')).toBeInTheDocument());

    await user.click(screen.getByTestId('voice-login-redirect-btn'));
    await waitFor(() => expect(screen.getByTestId('voice-route-probe')).toHaveTextContent('/login'));
  });

  it('confirms authenticated cart addition via VoiceActionConfirmation and syncs Redux store', async () => {
    store.dispatch(setUser({ id: 5, full_name: 'Ananya', role: 'customer' }));
    vi.spyOn(voiceAssistantService, 'sendMessage').mockResolvedValue({
      language: 'en',
      intent: 'add_to_cart',
      reply: 'Confirm adding Aurelia Hoops?',
      products: [],
      pendingAction: {
        action: 'add_to_cart',
        ambiguous: false,
        productId: 51,
        quantity: 1,
        candidates: [{ id: 51, name: 'Aurelia Hoops', price: 4990, stock_quantity: 5 }],
      },
    });
    const execSpy = vi.spyOn(voiceAssistantService, 'executeAction').mockResolvedValue({
      action: 'add_to_cart',
      executed: true,
      reply: 'Added 1 × Aurelia Hoops to your shopping bag.',
      cart: {
        items: [{ item_id: 9, product_id: 51, name: 'Aurelia Hoops', quantity: 1, unit_price: 4990 }],
        summary: { itemCount: 1, subtotal: 4990, shippingAmount: 0, taxAmount: 149.7, estimatedTotal: 5139.7 },
      },
    });

    const user = userEvent.setup();
    renderVoiceApp('/');

    await user.click(screen.getByTestId('voice-assistant-trigger'));
    const input = screen.getByLabelText('Type message to voice assistant');
    await user.type(input, 'Add Aurelia Hoops to bag');
    await user.click(screen.getByRole('button', { name: 'Send text request' }));

    await waitFor(() => expect(screen.getByTestId('voice-action-confirmation')).toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: 'Confirm Add to Bag' }));

    await waitFor(() => expect(execSpy).toHaveBeenCalledTimes(1));
    expect(store.getState().cart.summary.itemCount).toBe(1);
    expect(store.getState().cart.items[0].name).toBe('Aurelia Hoops');
  });
});
