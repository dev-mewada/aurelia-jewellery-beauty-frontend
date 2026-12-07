const DUPLICATE_WINDOW_MS = 2500;

export function normalizeVoiceCommand(text) {
  return String(text || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

export function isDuplicateVoiceCommand(text, lastEntry) {
  const normalized = normalizeVoiceCommand(text);
  if (!normalized || !lastEntry) return false;
  return (
    lastEntry.normalized === normalized &&
    Date.now() - lastEntry.timestamp < DUPLICATE_WINDOW_MS
  );
}

export function createVoiceRequestId(prefix = 'vreq') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function formatEffectiveInr(product) {
  const sale = product?.sale_price !== null && product?.sale_price !== undefined ? Number(product.sale_price) : null;
  const price = Number(product?.price || 0);
  const val = sale !== null && sale < price ? sale : price;
  return `₹${val.toLocaleString('en-IN')}`;
}
