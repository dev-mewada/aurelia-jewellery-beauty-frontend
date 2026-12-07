import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Dialog, DialogContent, IconButton } from '@mui/material';
import { X, Sparkles } from 'lucide-react';
import { aiApi } from '../../services/aiApi';
import { setBeautyFinderOpen } from '../../redux/slices/uiSlice';
import { formatCurrency, getEffectivePrice } from '../../utils/formatters';

export default function BeautyFinderModal() {
  const dispatch = useDispatch();
  const open = useSelector((s) => s.ui.beautyFinderOpen);

  const [form, setForm] = useState({
    skinType: 'all',
    concern: 'hydration and glow',
    preferredCategory: 'any',
    maxBudget: '',
    fragranceFree: false,
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const close = () => dispatch(setBeautyFinderOpen(false));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await aiApi.beautyFinder({
        ...form,
        maxBudget: form.maxBudget ? Number(form.maxBudget) : undefined,
      });
      setResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={close} maxWidth="md" fullWidth>
      <DialogContent sx={{ p: 3, bgcolor: '#FFFFFF', position: 'relative' }}>
        <IconButton aria-label="Close Beauty Finder" onClick={close} sx={{ position: 'absolute', right: 12, top: 12 }}>
          <X size={20} />
        </IconButton>

        <p className="eyebrow">AI Beauty Ritual Finder</p>
        <h2 className="font-display" style={{ fontSize: '2rem', margin: '0.25rem 0 0.75rem' }}>
          Discover Formulations for Your Ritual
        </h2>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>Skin Type</label>
            <select
              value={form.skinType}
              onChange={(e) => setForm({ ...form, skinType: e.target.value })}
              style={{ width: '100%', padding: '0.55rem', border: '1px solid #E5DCCD', background: '#F5EFE6' }}
            >
              <option value="all">All Skin Types</option>
              <option value="dry">Dry</option>
              <option value="oily">Oily</option>
              <option value="combination">Combination</option>
              <option value="sensitive">Sensitive</option>
              <option value="normal">Normal</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>Preferred Category</label>
            <select
              value={form.preferredCategory}
              onChange={(e) => setForm({ ...form, preferredCategory: e.target.value })}
              style={{ width: '100%', padding: '0.55rem', border: '1px solid #E5DCCD', background: '#F5EFE6' }}
            >
              <option value="any">Any Beauty / Skincare</option>
              <option value="face-wash">Face Wash</option>
              <option value="moisturizers">Moisturizers</option>
              <option value="face-cream">Face Cream</option>
              <option value="serums">Serums</option>
              <option value="sunscreen">Sunscreen</option>
              <option value="makeup">Makeup</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>Primary Goal</label>
            <input
              type="text"
              required
              value={form.concern}
              onChange={(e) => setForm({ ...form, concern: e.target.value })}
              placeholder="e.g. hydration, brightening, SPF"
              style={{ width: '100%', padding: '0.55rem', border: '1px solid #E5DCCD' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>Max Budget (₹)</label>
            <input
              type="number"
              min="100"
              value={form.maxBudget}
              onChange={(e) => setForm({ ...form, maxBudget: e.target.value })}
              placeholder="Optional"
              style={{ width: '100%', padding: '0.55rem', border: '1px solid #E5DCCD' }}
            />
          </div>

          <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.86rem' }}>
              <input
                type="checkbox"
                checked={form.fragranceFree}
                onChange={(e) => setForm({ ...form, fragranceFree: e.target.checked })}
              />
              Prefer gentle / fragrance-free formulations
            </label>
            <button type="submit" className="btn-luxury btn-luxury-gold" disabled={loading}>
              <Sparkles size={15} /> {loading ? 'Curating...' : 'Find My Ritual'}
            </button>
          </div>
        </form>

        {error && <p style={{ color: '#9B2C2C' }}>{error}</p>}

        {result && (
          <div style={{ borderTop: '1px solid #E5DCCD', paddingTop: '1rem' }}>
            <p style={{ fontSize: '0.76rem', color: '#49372F', background: '#F5EFE6', padding: '0.6rem 0.8rem', marginBottom: '0.9rem' }}>
              {result.disclaimer}
            </p>
            <p style={{ fontSize: '0.92rem', lineHeight: 1.6, marginBottom: '1rem' }}>{result.summary}</p>
            {result.recommendations?.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 220px), 1fr))', gap: '1rem' }}>
                {result.recommendations.map((p) => (
                  <Link
                    key={p.id}
                    to={`/product/${p.slug}`}
                    onClick={close}
                    style={{ border: '1px solid #E5DCCD', padding: '0.85rem', display: 'block' }}
                  >
                    <div style={{ fontWeight: 600 }}>{p.name}</div>
                    <div style={{ fontSize: '0.84rem', color: '#49372F', marginBlock: 4 }}>
                      {formatCurrency(getEffectivePrice(p))}
                    </div>
                    {p.ingredients && (
                      <div style={{ fontSize: '0.75rem', color: '#49372F', marginTop: 4 }}>
                        <strong>Ingredients:</strong> {p.ingredients.slice(0, 90)}
                      </div>
                    )}
                  </Link>
                ))}
              </div>
            ) : (
              <p style={{ color: '#49372F' }}>
                No matching beauty products are currently published in the catalogue. Add beauty products via Admin to enable tailored matches.
              </p>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
