import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import api from '../api/axios';
import { Cpu, Power } from 'lucide-react';

const SensorSimulator = () => {
  const [lots, setLots] = useState([]);
  const [selectedLot, setSelectedLot] = useState<any>(null);
  const [slots, setSlots] = useState<any[]>([]);

  useEffect(() => {
    api.get('/lots').then((res) => {
      setLots(res.data);
      if (res.data.length > 0) setSelectedLot(res.data[0]);
    });
  }, []);

  useEffect(() => {
    if (selectedLot) {
      api.get(`/lots/${selectedLot.Lot_id}/slots`).then((res) => setSlots(res.data));
    }
  }, [selectedLot]);

  const toggleSensor = async (slot: any) => {
    const newState = slot.Sensor?.Curr_state === 'free' ? 'occupied' : 'free';
    try {
      await api.patch(`/sensors/${slot.Sensor.Sensor_id}`, { Curr_state: newState });
      setSlots((prev) => 
        prev.map((s) => s.Slot_id === slot.Slot_id ? { ...s, Sensor: { ...s.Sensor, Curr_state: newState } } : s)
      );
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-12">
        <header className="mb-12">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-2 bg-orange-500/10 rounded-lg">
              <Cpu className="text-orange-400 w-6 h-6" />
            </div>
            <h1 className="text-4xl font-bold tracking-tight">Sensor Simulator</h1>
          </div>
          <p className="text-gray-400">Toggle slot sensor states to simulate IoT events and real-time updates.</p>
        </header>

        <div className="flex gap-4 mb-8 overflow-x-auto pb-2">
          {lots.map((lot: any) => (
            <button
              key={lot.Lot_id}
              onClick={() => setSelectedLot(lot)}
              className={`px-6 py-2 rounded-xl border whitespace-nowrap transition-all ${
                selectedLot?.Lot_id === lot.Lot_id 
                  ? 'bg-orange-600 border-orange-500 text-white' 
                  : 'bg-slate-900/50 border-slate-700 text-gray-400 hover:border-slate-500'
              }`}
            >
              {lot.Lot_name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {slots.map((slot) => (
            <div key={slot.Slot_id} className="glass p-5 flex flex-col items-center justify-between gap-4">
              <div className="flex flex-col items-center">
                <span className="text-xs font-bold text-gray-500 uppercase">{slot.S_type}</span>
                <span className="text-xl font-black">{slot.Slot_number}</span>
              </div>
              
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full animate-pulse ${slot.Sensor?.Curr_state === 'occupied' ? 'bg-red-500' : 'bg-green-500'}`}></div>
                <span className={`text-xs font-bold uppercase ${slot.Sensor?.Curr_state === 'occupied' ? 'text-red-400' : 'text-green-400'}`}>
                  {slot.Sensor?.Curr_state}
                </span>
              </div>

              <button
                onClick={() => toggleSensor(slot)}
                className={`w-full py-2 rounded-lg flex items-center justify-center gap-2 transition-all font-bold text-xs ${
                  slot.Sensor?.Curr_state === 'occupied' 
                    ? 'bg-slate-800 text-green-400 hover:bg-slate-700' 
                    : 'bg-slate-800 text-red-400 hover:bg-slate-700'
                }`}
              >
                <Power className="w-4 h-4" />
                {slot.Sensor?.Curr_state === 'occupied' ? 'SET FREE' : 'SET OCCUPIED'}
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default SensorSimulator;
