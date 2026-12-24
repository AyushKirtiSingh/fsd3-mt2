import { NavLink, Link } from 'react-router-dom';
import {
  CalendarDays,
  LayoutDashboard,
  UserPlus,
  Users,
  X,
  GraduationCap,
} from 'lucide-react';

function Navbar({ isOpen = false, onClose = () => {} }) {
  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/events', label: 'Manage Events', icon: CalendarDays },
    { to: '/register', label: 'Student Registration', icon: UserPlus },
    { to: '/registrations', label: 'View Registrations', icon: Users },
  ];

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Sidebar navigation">
        <div className="sidebar-header">
          <Link to="/" className="brand" onClick={onClose}>
            <span className="brand-mark">
              <GraduationCap size={21} />
            </span>
            <span className="brand-text">
              <span className="brand-name">CampusEvents</span>
              <span className="brand-sub">Event Registration Portal</span>
            </span>
          </Link>

          <button
            type="button"
            className="sidebar-close"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-body">
          <div>
            <div className="nav-section-label">Administration</div>
            <nav className="sidebar-nav" aria-label="Main navigation">
              {navItems.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={onClose}
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <span className="nav-link-icon">
                    <Icon size={18} />
                  </span>
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-meta-card">
            <span className="sidebar-meta-label">Portal Admin</span>
            <span className="sidebar-meta-value">Ayush Kirti Singh</span>
            <span className="sidebar-meta-sub">Roll No: 2500320100368</span>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Navbar;
