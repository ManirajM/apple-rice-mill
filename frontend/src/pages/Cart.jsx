import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { cart, updateQuantity, removeFromCart, totals } = useCart();
  const navigate = useNavigate();

  if (cart.length === 0) return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center text-gray-400 px-4">
        <div className="text-8xl mb-4">🛒</div>
        <h2 className="text-xl font-semibold text-gray-600 mb-2">Your cart is empty</h2>
        <p className="text-sm mb-6">Add some rice to get started!</p>
        <Link to="/products" className="btn-primary px-8">Browse Products</Link>
      </div>
      <Footer />
    </>
  );

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold text-gray-800 mb-6">Shopping Cart ({totals.itemCount} items)</h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Items */}
            <div className="lg:col-span-2 space-y-3">
              {cart.map(item => {
                const itemSubtotal = item.price * item.quantity;
                const itemGST = +(itemSubtotal * (item.gstRate || 5) / 100).toFixed(2);
                const itemTotal = +(itemSubtotal + itemGST).toFixed(2);
                return (
                  <div key={item.productId} className="card flex gap-4">
                    <div className="w-16 h-16 rounded-lg bg-gray-100 flex items-center justify-center text-3xl shrink-0 overflow-hidden">
                      {item.image ? <img src={item.image} className="w-full h-full object-cover" alt={item.name} /> : '🌾'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-semibold text-sm text-gray-800">{item.name}</h3>
                          <p className="text-xs text-primary-600">{item.variety} • {item.weight}kg</p>
                        </div>
                        <button onClick={() => removeFromCart(item.productId)} className="text-red-400 hover:text-red-600 min-h-0 p-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                          <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="px-2 py-1 hover:bg-gray-100 font-bold text-sm min-h-0">−</button>
                          <span className="px-3 text-sm">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="px-2 py-1 hover:bg-gray-100 font-bold text-sm min-h-0">+</button>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-gray-800">₹{itemTotal.toFixed(2)}</p>
                          <p className="text-xs text-gray-400">incl. GST ₹{itemGST.toFixed(2)}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Summary */}
            <div className="card h-fit">
              <h2 className="font-bold text-gray-800 mb-4">Order Summary</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal (excl. GST)</span><span>₹{totals.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>GST (5%)</span><span>₹{totals.gst.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Delivery</span><span className="text-green-600 font-medium">FREE</span>
                </div>
                <hr className="my-2" />
                <div className="flex justify-between font-bold text-lg text-gray-800">
                  <span>Total</span><span>₹{totals.total.toFixed(2)}</span>
                </div>
              </div>
              <button onClick={() => navigate('/checkout')} className="btn-primary w-full mt-4 py-3">Proceed to Checkout</button>
              <Link to="/products" className="btn-secondary w-full mt-2 text-center block">Continue Shopping</Link>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
