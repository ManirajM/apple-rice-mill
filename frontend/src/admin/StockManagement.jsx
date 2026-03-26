import { useEffect, useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function StockManagement() {
  const [stockData, setStockData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState({});
  const [saving, setSaving] = useState({});

  const load = () => {
    setLoading(true);
    api.get('/reports/stock').then(({ data }) => setStockData(data)).catch(() => toast.error('Failed')).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleStockChange = (id, value) => {
    setEditing(e => ({ ...e, [id]: value }));
  };

  const saveStock = async (product) => {
    const newStock = editing[product._id];
    if (newStock === undefined || newStock === '') return;
    setSaving(s => ({ ...s, [product._id]: true }));
    try {
      await api.patch(`/products/${product._id}/stock`, { stock: Number(newStock) });
      toast.success(`Stock updated for ${product.name} (${product.weight}kg)`);
      setEditing(e => { const n = { ...e }; delete n[product._id]; return n; });
      load();
    } catch { toast.error('Failed to update stock'); }
    finally { setSaving(s => ({ ...s, [product._id]: false })); }
  };

  const toggleAvailable = async (product) => {
    try {
      await api.patch(`/products/${product._id}/stock`, { available: !product.available });
      toast.success(`${product.name} ${product.available ? 'hidden' : 'made available'}`);
      load();
    } catch { toast.error('Failed'); }
  };

  const chartData = stockData?.products?.slice(0, 12).map(p => ({
    name: `${p.variety.split(' ')[0]} ${p.weight}kg`,
    stock: p.stock,
    low: p.lowStockThreshold
  })) || [];

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-gray-800">Stock Management</h1>

      {/* Summary cards */}
      {stockData && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="card text-center"><p className="text-3xl font-bold text-gray-800">{stockData.totalProducts}</p><p className="text-xs text-gray-500 mt-1">Total Products</p></div>
          <div className="card text-center"><p className={`text-3xl font-bold ${stockData.lowStock > 0 ? 'text-orange-500' : 'text-gray-800'}`}>{stockData.lowStock}</p><p className="text-xs text-gray-500 mt-1">Low Stock</p></div>
          <div className="card text-center"><p className={`text-3xl font-bold ${stockData.outOfStock > 0 ? 'text-red-600' : 'text-gray-800'}`}>{stockData.outOfStock}</p><p className="text-xs text-gray-500 mt-1">Out of Stock</p></div>
          <div className="card text-center"><p className="text-3xl font-bold text-green-600">{stockData.totalProducts - stockData.outOfStock}</p><p className="text-xs text-gray-500 mt-1">In Stock</p></div>
        </div>
      )}

      {/* Stock chart */}
      {chartData.length > 0 && (
        <div className="card">
          <h2 className="font-bold text-gray-700 mb-4">Stock Levels by Product</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData} margin={{ bottom: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-35} textAnchor="end" />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="stock" radius={[4, 4, 0, 0]} name="Stock">
                {chartData.map((entry, i) => (
                  <Cell key={i} fill={entry.stock === 0 ? '#ef4444' : entry.stock <= entry.low ? '#f59e0b' : '#2d6a4f'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-4 text-xs text-gray-500 mt-2 justify-center">
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-[#2d6a4f] inline-block" /> In Stock</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-[#f59e0b] inline-block" /> Low Stock</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-[#ef4444] inline-block" /> Out of Stock</span>
          </div>
        </div>
      )}

      {/* Stock table */}
      {loading ? <div className="text-center py-10 text-gray-400">Loading...</div> : (
        <div className="card overflow-x-auto">
          <h2 className="font-bold text-gray-700 mb-4">Update Stock</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="pb-3 pr-3 font-semibold text-gray-600">Product</th>
                <th className="pb-3 pr-3 font-semibold text-gray-600">Variety</th>
                <th className="pb-3 pr-3 font-semibold text-gray-600">Weight</th>
                <th className="pb-3 pr-3 font-semibold text-gray-600">Price</th>
                <th className="pb-3 pr-3 font-semibold text-gray-600">Current Stock</th>
                <th className="pb-3 pr-3 font-semibold text-gray-600">New Stock</th>
                <th className="pb-3 font-semibold text-gray-600">Availability</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {stockData?.products?.map(product => (
                <tr key={product._id} className={`hover:bg-gray-50 ${product.stock === 0 ? 'bg-red-50' : product.stock <= product.lowStockThreshold ? 'bg-yellow-50' : ''}`}>
                  <td className="py-3 pr-3 font-medium text-gray-800">{product.name}</td>
                  <td className="py-3 pr-3 text-gray-500">{product.variety}</td>
                  <td className="py-3 pr-3">{product.weight}kg</td>
                  <td className="py-3 pr-3">₹{product.price}</td>
                  <td className="py-3 pr-3">
                    <span className={`font-bold ${product.stock === 0 ? 'text-red-600' : product.stock <= product.lowStockThreshold ? 'text-orange-500' : 'text-green-700'}`}>
                      {product.stock} bags
                    </span>
                    {product.stock === 0 && <span className="ml-1 badge-red text-xs">Out</span>}
                    {product.stock > 0 && product.stock <= product.lowStockThreshold && <span className="ml-1 badge-yellow text-xs">Low</span>}
                  </td>
                  <td className="py-3 pr-3">
                    <div className="flex items-center gap-2">
                      <input type="number" className="input w-24 py-1 text-sm" placeholder={product.stock}
                        value={editing[product._id] ?? ''} onChange={e => handleStockChange(product._id, e.target.value)} min="0" />
                      {editing[product._id] !== undefined && (
                        <button onClick={() => saveStock(product)} disabled={saving[product._id]} className="btn-primary text-xs py-1.5 px-3 min-h-0 flex items-center gap-1">
                          {saving[product._id] ? <span className="spinner w-3 h-3" /> : null}Save
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="py-3">
                    <button onClick={() => toggleAvailable(product)} className={`text-xs px-3 py-1.5 rounded-full font-medium min-h-0 transition ${product.available ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-red-100 text-red-700 hover:bg-red-200'}`}>
                      {product.available ? 'Visible' : 'Hidden'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
