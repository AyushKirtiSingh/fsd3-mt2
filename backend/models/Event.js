const mongoose = require('mongoose');

const EVENT_CATEGORIES = ['Workshop', 'Seminar', 'Hackathon', 'Competition'];

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: [120, 'Event title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
      trim: true,
      maxlength: [1000, 'Event description cannot exceed 1000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Event category is required'],
      enum: {
        values: EVENT_CATEGORIES,
        message: 'Category must be one of: Workshop, Seminar, Hackathon, Competition',
      },
    },
    venue: {
      type: String,
      required: [true, 'Event venue is required'],
      trim: true,
      maxlength: [150, 'Event venue cannot exceed 150 characters'],
    },
    eventDate: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    maxParticipants: {
      type: Number,
      required: [true, 'Maximum participants count is required'],
      min: [1, 'Maximum participants must be at least 1'],
      validate: {
        validator: Number.isInteger,
        message: 'Maximum participants must be a whole number',
      },
    },
  },
  {
    timestamps: true,
    collection: 'events',
  }
);

const Event = mongoose.model('Event', eventSchema);

module.exports = Event;
module.exports.EVENT_CATEGORIES = EVENT_CATEGORIES;

