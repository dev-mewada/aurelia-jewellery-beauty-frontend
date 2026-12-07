import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { adminApi } from '../../services/adminApi';
import { pushToast } from '../../redux/slices/uiSlice';
import SeoHead from '../../components/common/SeoHead';

const INITIAL_STATE = {
  name: '',
  slug: '',
  sku: '',
  shortDescription: '',
  description: '',
  categoryId: '',
  subcategoryId: '',
  brand: 'AURELIA & CO.',
  price: '',
  salePrice: '',
  stockQuantity: 10,
  color: '',
  size: '',
  material: '',
  weight: '',
  skinType: '',
  ingredients: '',
  usageInstructions: '',
  tagsText: '',
  imageUrlsText: '',
  isFeatured: false,
  isBestSeller: false,
  isNewArrival: true,
  isActive: true,
  seoTitle: '',
  seoDescription: '',
};

export default function AdminProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(INITIAL_STATE);
  const [variants, setVariants] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi.getCategories().then(setCategories).catch(() => {});
    if (isEdit) {
      adminApi.getProductById(id).then((found) => {
        if (found) {
          setForm({
            name: found.name || '',
            slug: found.slug || '',
            sku: found.sku || '',
            shortDescription: found.short_description || '',
            description: found.description || '',
            categoryId: String(found.category_id || ''),
            subcategoryId: found.subcategory_id ? String(found.subcategory_id) : '',
            brand: found.brand || 'AURELIA & CO.',
            price: String(found.price || ''),
            salePrice: found.sale_price ? String(found.sale_price) : '',
            stockQuantity: found.stock_quantity ?? 0,
            color: found.color || '',
            size: found.size || '',
            material: found.material || '',
            weight: found.weight || '',
            skinType: found.skin_type || '',
            ingredients: found.ingredients || '',
            usageInstructions: found.usage_instructions || '',
            tagsText: Array.isArray(found.tags) ? found.tags.join(', ') : '',
            imageUrlsText: (found.images || []).map((i) => i.image_url).join('\n'),
            isFeatured: Boolean(found.is_featured),
            isBestSeller: Boolean(found.is_best_seller),
            isNewArrival: Boolean(found.is_new_arrival),
            isActive: Boolean(found.is_active),
            seoTitle: found.seo_title || '',
            seoDescription: found.seo_description || '',
          });
          setVariants(
            (found.variants || []).map((v) => ({
              sku: v.sku,
              variantName: v.variant_name,
              color: v.color || '',
              size: v.size || '',
              price: v.price ?? '',
              stockQuantity: v.stock_quantity ?? 0,
            }))
          );
        }
      }).catch(() => {});
    }
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const images = form.imageUrlsText
        .split(/\r?\n/)
        .map((url) => url.trim())
        .filter(Boolean)
        .map((imageUrl, idx) => ({
          imageUrl,
          altText: form.name,
          isPrimary: idx === 0,
          sortOrder: idx,
        }));

      const payload = {
        name: form.name,
        slug: form.slug || undefined,
        sku: form.sku,
        shortDescription: form.shortDescription || null,
        description: form.description,
        categoryId: Number(form.categoryId),
        subcategoryId: form.subcategoryId ? Number(form.subcategoryId) : null,
        brand: form.brand,
        price: Number(form.price),
        salePrice: form.salePrice ? Number(form.salePrice) : null,
        stockQuantity: Number(form.stockQuantity),
        color: form.color || null,
        size: form.size || null,
        material: form.material || null,
        weight: form.weight || null,
        skinType: form.skinType || null,
        ingredients: form.ingredients || null,
        usageInstructions: form.usageInstructions || null,
        tags: form.tagsText.split(',').map((t) => t.trim()).filter(Boolean),
        isFeatured: form.isFeatured,
        isBestSeller: form.isBestSeller,
        isNewArrival: form.isNewArrival,
        isActive: form.isActive,
        seoTitle: form.seoTitle || null,
        seoDescription: form.seoDescription || null,
        images,
        variants: variants.map((v) => ({
          sku: v.sku,
          variantName: v.variantName,
          color: v.color || null,
          size: v.size || null,
          price: v.price ? Number(v.price) : null,
          stockQuantity: Number(v.stockQuantity || 0),
        })),
      };

      if (isEdit) {
        await adminApi.updateProduct(id, payload);
        dispatch(pushToast({ severity: 'success', message: 'Product updated.' }));
      } else {
        await adminApi.createProduct(payload);
        dispatch(pushToast({ severity: 'success', message: 'Product published to catalogue.' }));
      }
      navigate('/admin/products');
    } catch (err) {
      dispatch(pushToast({ severity: 'error', message: err.message }));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <SeoHead title={isEdit ? 'Edit Product' : 'Add Product'} />
      <div style={{ maxWidth: 920 }}>
        <h1 className="section-heading" style={{ marginBottom: '1.5rem' }}>
          {isEdit ? 'Edit Product' : 'Publish New Product'}
        </h1>
        <form onSubmit={handleSubmit} style={{ background: '#FFFFFF', border: '1px solid #E5DCCD', padding: '2rem', display: 'grid', gap: '1.25rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>Product Name *</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={{ width: '100%', padding: '0.6rem', border: '1px solid #E5DCCD' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>SKU *</label>
              <input required value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} style={{ width: '100%', padding: '0.6rem', border: '1px solid #E5DCCD' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>Slug (auto if blank)</label>
              <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} style={{ width: '100%', padding: '0.6rem', border: '1px solid #E5DCCD' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>Category *</label>
              <select required value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} style={{ width: '100%', padding: '0.6rem', border: '1px solid #E5DCCD', background: '#F5EFE6' }}>
                <option value="">Select Category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.department.toUpperCase()} — {c.name}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>Subcategory</label>
              <select value={form.subcategoryId} onChange={(e) => setForm({ ...form, subcategoryId: e.target.value })} style={{ width: '100%', padding: '0.6rem', border: '1px solid #E5DCCD', background: '#F5EFE6' }}>
                <option value="">None</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>Brand</label>
              <input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} style={{ width: '100%', padding: '0.6rem', border: '1px solid #E5DCCD' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>Price (₹) *</label>
              <input required type="number" step="0.01" min="1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} style={{ width: '100%', padding: '0.6rem', border: '1px solid #E5DCCD' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>Sale Price (₹)</label>
              <input type="number" step="0.01" min="1" value={form.salePrice} onChange={(e) => setForm({ ...form, salePrice: e.target.value })} style={{ width: '100%', padding: '0.6rem', border: '1px solid #E5DCCD' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>Stock Quantity *</label>
              <input required type="number" min="0" value={form.stockQuantity} onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })} style={{ width: '100%', padding: '0.6rem', border: '1px solid #E5DCCD' }} />
            </div>
          </div>

          <input placeholder="Short editorial summary" value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} style={{ padding: '0.65rem', border: '1px solid #E5DCCD' }} />
          <textarea required minLength={10} rows={4} placeholder="Full product description *" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} style={{ padding: '0.65rem', border: '1px solid #E5DCCD' }} />

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
            <input placeholder="Material (e.g. 18k Gold Vermeil)" value={form.material} onChange={(e) => setForm({ ...form, material: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
            <input placeholder="Color / Finish" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
            <input placeholder="Size / Volume" value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
            <input placeholder="Weight" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
            <input placeholder="Skin Type (Skincare)" value={form.skinType} onChange={(e) => setForm({ ...form, skinType: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
            <input placeholder="Tags (comma separated)" value={form.tagsText} onChange={(e) => setForm({ ...form, tagsText: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
          </div>

          <textarea rows={2} placeholder="Ingredients (for Beauty & Skincare)" value={form.ingredients} onChange={(e) => setForm({ ...form, ingredients: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
          <textarea rows={2} placeholder="Usage Instructions" value={form.usageInstructions} onChange={(e) => setForm({ ...form, usageInstructions: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
          <textarea rows={3} placeholder="Product Image URLs (one verified HTTPS URL per line)" value={form.imageUrlsText} onChange={(e) => setForm({ ...form, imageUrlsText: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />

          <div style={{ border: '1px solid #E5DCCD', padding: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <strong>Product Variants</strong>
              <button
                type="button"
                className="btn-luxury btn-luxury-outline"
                style={{ padding: '0.35rem 0.75rem', fontSize: '0.72rem' }}
                onClick={() => setVariants([...variants, { sku: '', variantName: '', color: '', size: '', price: '', stockQuantity: 5 }])}
              >
                + Add Variant
              </button>
            </div>
            {variants.map((v, idx) => (
              <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr auto', gap: 8, marginTop: 8 }}>
                <input required placeholder="Variant SKU" value={v.sku} onChange={(e) => { const n = [...variants]; n[idx].sku = e.target.value; setVariants(n); }} style={{ padding: '0.45rem', border: '1px solid #E5DCCD' }} />
                <input required placeholder="Label (e.g. Rose Gold / 50ml)" value={v.variantName} onChange={(e) => { const n = [...variants]; n[idx].variantName = e.target.value; setVariants(n); }} style={{ padding: '0.45rem', border: '1px solid #E5DCCD' }} />
                <input type="number" placeholder="Price override" value={v.price} onChange={(e) => { const n = [...variants]; n[idx].price = e.target.value; setVariants(n); }} style={{ padding: '0.45rem', border: '1px solid #E5DCCD' }} />
                <input type="number" placeholder="Stock" value={v.stockQuantity} onChange={(e) => { const n = [...variants]; n[idx].stockQuantity = e.target.value; setVariants(n); }} style={{ padding: '0.45rem', border: '1px solid #E5DCCD' }} />
                <button type="button" onClick={() => setVariants(variants.filter((_, i) => i !== idx))} style={{ background: 'none', border: 'none', color: '#9B2C2C', cursor: 'pointer' }}>Remove</button>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}><input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} /> Featured</label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}><input type="checkbox" checked={form.isBestSeller} onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })} /> Best Seller</label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}><input type="checkbox" checked={form.isNewArrival} onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })} /> New Arrival</label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Active</label>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <input placeholder="SEO Title" value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
            <input placeholder="SEO Description" value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #E5DCCD' }} />
          </div>

          <div>
            <button type="submit" className="btn-luxury" disabled={saving}>
              {saving ? 'Saving...' : isEdit ? 'Update Product' : 'Publish Product'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
