import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';
import { LogOut, User, Menu, X, Home, Settings, ChevronDown, LayoutDashboard } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileDrop, setProfileDrop] = useState(false);
  const profileRef = useRef(null);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const dashboardPath = { patient: '/patient', doctor: '/doctor', admin: '/admin' };
  const goDashboard = () => { navigate(dashboardPath[user?.role] || '/dashboard'); setMenuOpen(false); setProfileDrop(false); };
  const goProfile = () => { navigate('/profile'); setProfileDrop(false); setMenuOpen(false); };
  const goSettings = () => { navigate('/settings'); setProfileDrop(false); setMenuOpen(false); };

  // Close dropdown on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileDrop(false);
      }
    };
    if (profileDrop) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [profileDrop]);

  const roleBadge = {
    patient: 'bg-blue-100 text-blue-800',
    doctor: 'bg-green-100 text-green-800',
    admin: 'bg-purple-100 text-purple-800'
  };

  const DropdownMenu = ({ mobile }) => (
    <div className={`bg-white rounded-xl shadow-lg border py-1 z-50 min-w-[200px] ${mobile ? 'mt-2' : 'absolute right-0 top-12'}`}>
      <div className="px-4 py-3 border-b">
        <p className="font-semibold text-gray-800 text-sm">{user?.name}</p>
        <p className="text-xs text-gray-400">{user?.email}</p>
      </div>
      <button onClick={goDashboard} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-all">
        <LayoutDashboard size={16} className="text-gray-400" /> My Dashboard
      </button>
      <button onClick={goProfile} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-all">
        <User size={16} className="text-gray-400" /> My Profile
      </button>
      <button onClick={goSettings} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-all">
        <Settings size={16} className="text-gray-400" /> Settings
      </button>
      <div className="border-t my-1"></div>
      <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-all">
        <LogOut size={16} /> Logout
      </button>
    </div>
  );

  return (
    <nav className="bg-white shadow-sm fixed top-0 left-0 right-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-primary cursor-pointer">HealthCare+</h1>
            </Link>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${roleBadge[user?.role]}`}>
              {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}
            </span>
          </div>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-4">
            <Link to="/" className="flex items-center gap-1 text-sm text-gray-600 hover:text-primary transition-all">
              <Home size={16} /> Hospital Home
            </Link>
            {user?.role === 'patient' && (
              <button onClick={() => navigate('/patient/book')} className="text-sm bg-primary text-white px-4 py-2 rounded-lg hover:bg-secondary transition-all">
                Book Appointment
              </button>
            )}
            <NotificationBell />
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setProfileDrop(!profileDrop)}
                className="flex items-center gap-2 text-sm text-gray-600 hover:text-primary transition-all"
              >
                <User size={16} />
                <span>{user?.name}</span>
                <ChevronDown size={14} className={`transition-transform ${profileDrop ? 'rotate-180' : ''}`} />
              </button>
              {profileDrop && <DropdownMenu />}
            </div>
          </div>

          {/* Mobile toggle */}
          <button className="md:hidden" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden pb-4 border-t">
            <div className="flex flex-col gap-3 pt-3">
              <Link to="/" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 text-sm text-gray-600">
                <Home size={16} /> Hospital Home
              </Link>
              {user?.role === 'patient' && (
                <button onClick={() => { navigate('/patient/book'); setMenuOpen(false); }} className="text-sm bg-primary text-white px-4 py-2 rounded-lg">
                  Book Appointment
                </button>
              )}
              <NotificationBell />
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setProfileDrop(!profileDrop)}
                  className="flex items-center gap-2 text-sm text-gray-600 w-full"
                >
                  <User size={16} />
                  <span>{user?.name} ({user?.email})</span>
                  <ChevronDown size={14} className={`ml-auto transition-transform ${profileDrop ? 'rotate-180' : ''}`} />
                </button>
                {profileDrop && <DropdownMenu mobile />}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
