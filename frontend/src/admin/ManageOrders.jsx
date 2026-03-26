import { useEffect, useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const STATUSES = ['placed', 'confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'];
const STATUS_COLORS = {
  placed: 'badge-blue', confirmed: 'badge-blue', processing: 'badge-yellow',
  packed: 'badge-yellow', shipped: 'badge-yellow', out_for_delivery: 'badge-yellow',
  delivered: 'badge-green', cancelled: 'badge-red'
};

export default function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [selected, setSelected] = useState(null);

  const load = () => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 15 });
    if (filterStatus) params.set('status', filterStatus);
    api.get(`/orders?${params}`).then(({ data }) => { setOrders(data.orders); setTotal(data.total); })
      .catch(() => toast.error('Failed to load orders')).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [page, filterStatus]);

  const updateStatus = async (orderId, status) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status });
      toast.success('Order status updated');
      load();
      if (selected?._id === orderId) setSelected(prev => ({ ...prev, status }));
    } catch { toast.error('Failed to update'); }
  };

  const downloadInvoice = async (orderId) => {
    try {
      const response = await api.get(`/billing/${orderId}/invoice`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${orderId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error('Failed to generate invoice');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-800">Manage Orders <span className="text-gray-400 font-normal text-lg">({total})</span></h1>
        <select className="input w-auto" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}>
          <option value="">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ').toUpperCase()}</option>)}
        </select>
      </div>

      {/* Order detail modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b flex items-center justify-between">
              <div>
                <h2 className="font-bold text-lg">{selected.orderNumber}</h2>
                <p className="text-xs text-gray-400">{new Date(selected.createdAt).toLocaleString('en-IN')}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-gray-400 text-2xl min-h-0">×</button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><p className="text-xs text-gray-400">Customer</p><p className="font-medium">{selected.user?.name}</p><p className="text-gray-500">{selected.user?.phone}</p></div>
                <div><p className="text-xs text-gray-400">Payment</p><p className="font-medium">{selected.paymentMethod}</p><span className={selected.paymentStatus === 'paid' ? 'badge-green' : 'badge-yellow'}>{selected.paymentStatus}</span></div>
              </div>
              <div className="text-sm">
                <p className="text-xs text-gray-400 mb-1">Delivery Address</p>
                <p>{selected.deliveryAddress?.name}</p>
                <p className="text-gray-500">{selected.deliveryAddress?.street}, {selected.deliveryAddress?.city}, {selected.deliveryAddress?.state} - {selected.deliveryAddress?.pincode}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-2">Items</p>
                {selected.items?.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm py-1 border-b border-gray-50">
                    <span>{item.name} ({item.variety}, {item.weight}kg) × {item.quantity}</span>
                    <span className="font-medium">₹{item.totalPrice?.toFixed(2)}</span>
                  </div>
                ))}
                <div className="flex justify-between text-sm mt-2 font-bold pt-1">
                  <span>Total (incl. GST ₹{selected.totalGST?.toFixed(2)})</span>
                  <span>₹{selected.total?.toFixed(2)}</span>
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-2">Update Status</p>
                <div className="flex flex-wrap gap-2">
                  {STATUSES.map(s => (
                    <button key={s} onClick={() => updateStatus(selected._id, s)}
                      className={`text-xs px-3 py-1.5 rounded-full border transition min-h-0 ${selected.status === s ? 'bg-primary-600 text-white border-primary-600' : 'border-gray-200 hover:border-primary-400 hover:text-primary-600'}`}>
                      {s.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>
              <button onClick={() => downloadInvoice(selected._id)} className="btn-primary w-full py-2">📄 Download GST Invoice</button>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      {loading ? <div className="text-center py-10 text-gray-400">Loading orders...</div> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left">
                <th className="pb-3 font-semibold text-gray-600 pr-3">Order #</th>
                <th className="pb-3 font-semibold text-gray-600 pr-3">Customer</th>
                <th className="pb-3 font-semibold text-gray-600 pr-3">Date</th>
                <th className="pb-3 font-semibold text-gray-600 pr-3">Total</th>
                <th className="pb-3 font-semibold text-gray-600 pr-3">Payment</th>
                <th className="pb-3 font-semibold text-gray-600 pr-3">Status</th>
                <th className="pb-3 font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {orders.map(order => (
                <tr key={order._id} className="hover:bg-gray-50">
                  <td className="py-3 pr-3 font-mono text-xs text-gray-700">{order.orderNumber}</td>
                  <td className="py-3 pr-3">
                    <p className="font-medium text-gray-800">{order.user?.name}</p>
                    <p className="text-xs text-gray-400">{order.user?.phone}</p>
                  </td>
                  <td className="py-3 pr-3 text-gray-500 text-xs">{new Date(order.createdAt).toLocaleDateString('en-IN')}</td>
                  <td className="py-3 pr-3 font-bold text-gray-800">₹{order.total?.toFixed(2)}</td>
                  <td className="py-3 pr-3">
                    <span className={order.paymentStatus === 'paid' ? 'badge-green' : 'badge-yellow'}>{order.paymentMethod}</span>
                  </td>
                  <td className="py-3 pr-3">
                    <span className={STATUS_COLORS[order.status] || 'badge-gray'}>{order.status?.replace('_', ' ')}</span>
                  </td>
                  <td className="py-3">
                    <div className="flex gap-2">
                      <button onClick={() => setSelected(order)} className="text-blue-600 text-xs font-medium min-h-0">View</button>
                      <button onClick={() => downloadInvoice(order._id)} className="text-primary-600 text-xs font-medium min-h-0">Invoice</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {orders.length === 0 && <p className="text-center py-10 text-gray-400">No orders found</p>}
        </div>
      )}

      {/* Pagination */}
      {total > 15 && (
        <div className="flex justify-center gap-2">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary px-4 py-1.5 text-sm">← Prev</button>
          <span className="px-4 py-1.5 text-sm text-gray-600">Page {page}</span>
          <button onClick={() => setPage(p => p + 1)} disabled={page * 15 >= total} className="btn-secondary px-4 py-1.5 text-sm">Next →</button>
        </div>
      )}
    </div>
  );
}
