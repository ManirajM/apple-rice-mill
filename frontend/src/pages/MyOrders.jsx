import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../api/axios';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  placed: 'badge-blue', confirmed: 'badge-blue', processing: 'badge-yellow',
  packed: 'badge-yellow', shipped: 'badge-yellow', out_for_delivery: 'badge-yellow',
  delivered: 'badge-green', cancelled: 'badge-red'
};

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [shipments, setShipments] = useState({});

  useEffect(() => {
    api.get('/orders/my').then(({ data }) => {
      setOrders(data);
      // Fetch shipment tracking for each order
      data.forEach(order => {
        api.get(`/shipments/order/${order._id}`).then(({ data: s }) => {
          setShipments(prev => ({ ...prev, [order._id]: s }));
        }).catch(() => {});
      });
    }).catch(() => toast.error('Failed to load orders')).finally(() => setLoading(false));
  }, []);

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
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold text-gray-800 mb-6">My Orders</h1>

          {loading ? (
            <div className="text-center py-20 text-gray-400">Loading orders...</div>
          ) : orders.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">📦</div>
              <p className="text-gray-500 mb-4">No orders yet</p>
              <Link to="/products" className="btn-primary px-8">Start Shopping</Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map(order => {
                const shipment = shipments[order._id];
                return (
                  <div key={order._id} className="card">
                    <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                      <div>
                        <p className="font-bold text-gray-800">{order.orderNumber}</p>
                        <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={STATUS_COLORS[order.status] || 'badge-gray'}>{order.status.replace('_', ' ').toUpperCase()}</span>
                        <span className={order.paymentStatus === 'paid' ? 'badge-green' : 'badge-yellow'}>{order.paymentMethod === 'COD' ? 'COD' : order.paymentStatus.toUpperCase()}</span>
                      </div>
                    </div>

                    {/* Items */}
                    <div className="space-y-1 mb-3">
                      {order.items.map((item, i) => (
                        <div key={i} className="flex justify-between text-sm">
                          <span className="text-gray-600">{item.name} ({item.variety}, {item.weight}kg) × {item.quantity}</span>
                          <span className="font-medium">₹{item.totalPrice?.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-gray-100">
                      <div>
                        <p className="text-sm text-gray-500">Total: <span className="font-bold text-gray-800 text-base">₹{order.total.toFixed(2)}</span> <span className="text-xs text-gray-400">(incl. GST ₹{order.totalGST.toFixed(2)})</span></p>
                        {shipment && (
                          <p className="text-xs text-primary-600 mt-1">
                            🚚 {shipment.currentStatus.replace('_', ' ').toUpperCase()} • Tracking: {shipment.trackingNumber}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2 flex-wrap items-center">
                        {shipment && (
                          <Link to={`/track/${shipment.trackingNumber}`} className="btn-secondary text-xs py-1.5 px-3 inline-flex items-center justify-center leading-none min-h-0">Track</Link>
                        )}
                        <button onClick={() => downloadInvoice(order._id)} className="btn-primary text-xs py-1.5 px-3 inline-flex items-center justify-center leading-none min-h-0">Invoice PDF</button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
}
