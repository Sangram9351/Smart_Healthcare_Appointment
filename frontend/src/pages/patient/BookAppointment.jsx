import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Calendar, Clock, ArrowLeft, ArrowRight, Check, AlertCircle } from 'lucide-react';
import api from '../../api';

const BookAppointment = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(searchParams.get('doctor') || '');
  const [selectedDate, setSelectedDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchDoctors();
  }, []);

  useEffect(() => {
    if (selectedDoctor && selectedDate) {
      fetchSlots();
    }
  }, [selectedDoctor, selectedDate]);

  const fetchDoctors = async () => {
    try {
      const res = await api.get('/doctors');
      setDoctors(res.data.doctors);
    } catch (err) {
      console.error('Fetch doctors error:', err);
    }
  };

  const fetchSlots = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/doctors/${selectedDoctor}/slots?date=${selectedDate}`);
      setSlots(res.data.slots || []);
    } catch (err) {
      console.error('Fetch slots error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBook = async () => {
    if (!selectedSlot) return;
    setError('');
    setLoading(true);
    try {
      await api.post('/appointments', {
        doctorId: selectedDoctor,
        date: selectedDate,
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        reason
      });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to book appointment');
    } finally {
      setLoading(false);
    }
  };

  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const getMaxDate = () => {
    const max = new Date();
    max.setDate(max.getDate() + 60);
    return max.toISOString().split('T')[0];
  };

  const selectedDoctorData = doctors.find(d => d._id === selectedDoctor);
  const availableSlots = slots.filter(s => s.available);

  if (success) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check size={32} className="text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Appointment Booked!</h2>
          <p className="text-gray-500 mb-2">
            Your appointment with <strong>{selectedDoctorData?.userId?.name}</strong>
          </p>
          <p className="text-gray-500 mb-6">
            {new Date(selectedDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} at {selectedSlot?.startTime}
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => navigate('/patient')}
              className="bg-primary text-white px-6 py-2.5 rounded-lg font-medium hover:bg-secondary transition-all"
            >
              View Appointments
            </button>
            <button
              onClick={() => { setSuccess(false); setStep(1); setSelectedDoctor(''); setSelectedDate(''); setSelectedSlot(null); setReason(''); }}
              className="border border-gray-300 text-gray-700 px-6 py-2.5 rounded-lg font-medium hover:bg-gray-50 transition-all"
            >
              Book Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Book an Appointment</h1>

      {/* Progress Steps */}
      <div className="flex items-center gap-2 mb-8">
        {[1, 2, 3].map(s => (
          <div key={s} className="flex items-center gap-2 flex-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              step >= s ? 'bg-primary text-white' : 'bg-gray-200 text-gray-500'
            }`}>
              {step > s ? <Check size={16} /> : s}
            </div>
            <span className={`text-sm hidden sm:block ${step >= s ? 'text-primary font-medium' : 'text-gray-400'}`}>
              {s === 1 ? 'Select Doctor' : s === 2 ? 'Pick Date & Time' : 'Confirm'}
            </span>
            {s < 3 && <div className={`flex-1 h-0.5 ${step > s ? 'bg-primary' : 'bg-gray-200'}`}></div>}
          </div>
        ))}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm flex items-center gap-2">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {/* Step 1: Select Doctor */}
      {step === 1 && (
        <div className="bg-white rounded-xl border p-6">
          <h2 className="text-lg font-semibold mb-4">Select a Doctor</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {doctors.map(doc => (
              <div
                key={doc._id}
                onClick={() => setSelectedDoctor(doc._id)}
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  selectedDoctor === doc._id
                    ? 'border-primary bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <h3 className="font-semibold text-gray-800">{doc.userId?.name}</h3>
                <p className="text-sm text-primary">{doc.specialization}</p>
                {doc.bio && <p className="text-xs text-gray-500 mt-1 line-clamp-2">{doc.bio}</p>}
              </div>
            ))}
          </div>
          <div className="flex justify-end mt-6">
            <button
              onClick={() => setStep(2)}
              disabled={!selectedDoctor}
              className="flex items-center gap-2 bg-primary text-white px-6 py-2.5 rounded-lg font-medium hover:bg-secondary transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Select Date & Time */}
      {step === 2 && (
        <div className="bg-white rounded-xl border p-6">
          <h2 className="text-lg font-semibold mb-4">Pick Date & Time</h2>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Date</label>
            <div className="relative">
              <Calendar size={16} className="absolute left-3 top-3 text-gray-400" />
              <input
                type="date"
                value={selectedDate}
                onChange={e => setSelectedDate(e.target.value)}
                min={getMinDate()}
                max={getMaxDate()}
                className="pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
              />
            </div>
          </div>

          {selectedDate && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Available Slots {slots.length > 0 && `(${availableSlots.length} available)`}
              </label>
              {loading ? (
                <div className="flex justify-center py-8"><div className="spinner"></div></div>
              ) : availableSlots.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <Clock size={32} className="mx-auto mb-2 opacity-50" />
                  <p>No available slots for this date</p>
                  <p className="text-xs mt-1">Please try a different date</p>
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                  {availableSlots.map(slot => (
                    <button
                      key={slot.startTime}
                      onClick={() => setSelectedSlot(slot)}
                      className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                        selectedSlot?.startTime === slot.startTime
                          ? 'bg-primary text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {slot.startTime}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex justify-between mt-6">
            <button
              onClick={() => setStep(1)}
              className="flex items-center gap-2 border border-gray-300 text-gray-700 px-6 py-2.5 rounded-lg font-medium hover:bg-gray-50 transition-all"
            >
              <ArrowLeft size={16} /> Back
            </button>
            <button
              onClick={() => setStep(3)}
              disabled={!selectedSlot}
              className="flex items-center gap-2 bg-primary text-white px-6 py-2.5 rounded-lg font-medium hover:bg-secondary transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Confirm */}
      {step === 3 && (
        <div className="bg-white rounded-xl border p-6">
          <h2 className="text-lg font-semibold mb-4">Confirm Appointment</h2>

          <div className="bg-gray-50 rounded-lg p-4 mb-6 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Doctor</span>
              <span className="font-medium">{selectedDoctorData?.userId?.name}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Specialization</span>
              <span className="font-medium">{selectedDoctorData?.specialization}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Date</span>
              <span className="font-medium">
                {new Date(selectedDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Time</span>
              <span className="font-medium">{selectedSlot?.startTime} - {selectedSlot?.endTime}</span>
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Reason for visit (optional)</label>
            <textarea
              value={reason}
              onChange={e => setReason(e.target.value)}
              placeholder="Describe your symptoms or reason for appointment..."
              rows={3}
              className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
            />
          </div>

          <div className="flex justify-between">
            <button
              onClick={() => setStep(2)}
              className="flex items-center gap-2 border border-gray-300 text-gray-700 px-6 py-2.5 rounded-lg font-medium hover:bg-gray-50 transition-all"
            >
              <ArrowLeft size={16} /> Back
            </button>
            <button
              onClick={handleBook}
              disabled={loading}
              className="flex items-center gap-2 bg-primary text-white px-8 py-2.5 rounded-lg font-medium hover:bg-secondary transition-all disabled:opacity-50"
            >
              {loading ? 'Booking...' : (
                <><Check size={16} /> Confirm Booking</>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookAppointment;
