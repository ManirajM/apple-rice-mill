import { useEffect, useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  placed: 'badge-blue', confirmed: 'badge-blue', processing: 'badge-yellow',
  delivered: 'badge-green', cancelled: 'badge-red'
};

export default function Billing() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterBilled, setFilterBilled] = useState('all');

  useEffect(() => {
    api.get('/orders?limit=100').then(({ data }) => setOrders(data.orders || [])).catch(() => toast.error('Failed')).finally(() => setLoading(false));
  }, []);

  const downloadInvoice = async (orderId, orderNum) => {
    toast.success(`Generating invoice for ${orderNum}...`);
    try {
      const response = await api.get(`/billing/${orderId}/invoice`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${orderNum}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error('Failed to generate invoice');
    }
  };

  const filtered = orders.filter(order => {
    const matchSearch = !search || order.orderNumber?.toLowerCase().includes(search.toLowerCase()) || order.user?.name?.toLowerCase().includes(search.toLowerCase()) || order.user?.email?.toLowerCase().includes(search.toLowerCase());
    const matchBilled = filterBilled === 'all' || (filterBilled === 'billed' && order.billingGenerated) || (filterBilled === 'unbilled' && !order.billingGenerated);
    return matchSearch && matchBilled;
  });

  const totalRevenue = filtered.reduce((s, o) => s + (o.total || 0), 0);
  const totalGST = filtered.reduce((s, o) => s + (o.totalGST || 0), 0);

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-gray-800">Billing & Invoices</h1>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card text-center">
          <p className="text-2xl font-bold text-gray-800">{filtered.length}</p>
          <p className="text-xs text-gray-500 mt-1">Filtered Orders</p>
        </div>
        <div className="card text-center">
          <p className="text-2xl font-bold text-green-700">₹{totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</p>
          <p className="text-xs text-gray-500 mt-1">Total Revenue</p>
        </div>
        <div className="card text-center">
          <p className="text-2xl font-bold text-blue-700">₹{totalGST.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</p>
          <p className="text-xs text-gray-500 mt-1">Total GST Collected</p>
        </div>
      </div>

      {/* Info box */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-800">
        <p className="font-semibold mb-1">📄 About GST Invoices</p>
        <p>Every order generates a tax-compliant GST invoice with GSTIN, HSN code, and line-item GST breakdown. GST rate on packaged rice is 5%. Click "Generate" next to any order to download a PDF invoice.</p>
      </div>

      {/* Filters */}
      <div className="card flex flex-col sm:flex-row gap-3">
        <input className="input flex-1" placeholder="Search by order #, name, or email..." value={search} onChange={e => setSearch(e.target.value)} />
        <select className="input w-auto" value={filterBilled} onChange={e => setFilterBilled(e.target.value)}>
          <option value="all">All Orders</option>
          <option value="billed">Invoice Generated</option>
          <option value="unbilled">Not Yet Generated</option>
        </select>
      </div>

      {/* Table */}
      {loading ? <div className="text-center py-10 text-gray-400">Loading orders...</div> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="pb-3 pr-3 font-semibold text-gray-600">Order #</th>
                <th className="pb-3 pr-3 font-semibold text-gray-600">Customer</th>
                <th className="pb-3 pr-3 font-semibold text-gray-600">Date</th>
                <th className="pb-3 pr-3 font-semibold text-gray-600">Subtotal</th>
                <th className="pb-3 pr-3 font-semibold text-gray-600">GST (5%)</th>
                <th className="pb-3 pr-3 font-semibold text-gray-600">Total</th>
                <th className="pb-3 pr-3 font-semibold text-gray-600">Status</th>
                <th className="pb-3 font-semibold text-gray-600">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(order => (
                <tr key={order._id} className="hover:bg-gray-50">
                  <td className="py-3 pr-3 font-mono text-xs text-gray-700 font-medium">{order.orderNumber}</td>
                  <td className="py-3 pr-3">
                    <p className="font-medium text-gray-800">{order.user?.name}</p>
                    <p className="text-xs text-gray-400">{order.user?.email}</p>
                  </td>
                  <td className="py-3 pr-3 text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString('en-IN')}</td>
                  <td className="py-3 pr-3 text-gray-700">₹{order.subtotal?.toFixed(2)}</td>
                  <td className="py-3 pr-3 text-blue-700 font-medium">₹{order.totalGST?.toFixed(2)}</td>
                  <td className="py-3 pr-3 font-bold text-gray-800">₹{order.total?.toFixed(2)}</td>
                  <td className="py-3 pr-3">
                    <span className={STATUS_COLORS[order.status] || 'badge-gray'}>{order.status?.replace('_', ' ')}</span>
                  </td>
                  <td className="py-3">
                    <button onClick={() => downloadInvoice(order._id, order.orderNumber)}
                      className="flex items-center gap-1 text-xs font-medium text-primary-600 hover:text-primary-800 transition min-h-0 bg-primary-50 hover:bg-primary-100 px-3 py-1.5 rounded-lg">
                      {order.billingGenerated ? '🔁' : '📄'} {order.billingGenerated ? 'Re-print' : 'Generate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <p className="text-center py-10 text-gray-400">No orders found</p>}
        </div>
      )}
    </div>
  );
}
