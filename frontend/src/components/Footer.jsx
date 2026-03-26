import { Link } from 'react-router-dom';
import AppleLogo from './AppleLogo';

export default function Footer() {
  return (
    <footer className="bg-primary-900 text-gray-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
        <div>
          <h3 className="text-white font-bold text-lg mb-3 flex items-center gap-2"><AppleLogo size={28} /> Apple Hi Tech Modern Rice Mill</h3>
          <p className="text-sm leading-relaxed">Delivering premium quality rice from farm to your doorstep since 1995. Trusted by thousands of families.</p>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/" className="hover:text-yellow-400 transition-colors">Home</Link></li>
            <li><Link to="/products" className="hover:text-yellow-400 transition-colors">Our Products</Link></li>
            <li><Link to="/how-rice-is-processed" className="hover:text-yellow-400 transition-colors">Rice Process</Link></li>
            <li><Link to="/contact" className="hover:text-yellow-400 transition-colors">Contact Us</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Products</h4>
          <ul className="space-y-2 text-sm">
            <li>Basmati Rice (5kg, 10kg, 26kg)</li>
            <li>Sona Masoori (5kg, 10kg, 26kg)</li>
            <li>Ponni Boiled Rice (5kg, 10kg, 26kg)</li>
            <li>Brown Rice Organic</li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Contact</h4>
          <ul className="space-y-2 text-sm">
            <li>📍 Ayan kollankondan junction, Rajapalayam road, Dhalavaipuram, Krishnapuram, Solaicheri, TN 626142</li>
            <li>📞 +91 90473 71199</li>
            <li>✉️ info@applemodernricemill.com</li>
            <li className="pt-1 text-xs text-gray-400">GSTIN: 33AXHPM6066C1ZM</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-primary-700 text-center py-4 text-xs text-gray-500">
        © {new Date().getFullYear()} Apple Hi Tech Modern Rice Mill. All rights reserved. | GST Invoice provided for all orders.
      </div>
    </footer>
  );
}
