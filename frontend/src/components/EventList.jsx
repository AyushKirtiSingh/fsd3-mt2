import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  MapPin,
  Users,
  Trash2,
  UserPlus,
  CalendarX2,
} from 'lucide-react';

const formatDate = (dateStr) => {
  if (!dateStr) return 'TBA';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const getBadgeClass = (category = '') => {
  const key = category.toLowerCase();
  if (key === 'workshop') return 'badge-workshop';
  if (key === 'seminar') return 'badge-seminar';
  if (key === 'hackathon') return 'badge-hackathon';
  if (key === 'competition') return 'badge-competition';
  return 'badge-neutral';
};

function EventList({ events, loading, onDeleteEvent, deletingId }) {
  const [confirmId, setConfirmId] = useState(null);

  if (loading) {
    return (
      <div className="card">
        <div className="loading-state">
          <span className="spinner" />
          <span>Loading campus events...</span>
        </div>
      </div>
    );
  }

  if (!events.length) {
    return (
      <div className="card">
        <div className="empty-state">
          <div className="empty-state-icon">
            <CalendarX2 size={24} />
          </div>
          <h3>No events found</h3>
          <p>
            No matching campus events are available right now. Add a new event using the form or
            clear your search filter.
          </p>
        </div>
      </div>
    );
  }

  const handleConfirmDelete = async (id) => {
    await onDeleteEvent(id);
    setConfirmId(null);
  };

  return (
    <div className="event-grid">
      {events.map((event) => {
        const registered = event.registrationCount || 0;
        const max = event.maxParticipants || 1;
        const fillPercent = Math.min(100, Math.round((registered / max) * 100));
        const isFull = registered >= max;
        const isDeleting = deletingId === event._id;
        const isConfirming = confirmId === event._id;

        return (
          <article key={event._id} className="event-card">
            <div className="event-card-top">
              <span className={`badge ${getBadgeClass(event.category)}`}>{event.category}</span>
              {isFull ? (
                <span className="badge badge-danger">Full</span>
              ) : (
                <span className="badge badge-neutral">{max - registered} seats left</span>
              )}
            </div>

            <div>
              <h3 className="event-card-title">{event.title}</h3>
              <p className="event-card-desc">{event.description}</p>
            </div>

            <div className="event-meta-list">
              <div className="event-meta-item">
                <Calendar size={15} />
                <span>{formatDate(event.eventDate)}</span>
              </div>
              <div className="event-meta-item">
                <MapPin size={15} />
                <span>{event.venue}</span>
              </div>
              <div className="event-meta-item">
                <Users size={15} />
                <span>Max Participants: {max}</span>
              </div>
            </div>

            <div className="event-capacity">
              <div className="event-capacity-text">
                <span>Registrations</span>
                <span>
                  {registered} / {max} ({fillPercent}%)
                </span>
              </div>
              <div className="progress-track">
                <div
                  className={`progress-fill capacity ${isFull ? 'full' : ''}`}
                  style={{ width: `${fillPercent}%` }}
                />
              </div>
            </div>

            <div className="event-card-actions">
              {isFull ? (
                <button type="button" className="btn btn-secondary btn-sm" disabled>
                  Event Full
                </button>
              ) : (
                <Link
                  to={`/register?eventId=${encodeURIComponent(event._id)}`}
                  className="btn btn-secondary btn-sm"
                >
                  <UserPlus size={14} />
                  Register
                </Link>
              )}

              {isConfirming ? (
                <div className="confirm-group">
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleConfirmDelete(event._id)}
                    disabled={isDeleting}
                  >
                    {isDeleting ? 'Deleting...' : 'Confirm'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setConfirmId(null)}
                    disabled={isDeleting}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn btn-danger-ghost btn-sm"
                  onClick={() => setConfirmId(event._id)}
                  aria-label={`Delete ${event.title}`}
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default EventList;

