const mongoose = require('mongoose');
const Event = require('../models/Event');
const Registration = require('../models/Registration');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @desc    Add a new event
// @route   POST /api/events
const createEvent = async (req, res, next) => {
  try {
    const { title, description, category, venue, eventDate, maxParticipants } = req.body;

    if (
      !title?.toString().trim() ||
      !description?.toString().trim() ||
      !category?.toString().trim() ||
      !venue?.toString().trim() ||
      !eventDate ||
      maxParticipants === undefined ||
      maxParticipants === null ||
      maxParticipants === ''
    ) {
      return res.status(400).json({
        message: 'All event fields are required.',
      });
    }

    const parsedDate = new Date(eventDate);
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        message: 'Please provide a valid event date.',
      });
    }

    const parsedMax = Number(maxParticipants);
    if (!Number.isInteger(parsedMax) || parsedMax < 1) {
      return res.status(400).json({
        message: 'Maximum participants must be a positive whole number.',
      });
    }

    const event = await Event.create({
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      venue: venue.trim(),
      eventDate: parsedDate,
      maxParticipants: parsedMax,
    });

    res.status(201).json({
      ...event.toObject(),
      registrationCount: 0,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all events (supports optional ?search= title query)
// @route   GET /api/events
const getEvents = async (req, res, next) => {
  try {
    const { search } = req.query;
    const filter = {};

    if (typeof search === 'string' && search.trim()) {
      filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    const [events, counts] = await Promise.all([
      Event.find(filter).sort({ eventDate: 1, createdAt: -1 }).lean(),
      Registration.aggregate([
        { $group: { _id: '$eventId', count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(counts.map((item) => [item._id.toString(), item.count]));

    const enrichedEvents = events.map((event) => ({
      ...event,
      registrationCount: countMap.get(event._id.toString()) || 0,
    }));

    res.status(200).json(enrichedEvents);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an event and its associated registrations
// @route   DELETE /api/events/:id
const deleteEvent = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: 'Invalid event ID format.',
      });
    }

    const event = await Event.findByIdAndDelete(id);

    if (!event) {
      return res.status(404).json({
        message: 'Event not found.',
      });
    }

    const deletedRegistrations = await Registration.deleteMany({ eventId: id });

    res.status(200).json({
      message: 'Event deleted successfully.',
      deletedEventId: id,
      removedRegistrations: deletedRegistrations.deletedCount,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createEvent,
  getEvents,
  deleteEvent,
};

