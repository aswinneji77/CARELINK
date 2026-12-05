const express = require('express');
const c = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();
router.post('/register', c.register);
router.post('/login', c.login);
router.get('/profile', protect, authorize('elderly'), c.getProfile);
router.put('/profile', protect, authorize('elderly'), c.updateProfile);
router.get('/family', protect, authorize('elderly'), c.getFamilyMembers);
module.exports = router;
