import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import AppleLogo from './AppleLogo';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { totals } = useCart();
  const [open, setOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav className="bg-primary-600 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 font-bold text-xl leading-none min-h-0">
          <AppleLogo size={34} className="shrink-0" />
          <span className="hidden sm:inline leading-tight">Apple Hi Tech Modern Rice Mill</span>
          <span className="sm:hidden leading-tight">AHTMR</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-6 text-sm font-medium h-full">
          <Link to="/" className="inline-flex items-center h-full hover:text-yellow-300 transition-colors min-h-0">Home</Link>
          <Link to="/products" className="inline-flex items-center h-full hover:text-yellow-300 transition-colors min-h-0">Products</Link>
          <Link to="/how-rice-is-processed" className="inline-flex items-center h-full hover:text-yellow-300 transition-colors min-h-0">Rice Process</Link>
          <Link to="/contact" className="inline-flex items-center h-full hover:text-yellow-300 transition-colors min-h-0">Contact</Link>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3 h-full">
          {/* Cart */}
          {!isAdmin && (
            <Link to="/cart" className="relative inline-flex items-center justify-center p-2 hover:bg-primary-700 rounded-lg transition min-h-0 h-10 w-10">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-1.5 6M7 13l-1.5 6m0 0h9m-9 0a1 1 0 100 2 1 1 0 000-2zm9 0a1 1 0 100 2 1 1 0 000-2z" />
              </svg>
              {totals.itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-yellow-400 text-gray-900 text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center leading-none">
                  {totals.itemCount}
                </span>
              )}
            </Link>
          )}

          {/* User menu */}
          {user ? (
            <div className="relative flex items-center h-full">
              <button onClick={() => setDropOpen(!dropOpen)} className="flex items-center gap-2 hover:bg-primary-700 rounded-lg px-3 py-2 transition min-h-0">
                <span className="w-7 h-7 bg-yellow-400 text-gray-900 rounded-full flex items-center justify-center font-bold text-sm leading-none">
                  {user.name[0].toUpperCase()}
                </span>
                <span className="hidden sm:inline text-sm leading-none">{user.name.split(' ')[0]}</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </button>
              {dropOpen && (
                <div className="absolute right-0 top-full mt-1 w-48 bg-white text-gray-800 rounded-xl shadow-lg border border-gray-100 py-1 z-50" onMouseLeave={() => setDropOpen(false)}>
                  {isAdmin ? (
                    <>
                      <Link to="/admin/dashboard" className="block px-4 py-2 text-sm hover:bg-gray-50 min-h-0 leading-normal" onClick={() => setDropOpen(false)}>Admin Dashboard</Link>
                      <Link to="/admin/orders" className="block px-4 py-2 text-sm hover:bg-gray-50 min-h-0 leading-normal" onClick={() => setDropOpen(false)}>Manage Orders</Link>
                    </>
                  ) : (
                    <>
                      <Link to="/my-orders" className="block px-4 py-2 text-sm hover:bg-gray-50 min-h-0 leading-normal" onClick={() => setDropOpen(false)}>My Orders</Link>
                    </>
                  )}
                  <hr className="my-1" />
                  <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 min-h-0 leading-normal">Logout</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="inline-flex items-center justify-center bg-yellow-400 text-gray-900 font-semibold px-4 py-1.5 rounded-lg text-sm hover:bg-yellow-300 transition min-h-0 leading-none">Login</Link>
          )}

          {/* Hamburger */}
          <button className="md:hidden inline-flex items-center justify-center p-2 min-h-0 h-10 w-10" onClick={() => setOpen(!open)}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {open ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-primary-700 px-4 py-3 space-y-2 text-sm font-medium">
          <Link to="/" className="block py-2 hover:text-yellow-300 min-h-0" onClick={() => setOpen(false)}>Home</Link>
          <Link to="/products" className="block py-2 hover:text-yellow-300 min-h-0" onClick={() => setOpen(false)}>Products</Link>
          <Link to="/how-rice-is-processed" className="block py-2 hover:text-yellow-300 min-h-0" onClick={() => setOpen(false)}>Rice Process</Link>
          <Link to="/contact" className="block py-2 hover:text-yellow-300 min-h-0" onClick={() => setOpen(false)}>Contact</Link>
          {user && !isAdmin && <Link to="/my-orders" className="block py-2 hover:text-yellow-300 min-h-0" onClick={() => setOpen(false)}>My Orders</Link>}
          {isAdmin && <Link to="/admin/dashboard" className="block py-2 hover:text-yellow-300 min-h-0" onClick={() => setOpen(false)}>Admin</Link>}
        </div>
      )}
    </nav>
  );
}
