import { FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Calendar, Plus, Trash2, Clock } from 'lucide-react';

const Reservations = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [reservations, setReservations] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [vehicles, setVehicles] = useState([]);

  const formatTitle = (value: string) =>
    value
      .split(' ')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
      .join(' ');

  // Form State
  const [selectedLot, setSelectedLot] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [lots, setLots] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);

  useEffect(() => {
    if (!user) return;

    fetchReservations();
    fetchVehicles();
    api.get('/lots').then((res) => setLots(res.data));
  }, [user]);

  const fetchReservations = async () => {
    if (!user) return;
    const { data } = await api.get(`/reservations/${user.driverId}`);
    setReservations(data);
  };

  const fetchVehicles = async () => {
    if (!user) return;
    const { data } = await api.get(`/vehicles/${user.driverId}`);
    setVehicles(data);
    if (!selectedVehicle && data.length > 0) {
      setSelectedVehicle(data[0].V_id.toString());
    }
  };

  const handleLotChange = async (lotId: string) => {
    setSelectedLot(lotId);
    setSelectedSlot('');
    const { data } = await api.get(`/lots/${lotId}/slots`);
    setAvailableSlots(data.filter((s: any) => s.Sensor?.Curr_state !== 'occupied'));
  };

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedVehicle) {
      alert('Please select a vehicle before booking.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/reservations', {
        Start_time: startTime,
        End_time: endTime,
        DriverId: parseInt(user.driverId),
        V_id: parseInt(selectedVehicle),
        Slot_id: parseInt(selectedSlot),
      });
      setShowModal(false);
      setSelectedLot('');
      setSelectedSlot('');
      fetchReservations();
    } catch (err) {
      alert('Booking failed. Check for overlaps and verify selected data.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id: number) => {
    if (confirm('Cancel this reservation?')) {
      await api.patch(`/reservations/${id}`);
      fetchReservations();
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between mb-12">
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">My Reservations</h1>
            <p className="text-gray-400">View and manage your upcoming parking bookings.</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 shadow-lg shadow-blue-500/20"
          >
            <Plus className="w-5 h-5" /> New Booking
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {reservations.map((res: any) => (
            <div key={res.Res_id} className="glass p-6 border-l-4 border-l-blue-500 hover:border-l-blue-400 transition-all">
              <div className="flex justify-between items-start mb-4 gap-4">
                <div>
                  <h2 className="text-xl font-bold">{res.Slot.Lot.Lot_name}</h2>
                  <p className="text-blue-400 font-mono text-sm">Slot {res.Slot.Slot_number}</p>
                </div>
                <span className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest ${
                  res.R_status === 'ACTIVE'
                    ? 'bg-green-500/20 text-green-400'
                    : res.R_status === 'CANCELLED'
                    ? 'bg-red-500/20 text-red-400'
                    : 'bg-blue-500/20 text-blue-400'
                }`}>
                  {res.R_status}
                </span>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <Calendar className="w-4 h-4" />
                  <span>{new Date(res.Start_time).toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <Clock className="w-4 h-4" />
                  <span>Until {new Date(res.End_time).toLocaleTimeString()}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-800 gap-4 flex-wrap">
                <p className="text-xs text-gray-500 uppercase tracking-tighter">Amount: ₹{res.Payment?.Amount || 'Pending'}</p>
                {res.R_status === 'PENDING' && (
                  <div className="flex gap-2 flex-wrap">
                    <button
                      onClick={async () => {
                        try {
                          await api.post('/entry-exit/entry', { V_id: res.V_id, Slot_id: res.Slot_id });
                          fetchReservations();
                        } catch (err: any) {
                          alert(err.response?.data?.error || 'Check-in failed');
                        }
                      }}
                      className="bg-green-600 hover:bg-green-500 text-white px-3 py-1 rounded text-xs font-bold transition-all"
                    >
                      Check In
                    </button>
                    <button onClick={() => handleCancel(res.Res_id)} className="text-red-500 hover:text-red-400 transition-colors">
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                )}
                {res.R_status === 'ACTIVE' && (
                  <button
                    onClick={async () => {
                      try {
                        const { data: log } = await api.get(`/entry-exit/active-log/${res.Slot_id}`);
                        if (log) {
                          await api.post('/entry-exit/exit', { Log_id: log.Log_id });
                          alert('Exit logged successfully. Payment completed.');
                          fetchReservations();
                        } else {
                          alert('No active entry log found.');
                        }
                      } catch {
                        alert('Exit failed');
                      }
                    }}
                    className="bg-orange-600 hover:bg-orange-500 text-white px-3 py-1 rounded text-xs font-bold transition-all"
                  >
                    Check Out
                  </button>
                )}
              </div>
            </div>
          ))}
          {reservations.length === 0 && (
            <div className="glass p-8 text-center text-gray-400 col-span-full">No reservations found. Create a new booking to get started.</div>
          )}
        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
            <div className="glass max-w-lg w-full p-8 relative">
              <h2 className="text-2xl font-bold mb-6 text-center">New Reservation</h2>
              <form onSubmit={handleCreate} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-400">Select Lot</label>
                  <select
                    className="w-full bg-slate-900 border border-slate-700 p-3 rounded-xl outline-none"
                    onChange={(e) => handleLotChange(e.target.value)}
                    value={selectedLot}
                    required
                  >
                    <option value="">Choose a lot...</option>
                    {lots.map((l: any) => (
                      <option key={l.Lot_id} value={l.Lot_id}>
                        {formatTitle(l.Lot_name)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-400">Select Vehicle</label>
                  <select
                    className="w-full bg-slate-900 border border-slate-700 p-3 rounded-xl outline-none"
                    value={selectedVehicle}
                    onChange={(e) => setSelectedVehicle(e.target.value)}
                    required
                  >
                    <option value="">Choose a vehicle...</option>
                    {vehicles.length > 0 ? (
                      vehicles.map((v: any) => (
                        <option key={v.V_id} value={v.V_id}>
                          {v.Model} — {v.License_Plate}
                        </option>
                      ))
                    ) : (
                      <option value="" disabled>No vehicles available</option>
                    )}
                  </select>
                  {vehicles.length === 0 && (
                    <p className="text-xs text-gray-500">
                      Add a vehicle first in <button type="button" onClick={() => { setShowModal(false); navigate('/vehicles'); }} className="text-blue-400 hover:underline">Vehicles</button>.
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-400">Select Slot</label>
                  <select
                    className="w-full bg-slate-900 border border-slate-700 p-3 rounded-xl outline-none"
                    value={selectedSlot}
                    onChange={(e) => setSelectedSlot(e.target.value)}
                    required
                    disabled={!selectedLot}
                  >
                    <option value="">Choose a slot...</option>
                    {availableSlots.length === 0 ? (
                      <option value="" disabled>{selectedLot ? 'No free slots in this lot' : 'Select a lot first'}</option>
                    ) : (
                      availableSlots.map((s: any) => (
                        <option key={s.Slot_id} value={s.Slot_id}>
                          {s.Slot_number} ({s.S_type})
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-400">Start Time</label>
                    <input
                      type="datetime-local"
                      className="w-full bg-slate-900 border border-slate-700 p-3 rounded-xl outline-none text-sm"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-400">End Time</label>
                    <input
                      type="datetime-local"
                      className="w-full bg-slate-900 border border-slate-700 p-3 rounded-xl outline-none text-sm"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-4 pt-4 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="w-full sm:flex-1 bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 rounded-xl transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading || vehicles.length === 0}
                    className="w-full sm:flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-blue-500/25 disabled:opacity-60"
                  >
                    {loading ? 'Processing...' : 'Confirm'}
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

export default Reservations;
