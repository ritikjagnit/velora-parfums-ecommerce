import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, X, Upload } from 'lucide-react';
import { adminApi, productApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatINR } from '../../utils/format';

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [uploading, setUploading] = useState(false);
  const { showToast } = useToast();

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const preset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
    if (!cloudName || !preset || cloudName === 'your_cloud_name') {
      showToast('Set VITE_CLOUDINARY_CLOUD_NAME & VITE_CLOUDINARY_UPLOAD_PRESET in velora-frontend/.env', 'error');
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('upload_preset', preset);
      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (data.secure_url) {
        setForm((prev) => ({ ...prev, imageUrl: data.secure_url }));
        showToast('Image uploaded to Cloudinary');
      } else {
        throw new Error('Upload failed');
      }
    } catch {
      showToast('Cloudinary upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const [form, setForm] = useState({
    categoryId: '',
    name: '',
    slug: '',
    shortTagline: '',
    description: '',
    price: '',
    discountedPrice: '',
    stockQuantity: 50,
    packSize: 'Pack of 10',
    imageUrl: '',
    isActive: true,
    isFeatured: false,
  });

  const loadData = () => {
    Promise.all([productApi.getAll({ size: 50 }), productApi.getCategories()]).then(([pRes, cRes]) => {
      setProducts(pRes.data?.content || []);
      setCategories(cRes.data || []);
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  const openNew = () => {
    setEditing(null);
    setForm({
      categoryId: categories[0]?.id || '',
      name: '',
      slug: '',
      shortTagline: '',
      description: '',
      price: '',
      discountedPrice: '',
      stockQuantity: 50,
      packSize: 'Pack of 10',
      imageUrl: '',
      isActive: true,
      isFeatured: false,
    });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      categoryId: p.categoryId,
      name: p.name,
      slug: p.slug,
      shortTagline: p.shortTagline || '',
      description: p.description,
      price: p.price,
      discountedPrice: p.discountedPrice || '',
      stockQuantity: p.stockQuantity,
      packSize: p.packSize,
      imageUrl: p.images?.[0]?.imageUrl || '',
      isActive: p.isActive,
      isFeatured: p.isFeatured,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      categoryId: Number(form.categoryId),
      price: Number(form.price),
      discountedPrice: form.discountedPrice ? Number(form.discountedPrice) : null,
      stockQuantity: Number(form.stockQuantity),
      imageUrls: form.imageUrl ? [form.imageUrl] : [],
      variantsJson: JSON.stringify([form.packSize]),
    };

    try {
      if (editing) {
        await adminApi.updateProduct(editing.id, payload);
        showToast('Product updated');
      } else {
        await adminApi.createProduct(payload);
        showToast('Product created');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save product', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await adminApi.deleteProduct(id);
      showToast('Product deactivated');
      loadData();
    } catch {
      showToast('Failed to remove product', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-editorial text-4xl">Products</h1>
          <p className="text-sm text-charcoal-muted">Manage catalog, pricing, discounts, and inventory.</p>
        </div>
        <button
          onClick={openNew}
          className="px-5 py-2.5 rounded-full bg-burgundy text-ivory text-xs uppercase tracking-widest flex items-center gap-2 hover:bg-burgundy-deep"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-charcoal/10 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase text-charcoal-muted border-b border-charcoal/10 bg-ivory-soft">
            <tr>
              <th className="px-5 py-3.5">Product</th>
              <th className="px-5 py-3.5">Category</th>
              <th className="px-5 py-3.5">Price</th>
              <th className="px-5 py-3.5">Stock</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal/10">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="px-5 py-3.5 font-medium">{p.name}</td>
                <td className="px-5 py-3.5 text-charcoal-muted">{p.categoryName}</td>
                <td className="px-5 py-3.5 tabular-nums">
                  {formatINR(p.discountedPrice || p.price)}
                </td>
                <td className="px-5 py-3.5 tabular-nums">{p.stockQuantity}</td>
                <td className="px-5 py-3.5 text-right space-x-2">
                  <button onClick={() => openEdit(p)} className="p-1.5 text-charcoal-muted hover:text-burgundy">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(p.id)} className="p-1.5 text-charcoal-muted hover:text-burgundy">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-charcoal/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-3xl p-7 max-w-xl w-full max-h-[90vh] overflow-y-auto space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-2xl">{editing ? 'Edit Product' : 'Add Product'}</h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input
                required
                placeholder="Product Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="bg-ivory border border-charcoal/15 rounded-xl px-3.5 py-2.5 text-sm"
              />
              <input
                required
                placeholder="Slug (e.g. velora-silk-003)"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="bg-ivory border border-charcoal/15 rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <select
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              className="w-full bg-ivory border border-charcoal/15 rounded-xl px-3.5 py-2.5 text-sm"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>

            <input
              placeholder="Short Tagline"
              value={form.shortTagline}
              onChange={(e) => setForm({ ...form, shortTagline: e.target.value })}
              className="w-full bg-ivory border border-charcoal/15 rounded-xl px-3.5 py-2.5 text-sm"
            />

            <textarea
              required
              rows={3}
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full bg-ivory border border-charcoal/15 rounded-xl px-3.5 py-2.5 text-sm"
            />

            <div className="grid grid-cols-3 gap-3">
              <input
                required
                type="number"
                placeholder="Price (INR)"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="bg-ivory border border-charcoal/15 rounded-xl px-3.5 py-2.5 text-sm"
              />
              <input
                type="number"
                placeholder="Discount Price"
                value={form.discountedPrice}
                onChange={(e) => setForm({ ...form, discountedPrice: e.target.value })}
                className="bg-ivory border border-charcoal/15 rounded-xl px-3.5 py-2.5 text-sm"
              />
              <input
                required
                type="number"
                placeholder="Stock"
                value={form.stockQuantity}
                onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })}
                className="bg-ivory border border-charcoal/15 rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input
                required
                placeholder="Pack Size / Volume (e.g. 50ml)"
                value={form.packSize}
                onChange={(e) => setForm({ ...form, packSize: e.target.value })}
                className="bg-ivory border border-charcoal/15 rounded-xl px-3.5 py-2.5 text-sm"
              />
              <div className="flex gap-2">
                <input
                  placeholder="Image URL"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  className="flex-1 min-w-0 bg-ivory border border-charcoal/15 rounded-xl px-3.5 py-2.5 text-sm"
                />
                <label className="px-3 py-2.5 rounded-xl border border-charcoal/15 bg-ivory-soft text-xs flex items-center gap-1.5 cursor-pointer hover:border-burgundy shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploading ? '...' : 'Upload'}</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>
            </div>

            <div className="flex gap-6 text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
                Active
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} />
                Featured
              </label>
            </div>

            <button type="submit" className="w-full py-3 rounded-full bg-burgundy text-ivory text-xs uppercase tracking-widest">
              Save Product
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
