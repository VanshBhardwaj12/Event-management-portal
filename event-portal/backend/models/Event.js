const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    bannerUrl: { type: String, default: '' },
    category: {
      type: String,
      required: true,
      enum: ['Technical', 'Cultural', 'Sports', 'Workshop', 'Seminar', 'Other'],
    },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    venue: { type: String, required: true },
    registrationDeadline: { type: Date, required: true },
    totalSeats: { type: Number, required: true, min: 1 },
    seatsBooked: { type: Number, default: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

eventSchema.virtual('seatsAvailable').get(function () {
  return Math.max(this.totalSeats - this.seatsBooked, 0);
});

eventSchema.virtual('isRegistrationOpen').get(function () {
  return new Date() < new Date(this.registrationDeadline) && this.seatsAvailable > 0;
});

eventSchema.set('toJSON', { virtuals: true });
eventSchema.set('toObject', { virtuals: true });

eventSchema.index({ title: 'text', description: 'text', venue: 'text' });
eventSchema.index({ date: 1 });
eventSchema.index({ category: 1 });
eventSchema.index({ isPublished: 1, date: 1 });

module.exports = mongoose.model('Event', eventSchema);
