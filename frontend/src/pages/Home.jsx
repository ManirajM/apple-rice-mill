import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import AppleLogo from '../components/AppleLogo';
import api from '../api/axios';

const features = [
  { icon: '🌾', title: 'Farm Fresh', desc: 'Sourced directly from verified paddy farms in Tamil Nadu' },
  { icon: '✅', title: 'Quality Assured', desc: 'Every batch tested for purity, moisture and grain quality' },
  { icon: '🚚', title: 'Fast Delivery', desc: 'Doorstep delivery within 3-5 business days' },
  { icon: '🧾', title: 'GST Invoice', desc: 'Proper tax invoice provided for every purchase' },
];

const steps = [
  { icon: '🛒', step: '1', title: 'Browse & Select', desc: 'Choose from premium rice varieties in 5kg, 10kg, or 26kg bags' },
  { icon: '💳', step: '2', title: 'Pay Securely', desc: 'COD or online payment via Razorpay' },
  { icon: '📦', step: '3', title: 'Track Your Order', desc: 'Real-time shipment tracking from warehouse to door' },
  { icon: '🍚', step: '4', title: 'Enjoy Quality Rice', desc: 'Pure, fresh rice delivered right to your home' },
];

export default function Home() {
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    api.get('/products?available=true').then(({ data }) => setFeatured(data.slice(0, 4))).catch(() => {});
  }, []);

  return (
    <>
      <Navbar />

      {/* Hero */}
      <section className="relative bg-gradient-to-br from-primary-700 via-primary-600 to-primary-500 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_20%_80%,#fff_0%,transparent_50%)]" />
        <div className="max-w-7xl mx-auto px-4 py-20 md:py-32 flex flex-col md:flex-row items-center gap-10">
          <div className="flex-1 text-center md:text-left">
            <span className="inline-block bg-yellow-400 text-gray-900 text-xs font-bold px-3 py-1 rounded-full mb-4">Premium Quality Rice Since 1995</span>
            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-4">
              From Paddy Fields<br /><span className="text-yellow-300">To Your Plate</span>
            </h1>
            <p className="text-primary-100 text-lg mb-8 max-w-lg">
              Authentic Tamil Nadu rice — Basmati, Sona Masoori, Ponni and more. Available in 5kg, 10kg & 26kg bags with GST billing.
            </p>
            <div className="flex flex-wrap gap-4 justify-center md:justify-start">
              <Link to="/products" className="bg-yellow-400 hover:bg-yellow-300 text-gray-900 font-bold px-6 py-3 rounded-xl transition z-10">Shop Now</Link>
              <Link to="/how-rice-is-processed" className="border border-white/50 hover:bg-white/10 text-white font-medium px-6 py-3 rounded-xl transition z-10">How It's Made</Link>
            </div>
          </div>
          <div className="flex-1 flex justify-center">
            <div className="select-none filter drop-shadow-2xl animate-bounce" style={{ animationDuration: '3s' }}>
              <AppleLogo size={180} className="w-[140px] h-[140px] md:w-[180px] md:h-[180px]" />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {features.map(f => (
              <div key={f.title} className="text-center p-4">
                <div className="text-4xl mb-3">{f.icon}</div>
                <h3 className="font-bold text-gray-800 mb-1">{f.title}</h3>
                <p className="text-sm text-gray-500">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      {featured.length > 0 && (
        <section className="py-14 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Featured Products</h2>
                <p className="text-gray-500 text-sm mt-1">Our best-selling rice varieties</p>
              </div>
              <Link to="/products" className="btn-secondary text-sm">View All →</Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featured.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* How to Order */}
      <section className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">How to Order</h2>
          <p className="text-gray-500 mb-10">Fresh rice in 4 simple steps</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {steps.map(s => (
              <div key={s.step} className="relative">
                <div className="text-4xl mb-2">{s.icon}</div>
                <div className="w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-bold mx-auto mb-3">{s.step}</div>
                <h3 className="font-bold text-gray-800 mb-1">{s.title}</h3>
                <p className="text-sm text-gray-500">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Track order banner */}
      <section className="py-12 bg-primary-600 text-white text-center">
        <h2 className="text-2xl font-bold mb-3">Track Your Order</h2>
        <p className="text-primary-100 mb-6">Already ordered? Track your shipment in real-time.</p>
        <Link to="/my-orders" className="bg-yellow-400 hover:bg-yellow-300 text-gray-900 font-bold px-6 py-3 rounded-xl transition inline-block">My Orders</Link>
      </section>

      <Footer />
    </>
  );
}
