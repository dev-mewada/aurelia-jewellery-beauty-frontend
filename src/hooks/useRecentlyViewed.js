const STORAGE_KEY = 'aurelia_recently_viewed_ids';

export function getRecentlyViewedIds() {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(Number).filter(Boolean) : [];
  } catch {
    return [];
  }
}

export function recordRecentlyViewed(productId) {
  try {
    const id = Number(productId);
    if (!id) return;
    const current = getRecentlyViewedIds().filter((item) => item !== id);
    const next = [id, ...current].slice(0, 10);
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota issues
  }
}
