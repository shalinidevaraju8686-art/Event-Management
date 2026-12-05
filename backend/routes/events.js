const express = require('express');
const Event = require('../models/Event');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Public: upcoming events, with optional search and category filter
router.get('/', async (req, res, next) => {
  try {
    const { search, category } = req.query;
    const filter = { dateTime: { $gte: new Date() } };

    if (category && category !== 'All') filter.category = category;
    if (search) {
      const rx = { $regex: escapeRegex(search), $options: 'i' };
      filter.$or = [{ name: rx }, { description: rx }, { venue: rx }, { organizer: rx }];
    }

    const events = await Event.find(filter).sort({ dateTime: 1 });
    res.json(events);
  } catch (err) {
    next(err);
  }
});

// Admin: all events, including past ones
router.get('/admin/all', protect, adminOnly, async (req, res, next) => {
  try {
    const events = await Event.find().sort({ dateTime: -1 });
    res.json(events);
  } catch (err) {
    next(err);
  }
});

// Admin: create event
router.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    const { participants, ...data } = req.body;
    const event = await Event.create(data);
    res.status(201).json(event);
  } catch (err) {
    next(err);
  }
});

// Admin: update event
router.put('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const { participants, ...updates } = req.body;
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    if (updates.totalSeats !== undefined && Number(updates.totalSeats) < event.participants.length) {
      return res.status(400).json({
        message: `Total seats cannot be less than the ${event.participants.length} users already registered`,
      });
    }

    Object.assign(event, updates);
    await event.save();
    res.json(event);
  } catch (err) {
    next(err);
  }
});

// Admin: delete event
router.delete('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json({ message: 'Event deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
