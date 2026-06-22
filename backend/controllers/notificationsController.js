const Notification = require('../models/Notification');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');

// @desc    Get notifications for current user
// @route   GET /api/notifications
// @access  Private
exports.getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);

    const unreadCount = await Notification.countDocuments({
      userId: req.user._id,
      isRead: false
    });

    res.json({ success: true, notifications, unreadCount });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
exports.markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }
    if (notification.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    notification.isRead = true;
    await notification.save();
    res.json({ success: true, notification });
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read-all
// @access  Private
exports.markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { userId: req.user._id, isRead: false },
      { isRead: true }
    );
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark all as read error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Check and send reminders for upcoming appointments
// @route   POST /api/notifications/reminders
// @access  Private
exports.sendReminders = async (req, res) => {
  try {
    const now = new Date();
    const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    // Find appointments in the next 24 hours that haven't had a reminder sent
    const upcomingAppointments = await Appointment.find({
      date: { $gte: now, $lte: in24Hours },
      status: { $in: ['pending', 'confirmed'] },
      reminderSent: false
    })
      .populate('patientId', 'name')
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name' } });

    let remindersSent = 0;

    for (const apt of upcomingAppointments) {
      const aptDate = new Date(apt.date).toLocaleDateString('en-IN');

      // Notify patient
      await Notification.create({
        userId: apt.patientId._id,
        message: `Reminder: You have an appointment with Dr. ${apt.doctorId.userId.name} on ${aptDate} at ${apt.startTime}.`,
        type: 'reminder'
      });

      // Notify doctor
      await Notification.create({
        userId: apt.doctorId.userId,
        message: `Reminder: You have an appointment with ${apt.patientId.name} on ${aptDate} at ${apt.startTime}.`,
        type: 'reminder'
      });

      apt.reminderSent = true;
      await apt.save();
      remindersSent++;
    }

    res.json({ success: true, message: `${remindersSent} reminders sent`, remindersSent });
  } catch (error) {
    console.error('Send reminders error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
