const Event = require('../models/Event');
const Registration = require('../models/Registration');

// @desc  Get all events (with search, category filter, pagination)
// @route GET /api/events
const getEvents = async (req, res, next) => {
  try {
    const { search, category, upcoming, page = 1, limit = 9 } = req.query;
    const query = { isPublished: true };

    if (category && category !== 'All') query.category = category;
    if (upcoming === 'true') query.date = { $gte: new Date() };
    if (search) query.$text = { $search: search };

    const skip = (Number(page) - 1) * Number(limit);
    const [events, total] = await Promise.all([
      Event.find(query).sort({ date: 1 }).skip(skip).limit(Number(limit)),
      Event.countDocuments(query),
    ]);

    res.json({
      events,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (err) {
    next(err);
  }
};

// @desc  Get single event by id
// @route GET /api/events/:id
const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json({ event });
  } catch (err) {
    next(err);
  }
};

// @desc  Create event (admin only)
// @route POST /api/events
const createEvent = async (req, res, next) => {
  try {
    const event = await Event.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ event });
  } catch (err) {
    next(err);
  }
};

// @desc  Update event (admin only)
// @route PUT /api/events/:id
const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json({ event });
  } catch (err) {
    next(err);
  }
};

// @desc  Delete event (admin only)
// @route DELETE /api/events/:id
const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    await Registration.deleteMany({ event: event._id });
    res.json({ message: 'Event deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// @desc  Admin analytics summary
// @route GET /api/events/stats/summary
const getStats = async (req, res, next) => {
  try {
    const totalEvents = await Event.countDocuments();
    const totalRegistrations = await Registration.countDocuments({ status: 'registered' });
    const upcomingEvents = await Event.countDocuments({ date: { $gte: new Date() } });
    const byCategory = await Event.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    const mostPopular = await Registration.aggregate([
      { $match: { status: 'registered' } },
      { $group: { _id: '$event', registrations: { $sum: 1 } } },
      { $sort: { registrations: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'events', localField: '_id', foreignField: '_id', as: 'event' } },
      { $unwind: '$event' },
      { $project: { registrations: 1, title: '$event.title' } },
    ]);
    res.json({ totalEvents, totalRegistrations, upcomingEvents, byCategory, mostPopular });
  } catch (err) {
    next(err);
  }
};

module.exports = { getEvents, getEventById, createEvent, updateEvent, deleteEvent, getStats };
