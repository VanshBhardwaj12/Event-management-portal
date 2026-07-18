const express = require('express');
const router = express.Router();
const {
  getAnnouncements,
  createAnnouncement,
  deleteAnnouncement,
} = require('../controllers/announcementController');
const { protect, adminOnly } = require('../middleware/auth');
const { announcementRules, eventIdParamRules } = require('../middleware/validators');

router.get('/', protect, getAnnouncements);
router.post('/', protect, adminOnly, announcementRules, createAnnouncement);
router.delete('/:id', protect, adminOnly, eventIdParamRules, deleteAnnouncement);

module.exports = router;
