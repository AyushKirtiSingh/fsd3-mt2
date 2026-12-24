import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  Users,
  Armchair,
  Layers,
  ArrowRight,
  Plus,
  UserPlus,
  AlertCircle,
  MapPin,
  Calendar,
  CalendarX2,
} from 'lucide-react';
import { fetchEvents } from '../services/event.service';
import { fetchRegistrations } from '../services/registration.service';

const CATEGORIES = [
  { name: 'Workshop', color: '#2563eb' },
  { name: 'Seminar', color: '#059669' },
  { name: 'Hackathon', color: '#7c3aed' },
  { name: 'Competition', color: '#d97706' },
];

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

function CategoryDonut({ categoryCounts, totalEvents }) {
  const size = 168;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;

  return (
    <div className="donut-wrap">
      <div className="donut-svg-container">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label={`Event distribution across ${totalEvents} total events`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth={strokeWidth}
          />
          {totalEvents > 0 &&
            categoryCounts.map(({ category, count, color }) => {
              if (count === 0) return null;
              const segmentLength = (count / totalEvents) * circumference;
              const dashOffset = -cumulativeOffset;
              cumulativeOffset += segmentLength;
              return (
                <circle
                  key={category}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${segmentLength} ${circumference - segmentLength}`}
                  strokeDashoffset={dashOffset}
                  transform={`rotate(-90 ${size / 2} ${size / 2})`}
                  style={{ transition: 'stroke-dasharray 0.35s ease, stroke-dashoffset 0.35s ease' }}
                />
              );
            })}
        </svg>
        <div className="donut-center">
          <span className="donut-center-value">{totalEvents}</span>
          <span className="donut-center-label">{totalEvents === 1 ? 'Event' : 'Events'}</span>
        </div>
      </div>

      <div className="donut-legend">
        {categoryCounts.map(({ category, count }) => (
          <div key={category} className="donut-legend-item">
            <span className="donut-legend-left">
              <span className={`legend-dot ${category.toLowerCase()}`} />
              <span>{category}</span>
            </span>
            <span style={{ fontWeight: 700, color: 'var(--text)', fontVariantNumeric: 'tabular-nums' }}>
              {count}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Dashboard() {
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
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
        setError(err.message || 'Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const totalEvents = events.length;
  const totalRegistrations = registrations.length;
  const totalCapacity = events.reduce((sum, ev) => sum + (ev.maxParticipants || 0), 0);
  const availableSeats = Math.max(0, totalCapacity - totalRegistrations);
  const activeCategories = new Set(events.map((ev) => ev.category)).size;
  const occupancyRate =
    totalCapacity > 0 ? Math.min(100, Math.round((totalRegistrations / totalCapacity) * 100)) : 0;
  const availableRate =
    totalCapacity > 0 ? Math.max(0, 100 - occupancyRate) : 0;
  const fullEventsCount = events.filter(
    (ev) => (ev.registrationCount || 0) >= (ev.maxParticipants || 1)
  ).length;

  const categoryCounts = CATEGORIES.map(({ name, color }) => ({
    category: name,
    color,
    count: events.filter((ev) => ev.category === name).length,
  }));

  const upcomingEvents = events.slice(0, 5);
  const recentRegistrations = registrations.slice(0, 6);

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">
            Overview of campus events, seat capacities, category distribution, and student registrations.
          </p>
        </div>
        <div className="header-actions">
          <Link to="/events" className="btn btn-secondary">
            <Plus size={17} />
            Manage Events
          </Link>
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

      {loading ? (
        <div className="card">
          <div className="loading-state">
            <span className="spinner" />
            <span>Loading dashboard metrics...</span>
          </div>
        </div>
      ) : (
        <>
          <section className="stats-grid" aria-label="Key metrics">
            <div className="stat-card">
              <div className="stat-top">
                <div>
                  <div className="stat-label">Total Events</div>
                  <div className="stat-value">{totalEvents}</div>
                </div>
                <div className="stat-icon indigo">
                  <CalendarDays size={24} />
                </div>
              </div>
              <div className="stat-footer">
                <span className="stat-hint">Active campus events</span>
                <span className="stat-pill indigo">
                  {fullEventsCount} full
                </span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <div>
                  <div className="stat-label">Total Registrations</div>
                  <div className="stat-value">{totalRegistrations}</div>
                </div>
                <div className="stat-icon emerald">
                  <Users size={24} />
                </div>
              </div>
              <div className="stat-footer">
                <span className="stat-hint">Students enrolled</span>
                <span className="stat-pill emerald">{occupancyRate}% filled</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <div>
                  <div className="stat-label">Available Seats</div>
                  <div className="stat-value">{availableSeats}</div>
                </div>
                <div className="stat-icon amber">
                  <Armchair size={24} />
                </div>
              </div>
              <div className="stat-footer">
                <span className="stat-hint">Of {totalCapacity} total seats</span>
                <span className="stat-pill amber">{availableRate}% open</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <div>
                  <div className="stat-label">Categories</div>
                  <div className="stat-value">{activeCategories}</div>
                </div>
                <div className="stat-icon violet">
                  <Layers size={24} />
                </div>
              </div>
              <div className="stat-footer">
                <span className="stat-hint">Active event formats</span>
                <span className="stat-pill violet">of {CATEGORIES.length} types</span>
              </div>
            </div>
          </section>

          <section className="dashboard-grid">
            <div className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Upcoming Events</h2>
                  <p className="card-description">
                    Scheduled campus events and live registration capacity.
                  </p>
                </div>
                <Link to="/events" className="btn btn-secondary btn-sm">
                  View All <ArrowRight size={15} />
                </Link>
              </div>

              {upcomingEvents.length === 0 ? (
                <div className="empty-state empty-state-compact">
                  <div className="empty-state-icon">
                    <CalendarX2 size={26} />
                  </div>
                  <h3>No events yet</h3>
                  <p>Create your first campus event to start accepting student registrations.</p>
                  <Link to="/events" className="btn btn-primary btn-sm" style={{ marginTop: '0.4rem' }}>
                    <Plus size={15} />
                    Add Event
                  </Link>
                </div>
              ) : (
                <div className="upcoming-list">
                  {upcomingEvents.map((event) => {
                    const registered = event.registrationCount || 0;
                    const max = event.maxParticipants || 1;
                    const pct = Math.min(100, Math.round((registered / max) * 100));
                    const isFull = registered >= max;
                    return (
                      <div key={event._id} className="upcoming-item">
                        <div className="upcoming-info">
                          <div className="upcoming-title-row">
                            <span className={`badge ${getBadgeClass(event.category)}`}>
                              {event.category}
                            </span>
                            <span className="upcoming-title">{event.title}</span>
                          </div>
                          <div className="upcoming-meta">
                            <span className="upcoming-meta-item">
                              <Calendar size={14} /> {formatDate(event.eventDate)}
                            </span>
                            <span className="upcoming-meta-item">
                              <MapPin size={14} /> {event.venue}
                            </span>
                          </div>
                          <div className="upcoming-progress-wrap">
                            <div className="progress-track progress-track-sm">
                              <div
                                className={`progress-fill capacity ${isFull ? 'full' : ''}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="upcoming-progress-text">
                              {registered}/{max} ({pct}%)
                            </span>
                          </div>
                        </div>

                        {isFull ? (
                          <span className="badge badge-danger">Full</span>
                        ) : (
                          <Link
                            to={`/register?eventId=${encodeURIComponent(event._id)}`}
                            className="btn btn-secondary btn-sm"
                          >
                            <UserPlus size={14} />
                            Register
                          </Link>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Events by Category</h2>
                  <p className="card-description">
                    Distribution of scheduled events across campus formats.
                  </p>
                </div>
              </div>

              <div className="chart-layout">
                <CategoryDonut categoryCounts={categoryCounts} totalEvents={totalEvents} />

                <div className="category-bars">
                  {categoryCounts.map(({ category, count }) => {
                    const pct = totalEvents > 0 ? Math.round((count / totalEvents) * 100) : 0;
                    return (
                      <div key={category} className="category-bar-row">
                        <div className="category-bar-meta">
                          <span style={{ fontWeight: 600, color: 'var(--text)' }}>{category}</span>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.84rem', fontVariantNumeric: 'tabular-nums' }}>
                            {count} {count === 1 ? 'event' : 'events'} · {pct}%
                          </span>
                        </div>
                        <div className="progress-track">
                          <div
                            className={`progress-fill ${category.toLowerCase()}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          <section className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Recent Registrations</h2>
                <p className="card-description">
                  Latest students enrolled across active campus events.
                </p>
              </div>
              <Link to="/registrations" className="btn btn-secondary btn-sm">
                View All <ArrowRight size={15} />
              </Link>
            </div>

            {recentRegistrations.length === 0 ? (
              <div className="empty-state empty-state-compact">
                <div className="empty-state-icon">
                  <Users size={26} />
                </div>
                <h3>No registrations yet</h3>
                <p>Register students for available events to see them listed here.</p>
                <Link to="/register" className="btn btn-primary btn-sm" style={{ marginTop: '0.4rem' }}>
                  <UserPlus size={15} />
                  Register Student
                </Link>
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Roll Number</th>
                      <th>Department</th>
                      <th>Selected Event</th>
                      <th>Event Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentRegistrations.map((reg) => (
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
                            <span style={{ color: 'var(--text-muted)' }}>Event removed</span>
                          )}
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          {reg.eventId ? formatDate(reg.eventId.eventDate) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default Dashboard;
