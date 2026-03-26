import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function Checkout() {
  const { cart, totals, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [loading, setLoading] = useState(false);
  const [addr, setAddr] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    pincode: user?.address?.pincode || '',
    country: 'India'
  });

  const setA = (k) => (e) => setAddr({ ...addr, [k]: e.target.value });

  const placeOrder = async () => {
    if (!addr.street || !addr.city || !addr.pincode) { toast.error('Please fill delivery address'); return; }
    setLoading(true);
    try {
      const items = cart.map(i => ({ productId: i.productId, quantity: i.quantity }));
      if (paymentMethod === 'online') {
        // Razorpay flow
        const { data: rpOrder } = await api.post('/orders/create-razorpay', { amount: Math.round(totals.total * 100) });
        const options = {
          key: import.meta.env.VITE_RAZORPAY_KEY_ID,
          amount: rpOrder.amount,
          currency: 'INR',
          name: 'Apple Hi Tech Modern Rice Mill',
          description: 'Rice Order Payment',
          order_id: rpOrder.id,
          handler: async (response) => {
            const { data: order } = await api.post('/orders', { items, paymentMethod: 'online', deliveryAddress: addr });
            await api.post('/orders/verify-payment', { orderId: order._id, razorpayOrderId: response.razorpay_order_id, razorpayPaymentId: response.razorpay_payment_id });
            clearCart();
            toast.success('Payment successful! Order placed.');
            navigate('/my-orders');
          },
          prefill: { name: user.name, email: user.email, contact: user.phone },
          theme: { color: '#2d6a4f' }
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        const { data } = await api.post('/orders', { items, paymentMethod: 'COD', deliveryAddress: addr });
        clearCart();
        toast.success('Order placed successfully!');
        navigate('/my-orders');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold text-gray-800 mb-6">Checkout</h1>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              {/* Delivery address */}
              <div className="card">
                <h2 className="font-bold text-gray-800 mb-4">📍 Delivery Address</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div><label className="label">Full Name</label><input className="input" value={addr.name} onChange={setA('name')} /></div>
                  <div><label className="label">Phone</label><input className="input" value={addr.phone} onChange={setA('phone')} /></div>
                  <div className="sm:col-span-2"><label className="label">Street Address</label><input className="input" value={addr.street} onChange={setA('street')} /></div>
                  <div><label className="label">City</label><input className="input" value={addr.city} onChange={setA('city')} /></div>
                  <div><label className="label">State</label><input className="input" value={addr.state} onChange={setA('state')} /></div>
                  <div><label className="label">Pincode</label><input className="input" value={addr.pincode} onChange={setA('pincode')} /></div>
                </div>
              </div>

              {/* Payment method */}
              <div className="card">
                <h2 className="font-bold text-gray-800 mb-4">💳 Payment Method</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { id: 'COD', icon: '💵', title: 'Cash on Delivery', desc: 'Pay when your order arrives' },
                    { id: 'online', icon: '📱', title: 'Online Payment', desc: 'Pay via Razorpay (UPI, Card, NetBanking)' }
                  ].map(m => (
                    <label key={m.id} className={`flex items-center gap-3 p-3 border-2 rounded-xl cursor-pointer transition ${paymentMethod === m.id ? 'border-primary-600 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}`}>
                      <input type="radio" name="payment" value={m.id} checked={paymentMethod === m.id} onChange={() => setPaymentMethod(m.id)} className="hidden" />
                      <span className="text-2xl">{m.icon}</span>
                      <div>
                        <p className="font-semibold text-sm">{m.title}</p>
                        <p className="text-xs text-gray-500">{m.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Summary */}
            <div className="card h-fit">
              <h2 className="font-bold text-gray-800 mb-4">Order Summary</h2>
              <div className="space-y-2 mb-4 max-h-48 overflow-y-auto pr-1">
                {cart.map(item => (
                  <div key={item.productId} className="flex justify-between text-sm">
                    <span className="text-gray-600 truncate">{item.name} ({item.weight}kg) × {item.quantity}</span>
                    <span className="font-medium shrink-0 ml-2">₹{(item.price * item.quantity * 1.05).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <hr className="my-3" />
              <div className="space-y-1 text-sm mb-4">
                <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>₹{totals.subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between text-gray-500"><span>GST (5%)</span><span>₹{totals.gst.toFixed(2)}</span></div>
                <div className="flex justify-between text-gray-500"><span>Delivery</span><span className="text-green-600">FREE</span></div>
                <hr />
                <div className="flex justify-between font-bold text-base text-gray-800"><span>Total</span><span>₹{totals.total.toFixed(2)}</span></div>
              </div>
              <button onClick={placeOrder} disabled={loading || cart.length === 0} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
                {loading ? <span className="spinner" /> : null}
                {loading ? 'Placing...' : paymentMethod === 'COD' ? '🛒 Place Order (COD)' : '💳 Pay & Place Order'}
              </button>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
