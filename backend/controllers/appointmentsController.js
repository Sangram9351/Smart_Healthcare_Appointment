const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { timeRangesOverlap, getDayName } = require('../utils/slotUtils');

// @desc    Book an appointment
// @route   POST /api/appointments
// @access  Private (Patient only)
exports.bookAppointment = async (req, res) => {
  try {
    const { doctorId, date, startTime, endTime, reason } = req.body;

    // Validate doctor exists
    const doctor = await Doctor.findById(doctorId).populate('userId', 'name');
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    // Check doctor is available on that day
    const dayName = getDayName(date);
    const dayAvailability = doctor.availability.find(a => a.day === dayName);
    if (!dayAvailability) {
      return res.status(400).json({
        success: false,
        message: `Doctor is not available on ${dayName}`
      });
    }

    // Check for scheduling conflicts
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const existingAppointments = await Appointment.find({
      doctorId,
      date: { $gte: startOfDay, $lte: endOfDay },
      status: { $in: ['pending', 'confirmed'] }
    });

    const hasConflict = existingAppointments.some(apt =>
      timeRangesOverlap(
        { start: startTime, end: endTime },
        { start: apt.startTime, end: apt.endTime }
      )
    );

    if (hasConflict) {
      return res.status(400).json({
        success: false,
        message: 'This time slot is already booked. Please choose a different time.'
      });
    }

    // Create appointment
    const appointment = await Appointment.create({
      patientId: req.user._id,
      doctorId,
      date,
      startTime,
      endTime,
      reason,
      status: 'pending'
    });

    // Notify patient
    await Notification.create({
      userId: req.user._id,
      message: `Your appointment with Dr. ${doctor.userId.name} on ${new Date(date).toLocaleDateString('en-IN')} at ${startTime} has been requested.`,
      type: 'confirmation'
    });

    // Notify doctor
    await Notification.create({
      userId: doctor.userId._id,
      message: `New appointment request from ${req.user.name} on ${new Date(date).toLocaleDateString('en-IN')} at ${startTime}.`,
      type: 'info'
    });

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('doctorId')
      .populate('patientId', 'name email phone');

    res.status(201).json({ success: true, appointment: populatedAppointment });
  } catch (error) {
    console.error('Book appointment error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get appointments for logged-in user
// @route   GET /api/appointments
// @access  Private
exports.getAppointments = async (req, res) => {
  try {
    const { status, filter } = req.query;
    let query = {};

    if (req.user.role === 'patient') {
      query.patientId = req.user._id;
    } else if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ userId: req.user._id });
      if (doctor) {
        query.doctorId = doctor._id;
      } else {
        return res.json({ success: true, appointments: [] });
      }
    }

    if (status) {
      query.status = status;
    }

    if (filter === 'upcoming') {
      query.date = { $gte: new Date() };
    } else if (filter === 'past') {
      query.date = { $lt: new Date() };
    }

    const appointments = await Appointment.find(query)
      .populate('patientId', 'name email phone')
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name email' } })
      .sort({ date: -1, startTime: 1 });

    res.json({ success: true, appointments });
  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get single appointment
// @route   GET /api/appointments/:id
// @access  Private
exports.getAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patientId', 'name email phone')
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name email' } });

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    // Check access
    const doctor = await Doctor.findById(appointment.doctorId._id);
    if (
      appointment.patientId._id.toString() !== req.user._id.toString() &&
      doctor?.userId.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.json({ success: true, appointment });
  } catch (error) {
    console.error('Get appointment error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Update appointment status
// @route   PUT /api/appointments/:id/status
// @access  Private
exports.updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['confirmed', 'completed', 'cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const appointment = await Appointment.findById(req.params.id)
      .populate('patientId', 'name email')
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name email' } });

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    // Doctors can confirm/complete, patients can cancel
    if (req.user.role === 'doctor') {
      const doctor = await Doctor.findById(appointment.doctorId._id);
      if (doctor?.userId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }
      if (status === 'cancelled') {
        return res.status(400).json({ success: false, message: 'Doctors cannot cancel appointments' });
      }
    } else if (req.user.role === 'patient') {
      if (appointment.patientId._id.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }
      if (status !== 'cancelled') {
        return res.status(400).json({ success: false, message: 'Patients can only cancel appointments' });
      }
    }

    appointment.status = status;
    await appointment.save();

    // Send notifications
    if (status === 'confirmed') {
      await Notification.create({
        userId: appointment.patientId._id,
        message: `Your appointment with Dr. ${appointment.doctorId.userId.name} on ${new Date(appointment.date).toLocaleDateString('en-IN')} at ${appointment.startTime} has been confirmed.`,
        type: 'confirmation'
      });
    } else if (status === 'cancelled') {
      const doctorUser = await User.findById(appointment.doctorId.userId);
      await Notification.create({
        userId: appointment.patientId._id,
        message: `You cancelled your appointment on ${new Date(appointment.date).toLocaleDateString('en-IN')} at ${appointment.startTime}.`,
        type: 'cancellation'
      });
      await Notification.create({
        userId: doctorUser._id,
        message: `Appointment with ${appointment.patientId.name} on ${new Date(appointment.date).toLocaleDateString('en-IN')} at ${appointment.startTime} was cancelled.`,
        type: 'cancellation'
      });
    } else if (status === 'completed') {
      await Notification.create({
        userId: appointment.patientId._id,
        message: `Your appointment with Dr. ${appointment.doctorId.userId.name} on ${new Date(appointment.date).toLocaleDateString('en-IN')} has been completed.`,
        type: 'info'
      });
    }

    res.json({ success: true, message: `Appointment ${status}`, appointment });
  } catch (error) {
    console.error('Update appointment status error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Delete an appointment (patient can delete their own)
// @route   DELETE /api/appointments/:id
// @access  Private
exports.deleteAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patientId', 'name email')
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name email' } });

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    // Only the patient who booked it or an admin can delete
    if (req.user.role === 'patient') {
      if (appointment.patientId._id.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }
    } else if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    // Notify doctor if appointment was pending/confirmed
    if (['pending', 'confirmed'].includes(appointment.status) && appointment.doctorId?.userId) {
      await Notification.create({
        userId: appointment.doctorId.userId._id || appointment.doctorId.userId,
        message: `Appointment with ${appointment.patientId.name} on ${new Date(appointment.date).toLocaleDateString('en-IN')} at ${appointment.startTime} was deleted by the patient.`,
        type: 'cancellation'
      });
    }

    await Appointment.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Appointment deleted successfully' });
  } catch (error) {
    console.error('Delete appointment error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
