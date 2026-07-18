const express = require('express');
const router = express.Router();
const {
  registerForEvent,
  cancelRegistration,
  getMyRegistrations,
  getEventRegistrations,
  checkInRegistration,
} = require('../controllers/registrationController');
const { protect, adminOnly } = require('../middleware/auth');
const { registrationLimiter } = require('../middleware/rateLimiter');
const {
  eventIdParamRulesEventId,
  registrationIdParamRules,
} = require('../middleware/validators');

router.get('/mine', protect, getMyRegistrations);
router.get('/event/:eventId', protect, adminOnly, eventIdParamRulesEventId, getEventRegistrations);
router.post('/checkin/:registrationId', protect, adminOnly, registrationIdParamRules, checkInRegistration);
router.post('/:eventId', protect, registrationLimiter, eventIdParamRulesEventId, registerForEvent);
router.delete('/:eventId', protect, eventIdParamRulesEventId, cancelRegistration);

module.exports = router;
