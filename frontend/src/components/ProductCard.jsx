import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AppleLogo from './AppleLogo';

const WEIGHT_BADGES = { 5: 'bg-blue-100 text-blue-800', 10: 'bg-purple-100 text-purple-800', 26: 'bg-orange-100 text-orange-800' };

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);

  const handleAdd = () => {
    if (!user) { navigate('/login'); return; }
    addToCart(product, qty);
    toast.success(`Added ${product.name} (${product.weight}kg) to cart!`);
  };

  const gstAmt = +(product.price * (product.gstRate || 5) / 100).toFixed(2);
  const priceWithGST = +(product.price + gstAmt).toFixed(2);

  return (
    <div className="card flex flex-col hover:shadow-md transition-shadow duration-200 group">
      {/* Image */}
      <div className="relative rounded-lg overflow-hidden bg-gray-100 h-44 mb-3">
        {product.image ? (
          <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full flex items-center justify-center"><AppleLogo size={80} /></div>
        )}
        {!product.available && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-white font-bold text-sm bg-red-600 px-3 py-1 rounded-full">Out of Stock</span>
          </div>
        )}
        {product.available && product.stock <= product.lowStockThreshold && (
          <span className="absolute top-2 right-2 badge-yellow">Low Stock</span>
        )}
      </div>

      {/* Info */}
      <div className="flex-1">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-semibold text-gray-800 text-sm leading-tight">{product.name}</h3>
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 ${WEIGHT_BADGES[product.weight] || 'bg-gray-100 text-gray-700'}`}>
            {product.weight}kg
          </span>
        </div>
        <p className="text-xs text-primary-600 font-medium mb-1">{product.variety}</p>
        {product.description && (
          <p className="text-xs text-gray-500 line-clamp-2 mb-2">{product.description}</p>
        )}
      </div>

      {/* Price */}
      <div className="mt-2 mb-3">
        <div className="flex items-baseline gap-2">
          <span className="text-xl font-bold text-gray-900">₹{priceWithGST.toFixed(2)}</span>
          <span className="text-xs text-gray-400 line-through">₹{product.price.toFixed(2)}</span>
        </div>
        <p className="text-xs text-gray-400">Incl. {product.gstRate || 5}% GST (₹{gstAmt.toFixed(2)})</p>
      </div>

      {/* Add to cart */}
      {product.available ? (
        <div className="flex items-center gap-2">
          <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
            <button onClick={() => setQty(q => Math.max(1, q - 1))} className="px-2 py-1 hover:bg-gray-100 text-gray-600 font-bold min-h-0 text-sm">−</button>
            <span className="px-3 text-sm font-medium">{qty}</span>
            <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} className="px-2 py-1 hover:bg-gray-100 text-gray-600 font-bold min-h-0 text-sm">+</button>
          </div>
          <button onClick={handleAdd} className="flex-1 btn-primary text-sm py-2">Add to Cart</button>
        </div>
      ) : (
        <button disabled className="w-full btn-primary opacity-50 cursor-not-allowed text-sm">Unavailable</button>
      )}
    </div>
  );
}
