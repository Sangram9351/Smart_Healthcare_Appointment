const express = require('express');
const {
  getNotifications,
  markAsRead,
  markAllAsRead,
  sendReminders
} = require('../controllers/notificationsController');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, getNotifications);
router.put('/read-all', auth, markAllAsRead);
router.put('/:id/read', auth, markAsRead);
router.post('/reminders', auth, sendReminders);

module.exports = router;
