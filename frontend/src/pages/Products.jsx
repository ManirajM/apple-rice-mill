import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import api from '../api/axios';

const VARIETIES = ['All', 'Basmati', 'Sona Masoori', 'Ponni', 'IR-64', 'Jasmine', 'Brown Rice', 'Raw Rice', 'Boiled Rice'];
const WEIGHTS = ['All', '5', '10', '26'];

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [variety, setVariety] = useState('All');
  const [weight, setWeight] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ available: 'true' });
    if (variety !== 'All') params.set('variety', variety);
    if (weight !== 'All') params.set('weight', weight);
    api.get(`/products?${params}`).then(({ data }) => setProducts(data)).catch(() => {}).finally(() => setLoading(false));
  }, [variety, weight]);

  const filtered = products.filter(p =>
    !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.variety.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-primary-600 text-white py-10 px-4">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-3xl font-bold mb-1">Our Products</h1>
            <p className="text-primary-100">Premium rice varieties available in 5kg, 10kg & 26kg bags</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Filters */}
          <div className="card mb-6 flex flex-col sm:flex-row gap-4">
            <input className="input flex-1" placeholder="Search rice..." value={search} onChange={e => setSearch(e.target.value)} />
            <div className="flex gap-3 flex-wrap">
              <select className="input w-auto" value={variety} onChange={e => setVariety(e.target.value)}>
                {VARIETIES.map(v => <option key={v}>{v}</option>)}
              </select>
              <select className="input w-auto" value={weight} onChange={e => setWeight(e.target.value)}>
                {WEIGHTS.map(w => <option key={w} value={w}>{w === 'All' ? 'All Sizes' : `${w}kg`}</option>)}
              </select>
            </div>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="text-center py-20 text-gray-400">
              <div className="text-5xl mb-3 animate-spin inline-block">⚙️</div>
              <p>Loading products...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <div className="text-5xl mb-3">🌾</div>
              <p className="text-lg font-medium">No products found</p>
              <p className="text-sm mt-1">Try changing your filters</p>
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-500 mb-4">{filtered.length} product{filtered.length !== 1 ? 's' : ''} found</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filtered.map(p => <ProductCard key={p._id} product={p} />)}
              </div>
            </>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
}
