import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Dialog, DialogContent, IconButton } from '@mui/material';
import { X, Upload, Camera } from 'lucide-react';
import { aiApi } from '../../services/aiApi';
import { setVisualSearchOpen } from '../../redux/slices/uiSlice';
import { formatCurrency, getEffectivePrice, getProductImage } from '../../utils/formatters';

export default function VisualSearchModal() {
  const dispatch = useDispatch();
  const open = useSelector((s) => s.ui.visualSearchOpen);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const close = () => {
    dispatch(setVisualSearchOpen(false));
  };

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    setError('');
    setResult(null);
    if (!selected) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(selected.type)) {
      setError('Please upload a JPEG, PNG, or WebP image.');
      return;
    }
    if (selected.size > 4 * 1024 * 1024) {
      setError('Image must be 4MB or smaller.');
      return;
    }
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const handleSearch = async () => {
    if (!file) return;
    setLoading(true);
    setError('');
    try {
      const data = await aiApi.visualSearch(file);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={close} maxWidth="md" fullWidth>
      <DialogContent sx={{ p: 3, bgcolor: '#FFFFFF', position: 'relative' }}>
        <IconButton aria-label="Close Visual Search" onClick={close} sx={{ position: 'absolute', right: 12, top: 12 }}>
          <X size={20} />
        </IconButton>

        <p className="eyebrow">AI Visual Discovery</p>
        <h2 className="font-display" style={{ fontSize: '2rem', margin: '0.25rem 0 0.75rem' }}>
          Search by Reference Image
        </h2>
        <p style={{ color: '#49372F', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
          Upload an inspiration photo (JPEG, PNG, or WebP, max 4MB) to match against real pieces in our catalogue.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '0.75rem 1.25rem',
              border: '1px dashed #C6A46A',
              background: '#F5EFE6',
              cursor: 'pointer',
              fontSize: '0.86rem',
            }}
          >
            <Upload size={16} /> Choose Reference Image
            <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={handleFileChange} />
          </label>
          <button
            type="button"
            className="btn-luxury"
            disabled={!file || loading}
            onClick={handleSearch}
          >
            <Camera size={15} /> {loading ? 'Analyzing...' : 'Find Matches'}
          </button>
        </div>

        {preview && (
          <img
            src={preview}
            alt="Reference preview"
            style={{ marginTop: 16, maxHeight: 180, objectFit: 'contain', border: '1px solid #E5DCCD' }}
          />
        )}

        {error && (
          <div style={{ marginTop: 14, color: '#9B2C2C', fontSize: '0.88rem' }}>{error}</div>
        )}

        {result && (
          <div style={{ marginTop: '1.5rem', borderTop: '1px solid #E5DCCD', paddingTop: '1.25rem' }}>
            {!result.configured ? (
              <p style={{ color: '#49372F', background: '#F5EFE6', padding: '1rem', border: '1px solid #E5DCCD' }}>
                {result.message}
              </p>
            ) : result.matches?.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 190px), 1fr))', gap: '1rem' }}>
                {result.matches.map(({ product, explanation }) => (
                  <Link
                    key={product.id}
                    to={`/product/${product.slug}`}
                    onClick={close}
                    style={{ border: '1px solid #E5DCCD', padding: '0.75rem', display: 'block' }}
                  >
                    <img
                      src={getProductImage(product)}
                      alt={product.name}
                      style={{ width: '100%', aspectRatio: '4 / 5', objectFit: 'cover', marginBottom: 8 }}
                    />
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{product.name}</div>
                    <div style={{ fontSize: '0.82rem', color: '#49372F', marginBlock: 4 }}>
                      {formatCurrency(getEffectivePrice(product))}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#8D7770' }}>{explanation}</div>
                  </Link>
                ))}
              </div>
            ) : (
              <p style={{ color: '#49372F' }}>
                No active catalogue items matched the extracted visual attributes yet.
              </p>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
