import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import store from '../redux/store';
import ProductGallery from '../components/product/ProductGallery';
import ProductCard from '../components/product/ProductCard';
import Navbar from '../components/layout/Navbar';

const SAMPLE_IMAGES = [
  { id: 1, image_url: 'https://example.com/ring-front.jpg', alt_text: 'Front view' },
  { id: 2, image_url: 'https://example.com/ring-side.jpg', alt_text: 'Side view' },
  { id: 3, image_url: 'https://example.com/ring-detail.jpg', alt_text: 'Detail view' },
];

describe('AURELIA & CO. 360° Product Gallery & Luxury Animations', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('cycles through all 3 gallery images automatically and maintains original framing without distortion', () => {
    render(<ProductGallery images={SAMPLE_IMAGES} productName="Aurelia Dome Ring" />);

    expect(screen.getByTestId('gallery-showcase-badge')).toHaveTextContent('360° Showcase');
    const mainImg = screen.getByTestId('gallery-main-image');
    expect(mainImg.getAttribute('src')).toBe('https://example.com/ring-front.jpg');
    expect(mainImg.style.objectFit).toBe('contain');
    expect(mainImg.className).toContain('gallery-showcase-ambient');

    act(() => {
      vi.advanceTimersByTime(3400);
    });
    expect(screen.getByTestId('gallery-main-image').getAttribute('src')).toBe('https://example.com/ring-side.jpg');

    act(() => {
      vi.advanceTimersByTime(3400);
    });
    expect(screen.getByTestId('gallery-main-image').getAttribute('src')).toBe('https://example.com/ring-detail.jpg');

    act(() => {
      vi.advanceTimersByTime(3400);
    });
    expect(screen.getByTestId('gallery-main-image').getAttribute('src')).toBe('https://example.com/ring-front.jpg');
  });

  it('pauses automatic rotation on desktop hover and resumes cleanly on mouse leave', () => {
    render(<ProductGallery images={SAMPLE_IMAGES} productName="Aurelia Dome Ring" />);

    const stage = screen.getByTestId('gallery-stage');
    fireEvent.mouseEnter(stage);
    expect(screen.getByTestId('gallery-showcase-badge')).toHaveTextContent('Paused · Zoom');

    act(() => {
      vi.advanceTimersByTime(6800);
    });
    expect(screen.getByTestId('gallery-main-image').getAttribute('src')).toBe('https://example.com/ring-front.jpg');

    fireEvent.mouseLeave(stage);
    expect(screen.getByTestId('gallery-showcase-badge')).toHaveTextContent('360° Showcase');

    act(() => {
      vi.advanceTimersByTime(3400);
    });
    expect(screen.getByTestId('gallery-main-image').getAttribute('src')).toBe('https://example.com/ring-side.jpg');
  });

  it('supports manual prev/next controls, thumbnail click, mobile touch swipe, and resumes auto-rotation', () => {
    render(<ProductGallery images={SAMPLE_IMAGES} productName="Aurelia Dome Ring" />);

    fireEvent.click(screen.getByTestId('gallery-thumb-2'));
    expect(screen.getByTestId('gallery-main-image').getAttribute('src')).toBe('https://example.com/ring-detail.jpg');

    fireEvent.click(screen.getByTestId('gallery-prev-btn'));
    expect(screen.getByTestId('gallery-main-image').getAttribute('src')).toBe('https://example.com/ring-side.jpg');

    fireEvent.click(screen.getByTestId('gallery-next-btn'));
    expect(screen.getByTestId('gallery-main-image').getAttribute('src')).toBe('https://example.com/ring-detail.jpg');

    const stage = screen.getByTestId('gallery-stage');
    fireEvent.touchStart(stage, { touches: [{ clientX: 250 }] });
    fireEvent.touchEnd(stage, { changedTouches: [{ clientX: 120 }] });
    expect(screen.getByTestId('gallery-main-image').getAttribute('src')).toBe('https://example.com/ring-front.jpg');

    act(() => {
      vi.advanceTimersByTime(3400);
    });
    expect(screen.getByTestId('gallery-main-image').getAttribute('src')).toBe('https://example.com/ring-side.jpg');
  });

  it('uses Studio View subtle float fallback when product has only one image', () => {
    render(<ProductGallery images={[SAMPLE_IMAGES[0]]} productName="Minimal Stud" />);

    expect(screen.getByTestId('gallery-single-badge')).toHaveTextContent('Studio View');
    expect(screen.queryByTestId('gallery-prev-btn')).not.toBeInTheDocument();
    expect(screen.queryByTestId('gallery-thumb-0')).not.toBeInTheDocument();
    expect(screen.getByTestId('gallery-main-image').className).toContain('gallery-showcase-ambient');
  });

  it('respects prefers-reduced-motion by disabling auto-rotation and ambient float while keeping manual controls working', () => {
    const origMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));

    try {
      render(<ProductGallery images={SAMPLE_IMAGES} productName="Aurelia Dome Ring" />);

      expect(screen.getByTestId('gallery-showcase-badge')).toHaveTextContent('Gallery');
      expect(screen.getByTestId('gallery-main-image').className).not.toContain('gallery-showcase-ambient');

      act(() => {
        vi.advanceTimersByTime(6800);
      });
      expect(screen.getByTestId('gallery-main-image').getAttribute('src')).toBe('https://example.com/ring-front.jpg');

      fireEvent.click(screen.getByTestId('gallery-next-btn'));
      expect(screen.getByTestId('gallery-main-image').getAttribute('src')).toBe('https://example.com/ring-side.jpg');
    } finally {
      window.matchMedia = origMatchMedia;
    }
  });

  it('renders ProductCard dual-image crossfade and opens MegaMenu smoothly on Navbar hover', () => {
    const { container } = render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/']}>
          <Navbar />
          <ProductCard
            product={{
              id: 7,
              name: 'Champagne Necklace',
              slug: 'champagne-necklace',
              category_name: 'Necklaces',
              price: 8900,
              sale_price: 7600,
              stock_quantity: 9,
              images: SAMPLE_IMAGES,
            }}
          />
        </MemoryRouter>
      </Provider>
    );

    const card = container.querySelector('article.editorial-card');
    expect(card).toBeInTheDocument();
    expect(card.style.height).toBe('100%');
    expect(container.querySelectorAll('article.editorial-card img').length).toBe(2);

    const jewelleryLink = screen.getByRole('link', { name: 'Jewellery' });
    fireEvent.mouseEnter(jewelleryLink);
    expect(screen.getByText('Jewellery Directory')).toBeInTheDocument();
  });
});
