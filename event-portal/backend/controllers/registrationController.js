const Registration = require('../models/Registration');
const Event = require('../models/Event');
const generateQrCode = require('../utils/generateQrCode');
const sendEmail = require('../utils/sendEmail');

// NOTE: Deliberately not using Mongoose sessions/transactions here so this
// works out of the box against a plain standalone MongoDB instance (no
// replica set required). Seat-count is guarded with an atomic conditional
// update ($expr) so double-booking under race conditions is still prevented.

// @desc  Register current student for an event
// @route POST /api/registrations/:eventId
const registerForEvent = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    if (new Date() > new Date(event.registrationDeadline)) {
      return res.status(400).json({ message: 'Registration deadline has passed' });
    }

    const existing = await Registration.findOne({ student: req.user._id, event: eventId });
    if (existing && existing.status === 'registered') {
      return res.status(409).json({ message: 'You are already registered for this event' });
    }

    // Atomically claim a seat: only succeeds if seatsBooked < totalSeats
    const updatedEvent = await Event.findOneAndUpdate(
      { _id: eventId, $expr: { $lt: ['$seatsBooked', '$totalSeats'] } },
      { $inc: { seatsBooked: 1 } },
      { new: true }
    );
    if (!updatedEvent) return res.status(400).json({ message: 'No seats available' });

    let registration;
    if (existing && existing.status === 'cancelled') {
      existing.status = 'registered';
      existing.checkedIn = false;
      existing.checkedInAt = null;
      registration = existing;
    } else {
      registration = new Registration({ student: req.user._id, event: eventId });
    }

    // Generate a QR ticket for this registration. Not fatal if it fails.
    try {
      registration.qrCode = await generateQrCode(registration._id);
    } catch (qrErr) {
      console.error('QR generation failed:', qrErr.message);
    }
    await registration.save();

    // Fire-and-forget confirmation email — never blocks or fails the request.
    sendEmail({
      to: req.user.email,
      subject: `You're registered: ${updatedEvent.title}`,
      html: `
        <p>Hi ${req.user.name},</p>
        <p>You're confirmed for <strong>${updatedEvent.title}</strong> on
        ${new Date(updatedEvent.date).toDateString()} at ${updatedEvent.time}, ${updatedEvent.venue}.</p>
        <p>Show your QR ticket at check-in. See it anytime from your Vertex dashboard.</p>
      `,
    }).catch(() => {});

    res.status(201).json({ registration, message: 'Registered successfully' });
  } catch (err) {
    next(err);
  }
};

// @desc  Cancel own registration
// @route DELETE /api/registrations/:eventId
const cancelRegistration = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const registration = await Registration.findOne({
      student: req.user._id,
      event: eventId,
      status: 'registered',
    });
    if (!registration) return res.status(404).json({ message: 'Active registration not found' });

    registration.status = 'cancelled';
    await registration.save();

    await Event.findByIdAndUpdate(eventId, { $inc: { seatsBooked: -1 } });

    res.json({ message: 'Registration cancelled' });
  } catch (err) {
    next(err);
  }
};

// @desc  Get current student's registrations
// @route GET /api/registrations/mine
const getMyRegistrations = async (req, res, next) => {
  try {
    const registrations = await Registration.find({ student: req.user._id, status: 'registered' })
      .populate('event')
      .sort({ createdAt: -1 });
    res.json({ registrations });
  } catch (err) {
    next(err);
  }
};

// @desc  Admin: get all registrations for an event
// @route GET /api/registrations/event/:eventId
const getEventRegistrations = async (req, res, next) => {
  try {
    const registrations = await Registration.find({ event: req.params.eventId, status: 'registered' })
      .populate('student', 'name email department')
      .sort({ createdAt: -1 });
    res.json({ registrations });
  } catch (err) {
    next(err);
  }
};

// @desc  Admin: check a student in by scanning/entering their QR ticket's registration id
// @route POST /api/registrations/checkin/:registrationId
const checkInRegistration = async (req, res, next) => {
  try {
    const registration = await Registration.findById(req.params.registrationId).populate('student', 'name email');
    if (!registration || registration.status !== 'registered') {
      return res.status(404).json({ message: 'Valid registration not found' });
    }
    if (registration.checkedIn) {
      return res.status(409).json({ message: `${registration.student.name} is already checked in` });
    }
    registration.checkedIn = true;
    registration.checkedInAt = new Date();
    await registration.save();
    res.json({ message: `${registration.student.name} checked in`, registration });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  registerForEvent,
  cancelRegistration,
  getMyRegistrations,
  getEventRegistrations,
  checkInRegistration,
};
