import { useCallback, useEffect, useState } from 'react';
import { Search, X, AlertCircle, CheckCircle2 } from 'lucide-react';
import EventForm from '../components/EventForm';
import EventList from '../components/EventList';
import { deleteEvent, fetchEvents } from '../services/event.service';

const FILTER_CATEGORIES = ['All', 'Workshop', 'Seminar', 'Hackathon', 'Competition'];

function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [deletingId, setDeletingId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadEvents = useCallback(async (search = '') => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchEvents(search);
      setEvents(data);
    } catch (err) {
      setError(err.message || 'Failed to load events.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadEvents(searchTerm);
    }, 250);

    return () => clearTimeout(timer);
  }, [searchTerm, loadEvents]);

  const handleEventCreated = () => {
    setNotice('');
    loadEvents(searchTerm);
  };

  const handleDeleteEvent = async (eventId) => {
    setDeletingId(eventId);
    setError('');
    setNotice('');
    try {
      const result = await deleteEvent(eventId);
      setEvents((prev) => prev.filter((ev) => ev._id !== eventId));
      const extra =
        result.removedRegistrations > 0
          ? ` (${result.removedRegistrations} associated registration(s) removed)`
          : '';
      setNotice(`Event deleted successfully${extra}.`);
    } catch (err) {
      setError(err.message || 'Failed to delete event.');
    } finally {
      setDeletingId('');
    }
  };

  const filteredEvents =
    activeCategory === 'All'
      ? events
      : events.filter((event) => event.category === activeCategory);

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Events</h1>
          <p className="page-subtitle">
            Add new campus events, search by title, filter by category, or remove events.
          </p>
        </div>
      </div>

      <div className="events-layout">
        <EventForm onEventCreated={handleEventCreated} />

        <div className="events-list-panel">
          <div className="toolbar-card">
            <div className="toolbar">
              <div className="search-box">
                <Search size={17} className="search-icon" />
                <input
                  type="text"
                  className="search-input"
                  placeholder="Search events by title..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  aria-label="Search events by title"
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
            </div>

            <div className="filter-bar">
              <div className="pill-group">
                {FILTER_CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    className={`filter-pill ${activeCategory === category ? 'active' : ''}`}
                    onClick={() => setActiveCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
              {!loading && (
                <span className="result-count">
                  Showing {filteredEvents.length} of {events.length}{' '}
                  {events.length === 1 ? 'event' : 'events'}
                </span>
              )}
            </div>
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div className="alert alert-success" role="status">
              <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{notice}</span>
            </div>
          )}

          <EventList
            events={filteredEvents}
            loading={loading}
            onDeleteEvent={handleDeleteEvent}
            deletingId={deletingId}
          />
        </div>
      </div>
    </div>
  );
}

export default Events;
