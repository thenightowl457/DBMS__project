import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ParkingCircle, LayoutDashboard, Map, Calendar, LogOut, ShieldAlert, Cpu, Car } from 'lucide-react';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/lots', label: 'Live Map', icon: Map },
  { to: '/vehicles', label: 'Vehicles', icon: Car },
  { to: '/reservations', label: 'Reservations', icon: Calendar },
  { to: '/admin', label: 'Admin', icon: ShieldAlert },
  { to: '/sensor-sim', label: 'Simulator', icon: Cpu },
];

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="glass sticky top-4 mx-4 z-50 px-6 py-3 flex flex-wrap items-center justify-between gap-4 border-slate-700/50">
      <NavLink to="/" className="flex items-center gap-2">
        <ParkingCircle className="w-8 h-8 text-blue-400" />
        <span className="text-xl font-bold text-white tracking-tight">SmartPark</span>
      </NavLink>

      <div className="hidden md:flex items-center gap-4 flex-wrap">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-xl px-3 py-2 transition ${
                  isActive ? 'bg-white/10 text-white' : 'text-gray-300 hover:text-white hover:bg-white/5'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              <span className="hidden lg:inline">{item.label}</span>
            </NavLink>
          );
        })}
      </div>

      <div className="flex items-center gap-4">
        <span className="text-gray-400 text-sm hidden sm:inline">
          Hello, <span className="text-white font-medium">{user?.name || 'Guest'}</span>
        </span>
        <button
          onClick={handleLogout}
          className="p-2 rounded-lg transition-all text-gray-400 hover:text-red-400 hover:bg-white/10"
          aria-label="Log out"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
