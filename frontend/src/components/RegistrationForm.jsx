import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  UserPlus,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  MapPin,
  Calendar,
  Armchair,
} from 'lucide-react';
import { createRegistration } from '../services/registration.service';

const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Information Technology',
  'Electronics & Communication',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Data Science & AI',
  'Management Studies',
  'Other',
];

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

function RegistrationForm({ events, initialEventId = '', onRegistered }) {
  const [formData, setFormData] = useState({
    studentName: '',
    rollNumber: '',
    email: '',
    department: '',
    eventId: initialEventId,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (initialEventId && events.some((ev) => ev._id === initialEventId)) {
      setFormData((prev) => ({ ...prev, eventId: initialEventId }));
    }
  }, [initialEventId, events]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
    if (success) setSuccess('');
  };

  const selectedEvent = events.find((ev) => ev._id === formData.eventId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (
      !formData.studentName.trim() ||
      !formData.rollNumber.trim() ||
      !formData.email.trim() ||
      !formData.department.trim() ||
      !formData.eventId
    ) {
      setError('All fields are mandatory. Please complete the form.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const registration = await createRegistration({
        studentName: formData.studentName.trim(),
        rollNumber: formData.rollNumber.trim(),
        email: formData.email.trim(),
        department: formData.department.trim(),
        eventId: formData.eventId,
      });

      const eventTitle = registration.eventId?.title || selectedEvent?.title || 'the selected event';
      setSuccess(`${registration.studentName} (${registration.rollNumber}) registered for "${eventTitle}"!`);
      setFormData({
        studentName: '',
        rollNumber: '',
        email: '',
        department: '',
        eventId: '',
      });

      if (onRegistered) {
        onRegistered(registration);
      }
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">
            <UserPlus size={20} color="#4f46e5" />
            Student Registration Form
          </h2>
          <p className="card-description">
            Select an available campus event and enter student details to complete enrollment.
          </p>
        </div>
      </div>

      {!events.length && (
        <div className="alert alert-info" style={{ marginBottom: '1.1rem' }}>
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>
            No events are currently available. Please{' '}
            <Link to="/events" style={{ textDecoration: 'underline', fontWeight: 700 }}>
              add an event first
            </Link>{' '}
            before registering students.
          </span>
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert" style={{ marginBottom: '1.1rem' }}>
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="alert alert-success" role="status" style={{ marginBottom: '1.1rem' }}>
          <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <div>{success}</div>
            <Link
              to="/registrations"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                marginTop: '0.35rem',
                fontWeight: 700,
                textDecoration: 'underline',
              }}
            >
              View all registrations <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      )}

      <form className="form-stack" onSubmit={handleSubmit} noValidate>
        <div className="form-grid-2">
          <div className="form-group">
            <label htmlFor="student-name" className="form-label">
              Student Name<span className="required-star">*</span>
            </label>
            <input
              id="student-name"
              name="studentName"
              type="text"
              className="form-input"
              placeholder="e.g., Priya Sharma"
              value={formData.studentName}
              onChange={handleChange}
              maxLength={100}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="roll-number" className="form-label">
              Roll Number<span className="required-star">*</span>
            </label>
            <input
              id="roll-number"
              name="rollNumber"
              type="text"
              className="form-input"
              placeholder="e.g., 2500320100123"
              value={formData.rollNumber}
              onChange={handleChange}
              maxLength={40}
              required
            />
          </div>
        </div>

        <div className="form-grid-2">
          <div className="form-group">
            <label htmlFor="student-email" className="form-label">
              Email Address<span className="required-star">*</span>
            </label>
            <input
              id="student-email"
              name="email"
              type="email"
              className="form-input"
              placeholder="e.g., priya@campus.edu"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="student-department" className="form-label">
              Department<span className="required-star">*</span>
            </label>
            <select
              id="student-department"
              name="department"
              className="form-select"
              value={formData.department}
              onChange={handleChange}
              required
            >
              <option value="">Select department</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="event-select" className="form-label">
            Select Event<span className="required-star">*</span>
          </label>
          <select
            id="event-select"
            name="eventId"
            className="form-select"
            value={formData.eventId}
            onChange={handleChange}
            disabled={!events.length}
            required
          >
            <option value="">Choose an available event</option>
            {events.map((event) => {
              const registered = event.registrationCount || 0;
              const remaining = Math.max(0, event.maxParticipants - registered);
              const isFull = remaining === 0;
              return (
                <option key={event._id} value={event._id} disabled={isFull}>
                  {event.title} ({event.category} - {formatDate(event.eventDate)}) —{' '}
                  {isFull ? 'FULL' : `${remaining} seats left`}
                </option>
              );
            })}
          </select>

          {selectedEvent && (
            <div className="selected-event-preview">
              <span className="selected-event-preview-item">
                <MapPin size={15} />
                {selectedEvent.venue}
              </span>
              <span className="selected-event-preview-item">
                <Calendar size={15} />
                {formatDate(selectedEvent.eventDate)}
              </span>
              <span className="selected-event-preview-item">
                <Armchair size={15} />
                {Math.max(0, selectedEvent.maxParticipants - (selectedEvent.registrationCount || 0))}{' '}
                of {selectedEvent.maxParticipants} seats available
              </span>
            </div>
          )}
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-lg btn-full"
          disabled={submitting || !events.length}
        >
          {submitting ? 'Registering Student...' : 'Complete Registration'}
        </button>
      </form>
    </div>
  );
}

export default RegistrationForm;
