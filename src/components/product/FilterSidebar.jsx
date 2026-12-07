import { sortCategoriesByPriority } from '../../utils/categoryPriority';

export default function FilterSidebar({ filters, onChange, onReset, categories = [] }) {
  const orderedCategories = sortCategoriesByPriority(categories);
  return (
    <aside
      aria-label="Catalogue Filters"
      style={{
        background: '#FFFFFF',
        border: '1px solid #E5DCCD',
        padding: '1.35rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.1rem',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="eyebrow">Refine Selection</span>
        <button
          type="button"
          onClick={onReset}
          style={{
            background: 'none',
            border: 'none',
            color: '#49372F',
            textDecoration: 'underline',
            fontSize: '0.78rem',
            cursor: 'pointer',
          }}
        >
          Reset
        </button>
      </div>

      <div>
        <label htmlFor="filter-department" style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 6 }}>
          Department
        </label>
        <select
          id="filter-department"
          value={filters.department || ''}
          onChange={(e) => onChange({ department: e.target.value, page: 1 })}
          style={{ width: '100%', padding: '0.55rem', border: '1px solid #E5DCCD', background: '#F5EFE6' }}
        >
          <option value="">All Departments</option>
          <option value="jewellery">Jewellery</option>
          <option value="accessories">Accessories</option>
          <option value="beauty">Beauty &amp; Skincare</option>
        </select>
      </div>

      {orderedCategories.length > 0 && (
        <div>
          <label htmlFor="filter-category" style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 6 }}>
            Category
          </label>
          <select
            id="filter-category"
            value={filters.category || ''}
            onChange={(e) => onChange({ category: e.target.value, page: 1 })}
            style={{ width: '100%', padding: '0.55rem', border: '1px solid #E5DCCD', background: '#F5EFE6' }}
          >
            <option value="">All Categories</option>
            {orderedCategories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <div>
          <label htmlFor="filter-min-price" style={{ display: 'block', fontSize: '0.78rem', marginBottom: 4 }}>
            Min Price (₹)
          </label>
          <input
            id="filter-min-price"
            type="number"
            min="0"
            placeholder="0"
            value={filters.minPrice || ''}
            onChange={(e) => onChange({ minPrice: e.target.value, page: 1 })}
            style={{ width: '100%', padding: '0.5rem', border: '1px solid #E5DCCD' }}
          />
        </div>
        <div>
          <label htmlFor="filter-max-price" style={{ display: 'block', fontSize: '0.78rem', marginBottom: 4 }}>
            Max Price (₹)
          </label>
          <input
            id="filter-max-price"
            type="number"
            min="0"
            placeholder="Any"
            value={filters.maxPrice || ''}
            onChange={(e) => onChange({ maxPrice: e.target.value, page: 1 })}
            style={{ width: '100%', padding: '0.5rem', border: '1px solid #E5DCCD' }}
          />
        </div>
      </div>

      <div>
        <label htmlFor="filter-material" style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 6 }}>
          Material / Finish
        </label>
        <input
          id="filter-material"
          type="text"
          placeholder="e.g. Gold Vermeil, Sterling"
          value={filters.material || ''}
          onChange={(e) => onChange({ material: e.target.value, page: 1 })}
          style={{ width: '100%', padding: '0.52rem', border: '1px solid #E5DCCD' }}
        />
      </div>

      <div>
        <label htmlFor="filter-skin-type" style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 6 }}>
          Skin Type (Skincare)
        </label>
        <input
          id="filter-skin-type"
          type="text"
          placeholder="e.g. Sensitive, Dry, All"
          value={filters.skinType || ''}
          onChange={(e) => onChange({ skinType: e.target.value, page: 1 })}
          style={{ width: '100%', padding: '0.52rem', border: '1px solid #E5DCCD' }}
        />
      </div>

      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', cursor: 'pointer' }}>
        <input
          type="checkbox"
          checked={filters.inStock === 'true'}
          onChange={(e) => onChange({ inStock: e.target.checked ? 'true' : '', page: 1 })}
        />
        In Stock Only
      </label>
    </aside>
  );
}
