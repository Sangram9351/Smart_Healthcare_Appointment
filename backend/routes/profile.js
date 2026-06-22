const express = require('express');
const { getProfile, updateProfile, changePassword } = require('../controllers/profileController');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth);

router.get('/', getProfile);
router.put('/', updateProfile);
router.put('/change-password', changePassword);

module.exports = router;
