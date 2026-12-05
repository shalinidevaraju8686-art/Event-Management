const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, required: true, trim: true },
    dateTime: { type: Date, required: true },
    venue: { type: String, required: true, trim: true },
    organizer: { type: String, required: true, trim: true },
    totalSeats: { type: Number, required: true, min: 1 },
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

eventSchema.virtual('registeredCount').get(function () {
  return this.participants.length;
});

eventSchema.virtual('availableSeats').get(function () {
  return Math.max(this.totalSeats - this.participants.length, 0);
});

// Expose counts, but never the list of participant IDs
eventSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    delete ret.participants;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Event', eventSchema);
