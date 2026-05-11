import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Car, Plus, Loader2 } from 'lucide-react';

const Vehicles = () => {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  // Form State
  const [licensePlate, setLicensePlate] = useState('');
  const [vType, setVType] = useState('car');
  const [model, setModel] = useState('');

  useEffect(() => {
    if (user) {
      fetchVehicles();
    }
  }, [user]);

  const fetchVehicles = async () => {
    if (!user) return;
    setFetching(true);
    try {
      const { data } = await api.get(`/vehicles/${user.driverId}`);
      setVehicles(data);
    } catch (err) {
      console.error('Failed to load vehicles', err);
    } finally {
      setFetching(false);
    }
  };

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    if (!user) return;
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/vehicles', {
        License_Plate: licensePlate,
        V_type: vType,
        Model: model,
        DriverId: parseInt(user.driverId),
      });
      setShowModal(false);
      setLicensePlate('');
      setModel('');
      fetchVehicles();
    } catch (err) {
      alert('Failed to add vehicle. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between mb-12">
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">My Vehicles</h1>
            <p className="text-gray-400">Register and manage your vehicles for parking access.</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 shadow-lg shadow-blue-500/20"
          >
            <Plus className="w-5 h-5" /> Add Vehicle
          </button>
        </div>

        {fetching ? (
          <div className="glass p-10 text-center">
            <Loader2 className="mx-auto mb-4 w-8 h-8 animate-spin text-blue-400" />
            <p className="text-gray-400">Loading your vehicles...</p>
          </div>
        ) : vehicles.length === 0 ? (
          <div className="glass p-10 text-center">
            <p className="text-lg font-semibold">No vehicles registered yet.</p>
            <p className="text-gray-400 mt-2">Add a vehicle to simplify reservations and check-in.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vehicles.map((v: any) => (
              <div key={v.V_id} className="glass p-6 flex items-center gap-6">
                <div className="p-4 bg-blue-500/10 rounded-2xl text-blue-400">
                  <Car className="w-8 h-8" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold">{v.Model}</h2>
                  <p className="text-gray-400 text-sm uppercase tracking-widest">{v.License_Plate}</p>
                  <span className="inline-block mt-2 px-2 py-0.5 rounded bg-slate-800 text-[10px] font-black uppercase text-gray-500">
                    {v.V_type}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {showModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
            <div className="glass max-w-md w-full p-8">
              <h2 className="text-2xl font-bold mb-6 text-center">Add Vehicle</h2>
              <form onSubmit={handleCreate} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-400">License Plate</label>
                  <input
                    type="text"
                    className="w-full bg-slate-900 border border-slate-700 p-3 rounded-xl outline-none"
                    value={licensePlate}
                    onChange={(e) => setLicensePlate(e.target.value)}
                    placeholder="ABC-1234"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-400">Vehicle Type</label>
                  <select
                    className="w-full bg-slate-900 border border-slate-700 p-3 rounded-xl outline-none"
                    value={vType}
                    onChange={(e) => setVType(e.target.value)}
                  >
                    <option value="car">Car</option>
                    <option value="bike">Bike</option>
                    <option value="EV">EV</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-400">Model Name</label>
                  <input
                    type="text"
                    className="w-full bg-slate-900 border border-slate-700 p-3 rounded-xl outline-none"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="Tesla Model 3"
                    required
                  />
                </div>
                <div className="flex flex-col gap-4 pt-4 sm:flex-row">
                  <button type="button" onClick={() => setShowModal(false)} className="w-full sm:flex-1 bg-slate-800 hover:bg-slate-700 text-white py-3 rounded-xl transition-all">
                    Cancel
                  </button>
                  <button type="submit" disabled={loading} className="w-full sm:flex-1 bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-xl font-bold transition-all shadow-lg shadow-blue-500/25 disabled:opacity-60">
                    {loading ? <Loader2 className="animate-spin mx-auto w-5 h-5" /> : 'Save Vehicle'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Vehicles;
