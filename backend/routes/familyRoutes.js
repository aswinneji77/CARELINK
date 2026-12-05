const express = require('express');
const c = require('../controllers/familyController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();
router.post('/register', c.register);
router.post('/login', c.login);
router.get('/profile', protect, authorize('family'), c.getProfile);
router.put('/profile', protect, authorize('family'), c.updateProfile);
router.post('/connect', protect, authorize('family'), c.connectElder);
router.get('/elder', protect, authorize('family'), c.getElder);
module.exports = router;
