const express = require('express');
const c = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();
router.post('/login', c.login);

router.use(protect, authorize('admin')); // everything below is admin only

router.get('/stats', c.getStats);
router.get('/accounts/:type', c.listAccounts);
router.put('/accounts/:type/:id/toggle', c.toggleActive);
router.put('/providers/:id/verify', c.verifyProvider);

router.get('/categories', c.listCategories);
router.post('/categories', c.createCategory);
router.put('/categories/:id', c.updateCategory);

router.get('/requests', c.listRequests);
router.get('/payments', c.listPayments);
router.get('/reports', c.listReports);
router.put('/reports/:id', c.resolveReport);
module.exports = router;
