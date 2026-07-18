const Announcement = require('../models/Announcement');

// @desc  Get all announcements
// @route GET /api/announcements
const getAnnouncements = async (req, res, next) => {
  try {
    const announcements = await Announcement.find()
      .populate('event', 'title')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });
    res.json({ announcements });
  } catch (err) {
    next(err);
  }
};

// @desc  Create announcement (admin only)
// @route POST /api/announcements
const createAnnouncement = async (req, res, next) => {
  try {
    const { title, message, event } = req.body;
    if (!title || !message) return res.status(400).json({ message: 'Title and message are required' });
    const announcement = await Announcement.create({
      title,
      message,
      event: event || null,
      createdBy: req.user._id,
    });
    res.status(201).json({ announcement });
  } catch (err) {
    next(err);
  }
};

// @desc  Delete announcement (admin only)
// @route DELETE /api/announcements/:id
const deleteAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findByIdAndDelete(req.params.id);
    if (!announcement) return res.status(404).json({ message: 'Announcement not found' });
    res.json({ message: 'Announcement deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAnnouncements, createAnnouncement, deleteAnnouncement };
