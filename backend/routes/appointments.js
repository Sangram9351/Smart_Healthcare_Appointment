const express = require('express');
const {
  bookAppointment,
  getAppointments,
  getAppointment,
  updateAppointmentStatus,
  deleteAppointment
} = require('../controllers/appointmentsController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

const router = express.Router();

router.post('/', auth, roleCheck('patient'), bookAppointment);
router.get('/', auth, getAppointments);
router.get('/:id', auth, getAppointment);
router.put('/:id/status', auth, updateAppointmentStatus);
router.delete('/:id', auth, deleteAppointment);

module.exports = router;
