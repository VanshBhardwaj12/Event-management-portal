const express = require('express');
const router = express.Router();
const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  getStats,
} = require('../controllers/eventController');
const { protect, adminOnly } = require('../middleware/auth');
const {
  eventRules,
  eventUpdateRules,
  eventIdParamRules,
  paginationRules,
} = require('../middleware/validators');

// IMPORTANT: /stats/summary must be declared before the /:id route
router.get('/stats/summary', protect, adminOnly, getStats);

router.get('/', paginationRules, getEvents);
router.get('/:id', eventIdParamRules, getEventById);
router.post('/', protect, adminOnly, eventRules, createEvent);
router.put('/:id', protect, adminOnly, eventUpdateRules, updateEvent);
router.delete('/:id', protect, adminOnly, eventIdParamRules, deleteEvent);

module.exports = router;
