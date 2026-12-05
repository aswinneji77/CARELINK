const express = require('express');
const c = require('../controllers/volunteerController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();
router.post('/register', c.register);
router.post('/login', c.login);
router.get('/profile', protect, authorize('volunteer'), c.getProfile);
router.put('/profile', protect, authorize('volunteer'), c.updateProfile);
router.put('/availability', protect, authorize('volunteer'), c.setAvailability);
module.exports = router;
