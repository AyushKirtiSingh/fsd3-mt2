const mongoose = require('mongoose');
const Event = require('../models/Event');
const Registration = require('../models/Registration');

// @desc    Register a student for an event
// @route   POST /api/registrations
const createRegistration = async (req, res, next) => {
  try {
    const { studentName, rollNumber, email, department, eventId } = req.body;

    if (
      !studentName?.toString().trim() ||
      !rollNumber?.toString().trim() ||
      !email?.toString().trim() ||
      !department?.toString().trim() ||
      !eventId?.toString().trim()
    ) {
      return res.status(400).json({
        message: 'All registration fields are mandatory.',
      });
    }

    const cleanEventId = eventId.toString().trim();
    const cleanRollNumber = rollNumber.toString().trim();

    if (!mongoose.Types.ObjectId.isValid(cleanEventId)) {
      return res.status(400).json({
        message: 'Invalid event ID format.',
      });
    }

    // Verify selected event exists
    const event = await Event.findById(cleanEventId);
    if (!event) {
      return res.status(404).json({
        message: 'Selected event does not exist.',
      });
    }

    // Check duplicate registration for same student and event
    const existingRegistration = await Registration.findOne({
      rollNumber: cleanRollNumber,
      eventId: cleanEventId,
    }).collation({ locale: 'en', strength: 2 });

    if (existingRegistration) {
      return res.status(409).json({
        message: `Student with roll number "${cleanRollNumber}" is already registered for "${event.title}".`,
      });
    }

    // Enforce maximum participants capacity
    const currentCount = await Registration.countDocuments({ eventId: cleanEventId });
    if (currentCount >= event.maxParticipants) {
      return res.status(400).json({
        message: `"${event.title}" has reached its maximum capacity of ${event.maxParticipants} participants.`,
      });
    }

    const registration = await Registration.create({
      studentName: studentName.toString().trim(),
      rollNumber: cleanRollNumber,
      email: email.toString().trim().toLowerCase(),
      department: department.toString().trim(),
      eventId: cleanEventId,
    });

    const populatedRegistration = await Registration.findById(registration._id)
      .populate('eventId', 'title description category venue eventDate maxParticipants')
      .lean();

    res.status(201).json(populatedRegistration);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all registrations with event details
// @route   GET /api/registrations
const getRegistrations = async (req, res, next) => {
  try {
    const registrations = await Registration.find()
      .populate('eventId', 'title description category venue eventDate maxParticipants')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json(registrations);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRegistration,
  getRegistrations,
};

