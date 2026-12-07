import { BRAND_CONFIG } from '../theme/brand';

export function formatCurrency(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: BRAND_CONFIG.currencyCode,
    maximumFractionDigits: 2,
  }).format(num);
}

export function getEffectivePrice(product) {
  if (!product) return 0;
  const price = Number(product.price || 0);
  const sale = product.sale_price !== null && product.sale_price !== undefined ? Number(product.sale_price) : null;
  return sale !== null && sale < price ? sale : price;
}

export function getDiscountPercentage(price, salePrice) {
  const p = Number(price || 0);
  const s = salePrice !== null && salePrice !== undefined ? Number(salePrice) : null;
  if (!p || !s || s >= p) return 0;
  return Math.round(((p - s) / p) * 100);
}

export function createEditorialSvgPlaceholder(label = 'AURELIA & CO.', subtitle = 'Atelier') {
  const safeLabel = String(label).slice(0, 28).replace(/[<>&"]/g, '');
  const safeSub = String(subtitle).slice(0, 24).replace(/[<>&"]/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#F5EFE6"/>
        <stop offset="55%" stop-color="#EBE2D3"/>
        <stop offset="100%" stop-color="#D9B8B0"/>
      </linearGradient>
    </defs>
    <rect width="600" height="750" fill="url(#g)"/>
    <rect x="28" y="28" width="544" height="694" fill="none" stroke="#C6A46A" stroke-width="1.2"/>
    <circle cx="300" cy="310" r="88" fill="none" stroke="#C6A46A" stroke-width="1.5"/>
    <text x="300" y="318" text-anchor="middle" font-family="Georgia,serif" font-size="22" letter-spacing="4" fill="#202020">${safeSub}</text>
    <text x="300" y="455" text-anchor="middle" font-family="Georgia,serif" font-size="24" letter-spacing="3" fill="#49372F">${safeLabel}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function getProductImage(product) {
  if (product?.primary_image) return product.primary_image;
  if (Array.isArray(product?.images) && product.images.length > 0) {
    return product.images[0].image_url;
  }
  return createEditorialSvgPlaceholder(product?.name || 'AURELIA & CO.', product?.department || 'Atelier');
}

export function getSafeRedirectPath(rawPath, fallback = '/account') {
  if (typeof rawPath === 'string' && rawPath.startsWith('/') && !rawPath.startsWith('//')) {
    return rawPath;
  }
  return fallback;
}
