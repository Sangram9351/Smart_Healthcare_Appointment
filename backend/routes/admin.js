const express = require('express');
const {
  getStats,
  getAllUsers,
  toggleUserStatus,
  getAllAppointments,
  addDoctor,
  removeDoctor,
  deleteAppointment
} = require('../controllers/adminController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

const router = express.Router();

router.use(auth, roleCheck('admin'));

router.get('/stats', getStats);
router.get('/users', getAllUsers);
router.get('/appointments', getAllAppointments);
router.put('/users/:id/toggle-status', toggleUserStatus);
router.post('/doctors', addDoctor);
router.delete('/doctors/:id', removeDoctor);
router.delete('/appointments/:id', deleteAppointment);

module.exports = router;
