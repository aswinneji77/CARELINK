const express = require('express');
const c = require('../controllers/assistanceController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

router.get('/categories', c.listCategories); // public (used by registration + request form)

router.use(protect); // everything below needs login

// Notifications (any logged-in role)
router.get('/notifications/mine', c.getNotifications);
router.put('/notifications/read-all', c.markAllRead);
router.put('/notifications/:id/read', c.markRead);

// Complaints / reports
router.post('/reports', authorize('elderly', 'family', 'volunteer', 'provider'), c.createReport);

// Payments list
router.get('/payments', authorize('elderly', 'family', 'provider'), c.getPayments);

// Elderly / family
router.post('/classify', authorize('elderly', 'family'), c.classifyPreview);
router.get('/nearby', authorize('elderly', 'family'), c.nearbyHelpers);
router.post('/', authorize('elderly', 'family'), c.createAssistance);

// Lists
router.get('/mine', authorize('elderly', 'family', 'volunteer', 'provider'), c.getMyRequests);
router.get('/available', authorize('volunteer', 'provider'), c.availableForHelper);

// One request
router.get('/:id', authorize('elderly', 'family', 'volunteer', 'provider', 'admin'), c.getRequest);
router.post('/:id/accept', authorize('volunteer', 'provider'), c.acceptRequest);
router.post('/:id/reject', authorize('volunteer', 'provider'), c.rejectRequest);
router.put('/:id/status', authorize('volunteer', 'provider'), c.updateStatus);
router.post('/:id/escalate', authorize('elderly', 'family', 'volunteer'), c.escalate);
router.post('/:id/retry', authorize('elderly', 'family'), c.retry);
router.post('/:id/pay', authorize('elderly', 'family'), c.payRequest);

module.exports = router;
