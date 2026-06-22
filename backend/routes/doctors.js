const express = require('express');
const {
  getDoctors,
  getDoctor,
  getDoctorSlots,
  updateSchedule
} = require('../controllers/doctorsController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

const router = express.Router();

router.get('/', auth, getDoctors);
router.get('/:id', auth, getDoctor);
router.get('/:id/slots', auth, getDoctorSlots);
router.put('/schedule', auth, roleCheck('doctor'), updateSchedule);

module.exports = router;
