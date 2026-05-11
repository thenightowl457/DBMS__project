import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import api from '../api/axios';
import { io } from 'socket.io-client';
import { MapPin, CheckCircle2, XCircle } from 'lucide-react';

const LotMap = () => {
  const [lots, setLots] = useState<any[]>([]);
  const [selectedLot, setSelectedLot] = useState<any>(null);
  const [slots, setSlots] = useState<any[]>([]);

  const formatTitle = (value: string) =>
    value
      .split(' ')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
      .join(' ');

  useEffect(() => {
    const fetchLots = async () => {
      const { data } = await api.get('/lots');
      const sorted = [...data].sort((a, b) => a.Lot_name.localeCompare(b.Lot_name));
      setLots(sorted);
      if (sorted.length > 0) setSelectedLot(sorted[0]);
    };
    fetchLots();

    const socket = io('http://localhost:5000');
    socket.on('sensorUpdate', (update) => {
      setSlots((prev) =>
        prev.map((s) =>
          s.Slot_id === update.Slot_id ? { ...s, Sensor: { ...s.Sensor, Curr_state: update.Curr_state } } : s
        )
      );
    });

    return () => { socket.disconnect(); };
  }, []);

  useEffect(() => {
    if (selectedLot) {
      api.get(`/lots/${selectedLot.Lot_id}/slots`).then((res) => setSlots(res.data));
    }
  }, [selectedLot]);

  const getStatusColor = (slot: any) => {
    if (slot.Sensor?.Curr_state === 'occupied') return 'bg-red-500/20 border-red-500 text-red-500';
    if (slot.Sensor?.Curr_state === 'free' || !slot.Sensor) return 'bg-green-500/20 border-green-500 text-green-500';
    return 'bg-yellow-500/20 border-yellow-500 text-yellow-500'; // Reserved
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-12">
        <header className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">Live Parking Map</h1>
            <p className="text-gray-400">Real-time occupancy status of all parking slots.</p>
          </div>
          
          <div className="flex gap-4">
            {lots.map((lot: any) => (
              <button
                key={lot.Lot_id}
                onClick={() => setSelectedLot(lot)}
                className={`px-6 py-2 rounded-xl border transition-all ${
                  selectedLot?.Lot_id === lot.Lot_id 
                    ? 'bg-blue-600 border-blue-500 text-white' 
                    : 'bg-slate-900/50 border-slate-700 text-gray-400 hover:border-slate-500'
                }`}
              >
                {formatTitle(lot.Lot_name)}
              </button>
            ))}
          </div>
        </header>

        {selectedLot && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Info Panel */}
            <div className="lg:col-span-1 space-y-6">
              <div className="glass p-6">
                <div className="flex items-center gap-3 mb-6">
                  <MapPin className="text-blue-400 w-5 h-5" />
                  <h2 className="font-bold">{selectedLot.Lot_name}</h2>
                </div>
                <p className="text-sm text-gray-400 mb-8">{selectedLot.Address}</p>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">Total Capacity</span>
                    <span className="font-bold">{selectedLot.Total_cap}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">Available</span>
                    <span className="text-green-400 font-bold">{slots.length > 0 ? slots.filter(s => s.Sensor?.Curr_state === 'free').length : selectedLot.availableCount ?? 0}</span>
                  </div>
                </div>
              </div>

              <div className="glass p-6 space-y-4">
                <h3 className="font-bold text-sm uppercase tracking-wider text-gray-500">Legend</h3>
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-4 h-4 rounded bg-green-500"></div>
                  <span>Available</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-4 h-4 rounded bg-red-500"></div>
                  <span>Occupied</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-4 h-4 rounded bg-yellow-500"></div>
                  <span>Reserved</span>
                </div>
              </div>
            </div>

            {/* Grid Map */}
            <div className="lg:col-span-3">
              <div className="glass p-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {slots.map((slot) => (
                  <div
                    key={slot.Slot_id}
                    className={`aspect-square rounded-2xl border-2 flex flex-col items-center justify-center gap-2 transition-all duration-500 ${getStatusColor(slot)}`}
                  >
                    <span className="text-lg font-black tracking-tighter">{slot.Slot_number}</span>
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-white/10">{slot.S_type}</span>
                    {slot.Sensor?.Curr_state === 'occupied' ? <XCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default LotMap;
