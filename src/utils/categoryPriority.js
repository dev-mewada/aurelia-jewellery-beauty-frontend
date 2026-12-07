export const DEPARTMENT_PRIORITY_ORDER = {
  jewellery: 0,
  accessories: 1,
  beauty: 2,
};

export function getDepartmentPriority(department) {
  const key = String(department || '').trim().toLowerCase();
  if (Object.prototype.hasOwnProperty.call(DEPARTMENT_PRIORITY_ORDER, key)) {
    return DEPARTMENT_PRIORITY_ORDER[key];
  }
  return 99;
}

export function sortCategoriesByPriority(categories = []) {
  if (!Array.isArray(categories)) return [];
  return [...categories].sort((a, b) => {
    const prioDiff = getDepartmentPriority(a?.department) - getDepartmentPriority(b?.department);
    if (prioDiff !== 0) return prioDiff;
    const orderDiff = Number(a?.display_order ?? 0) - Number(b?.display_order ?? 0);
    if (orderDiff !== 0) return orderDiff;
    return String(a?.name || '').localeCompare(String(b?.name || ''));
  });
}

function resolveEffectivePrice(product) {
  const sale =
    product?.sale_price !== null && product?.sale_price !== undefined
      ? Number(product.sale_price)
      : null;
  const base = Number(product?.price || 0);
  return sale !== null && sale < base ? sale : base;
}

export function compareProductsWithinDepartment(a, b, sortKey = 'newest') {
  if (sortKey === 'price_asc') {
    const diff = resolveEffectivePrice(a) - resolveEffectivePrice(b);
    if (diff !== 0) return diff;
  } else if (sortKey === 'price_desc') {
    const diff = resolveEffectivePrice(b) - resolveEffectivePrice(a);
    if (diff !== 0) return diff;
  } else if (sortKey === 'rating_desc') {
    const rDiff = Number(b?.rating_avg || 0) - Number(a?.rating_avg || 0);
    if (rDiff !== 0) return rDiff;
  } else if (sortKey === 'popular') {
    const bestDiff = Number(Boolean(b?.is_best_seller)) - Number(Boolean(a?.is_best_seller));
    if (bestDiff !== 0) return bestDiff;
    const viewDiff = Number(b?.view_count || 0) - Number(a?.view_count || 0);
    if (viewDiff !== 0) return viewDiff;
  }
  // Preserve incoming API ordering (or newest fallback) inside each department
  return 0;
}

export function sortProductsByDepartmentPriority(products = [], sortKey = 'newest') {
  if (!Array.isArray(products)) return [];
  return products
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      const deptDiff =
        getDepartmentPriority(a.item?.department) - getDepartmentPriority(b.item?.department);
      if (deptDiff !== 0) return deptDiff;
      const sortDiff = compareProductsWithinDepartment(a.item, b.item, sortKey);
      if (sortDiff !== 0) return sortDiff;
      return a.index - b.index;
    })
    .map((entry) => entry.item);
}
