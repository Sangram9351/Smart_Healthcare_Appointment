const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Notification = require('../models/Notification');

// @desc    Get admin dashboard stats
// @route   GET /api/admin/stats
// @access  Private (Admin only)
exports.getStats = async (req, res) => {
  try {
    const totalPatients = await User.countDocuments({ role: 'patient' });
    const totalDoctors = await User.countDocuments({ role: 'doctor' });
    const totalAppointments = await Appointment.countDocuments();
    const pendingAppointments = await Appointment.countDocuments({ status: 'pending' });
    const confirmedAppointments = await Appointment.countDocuments({ status: 'confirmed' });
    const completedAppointments = await Appointment.countDocuments({ status: 'completed' });
    const cancelledAppointments = await Appointment.countDocuments({ status: 'cancelled' });

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);
    const todayAppointments = await Appointment.countDocuments({
      date: { $gte: todayStart, $lte: todayEnd }
    });

    res.json({
      success: true,
      stats: {
        totalPatients,
        totalDoctors,
        totalAppointments,
        pendingAppointments,
        confirmedAppointments,
        completedAppointments,
        cancelledAppointments,
        todayAppointments
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin only)
exports.getAllUsers = async (req, res) => {
  try {
    const { role } = req.query;
    const filter = {};
    if (role) filter.role = role;

    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Toggle user active status
// @route   PUT /api/admin/users/:id/toggle-status
// @access  Private (Admin only)
exports.toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ success: false, message: 'Cannot disable admin account' });
    }

    user.isActive = !user.isActive;
    await user.save();

    // Also update doctor availability
    if (user.role === 'doctor') {
      await Doctor.findOneAndUpdate(
        { userId: user._id },
        { isAvailable: user.isActive }
      );
    }

    res.json({
      success: true,
      message: `User ${user.isActive ? 'enabled' : 'disabled'} successfully`,
      user
    });
  } catch (error) {
    console.error('Toggle user status error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Add a new doctor (admin)
// @route   POST /api/admin/doctors
// @access  Private (Admin only)
exports.addDoctor = async (req, res) => {
  try {
    const { name, email, password, phone, specialization, bio } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required' });
    }

    // Check if email exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    // Create user with doctor role
    const user = await User.create({
      name,
      email,
      password,
      role: 'doctor',
      phone: phone || ''
    });

    // Create doctor profile
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const doctor = await Doctor.create({
      userId: user._id,
      specialization: specialization || 'General Physician',
      bio: bio || '',
      isAvailable: true,
      availability: days.map(day => ({
        day,
        startTime: '09:00',
        endTime: '17:00',
        slotDuration: 30
      }))
    });

    const populatedDoctor = await Doctor.findById(doctor._id).populate('userId', 'name email phone');

    res.status(201).json({
      success: true,
      message: 'Doctor added successfully',
      doctor: populatedDoctor
    });
  } catch (error) {
    console.error('Add doctor error:', error);
    res.status(500).json({ success: false, message: 'Server error while adding doctor' });
  }
};

// @desc    Remove a doctor (admin)
// @route   DELETE /api/admin/doctors/:id
// @access  Private (Admin only)
exports.removeDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    // Delete all appointments for this doctor
    await Appointment.deleteMany({ doctorId: doctor._id });

    // Delete notifications related to the doctor's appointments
    await Notification.deleteMany({ userId: doctor.userId });

    // Delete the doctor profile
    await Doctor.findByIdAndDelete(doctor._id);

    // Delete the user account
    await User.findByIdAndDelete(doctor.userId);

    res.json({
      success: true,
      message: 'Doctor and all associated data removed successfully'
    });
  } catch (error) {
    console.error('Remove doctor error:', error);
    res.status(500).json({ success: false, message: 'Server error while removing doctor' });
  }
};

// @desc    Get all appointments (admin)
// @route   GET /api/admin/appointments
// @access  Private (Admin only)
exports.getAllAppointments = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const appointments = await Appointment.find(filter)
      .populate('patientId', 'name email phone')
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name email' } })
      .sort({ date: -1, startTime: 1 });

    res.json({ success: true, appointments });
  } catch (error) {
    console.error('Get all appointments error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Delete an appointment (admin)
// @route   DELETE /api/admin/appointments/:id
// @access  Private (Admin only)
exports.deleteAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndDelete(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }
    res.json({ success: true, message: 'Appointment deleted successfully' });
  } catch (error) {
    console.error('Delete appointment error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
