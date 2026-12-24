import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  X,
  UserPlus,
  Users,
  AlertCircle,
  Calendar,
  MapPin,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  ShieldCheck,
  Filter,
} from 'lucide-react';
import RegistrationForm from '../components/RegistrationForm';
import { fetchEvents } from '../services/event.service';
import { fetchRegistrations } from '../services/registration.service';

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

const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

function Registrations({ mode = 'list' }) {
  const [searchParams] = useSearchParams();
  const initialEventId = searchParams.get('eventId') || '';

  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEventFilter, setSelectedEventFilter] = useState('ALL');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [eventsData, registrationsData] = await Promise.all([
        fetchEvents(),
        fetchRegistrations(),
      ]);
      setEvents(eventsData);
      setRegistrations(registrationsData);
    } catch (err) {
      setError(err.message || 'Failed to load registration data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRegistered = () => {
    loadData();
  };

  const filteredRegistrations = registrations.filter((reg) => {
    const matchesEvent =
      selectedEventFilter === 'ALL' || reg.eventId?._id === selectedEventFilter;

    if (!matchesEvent) return false;
    if (!searchTerm.trim()) return true;

    const query = searchTerm.trim().toLowerCase();
    return (
      reg.studentName?.toLowerCase().includes(query) ||
      reg.rollNumber?.toLowerCase().includes(query) ||
      reg.email?.toLowerCase().includes(query) ||
      reg.department?.toLowerCase().includes(query) ||
      reg.eventId?.title?.toLowerCase().includes(query)
    );
  });

  const openEvents = events.filter(
    (ev) => (ev.registrationCount || 0) < (ev.maxParticipants || 0)
  );
  const activeEventIds = new Set(
    registrations.map((reg) => reg.eventId?._id).filter(Boolean)
  ).size;

  if (mode === 'register') {
    return (
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Student Registration</h1>
            <p className="page-subtitle">
              Enroll a student in one of the available campus events.
            </p>
          </div>
          <div className="header-actions">
            <Link to="/registrations" className="btn btn-secondary">
              <Users size={17} />
              View Registrations ({registrations.length})
            </Link>
          </div>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{error}</span>
          </div>
        )}

        <div className="register-layout">
          <div>
            {loading ? (
              <div className="card">
                <div className="loading-state">
                  <span className="spinner" />
                  <span>Loading available events...</span>
                </div>
              </div>
            ) : (
              <RegistrationForm
                events={events}
                initialEventId={initialEventId}
                onRegistered={handleRegistered}
              />
            )}
          </div>

          <aside className="register-aside">
            <div className="card">
              <div className="card-header" style={{ marginBottom: '1rem' }}>
                <div>
                  <h2 className="card-title">
                    <CalendarDays size={19} color="#4f46e5" />
                    Available Events ({openEvents.length})
                  </h2>
                  <p className="card-description">Live seat availability across active events.</p>
                </div>
              </div>

              {loading ? (
                <div className="loading-state" style={{ padding: '1.5rem 0' }}>
                  <span className="spinner" />
                  <span>Checking seats...</span>
                </div>
              ) : events.length === 0 ? (
                <p className="form-hint" style={{ margin: 0 }}>
                  No campus events have been created yet.
                </p>
              ) : (
                <div className="mini-event-list">
                  {events.slice(0, 6).map((event) => {
                    const registered = event.registrationCount || 0;
                    const left = Math.max(0, (event.maxParticipants || 0) - registered);
                    const isFull = left === 0;
                    return (
                      <div key={event._id} className="mini-event-item">
                        <div style={{ minWidth: 0 }}>
                          <div className="mini-event-title">{event.title}</div>
                          <div className="mini-event-meta">
                            {formatDate(event.eventDate)} · {event.venue}
                          </div>
                        </div>
                        <span className={`badge ${isFull ? 'badge-danger' : 'badge-success'}`}>
                          {isFull ? 'Full' : `${left} left`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="card">
              <div className="card-header" style={{ marginBottom: '1rem' }}>
                <div>
                  <h2 className="card-title">Registration Guidelines</h2>
                  <p className="card-description">Quick checklist before submitting.</p>
                </div>
              </div>

              <ul className="info-list">
                <li className="info-list-item">
                  <span className="info-list-icon">
                    <ClipboardList size={15} />
                  </span>
                  <span>Verify the student&apos;s full name, roll number, and department before submitting.</span>
                </li>
                <li className="info-list-item">
                  <span className="info-list-icon">
                    <ShieldCheck size={15} />
                  </span>
                  <span>Duplicate registrations for the same event are prevented automatically.</span>
                </li>
                <li className="info-list-item">
                  <span className="info-list-icon">
                    <CheckCircle2 size={15} />
                  </span>
                  <span>Seat counts update immediately once the registration is confirmed.</span>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">View Registrations</h1>
          <p className="page-subtitle">
            Browse all registered students along with their selected event details and venues.
          </p>
        </div>
        <div className="header-actions">
          <Link to="/register" className="btn btn-primary">
            <UserPlus size={17} />
            Register Student
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{error}</span>
        </div>
      )}

      <div className="summary-strip">
        <div className="summary-tile">
          <div className="summary-tile-icon" style={{ background: '#eef2ff', color: '#4f46e5' }}>
            <Users size={22} />
          </div>
          <div>
            <div className="summary-tile-value">{registrations.length}</div>
            <div className="summary-tile-label">Total Registrations</div>
          </div>
        </div>

        <div className="summary-tile">
          <div className="summary-tile-icon" style={{ background: '#ecfdf5', color: '#059669' }}>
            <Filter size={22} />
          </div>
          <div>
            <div className="summary-tile-value">{filteredRegistrations.length}</div>
            <div className="summary-tile-label">Matching Current Filter</div>
          </div>
        </div>

        <div className="summary-tile">
          <div className="summary-tile-icon" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
            <CalendarDays size={22} />
          </div>
          <div>
            <div className="summary-tile-value">{activeEventIds}</div>
            <div className="summary-tile-label">Events with Enrollments</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="toolbar" style={{ marginBottom: '1.25rem' }}>
          <div className="search-box">
            <Search size={17} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search by student, roll no, email, department, or event..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Search registrations"
            />
            {searchTerm && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <select
            className="form-select filter-select"
            value={selectedEventFilter}
            onChange={(e) => setSelectedEventFilter(e.target.value)}
            aria-label="Filter registrations by event"
          >
            <option value="ALL">All Events ({registrations.length})</option>
            {events.map((event) => (
              <option key={event._id} value={event._id}>
                {event.title}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="loading-state">
            <span className="spinner" />
            <span>Loading registered students...</span>
          </div>
        ) : filteredRegistrations.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Users size={26} />
            </div>
            <h3>No registrations found</h3>
            <p>
              {registrations.length === 0
                ? 'No students have registered yet. Click "Register Student" to add the first registration.'
                : 'No registrations match your current search or event filter.'}
            </p>
            {registrations.length === 0 && (
              <Link to="/register" className="btn btn-primary btn-sm" style={{ marginTop: '0.5rem' }}>
                <UserPlus size={15} />
                Register Student
              </Link>
            )}
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student Details</th>
                  <th>Roll Number</th>
                  <th>Department</th>
                  <th>Selected Event</th>
                  <th>Venue &amp; Date</th>
                  <th>Registered On</th>
                </tr>
              </thead>
              <tbody>
                {filteredRegistrations.map((reg) => (
                  <tr key={reg._id}>
                    <td>
                      <div className="student-cell">
                        <span className="avatar-initials" aria-hidden="true">
                          {getInitials(reg.studentName)}
                        </span>
                        <div>
                          <div className="cell-primary">{reg.studentName}</div>
                          <div className="cell-secondary">{reg.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-neutral">{reg.rollNumber}</span>
                    </td>
                    <td>{reg.department}</td>
                    <td>
                      {reg.eventId ? (
                        <div>
                          <div className="cell-primary">{reg.eventId.title}</div>
                          <span
                            className={`badge ${getBadgeClass(reg.eventId.category)}`}
                            style={{ marginTop: '0.28rem' }}
                          >
                            {reg.eventId.category}
                          </span>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>Event Deleted</span>
                      )}
                    </td>
                    <td>
                      {reg.eventId ? (
                        <div className="event-meta-list">
                          <div className="event-meta-item">
                            <MapPin size={14} />
                            <span>{reg.eventId.venue}</span>
                          </div>
                          <div className="event-meta-item">
                            <Calendar size={14} />
                            <span>{formatDate(reg.eventId.eventDate)}</span>
                          </div>
                        </div>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{formatDate(reg.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Registrations;
