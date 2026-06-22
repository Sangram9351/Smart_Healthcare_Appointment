import { useState, useEffect } from 'react';
import { Calendar, Clock, CheckCircle, PlayCircle, Settings, Save, X } from 'lucide-react';
import api from '../../api';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const DoctorDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showSchedule, setShowSchedule] = useState(false);
  const [schedule, setSchedule] = useState([]);
  const [scheduleMsg, setScheduleMsg] = useState('');

  useEffect(() => {
    fetchData();
  }, [filter]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const aptRes = await api.get(`/appointments?filter=${filter}`);
      setAppointments(aptRes.data.appointments);

      const profileRes = await api.get('/auth/me');
      if (profileRes.data.doctorProfile) {
        setSchedule(profileRes.data.doctorProfile.availability || []);
      }
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/appointments/${id}/status`, { status });
      setAppointments(prev => prev.map(a => a._id === id ? { ...a, status } : a));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleSaveSchedule = async () => {
    try {
      setScheduleMsg('');
      await api.put('/doctors/schedule', { availability: schedule });
      setScheduleMsg('Schedule saved successfully!');
      setTimeout(() => setScheduleMsg(''), 3000);
    } catch (err) {
      setScheduleMsg('Failed to save schedule');
    }
  };

  const addDay = (day) => {
    if (schedule.find(s => s.day === day)) return;
    setSchedule([...schedule, { day, startTime: '09:00', endTime: '17:00', slotDuration: 30 }]);
  };

  const removeDay = (day) => {
    setSchedule(schedule.filter(s => s.day !== day));
  };

  const updateDaySchedule = (day, field, value) => {
    setSchedule(schedule.map(s => s.day === day ? { ...s, [field]: value } : s));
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

  const todayStr = new Date().toISOString().split('T')[0];
  const todayAppointments = appointments.filter(a => {
    const aptDate = new Date(a.date).toISOString().split('T')[0];
    return aptDate === todayStr;
  });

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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Doctor Dashboard</h1>
          <p className="text-gray-500 text-sm">Manage your appointments and schedule</p>
        </div>
        <button
          onClick={() => setShowSchedule(!showSchedule)}
          className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-lg font-medium hover:bg-secondary transition-all"
        >
          <Settings size={16} />
          Manage Schedule
        </button>
      </div>

      {/* Today's Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border">
          <p className="text-xs text-gray-500 uppercase">Today</p>
          <p className="text-2xl font-bold text-gray-800">{todayAppointments.length}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border">
          <p className="text-xs text-gray-500 uppercase">Pending</p>
          <p className="text-2xl font-bold text-yellow-600">
            {appointments.filter(a => a.status === 'pending').length}
          </p>
        </div>
        <div className="bg-white rounded-xl p-4 border">
          <p className="text-xs text-gray-500 uppercase">Confirmed</p>
          <p className="text-2xl font-bold text-green-600">
            {appointments.filter(a => a.status === 'confirmed').length}
          </p>
        </div>
        <div className="bg-white rounded-xl p-4 border">
          <p className="text-xs text-gray-500 uppercase">Completed</p>
          <p className="text-2xl font-bold text-blue-600">
            {appointments.filter(a => a.status === 'completed').length}
          </p>
        </div>
      </div>

      {/* Schedule Modal */}
      {showSchedule && (
        <div className="bg-white rounded-xl border p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Weekly Schedule</h2>
            <button onClick={() => setShowSchedule(false)} className="text-gray-400 hover:text-gray-600">
              <X size={20} />
            </button>
          </div>

          <div className="space-y-3 mb-4">
            {schedule.map(s => (
              <div key={s.day} className="flex flex-wrap items-center gap-3 bg-gray-50 p-3 rounded-lg">
                <span className="font-medium text-sm w-24">{s.day}</span>
                <input
                  type="time" value={s.startTime}
                  onChange={e => updateDaySchedule(s.day, 'startTime', e.target.value)}
                  className="border rounded px-2 py-1 text-sm"
                />
                <span className="text-gray-400">to</span>
                <input
                  type="time" value={s.endTime}
                  onChange={e => updateDaySchedule(s.day, 'endTime', e.target.value)}
                  className="border rounded px-2 py-1 text-sm"
                />
                <select
                  value={s.slotDuration}
                  onChange={e => updateDaySchedule(s.day, 'slotDuration', Number(e.target.value))}
                  className="border rounded px-2 py-1 text-sm"
                >
                  <option value={15}>15 min</option>
                  <option value={30}>30 min</option>
                  <option value={45}>45 min</option>
                  <option value={60}>60 min</option>
                </select>
                <button
                  onClick={() => removeDay(s.day)}
                  className="text-red-500 hover:text-red-700 text-sm"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            {DAYS.filter(d => !schedule.find(s => s.day === d)).map(day => (
              <button
                key={day}
                onClick={() => addDay(day)}
                className="text-sm px-3 py-1 border rounded-lg hover:bg-gray-50 transition-all"
              >
                + {day}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleSaveSchedule}
              className="flex items-center gap-2 bg-primary text-white px-6 py-2.5 rounded-lg font-medium hover:bg-secondary transition-all"
            >
              <Save size={16} />
              Save Schedule
            </button>
            {scheduleMsg && (
              <span className="text-sm text-green-600">{scheduleMsg}</span>
            )}
          </div>
        </div>
      )}

      {/* Appointments */}
      <section>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Appointments</h2>
          <div className="flex gap-2">
            {['all', 'upcoming', 'past'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1 text-sm rounded-lg transition-all ${
                  filter === f ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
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
          <div className="space-y-3">
            {appointments.map(apt => (
              <div key={apt._id} className="bg-white rounded-xl p-5 border hover:shadow-md transition-all">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-semibold text-gray-800">
                        {apt.patientId?.name || 'Unknown Patient'}
                      </h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusBadge(apt.status)}`}>
                        {apt.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Calendar size={14} />
                        {new Date(apt.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={14} />
                        {apt.startTime} - {apt.endTime}
                      </span>
                      {apt.reason && <span className="text-gray-400">| {apt.reason}</span>}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {apt.status === 'pending' && (
                      <button
                        onClick={() => updateStatus(apt._id, 'confirmed')}
                        className="flex items-center gap-1 text-sm bg-green-100 text-green-700 px-3 py-1.5 rounded-lg hover:bg-green-200 transition-all"
                      >
                        <CheckCircle size={14} />
                        Confirm
                      </button>
                    )}
                    {(apt.status === 'pending' || apt.status === 'confirmed') && (
                      <button
                        onClick={() => updateStatus(apt._id, 'completed')}
                        className="flex items-center gap-1 text-sm bg-blue-100 text-blue-700 px-3 py-1.5 rounded-lg hover:bg-blue-200 transition-all"
                      >
                        <PlayCircle size={14} />
                        Complete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default DoctorDashboard;
