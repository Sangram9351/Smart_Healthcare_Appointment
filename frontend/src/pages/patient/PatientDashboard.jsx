import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, User, Search, Filter, Trash2 } from 'lucide-react';
import api from '../../api';

const PatientDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [specializationFilter, setSpecializationFilter] = useState('');
  const [appointmentFilter, setAppointmentFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, [appointmentFilter]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [aptRes, docRes] = await Promise.all([
        api.get(`/appointments?filter=${appointmentFilter}`),
        api.get('/doctors')
      ]);
      setAppointments(aptRes.data.appointments);
      setDoctors(docRes.data.doctors);
    } catch (err) {
      console.error('Fetch data error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this appointment? It will be permanently removed.')) return;
    try {
      await api.delete(`/appointments/${id}`);
      // Auto-remove from page instantly
      setAppointments(prev => prev.filter(a => a._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete appointment');
    }
  };

  const statusBadge = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-green-100 text-green-800',
      completed: 'bg-blue-100 text-blue-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const filteredDoctors = doctors.filter(d => {
    const matchesSearch = d.userId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          d.specialization?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpecialization = !specializationFilter || d.specialization === specializationFilter;
    return matchesSearch && matchesSpecialization;
  });

  const specializations = [...new Set(doctors.map(d => d.specialization).filter(Boolean))];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Patient Dashboard</h1>
        <p className="text-gray-500 text-sm">Manage your appointments and find doctors</p>
      </div>

      {/* Appointments Section */}
      <section>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
          <h2 className="text-lg font-semibold text-gray-800">My Appointments</h2>
          <div className="flex gap-2">
            {['all', 'upcoming', 'past'].map(f => (
              <button
                key={f}
                onClick={() => setAppointmentFilter(f)}
                className={`px-3 py-1 text-sm rounded-lg transition-all ${
                  appointmentFilter === f
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {appointments.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center text-gray-400 border">
            <Calendar size={40} className="mx-auto mb-2 opacity-50" />
            <p>No appointments found</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {appointments.map(apt => (
              <div key={apt._id} className="bg-white rounded-xl p-5 border hover:shadow-md transition-all">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-800">
                      Dr. {apt.doctorId?.userId?.name || 'Unknown'}
                    </h3>
                    <p className="text-sm text-gray-500">{apt.doctorId?.specialization}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusBadge(apt.status)}`}>
                    {apt.status}
                  </span>
                </div>
                <div className="space-y-1.5 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <Calendar size={14} />
                    <span>{new Date(apt.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={14} />
                    <span>{apt.startTime} - {apt.endTime}</span>
                  </div>
                  {apt.reason && (
                    <p className="text-gray-500 text-xs mt-2">Reason: {apt.reason}</p>
                  )}
                </div>
                {(apt.status === 'pending' || apt.status === 'confirmed') && (
                  <button
                    onClick={() => handleDelete(apt._id)}
                    className="mt-3 w-full text-sm text-white bg-red-600 border border-red-700 rounded-lg py-1.5 hover:bg-red-700 transition-all flex items-center justify-center gap-1"
                  >
                    <Trash2 size={14} />
                    Delete Appointment
                  </button>
                )}
                {(apt.status === 'cancelled' || apt.status === 'completed') && (
                  <button
                    onClick={() => handleDelete(apt._id)}
                    className="mt-3 w-full text-sm text-gray-600 border border-gray-200 rounded-lg py-1.5 hover:bg-gray-50 transition-all flex items-center justify-center gap-1"
                  >
                    <Trash2 size={14} />
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Doctors Section */}
      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Available Doctors</h2>

        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or specialization..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
            />
          </div>
          <div className="relative">
            <Filter size={16} className="absolute left-3 top-3 text-gray-400" />
            <select
              value={specializationFilter}
              onChange={e => setSpecializationFilter(e.target.value)}
              className="pl-10 pr-8 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none appearance-none bg-white"
            >
              <option value="">All Specializations</option>
              {specializations.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDoctors.map(doc => (
            <div key={doc._id} className="bg-white rounded-xl p-5 border hover:shadow-md transition-all">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <User size={20} className="text-green-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-800">{doc.userId?.name}</h3>
                  <p className="text-sm text-primary font-medium">{doc.specialization}</p>
                  {doc.bio && <p className="text-xs text-gray-500 mt-1 line-clamp-2">{doc.bio}</p>}
                  <p className="text-xs text-gray-400 mt-2">
                    Available: {doc.availability?.map(a => a.day.slice(0, 3)).join(', ') || 'Not set'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => navigate(`/patient/book?doctor=${doc._id}`)}
                className="mt-4 w-full bg-primary text-white py-2 rounded-lg text-sm font-medium hover:bg-secondary transition-all"
              >
                Book Appointment
              </button>
            </div>
          ))}
        </div>

        {filteredDoctors.length === 0 && (
          <div className="bg-white rounded-xl p-8 text-center text-gray-400 border">
            <p>No doctors found matching your criteria</p>
          </div>
        )}
      </section>
    </div>
  );
};

export default PatientDashboard;
