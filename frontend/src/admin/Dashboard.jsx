import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import api from '../api/axios';

const StatCard = ({ icon, label, value, sub, color = 'text-gray-800' }) => (
  <div className="card">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs text-gray-500 mb-1">{label}</p>
        <p className={`text-2xl font-bold ${color}`}>{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
      </div>
      <span className="text-2xl">{icon}</span>
    </div>
  </div>
);

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/reports/summary').then(({ data }) => setSummary(data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-20 text-gray-400">Loading dashboard...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-sm text-gray-400">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon="💰" label="Total Revenue" value={`₹${(summary?.totalRevenue || 0).toLocaleString('en-IN')}`} sub="All time" color="text-green-700" />
        <StatCard icon="📅" label="Today's Revenue" value={`₹${(summary?.todayRevenue || 0).toLocaleString('en-IN')}`} sub="Today" color="text-blue-700" />
        <StatCard icon="🛒" label="Total Orders" value={summary?.totalOrders || 0} sub={`${summary?.todayOrders || 0} today`} />
        <StatCard icon="⏳" label="Pending Orders" value={summary?.pendingOrders || 0} sub="Needs attention" color={summary?.pendingOrders > 0 ? 'text-orange-600' : 'text-gray-800'} />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon="🌾" label="Total Products" value={summary?.totalProducts || 0} />
        <StatCard icon="⚠️" label="Low Stock Items" value={summary?.lowStockCount || 0} sub="Need restock" color={summary?.lowStockCount > 0 ? 'text-red-600' : 'text-gray-800'} />
        <Link to="/admin/orders" className="card hover:shadow-md transition cursor-pointer col-span-2 flex items-center gap-3">
          <span className="text-3xl">🚀</span>
          <div>
            <p className="font-semibold text-gray-700">Manage Orders</p>
            <p className="text-xs text-gray-400">View, confirm, and update all orders</p>
          </div>
          <span className="ml-auto text-gray-400">→</span>
        </Link>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-bold text-gray-700 mb-4">Last 7 Days — Revenue (₹)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={summary?.last7DaysChart || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${v}`} />
              <Tooltip formatter={(v) => [`₹${v}`, 'Revenue']} />
              <Bar dataKey="revenue" fill="#2d6a4f" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="font-bold text-gray-700 mb-4">Last 7 Days — Orders</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={summary?.last7DaysChart || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="orders" stroke="#f59e0b" strokeWidth={2} dot={{ fill: '#f59e0b' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { to: '/admin/products', icon: '🌾', label: 'Add Product' },
          { to: '/admin/shipments', icon: '🚚', label: 'Shipments' },
          { to: '/admin/reports', icon: '📈', label: 'Sales Report' },
          { to: '/admin/billing', icon: '🧾', label: 'Billing' },
        ].map(l => (
          <Link key={l.to} to={l.to} className="card text-center hover:shadow-md transition">
            <div className="text-3xl mb-1">{l.icon}</div>
            <p className="text-sm font-medium text-gray-700">{l.label}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
