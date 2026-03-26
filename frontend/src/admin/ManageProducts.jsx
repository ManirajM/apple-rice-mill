import { useEffect, useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const VARIETIES = ['Basmati', 'Sona Masoori', 'Ponni', 'IR-64', 'Jasmine', 'Brown Rice', 'Raw Rice', 'Boiled Rice'];
const WEIGHTS = [5, 10, 26];
const EMPTY = { name: '', variety: 'Basmati', weight: 5, price: '', stock: '', gstRate: 5, description: '', available: true, lowStockThreshold: 10 };

export default function ManageProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    api.get('/products').then(({ data }) => setProducts(data)).catch(() => toast.error('Failed to load')).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const openEdit = (p) => {
    setForm({ name: p.name, variety: p.variety, weight: p.weight, price: p.price, stock: p.stock, gstRate: p.gstRate || 5, description: p.description || '', available: p.available, lowStockThreshold: p.lowStockThreshold || 10 });
    setEditId(p._id); setShowForm(true); setImageFile(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (imageFile) fd.append('image', imageFile);
      if (editId) await api.put(`/products/${editId}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      else await api.post('/products', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success(editId ? 'Product updated!' : 'Product created!');
      setShowForm(false); setEditId(null); setForm(EMPTY); load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    try { await api.delete(`/products/${id}`); toast.success('Deleted'); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Delete failed'); }
  };

  const toggleAvailable = async (p) => {
    try { await api.patch(`/products/${p._id}/stock`, { available: !p.available }); load(); }
    catch { toast.error('Failed'); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Manage Products</h1>
        <button onClick={() => { setShowForm(true); setEditId(null); setForm(EMPTY); }} className="btn-primary">+ Add Product</button>
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b flex items-center justify-between">
              <h2 className="font-bold text-lg">{editId ? 'Edit Product' : 'Add New Product'}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600 min-h-0 text-xl">×</button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2"><label className="label">Product Name</label><input className="input" value={form.name} onChange={set('name')} required /></div>
                <div><label className="label">Variety</label>
                  <select className="input" value={form.variety} onChange={set('variety')}>{VARIETIES.map(v => <option key={v}>{v}</option>)}</select>
                </div>
                <div><label className="label">Weight (kg)</label>
                  <select className="input" value={form.weight} onChange={set('weight')}>{WEIGHTS.map(w => <option key={w} value={w}>{w}kg</option>)}</select>
                </div>
                <div><label className="label">Price (₹, excl. GST)</label><input type="number" className="input" value={form.price} onChange={set('price')} min="0" required /></div>
                <div><label className="label">Stock Quantity</label><input type="number" className="input" value={form.stock} onChange={set('stock')} min="0" required /></div>
                <div><label className="label">GST Rate (%)</label><input type="number" className="input" value={form.gstRate} onChange={set('gstRate')} min="0" max="28" /></div>
                <div><label className="label">Low Stock Alert</label><input type="number" className="input" value={form.lowStockThreshold} onChange={set('lowStockThreshold')} min="0" /></div>
              </div>
              <div><label className="label">Description</label><textarea className="input" rows={2} value={form.description} onChange={set('description')} /></div>
              <div><label className="label">Product Image</label><input type="file" accept="image/*" className="input py-1.5" onChange={e => setImageFile(e.target.files[0])} /></div>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={form.available} onChange={set('available')} />
                <span>Available for sale</span>
              </label>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="btn-primary flex-1 py-2.5 flex items-center justify-center gap-2">
                  {saving ? <span className="spinner" /> : null}{saving ? 'Saving...' : editId ? 'Update Product' : 'Create Product'}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary px-5">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Products table */}
      {loading ? <div className="text-center py-10 text-gray-400">Loading...</div> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left">
                <th className="pb-3 font-semibold text-gray-600 pr-4">Product</th>
                <th className="pb-3 font-semibold text-gray-600 pr-4">Variety</th>
                <th className="pb-3 font-semibold text-gray-600 pr-4">Weight</th>
                <th className="pb-3 font-semibold text-gray-600 pr-4">Price</th>
                <th className="pb-3 font-semibold text-gray-600 pr-4">Stock</th>
                <th className="pb-3 font-semibold text-gray-600 pr-4">Status</th>
                <th className="pb-3 font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {products.map(p => (
                <tr key={p._id} className="hover:bg-gray-50">
                  <td className="py-3 pr-4 font-medium text-gray-800">{p.name}</td>
                  <td className="py-3 pr-4 text-gray-500">{p.variety}</td>
                  <td className="py-3 pr-4">{p.weight}kg</td>
                  <td className="py-3 pr-4">
                    <div className="font-medium">₹{p.price}</div>
                    <div className="text-xs text-gray-400">+{p.gstRate}% GST</div>
                  </td>
                  <td className="py-3 pr-4">
                    <span className={p.stock <= p.lowStockThreshold ? 'text-red-600 font-bold' : 'text-gray-700'}>{p.stock}</span>
                    {p.stock <= p.lowStockThreshold && <span className="ml-1 badge-red text-xs">Low</span>}
                  </td>
                  <td className="py-3 pr-4">
                    <button onClick={() => toggleAvailable(p)} className={`text-xs px-2 py-1 rounded-full font-medium min-h-0 ${p.available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {p.available ? 'Active' : 'Hidden'}
                    </button>
                  </td>
                  <td className="py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(p)} className="text-blue-600 hover:text-blue-800 text-xs font-medium min-h-0">Edit</button>
                      <button onClick={() => handleDelete(p._id)} className="text-red-500 hover:text-red-700 text-xs font-medium min-h-0">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {products.length === 0 && <p className="text-center py-10 text-gray-400">No products yet. Add your first product!</p>}
        </div>
      )}
    </div>
  );
}
