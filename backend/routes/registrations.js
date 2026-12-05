const express = require('express');
const Event = require('../models/Event');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Current user's registered events (user dashboard)
router.get('/mine', protect, async (req, res, next) => {
  try {
    const events = await Event.find({ participants: req.user._id }).sort({ dateTime: 1 });
    res.json(events);
  } catch (err) {
    next(err);
  }
});

// Register for an event. The update is atomic: it only succeeds if the user
// is not already registered AND seats are still available.
router.post('/:eventId', protect, async (req, res, next) => {
  try {
    const event = await Event.findOneAndUpdate(
      {
        _id: req.params.eventId,
        participants: { $ne: req.user._id },
        $expr: { $lt: [{ $size: '$participants' }, '$totalSeats'] },
      },
      { $push: { participants: req.user._id } },
      { new: true }
    );

    if (!event) {
      const existing = await Event.findById(req.params.eventId);
      if (!existing) return res.status(404).json({ message: 'Event not found' });
      if (existing.participants.some((p) => p.equals(req.user._id))) {
        return res.status(409).json({ message: 'You are already registered for this event' });
      }
      return res.status(400).json({ message: 'Sorry, no seats available' });
    }

    res.status(201).json({ message: 'Registered successfully', event });
  } catch (err) {
    next(err);
  }
});

// Cancel registration
router.delete('/:eventId', protect, async (req, res, next) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.eventId,
      { $pull: { participants: req.user._id } },
      { new: true }
    );
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json({ message: 'Registration cancelled' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
