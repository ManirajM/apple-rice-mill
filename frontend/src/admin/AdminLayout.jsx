import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/admin/dashboard', icon: '📊', label: 'Dashboard' },
  { to: '/admin/products', icon: '🌾', label: 'Products' },
  { to: '/admin/stock', icon: '📦', label: 'Stock' },
  { to: '/admin/orders', icon: '🛒', label: 'Orders' },
  { to: '/admin/shipments', icon: '🚚', label: 'Shipments' },
  { to: '/admin/reports', icon: '📈', label: 'Reports' },
  { to: '/admin/billing', icon: '🧾', label: 'Billing' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };

  const Sidebar = () => (
    <aside className="bg-primary-900 text-white flex flex-col w-64 min-h-screen shrink-0">
      <div className="p-5 border-b border-primary-700">
        <div className="flex items-center gap-2 text-yellow-400 font-bold text-lg mb-1">
          <span>🌾</span><span>Admin Panel</span>
        </div>
        <p className="text-xs text-primary-300">Apple Hi Tech Modern Rice Mill</p>
      </div>
      <nav className="flex-1 py-4 space-y-1 px-3">
        {navItems.map(item => (
          <NavLink key={item.to} to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${isActive ? 'bg-primary-600 text-white font-medium' : 'text-primary-200 hover:bg-primary-800 hover:text-white'}`
            }
            onClick={() => setSidebarOpen(false)}>
            <span>{item.icon}</span><span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-primary-700">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 bg-yellow-400 text-gray-900 rounded-full flex items-center justify-center font-bold text-sm shrink-0">
            {user?.name[0].toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
            <p className="text-xs text-primary-300 truncate">{user?.email}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="w-full text-left text-sm text-red-400 hover:text-red-300 px-2 py-1 transition min-h-0">
          ← Logout
        </button>
      </div>
    </aside>
  );

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Desktop sidebar */}
      <div className="hidden md:flex"><Sidebar /></div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="flex-shrink-0"><Sidebar /></div>
          <div className="flex-1 bg-black/50" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3 sticky top-0 z-40">
          <button className="md:hidden p-1 min-h-0" onClick={() => setSidebarOpen(true)}>
            <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <h1 className="font-semibold text-gray-700 text-sm">Apple Hi Tech Modern Rice Mill — Admin</h1>
          <span className="ml-auto badge-green text-xs">Live</span>
        </header>

        <main className="flex-1 p-4 md:p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
