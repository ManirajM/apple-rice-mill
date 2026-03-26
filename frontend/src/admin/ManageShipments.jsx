import { useEffect, useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const SHIPMENT_STATUSES = ['processing', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'returned'];
const STATUS_LABELS = { processing: '⚙️ Processing', packed: '📦 Packed', shipped: '🚛 Shipped', out_for_delivery: '🛵 Out for Delivery', delivered: '✅ Delivered', returned: '↩️ Returned' };

export default function ManageShipments() {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [selected, setSelected] = useState(null);
  const [eventForm, setEventForm] = useState({ status: 'shipped', description: '', location: '' });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    const params = filterStatus ? `?status=${filterStatus}` : '';
    api.get(`/shipments${params}`).then(({ data }) => setShipments(data)).catch(() => toast.error('Failed')).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filterStatus]);

  const addEvent = async (e) => {
    e.preventDefault();
    if (!eventForm.description) return;
    setSaving(true);
    try {
      await api.post(`/shipments/${selected._id}/events`, eventForm);
      toast.success('Tracking event added!');
      setEventForm({ status: 'shipped', description: '', location: '' });
      load();
      // Refresh selected
      const { data } = await api.get(`/shipments/order/${selected.order?._id}`);
      setSelected(data);
    } catch { toast.error('Failed to add event'); }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-800">Shipment Tracking</h1>
        <select className="input w-auto" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Shipments</option>
          {SHIPMENT_STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ').toUpperCase()}</option>)}
        </select>
      </div>

      {/* Shipment detail modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b flex items-center justify-between">
              <div>
                <h2 className="font-bold">{selected.trackingNumber}</h2>
                <p className="text-xs text-gray-400">Order: {selected.order?.orderNumber}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-2xl text-gray-400 min-h-0">×</button>
            </div>
            <div className="p-5 space-y-4">
              {/* Current status */}
              <div className="bg-primary-50 rounded-xl p-3 text-center">
                <p className="text-xs text-gray-400 mb-1">Current Status</p>
                <p className="text-lg font-bold text-primary-700">{STATUS_LABELS[selected.currentStatus]}</p>
                {selected.estimatedDelivery && (
                  <p className="text-xs text-gray-500 mt-1">Est. delivery: {new Date(selected.estimatedDelivery).toLocaleDateString('en-IN')}</p>
                )}
              </div>

              {/* Tracking events */}
              <div>
                <p className="font-semibold text-sm text-gray-700 mb-2">Tracking History</p>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {[...selected.trackingEvents].reverse().map((ev, i) => (
                    <div key={i} className="text-xs p-2 rounded-lg bg-gray-50">
                      <div className="flex justify-between">
                        <span className="font-semibold text-primary-700">{ev.status.replace('_', ' ').toUpperCase()}</span>
                        <span className="text-gray-400">{new Date(ev.timestamp).toLocaleString('en-IN')}</span>
                      </div>
                      <p className="text-gray-600">{ev.description}</p>
                      {ev.location && <p className="text-gray-400">📍 {ev.location}</p>}
                    </div>
                  ))}
                </div>
              </div>

              {/* Add event */}
              <form onSubmit={addEvent} className="border rounded-xl p-3 space-y-3">
                <p className="font-semibold text-sm text-gray-700">Add Tracking Update</p>
                <div>
                  <label className="label text-xs">Status</label>
                  <select className="input text-sm" value={eventForm.status} onChange={e => setEventForm(f => ({ ...f, status: e.target.value }))}>
                    {SHIPMENT_STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label text-xs">Description</label>
                  <input className="input text-sm" placeholder="e.g. Package picked up by courier" value={eventForm.description} onChange={e => setEventForm(f => ({ ...f, description: e.target.value }))} required />
                </div>
                <div>
                  <label className="label text-xs">Location (optional)</label>
                  <input className="input text-sm" placeholder="e.g. Thanjavur Hub" value={eventForm.location} onChange={e => setEventForm(f => ({ ...f, location: e.target.value }))} />
                </div>
                <button type="submit" disabled={saving} className="btn-primary w-full py-2 text-sm flex items-center justify-center gap-2">
                  {saving ? <span className="spinner" /> : null}Add Update
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      {loading ? <div className="text-center py-10 text-gray-400">Loading...</div> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="pb-3 pr-3 font-semibold text-gray-600">Tracking #</th>
                <th className="pb-3 pr-3 font-semibold text-gray-600">Order</th>
                <th className="pb-3 pr-3 font-semibold text-gray-600">Customer</th>
                <th className="pb-3 pr-3 font-semibold text-gray-600">Status</th>
                <th className="pb-3 pr-3 font-semibold text-gray-600">Est. Delivery</th>
                <th className="pb-3 font-semibold text-gray-600">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {shipments.map(s => (
                <tr key={s._id} className="hover:bg-gray-50">
                  <td className="py-3 pr-3 font-mono text-xs text-primary-700">{s.trackingNumber}</td>
                  <td className="py-3 pr-3 text-xs text-gray-600">{s.order?.orderNumber}</td>
                  <td className="py-3 pr-3">
                    <p className="font-medium text-gray-800">{s.order?.user?.name}</p>
                    <p className="text-xs text-gray-400">{s.order?.user?.phone}</p>
                  </td>
                  <td className="py-3 pr-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${s.currentStatus === 'delivered' ? 'bg-green-100 text-green-700' : s.currentStatus === 'returned' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {STATUS_LABELS[s.currentStatus]}
                    </span>
                  </td>
                  <td className="py-3 pr-3 text-xs text-gray-500">
                    {s.estimatedDelivery ? new Date(s.estimatedDelivery).toLocaleDateString('en-IN') : '—'}
                  </td>
                  <td className="py-3">
                    <button onClick={() => setSelected(s)} className="text-blue-600 text-xs font-medium min-h-0">Update</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {shipments.length === 0 && <p className="text-center py-10 text-gray-400">No shipments</p>}
        </div>
      )}
    </div>
  );
}
