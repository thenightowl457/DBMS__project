import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import api from '../api/axios';
import { DollarSign, Activity, Users, Layers, AlertCircle } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const AdminDashboard = () => {
  const [stats, setStats] = useState<any>(null);
  const [revenueTrend, setRevenueTrend] = useState<any[]>([]);

  useEffect(() => {
    const fetchStats = async () => {
      const { data } = await api.get('/admin/dashboard');
      setStats(data);
    };
    const fetchRevenueTrend = async () => {
      const { data } = await api.get('/admin/revenue-trend');
      setRevenueTrend(data);
    };
    fetchStats();
    fetchRevenueTrend();
  }, []);

  if (!stats) return <div className="min-h-screen bg-[#020617] text-white flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-[#020617] text-white">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-12">
        <header className="mb-12">
          <h1 className="text-4xl font-bold tracking-tight mb-2">Admin Dashboard</h1>
          <p className="text-gray-400">System-wide overview of revenue and occupancy.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="glass p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-green-500/10 rounded-xl text-green-400">
                <DollarSign className="w-6 h-6" />
              </div>
              <h2 className="text-sm font-medium text-gray-400">Total Revenue</h2>
            </div>
            <p className="text-3xl font-bold">₹{stats.totalRevenue}</p>
          </div>

          <div className="glass p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400">
                <Activity className="w-6 h-6" />
              </div>
              <h2 className="text-sm font-medium text-gray-400">Occupancy Rate</h2>
            </div>
            <p className="text-3xl font-bold">{stats.occupancyRate}%</p>
          </div>

          <div className="glass p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400">
                <Layers className="w-6 h-6" />
              </div>
              <h2 className="text-sm font-medium text-gray-400">Active Sessions</h2>
            </div>
            <p className="text-3xl font-bold">{stats.activeReservations}</p>
          </div>

          <div className="glass p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-orange-500/10 rounded-xl text-orange-400">
                <Users className="w-6 h-6" />
              </div>
              <h2 className="text-sm font-medium text-gray-400">Total Slots</h2>
            </div>
            <p className="text-3xl font-bold">{stats.totalSlots}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Revenue Chart */}
          <div className="lg:col-span-2 glass p-8">
            <h3 className="text-xl font-bold mb-6">Revenue Trend</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis
                  dataKey="date"
                  stroke="#9CA3AF"
                  fontSize={12}
                  tickFormatter={(value) => new Date(value).toLocaleDateString()}
                />
                <YAxis
                  stroke="#9CA3AF"
                  fontSize={12}
                  tickFormatter={(value) => `₹${value}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                  }}
                  labelFormatter={(value) => new Date(value).toLocaleDateString()}
                  formatter={(value: any) => [`₹${value}`, 'Revenue']}
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#10B981"
                  strokeWidth={2}
                  dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: '#10B981', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* System Alerts */}
          <div className="glass p-8">
            <h3 className="text-xl font-bold mb-6">System Health</h3>
            <div className="space-y-4">
              <div className="flex items-start gap-4 p-4 bg-green-500/5 rounded-xl border border-green-500/20">
                <div className="w-2 h-2 mt-2 rounded-full bg-green-500"></div>
                <div>
                  <p className="text-sm font-bold">All Sensors Online</p>
                  <p className="text-xs text-gray-400">40/40 devices reporting</p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-4 bg-blue-500/5 rounded-xl border border-blue-500/20">
                <div className="w-2 h-2 mt-2 rounded-full bg-blue-500"></div>
                <div>
                  <p className="text-sm font-bold">Payment Gateway</p>
                  <p className="text-xs text-gray-400">Operational • Ping 45ms</p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-4 bg-yellow-500/5 rounded-xl border border-yellow-500/20">
                <AlertCircle className="w-5 h-5 text-yellow-500" />
                <div>
                  <p className="text-sm font-bold">Maintenance Due</p>
                  <p className="text-xs text-gray-400">Lot North, Slot N-12</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
