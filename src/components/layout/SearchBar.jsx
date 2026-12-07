import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Search, Camera, X } from 'lucide-react';
import { useDebounce } from '../../hooks/useDebounce';
import { catalogApi } from '../../services/catalogApi';
import { setVisualSearchOpen } from '../../redux/slices/uiSlice';
import { formatCurrency, createEditorialSvgPlaceholder } from '../../utils/formatters';

export default function SearchBar({ onNavigate }) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const debounced = useDebounce(query, 280);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const wrapperRef = useRef(null);

  useEffect(() => {
    let active = true;
    if (debounced.trim().length < 2) {
      setSuggestions([]);
      return undefined;
    }
    catalogApi
      .getSuggestions(debounced.trim())
      .then((list) => {
        if (active) setSuggestions(list || []);
      })
      .catch(() => {
        if (active) setSuggestions([]);
      });
    return () => {
      active = false;
    };
  }, [debounced]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const submitSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setOpen(false);
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    if (onNavigate) onNavigate();
  };

  return (
    <div ref={wrapperRef} style={{ position: 'relative', width: '100%', maxWidth: 340 }}>
      <form
        onSubmit={submitSearch}
        style={{
          display: 'flex',
          alignItems: 'center',
          background: '#F5EFE6',
          border: '1px solid #E5DCCD',
          borderRadius: 2,
          padding: '0.38rem 0.6rem',
          gap: 6,
        }}
      >
        <Search size={16} color="#49372F" />
        <input
          type="search"
          aria-label="Search jewellery, skincare, and accessories"
          placeholder="Search rings, serums, watches..."
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          style={{
            border: 'none',
            outline: 'none',
            background: 'transparent',
            width: '100%',
            fontSize: '0.84rem',
            color: '#202020',
          }}
        />
        {query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setQuery('');
              setSuggestions([]);
            }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}
          >
            <X size={14} color="#49372F" />
          </button>
        )}
        <button
          type="button"
          title="AI Visual Search"
          aria-label="Open AI Visual Search"
          onClick={() => dispatch(setVisualSearchOpen(true))}
          style={{
            background: 'none',
            border: 'none',
            borderLeft: '1px solid #E5DCCD',
            paddingLeft: 8,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            color: '#49372F',
          }}
        >
          <Camera size={16} />
        </button>
      </form>

      {open && suggestions.length > 0 && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            left: 0,
            right: 0,
            background: '#FFFFFF',
            border: '1px solid #E5DCCD',
            boxShadow: '0 18px 40px rgba(32,32,32,0.12)',
            zIndex: 1200,
          }}
        >
          {suggestions.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setOpen(false);
                navigate(`/product/${item.slug}`);
                if (onNavigate) onNavigate();
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '0.6rem 0.75rem',
                background: 'none',
                border: 'none',
                borderBottom: '1px solid #F5EFE6',
                textAlign: 'left',
                cursor: 'pointer',
              }}
            >
              <img
                src={item.primary_image || createEditorialSvgPlaceholder(item.name, item.category_name)}
                alt={item.name}
                style={{ width: 40, height: 48, objectFit: 'cover', flexShrink: 0 }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '0.84rem', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {item.name}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#49372F' }}>{item.category_name}</div>
              </div>
              <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                {formatCurrency(item.sale_price || item.price)}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
