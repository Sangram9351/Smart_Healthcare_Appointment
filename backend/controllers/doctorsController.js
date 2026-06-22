const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const { generateSlots, getDayName } = require('../utils/slotUtils');

// @desc    Get all available doctors
// @route   GET /api/doctors
// @access  Private
exports.getDoctors = async (req, res) => {
  try {
    const { specialization, search } = req.query;
    const filter = { isAvailable: true };

    if (specialization) {
      filter.specialization = new RegExp(specialization, 'i');
    }

    const doctors = await Doctor.find(filter).populate('userId', 'name email phone');

    let result = doctors;
    if (search) {
      const searchLower = search.toLowerCase();
      result = doctors.filter(
        d => d.userId?.name?.toLowerCase().includes(searchLower) ||
             d.specialization?.toLowerCase().includes(searchLower)
      );
    }

    res.json({ success: true, doctors: result });
  } catch (error) {
    console.error('Get doctors error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get single doctor profile
// @route   GET /api/doctors/:id
// @access  Private
exports.getDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate('userId', 'name email phone');
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }
    res.json({ success: true, doctor });
  } catch (error) {
    console.error('Get doctor error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get available slots for a doctor on a date
// @route   GET /api/doctors/:id/slots?date=YYYY-MM-DD
// @access  Private
exports.getDoctorSlots = async (req, res) => {
  try {
    const { date } = req.query;
    if (!date) {
      return res.status(400).json({ success: false, message: 'Date parameter is required' });
    }

    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    const dayName = getDayName(date);
    const dayAvailability = doctor.availability.find(a => a.day === dayName);

    if (!dayAvailability) {
      return res.json({
        success: true,
        date,
        day: dayName,
        slots: [],
        message: 'Doctor is not available on this day'
      });
    }

    // Get booked appointments for this date
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const appointments = await Appointment.find({
      doctorId: doctor._id,
      date: { $gte: startOfDay, $lte: endOfDay },
      status: { $in: ['pending', 'confirmed'] }
    });

    const bookedSlots = appointments.map(a => ({
      startTime: a.startTime,
      endTime: a.endTime
    }));

    const slots = generateSlots(dayAvailability, bookedSlots);

    res.json({
      success: true,
      date,
      day: dayName,
      slots,
      availableSlots: slots.filter(s => s.available).length
    });
  } catch (error) {
    console.error('Get doctor slots error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Update doctor schedule/availability
// @route   PUT /api/doctors/schedule
// @access  Private (Doctor only)
exports.updateSchedule = async (req, res) => {
  try {
    const { availability, isAvailable } = req.body;

    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    }

    if (availability !== undefined) {
      doctor.availability = availability;
    }
    if (isAvailable !== undefined) {
      doctor.isAvailable = isAvailable;
    }

    await doctor.save();

    res.json({ success: true, message: 'Schedule updated', doctor });
  } catch (error) {
    console.error('Update schedule error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
