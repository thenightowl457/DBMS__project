import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Car, Clock, CreditCard, Plus, ArrowRight } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [recentReservations, setRecentReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  if (!user) {
    return (
      <div className="min-h-screen bg-[#020617] text-white flex items-center justify-center">
        <div className="glass p-8 rounded-3xl border border-white/10 shadow-2xl">
          <p className="text-lg font-semibold">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const activeBookings = recentReservations.filter((res: any) => res.R_status === 'ACTIVE').length;
  const totalSpent = recentReservations.reduce((sum: number, res: any) => sum + (res.Payment?.Amount || 0), 0);
  const totalHours = recentReservations.reduce((sum: number, res: any) => {
    const start = new Date(res.Start_time);
    const end = new Date(res.End_time);
    const diff = Math.max(0, end.getTime() - start.getTime());
    return sum + Math.ceil(diff / (1000 * 60 * 60));
  }, 0);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [resRes, vehRes] = await Promise.all([
          api.get(`/reservations/${user.driverId}`),
          api.get(`/vehicles/${user.driverId}`),
        ]);

        setRecentReservations(resRes.data.slice(0, 5));
        setVehicles(vehRes.data);
      } catch (err) {
        console.error('Dashboard load failed', err);
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchData();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#020617] text-white flex items-center justify-center">
        <div className="glass p-8 text-center">
          <p className="text-lg font-semibold mb-2">Loading your dashboard...</p>
          <div className="h-2 w-48 rounded-full bg-blue-500/20 overflow-hidden">
            <div className="h-full w-20 animate-pulse bg-blue-500" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020617] text-white">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-12">
        <header className="mb-12">
          <h1 className="text-4xl font-bold tracking-tight mb-2">Driver Portal</h1>
          <p className="text-gray-400">Welcome back, {user?.name}. Manage your fleet and bookings from one place.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div className="glass p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400">
                <Car className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-semibold">Active Bookings</h2>
            </div>
            <p className="text-3xl font-bold">{activeBookings}</p>
            <p className="mt-3 text-sm text-gray-400">Current parking sessions in progress.</p>
          </div>

          <div className="glass p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-green-500/10 rounded-xl text-green-400">
                <Clock className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-semibold">Total Hours</h2>
            </div>
            <p className="text-3xl font-bold">{totalHours}h</p>
            <p className="mt-3 text-sm text-gray-400">Aggregated parking duration across bookings.</p>
          </div>

          <div className="glass p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400">
                <CreditCard className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-semibold">Total Spent</h2>
            </div>
            <p className="text-3xl font-bold">₹{totalSpent}</p>
            <p className="mt-3 text-sm text-gray-400">Total parking payments captured so far.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Recent Reservations</h2>
              <button className="text-blue-400 flex items-center gap-2 hover:underline text-sm font-medium">
                View All <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-4">
              {recentReservations.length > 0 ? (
                recentReservations.map((res: any) => (
                  <div key={res.Res_id} className="glass p-5 flex items-center justify-between border-l-4 border-l-blue-500">
                    <div>
                      <p className="font-bold">{res.Slot.Lot.Lot_name}</p>
                      <p className="text-sm text-gray-400">{res.Slot.Slot_number} • {new Date(res.Start_time).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        res.R_status === 'ACTIVE' ? 'bg-green-500/10 text-green-400' : 'bg-gray-500/10 text-gray-400'
                      }`}>
                        {res.R_status}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="glass p-8 text-center text-gray-400">No recent reservations yet.</div>
              )}
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">My Vehicles</h2>
              <button className="bg-blue-600 hover:bg-blue-500 p-2 rounded-lg transition-all" aria-label="Add vehicle">
                <Plus className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              {vehicles.length > 0 ? (
                vehicles.map((v: any) => (
                  <div key={v.V_id} className="glass p-5 flex items-center gap-4">
                    <div className="p-3 bg-white/5 rounded-xl">
                      <Car className="w-6 h-6 text-gray-300" />
                    </div>
                    <div>
                      <p className="font-bold">{v.Model}</p>
                      <p className="text-sm text-gray-400">{v.License_Plate} • {v.V_type}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="glass p-8 text-center text-gray-400">No vehicles registered yet.</div>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
