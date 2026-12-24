import { useState } from 'react';
import { CalendarPlus, AlertCircle, CheckCircle2 } from 'lucide-react';
import { createEvent } from '../services/event.service';

const CATEGORIES = ['Workshop', 'Seminar', 'Hackathon', 'Competition'];

const INITIAL_STATE = {
  title: '',
  description: '',
  category: 'Workshop',
  venue: '',
  eventDate: '',
  maxParticipants: '',
};

function EventForm({ onEventCreated }) {
  const [formData, setFormData] = useState(INITIAL_STATE);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
    if (success) setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (
      !formData.title.trim() ||
      !formData.description.trim() ||
      !formData.category ||
      !formData.venue.trim() ||
      !formData.eventDate ||
      !formData.maxParticipants
    ) {
      setError('Please fill in all required event fields.');
      return;
    }

    const maxNum = Number(formData.maxParticipants);
    if (!Number.isInteger(maxNum) || maxNum < 1) {
      setError('Maximum participants must be a whole number of at least 1.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createEvent({
        title: formData.title.trim(),
        description: formData.description.trim(),
        category: formData.category,
        venue: formData.venue.trim(),
        eventDate: formData.eventDate,
        maxParticipants: maxNum,
      });

      setFormData(INITIAL_STATE);
      setSuccess(`"${created.title}" has been added successfully.`);
      if (onEventCreated) {
        onEventCreated(created);
      }
    } catch (err) {
      setError(err.message || 'Failed to add event. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card sticky-panel">
      <div className="card-header">
        <div>
          <h2 className="card-title">
            <CalendarPlus size={19} color="#4f46e5" />
            Add New Event
          </h2>
          <p className="card-description">Create a campus event for student registration.</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{success}</span>
        </div>
      )}

      <form className="form-stack" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="event-title" className="form-label">
            Event Title<span className="required-star">*</span>
          </label>
          <input
            id="event-title"
            name="title"
            type="text"
            className="form-input"
            placeholder="e.g., AI & Web Dev Workshop"
            value={formData.title}
            onChange={handleChange}
            maxLength={120}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="event-category" className="form-label">
            Category<span className="required-star">*</span>
          </label>
          <select
            id="event-category"
            name="category"
            className="form-select"
            value={formData.category}
            onChange={handleChange}
            required
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="event-venue" className="form-label">
            Venue<span className="required-star">*</span>
          </label>
          <input
            id="event-venue"
            name="venue"
            type="text"
            className="form-input"
            placeholder="e.g., Main Auditorium, Block A"
            value={formData.venue}
            onChange={handleChange}
            maxLength={150}
            required
          />
        </div>

        <div className="form-grid-2">
          <div className="form-group">
            <label htmlFor="event-date" className="form-label">
              Event Date<span className="required-star">*</span>
            </label>
            <input
              id="event-date"
              name="eventDate"
              type="date"
              className="form-input"
              value={formData.eventDate}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="event-max" className="form-label">
              Max Participants<span className="required-star">*</span>
            </label>
            <input
              id="event-max"
              name="maxParticipants"
              type="number"
              min="1"
              step="1"
              className="form-input"
              placeholder="e.g., 100"
              value={formData.maxParticipants}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="event-description" className="form-label">
            Description<span className="required-star">*</span>
          </label>
          <textarea
            id="event-description"
            name="description"
            className="form-textarea"
            placeholder="Briefly describe the event agenda, speakers, or rules..."
            value={formData.description}
            onChange={handleChange}
            maxLength={1000}
            required
          />
        </div>

        <button type="submit" className="btn btn-primary btn-lg btn-full" disabled={submitting}>
          {submitting ? 'Adding Event...' : 'Add Event'}
        </button>
      </form>
    </div>
  );
}

export default EventForm;

