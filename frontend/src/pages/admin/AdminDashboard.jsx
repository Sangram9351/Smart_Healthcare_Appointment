import { useState, useEffect } from 'react';
import { Users, Stethoscope, Calendar, Clock, UserCheck, UserX, Activity, Plus, Trash2, X, ChevronRight, Phone, Mail } from 'lucide-react';
import api from '../../api';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [userFilter, setUserFilter] = useState('');
  const [loading, setLoading] = useState(true);
  // Detail modal state
  const [detailModal, setDetailModal] = useState(null); // { type, title, data }
  const [detailLoading, setDetailLoading] = useState(false);
  // Add doctor modal
  const [showAddDoctor, setShowAddDoctor] = useState(false);
  const [doctorForm, setDoctorForm] = useState({ name: '', email: '', password: '', phone: '', specialization: '', bio: '' });
  const [addDoctorError, setAddDoctorError] = useState('');
  const [addDoctorLoading, setAddDoctorLoading] = useState(false);

  useEffect(() => { fetchAll(); }, []);

  useEffect(() => {
    if (activeTab === 'users') fetchUsers();
    else if (activeTab === 'appointments') fetchAppointments();
  }, [activeTab, userFilter]);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/stats');
      setStats(res.data.stats);
    } catch (err) {
      console.error('Fetch stats error:', err);
    } finally { setLoading(false); }
  };

  const fetchUsers = async () => {
    try {
      const params = userFilter ? `?role=${userFilter}` : '';
      const res = await api.get(`/admin/users${params}`);
      setUsers(res.data.users);
    } catch (err) { console.error('Fetch users error:', err); }
  };

  const fetchAppointments = async () => {
    try {
      const res = await api.get('/admin/appointments');
      setAppointments(res.data.appointments);
    } catch (err) { console.error('Fetch appointments error:', err); }
  };

  const toggleUserStatus = async (id) => {
    if (!window.confirm('Are you sure you want to toggle this user status?')) return;
    try {
      await api.put(`/admin/users/${id}/toggle-status`);
      fetchUsers();
    } catch (err) { alert(err.response?.data?.message || 'Failed to toggle user status'); }
  };

  const handleRemoveDoctor = async (doctorId, doctorName) => {
    if (!window.confirm(`Are you sure you want to permanently remove Dr. ${doctorName}? This will also delete all their appointments and cannot be undone.`)) return;
    try {
      await api.delete(`/admin/doctors/${doctorId}`);
      alert('Doctor removed successfully');
      fetchUsers();
      fetchAll();
    } catch (err) { alert(err.response?.data?.message || 'Failed to remove doctor'); }
  };

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    setAddDoctorError('');
    setAddDoctorLoading(true);
    try {
      await api.post('/admin/doctors', doctorForm);
      setShowAddDoctor(false);
      setDoctorForm({ name: '', email: '', password: '', phone: '', specialization: '', bio: '' });
      fetchUsers();
      fetchAll();
    } catch (err) {
      setAddDoctorError(err.response?.data?.message || 'Failed to add doctor');
    } finally { setAddDoctorLoading(false); }
  };

  const handleDeleteAppointment = async (id) => {
    if (!window.confirm('Permanently delete this appointment? This cannot be undone.')) return;
    try {
      await api.delete(`/admin/appointments/${id}`);
      setAppointments(prev => prev.filter(a => a._id !== id));
      fetchAll();
      // Also refresh detail modal if open
      if (detailModal) handleStatClick(detailModal.type);
    } catch (err) { alert(err.response?.data?.message || 'Failed to delete appointment'); }
  };

  // Clickable stat cards - fetch and show details
  const handleStatClick = async (type) => {
    setDetailLoading(true);
    setDetailModal({ type, title: '', data: [] });
    try {
      let data, title;
      switch (type) {
        case 'totalPatients': {
          const res = await api.get('/admin/users?role=patient');
          data = res.data.users;
          title = 'All Patients';
          break;
        }
        case 'totalDoctors': {
          const res = await api.get('/admin/users?role=doctor');
          data = res.data.users;
          title = 'All Doctors';
          break;
        }
        case 'totalAppointments': {
          const res = await api.get('/admin/appointments');
          data = res.data.appointments;
          title = 'All Appointments';
          break;
        }
        case 'todayAppointments': {
          const res = await api.get('/admin/appointments');
          const today = new Date().toISOString().split('T')[0];
          data = res.data.appointments.filter(a => new Date(a.date).toISOString().split('T')[0] === today);
          title = "Today's Appointments";
          break;
        }
        case 'pendingAppointments': {
          const res = await api.get('/admin/appointments?status=pending');
          data = res.data.appointments;
          title = 'Pending Appointments';
          break;
        }
        case 'confirmedAppointments': {
          const res = await api.get('/admin/appointments?status=confirmed');
          data = res.data.appointments;
          title = 'Confirmed Appointments';
          break;
        }
        case 'completedAppointments': {
          const res = await api.get('/admin/appointments?status=completed');
          data = res.data.appointments;
          title = 'Completed Appointments';
          break;
        }
        case 'cancelledAppointments': {
          const res = await api.get('/admin/appointments?status=cancelled');
          data = res.data.appointments;
          title = 'Cancelled Appointments';
          break;
        }
        default: break;
      }
      setDetailModal({ type, title, data });
    } catch (err) {
      console.error('Fetch detail error:', err);
      setDetailModal(null);
    } finally { setDetailLoading(false); }
  };

  const statusBadge = (status) => {
    const colors = { pending: 'bg-yellow-100 text-yellow-800', confirmed: 'bg-green-100 text-green-800', completed: 'bg-blue-100 text-blue-800', cancelled: 'bg-red-100 text-red-800' };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-[60vh]"><div className="spinner"></div></div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
        <p className="text-gray-500 text-sm">System overview and management</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        {['overview', 'users', 'appointments'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm rounded-md transition-all ${activeTab === tab ? 'bg-white shadow text-primary font-medium' : 'text-gray-600 hover:text-gray-800'}`}>
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && stats && (
        <div>
          <p className="text-sm text-gray-500 mb-3">Click any card to view details</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard icon={<Users size={24} />} label="Total Patients" value={stats.totalPatients} color="blue" onClick={() => handleStatClick('totalPatients')} clickable />
            <StatCard icon={<Stethoscope size={24} />} label="Total Doctors" value={stats.totalDoctors} color="green" onClick={() => handleStatClick('totalDoctors')} clickable />
            <StatCard icon={<Calendar size={24} />} label="Total Appointments" value={stats.totalAppointments} color="purple" onClick={() => handleStatClick('totalAppointments')} clickable />
            <StatCard icon={<Activity size={24} />} label="Today's Appointments" value={stats.todayAppointments} color="orange" onClick={() => handleStatClick('todayAppointments')} clickable />
            <StatCard icon={<Clock size={24} />} label="Pending" value={stats.pendingAppointments} color="yellow" onClick={() => handleStatClick('pendingAppointments')} clickable />
            <StatCard icon={<UserCheck size={24} />} label="Confirmed" value={stats.confirmedAppointments} color="emerald" onClick={() => handleStatClick('confirmedAppointments')} clickable />
            <StatCard icon={<CheckCircleIcon />} label="Completed" value={stats.completedAppointments} color="indigo" onClick={() => handleStatClick('completedAppointments')} clickable />
            <StatCard icon={<UserX size={24} />} label="Cancelled" value={stats.cancelledAppointments} color="red" onClick={() => handleStatClick('cancelledAppointments')} clickable />
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
            <div className="flex gap-2 flex-wrap">
              {['', 'patient', 'doctor', 'admin'].map(role => (
                <button key={role} onClick={() => setUserFilter(role)}
                  className={`px-3 py-1.5 text-sm rounded-lg transition-all ${userFilter === role ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                  {role ? role.charAt(0).toUpperCase() + role.slice(1) + 's' : 'All'}
                </button>
              ))}
            </div>
            <button onClick={() => { setShowAddDoctor(true); setAddDoctorError(''); }}
              className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-all flex items-center gap-1">
              <Plus size={16} /> Add Doctor
            </button>
          </div>

          <div className="bg-white rounded-xl border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                  <tr>
                    <th className="px-4 py-3 text-left">Name</th>
                    <th className="px-4 py-3 text-left">Email</th>
                    <th className="px-4 py-3 text-left">Role</th>
                    <th className="px-4 py-3 text-left">Phone</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-left">Joined</th>
                    <th className="px-4 py-3 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {users.map(u => (
                    <tr key={u._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium">{u.name}</td>
                      <td className="px-4 py-3 text-gray-500">{u.email}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${u.role === 'admin' ? 'bg-purple-100 text-purple-800' : u.role === 'doctor' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500">{u.phone || '-'}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${u.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {u.isActive ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500">{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          {u.role !== 'admin' && (
                            <button onClick={() => toggleUserStatus(u._id)}
                              className={`text-xs px-3 py-1 rounded-lg transition-all ${u.isActive ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}>
                              {u.isActive ? 'Disable' : 'Enable'}
                            </button>
                          )}
                          {u.role === 'doctor' && (
                            <button onClick={() => handleRemoveDoctor(u._id, u.name)}
                              className="text-xs px-3 py-1 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-all flex items-center gap-1">
                              <Trash2 size={12} /> Remove
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {users.length === 0 && <p className="text-center text-gray-400 py-8">No users found</p>}
          </div>
        </div>
      )}

      {/* Appointments Tab */}
      {activeTab === 'appointments' && (
        <div className="bg-white rounded-xl border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                <tr>
                  <th className="px-4 py-3 text-left">Patient</th>
                  <th className="px-4 py-3 text-left">Doctor</th>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-left">Time</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Reason</th>
                  <th className="px-4 py-3 text-left">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {appointments.map(apt => (
                  <tr key={apt._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{apt.patientId?.name || 'N/A'}</td>
                    <td className="px-4 py-3">{apt.doctorId?.userId?.name || 'N/A'}</td>
                    <td className="px-4 py-3 text-gray-500">{new Date(apt.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                    <td className="px-4 py-3 text-gray-500">{apt.startTime} - {apt.endTime}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusBadge(apt.status)}`}>{apt.status}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 max-w-[200px] truncate">{apt.reason || '-'}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => handleDeleteAppointment(apt._id)}
                        className="text-xs px-3 py-1 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-all flex items-center gap-1">
                        <Trash2 size={12} /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {appointments.length === 0 && <p className="text-center text-gray-400 py-8">No appointments found</p>}
        </div>
      )}

      {/* Add Doctor Modal */}
      {showAddDoctor && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-5 border-b">
              <h2 className="text-lg font-bold text-gray-800">Add New Doctor</h2>
              <button onClick={() => setShowAddDoctor(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <form onSubmit={handleAddDoctor} className="p-5 space-y-4">
              {addDoctorError && <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg">{addDoctorError}</div>}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                  <input type="text" required value={doctorForm.name} onChange={e => setDoctorForm(f => ({ ...f, name: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none" placeholder="Dr. John Doe" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                  <input type="email" required value={doctorForm.email} onChange={e => setDoctorForm(f => ({ ...f, email: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none" placeholder="doctor@hospital.com" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
                  <input type="password" required minLength={6} value={doctorForm.password} onChange={e => setDoctorForm(f => ({ ...f, password: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none" placeholder="Min 6 characters" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input type="tel" value={doctorForm.phone} onChange={e => setDoctorForm(f => ({ ...f, phone: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none" placeholder="+91 9876543210" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Specialization</label>
                <select value={doctorForm.specialization} onChange={e => setDoctorForm(f => ({ ...f, specialization: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none appearance-none bg-white">
                  <option value="">General Physician</option>
                  <option value="Cardiology">Cardiology</option>
                  <option value="Neurology">Neurology</option>
                  <option value="Orthopedics">Orthopedics</option>
                  <option value="Pediatrics">Pediatrics</option>
                  <option value="Dermatology">Dermatology</option>
                  <option value="Ophthalmology">Ophthalmology</option>
                  <option value="Gynecology">Gynecology</option>
                  <option value="Oncology">Oncology</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                <textarea value={doctorForm.bio} onChange={e => setDoctorForm(f => ({ ...f, bio: e.target.value }))} rows={3}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none resize-none" placeholder="Brief description about the doctor..." />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowAddDoctor(false)} className="flex-1 px-4 py-2.5 border rounded-lg text-gray-600 hover:bg-gray-50 transition-all">Cancel</button>
                <button type="submit" disabled={addDoctorLoading}
                  className="flex-1 bg-green-600 text-white px-4 py-2.5 rounded-lg font-medium hover:bg-green-700 transition-all disabled:opacity-50">
                  {addDoctorLoading ? 'Adding...' : 'Add Doctor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detailModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[85vh] overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-5 border-b shrink-0">
              <h2 className="text-lg font-bold text-gray-800">{detailModal.title}</h2>
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-500">{detailModal.data.length} records</span>
                <button onClick={() => setDetailModal(null)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
              </div>
            </div>
            <div className="overflow-y-auto p-5">
              {detailLoading ? (
                <div className="flex justify-center py-10"><div className="spinner"></div></div>
              ) : detailModal.data.length === 0 ? (
                <p className="text-center text-gray-400 py-10">No records found</p>
              ) : isUserDetail(detailModal.type) ? (
                /* User Detail List */
                <div className="space-y-3">
                  {detailModal.data.map(u => (
                    <div key={u._id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl border hover:shadow-sm transition-all">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm ${u.role === 'doctor' ? 'bg-green-500' : 'bg-blue-500'}`}>
                        {u.name?.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-gray-800">{u.name}</h4>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500 mt-0.5">
                          <span className="flex items-center gap-1"><Mail size={12} /> {u.email}</span>
                          {u.phone && <span className="flex items-center gap-1"><Phone size={12} /> {u.phone}</span>}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${u.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {u.isActive ? 'Active' : 'Disabled'}
                        </span>
                        <p className="text-xs text-gray-400 mt-1">Joined {new Date(u.createdAt).toLocaleDateString('en-IN')}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                /* Appointment Detail List */
                <div className="space-y-3">
                  {detailModal.data.map(apt => (
                    <div key={apt._id} className="p-4 bg-gray-50 rounded-xl border hover:shadow-sm transition-all">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold text-gray-800">
                            {apt.patientId?.name || 'N/A'} <ChevronRight size={14} className="inline" /> Dr. {apt.doctorId?.userId?.name || 'N/A'}
                          </h4>
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500 mt-1">
                            <span className="flex items-center gap-1"><Calendar size={12} /> {new Date(apt.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</span>
                            <span className="flex items-center gap-1"><Clock size={12} /> {apt.startTime} - {apt.endTime}</span>
                          </div>
                          {apt.reason && <p className="text-xs text-gray-400 mt-1">Reason: {apt.reason}</p>}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusBadge(apt.status)}`}>{apt.status}</span>
                          <button onClick={() => handleDeleteAppointment(apt._id)}
                            className="text-xs p-1.5 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition-all" title="Delete">
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const isUserDetail = (type) => type === 'totalPatients' || type === 'totalDoctors';

// Stat Card Component
const StatCard = ({ icon, label, value, color, onClick, clickable }) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600', green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600', orange: 'bg-orange-50 text-orange-600',
    yellow: 'bg-yellow-50 text-yellow-600', emerald: 'bg-emerald-50 text-emerald-600',
    indigo: 'bg-indigo-50 text-indigo-600', red: 'bg-red-50 text-red-600'
  };
  const hoverBorder = {
    blue: 'hover:border-blue-300', green: 'hover:border-green-300',
    purple: 'hover:border-purple-300', orange: 'hover:border-orange-300',
    yellow: 'hover:border-yellow-300', emerald: 'hover:border-emerald-300',
    indigo: 'hover:border-indigo-300', red: 'hover:border-red-300'
  };

  return (
    <div onClick={onClick}
      className={`bg-white rounded-xl p-5 border transition-all ${clickable ? `cursor-pointer ${hoverBorder[color]} hover:shadow-md active:scale-[0.98]` : ''}`}>
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${colorClasses[color]}`}>{icon}</div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
      <div className="flex items-center justify-between mt-1">
        <p className="text-xs text-gray-500">{label}</p>
        {clickable && <ChevronRight size={14} className="text-gray-400" />}
      </div>
    </div>
  );
};

const CheckCircleIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>;

export default AdminDashboard;
