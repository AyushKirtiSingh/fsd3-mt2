const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema(
  {
    studentName: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
      maxlength: [100, 'Student name cannot exceed 100 characters'],
    },
    rollNumber: {
      type: String,
      required: [true, 'Roll number is required'],
      trim: true,
      maxlength: [40, 'Roll number cannot exceed 40 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
      maxlength: [100, 'Department cannot exceed 100 characters'],
    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: [true, 'Event selection is required'],
    },
  },
  {
    timestamps: true,
    collection: 'registrations',
  }
);

// Prevent the same student (by roll number) from registering twice for the same event
registrationSchema.index(
  { rollNumber: 1, eventId: 1 },
  { unique: true, collation: { locale: 'en', strength: 2 } }
);

const Registration = mongoose.model('Registration', registrationSchema);

module.exports = Registration;
