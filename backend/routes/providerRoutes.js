const express = require('express');
const c = require('../controllers/providerController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();
router.post('/register', c.register);
router.post('/login', c.login);
router.get('/profile', protect, authorize('provider'), c.getProfile);
router.put('/profile', protect, authorize('provider'), c.updateProfile);
router.put('/availability', protect, authorize('provider'), c.setAvailability);
module.exports = router;
