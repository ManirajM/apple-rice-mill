import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend } from 'recharts';
import api from '../api/axios';

const COLORS = ['#2d6a4f', '#f59e0b', '#3b82f6', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

const fmtCur = (v) => `₹${Number(v).toLocaleString('en-IN')}`;

export default function SalesReports() {
  const [tab, setTab] = useState('daily');
  const [dailyDate, setDailyDate] = useState(new Date().toISOString().split('T')[0]);
  const [monthYear, setMonthYear] = useState(new Date().getFullYear());
  const [monthMonth, setMonthMonth] = useState(new Date().getMonth() + 1);
  const [dailyData, setDailyData] = useState(null);
  const [monthlyData, setMonthlyData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchDaily = async () => {
    setLoading(true);
    try { const { data } = await api.get(`/reports/daily?date=${dailyDate}`); setDailyData(data); }
    catch { setDailyData(null); } finally { setLoading(false); }
  };

  const fetchMonthly = async () => {
    setLoading(true);
    try { const { data } = await api.get(`/reports/monthly?year=${monthYear}&month=${monthMonth}`); setMonthlyData(data); }
    catch { setMonthlyData(null); } finally { setLoading(false); }
  };

  useEffect(() => { if (tab === 'daily') fetchDaily(); else fetchMonthly(); }, [tab, dailyDate, monthYear, monthMonth]);

  const StatCard = ({ label, value, sub, color = '' }) => (
    <div className="card text-center">
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      <p className="text-xs text-gray-500 mt-1">{label}</p>
      {sub && <p className="text-xs text-gray-400">{sub}</p>}
    </div>
  );

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-gray-800">Sales Reports</h1>

      {/* Tab switcher */}
      <div className="flex gap-2 border-b border-gray-200">
        {['daily', 'monthly'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition min-h-0 -mb-px ${tab === t ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            {t.charAt(0).toUpperCase() + t.slice(1)} Report
          </button>
        ))}
      </div>

      {tab === 'daily' && (
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <input type="date" className="input w-auto" value={dailyDate} onChange={e => setDailyDate(e.target.value)} max={new Date().toISOString().split('T')[0]} />
            <button onClick={fetchDaily} className="btn-primary px-5 py-2">Refresh</button>
          </div>

          {loading ? <div className="text-center py-10 text-gray-400">Loading...</div> : dailyData ? (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard label="Total Orders" value={dailyData.totalOrders} />
                <StatCard label="Gross Revenue" value={fmtCur(dailyData.totalRevenue)} color="text-green-700" />
                <StatCard label="GST Collected" value={fmtCur(dailyData.totalGST)} color="text-blue-700" />
                <StatCard label="Net Revenue" value={fmtCur(dailyData.netRevenue)} sub="excl. GST" color="text-primary-700" />
              </div>

              {/* Product breakdown table */}
              {dailyData.productSales?.length > 0 && (
                <div className="card overflow-x-auto">
                  <h2 className="font-bold text-gray-700 mb-4">Product-wise Sales — {dailyDate}</h2>
                  <table className="w-full text-sm">
                    <thead><tr className="border-b text-left">
                      <th className="pb-2 pr-3 font-semibold text-gray-500">Product</th>
                      <th className="pb-2 pr-3 font-semibold text-gray-500">Variety</th>
                      <th className="pb-2 pr-3 font-semibold text-gray-500">Weight</th>
                      <th className="pb-2 pr-3 font-semibold text-gray-500">Qty Sold</th>
                      <th className="pb-2 font-semibold text-gray-500">Revenue</th>
                    </tr></thead>
                    <tbody className="divide-y divide-gray-50">
                      {dailyData.productSales.map((ps, i) => (
                        <tr key={i} className="hover:bg-gray-50">
                          <td className="py-2 pr-3 font-medium">{ps.name}</td>
                          <td className="py-2 pr-3 text-gray-500">{ps.variety}</td>
                          <td className="py-2 pr-3">{ps.weight}kg</td>
                          <td className="py-2 pr-3 font-bold text-gray-800">{ps.quantity}</td>
                          <td className="py-2 font-bold text-green-700">{fmtCur(ps.revenue)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {dailyData.totalOrders === 0 && (
                <div className="card text-center py-10 text-gray-400">No orders on {dailyDate}</div>
              )}
            </>
          ) : null}
        </div>
      )}

      {tab === 'monthly' && (
        <div className="space-y-5">
          <div className="flex items-center gap-3 flex-wrap">
            <select className="input w-auto" value={monthYear} onChange={e => setMonthYear(Number(e.target.value))}>
              {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
            <select className="input w-auto" value={monthMonth} onChange={e => setMonthMonth(Number(e.target.value))}>
              {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m, i) => (
                <option key={i + 1} value={i + 1}>{m}</option>
              ))}
            </select>
            <button onClick={fetchMonthly} className="btn-primary px-5 py-2">Refresh</button>
          </div>

          {loading ? <div className="text-center py-10 text-gray-400">Loading...</div> : monthlyData ? (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard label="Total Orders" value={monthlyData.totalOrders} />
                <StatCard label="Gross Revenue" value={fmtCur(monthlyData.totalRevenue)} color="text-green-700" />
                <StatCard label="GST Collected" value={fmtCur(monthlyData.totalGST)} color="text-blue-700" />
                <StatCard label="Net Revenue" value={fmtCur(monthlyData.netRevenue)} sub="excl. GST" color="text-primary-700" />
              </div>

              {/* Daily revenue chart */}
              {monthlyData.dailyBreakdown?.length > 0 && (
                <div className="card">
                  <h2 className="font-bold text-gray-700 mb-4">Daily Revenue Trend</h2>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={monthlyData.dailyBreakdown}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${v}`} />
                      <Tooltip formatter={(v, n) => [fmtCur(v), n === 'revenue' ? 'Revenue' : 'Orders']} />
                      <Bar dataKey="revenue" fill="#2d6a4f" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Product chart */}
              {monthlyData.productSales?.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <div className="card">
                    <h2 className="font-bold text-gray-700 mb-4">Revenue by Product</h2>
                    <ResponsiveContainer width="100%" height={250}>
                      <PieChart>
                        <Pie data={monthlyData.productSales.slice(0, 8)} dataKey="revenue" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${name.split(' ')[0]} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                          {monthlyData.productSales.slice(0, 8).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                        </Pie>
                        <Tooltip formatter={v => fmtCur(v)} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="card overflow-x-auto">
                    <h2 className="font-bold text-gray-700 mb-4">Product-wise Sales</h2>
                    <table className="w-full text-sm">
                      <thead><tr className="border-b text-left">
                        <th className="pb-2 pr-3 font-semibold text-gray-500">Product</th>
                        <th className="pb-2 pr-3 font-semibold text-gray-500">Qty</th>
                        <th className="pb-2 font-semibold text-gray-500">Revenue</th>
                      </tr></thead>
                      <tbody className="divide-y divide-gray-50">
                        {monthlyData.productSales.map((ps, i) => (
                          <tr key={i}><td className="py-2 pr-3">{ps.name} {ps.weight}kg</td>
                          <td className="py-2 pr-3 font-bold">{ps.quantity}</td>
                          <td className="py-2 font-bold text-green-700">{fmtCur(ps.revenue)}</td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}
