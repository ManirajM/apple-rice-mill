import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../api/axios';

const STATUS_ORDER = ['processing', 'packed', 'shipped', 'out_for_delivery', 'delivered'];
const STATUS_LABELS = {
  processing: 'Processing', packed: 'Packed', shipped: 'Shipped',
  out_for_delivery: 'Out for Delivery', delivered: 'Delivered'
};
const STATUS_ICONS = { processing: '⚙️', packed: '📦', shipped: '🚛', out_for_delivery: '🛵', delivered: '✅' };

export default function OrderTracking() {
  const { trackingNumber } = useParams();
  const [shipment, setShipment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [manualInput, setManualInput] = useState('');

  const fetchTracking = async (num) => {
    if (!num) return;
    setLoading(true); setError('');
    try {
      const { data } = await api.get(`/shipments/track/${num}`);
      setShipment(data);
    } catch {
      setError('Tracking number not found. Please check and try again.');
      setShipment(null);
    } finally { setLoading(false); }
  };

  useEffect(() => { if (trackingNumber) fetchTracking(trackingNumber); else setLoading(false); }, [trackingNumber]);

  const currentIdx = shipment ? STATUS_ORDER.indexOf(shipment.currentStatus) : -1;

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 py-10 px-4">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-2xl font-bold text-gray-800 mb-2 text-center">Track Your Order</h1>
          <p className="text-gray-500 text-sm text-center mb-8">Enter your tracking number to see the current status</p>

          {/* Search */}
          <div className="card mb-6">
            <div className="flex gap-2">
              <input className="input flex-1" placeholder="e.g. TRK12345678" value={manualInput || trackingNumber || ''}
                onChange={e => setManualInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && fetchTracking(manualInput || trackingNumber)} />
              <button className="btn-primary px-5 shrink-0 inline-flex items-center justify-center leading-none" onClick={() => fetchTracking(manualInput || trackingNumber)}>Track</button>
            </div>
          </div>

          {loading && trackingNumber && <p className="text-center text-gray-400 py-10">Loading tracking info...</p>}
          {error && <div className="card text-center py-10 text-red-500">{error}</div>}

          {shipment && (
            <>
              {/* Order info */}
              <div className="card mb-4">
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <p className="text-xs text-gray-400">Order Number</p>
                    <p className="font-bold text-gray-800">{shipment.order?.orderNumber}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Tracking Number</p>
                    <p className="font-bold text-primary-600">{shipment.trackingNumber}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Carrier</p>
                    <p className="font-medium text-gray-700">{shipment.carrier}</p>
                  </div>
                  {shipment.estimatedDelivery && (
                    <div>
                      <p className="text-xs text-gray-400">Est. Delivery</p>
                      <p className="font-medium text-gray-700">{new Date(shipment.estimatedDelivery).toLocaleDateString('en-IN')}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Progress bar */}
              <div className="card mb-4">
                <h2 className="font-bold text-gray-800 mb-6">Shipment Progress</h2>
                <div className="flex items-center justify-between relative mb-6">
                  <div className="absolute left-0 right-0 top-5 h-1 bg-gray-200 z-0">
                    <div className="h-full bg-primary-600 transition-all duration-500"
                      style={{ width: `${currentIdx >= 0 ? (currentIdx / (STATUS_ORDER.length - 1)) * 100 : 0}%` }} />
                  </div>
                  {STATUS_ORDER.map((s, i) => (
                    <div key={s} className="flex flex-col items-center z-10 flex-1">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg border-2 transition-all ${i <= currentIdx ? 'bg-primary-600 border-primary-600' : 'bg-white border-gray-300'}`}>
                        {i <= currentIdx ? STATUS_ICONS[s] : <span className="w-2.5 h-2.5 rounded-full bg-gray-300 block" />}
                      </div>
                      <p className={`text-xs mt-1.5 text-center font-medium ${i <= currentIdx ? 'text-primary-600' : 'text-gray-400'}`}>
                        {STATUS_LABELS[s]}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Timeline */}
              <div className="card">
                <h2 className="font-bold text-gray-800 mb-4">Tracking History</h2>
                <div className="space-y-4">
                  {[...shipment.trackingEvents].reverse().map((event, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className={`w-3 h-3 rounded-full shrink-0 mt-1 ${i === 0 ? 'bg-primary-600' : 'bg-gray-300'}`} />
                        {i < shipment.trackingEvents.length - 1 && <div className="w-px flex-1 bg-gray-200 mt-1" />}
                      </div>
                      <div className="pb-4">
                        <p className={`font-medium text-sm ${i === 0 ? 'text-primary-700' : 'text-gray-700'}`}>{event.status.replace('_', ' ').toUpperCase()}</p>
                        <p className="text-sm text-gray-600">{event.description}</p>
                        {event.location && <p className="text-xs text-gray-400">📍 {event.location}</p>}
                        <p className="text-xs text-gray-400">{new Date(event.timestamp).toLocaleString('en-IN')}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
}
