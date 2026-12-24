import { useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Events from './pages/Events.jsx';
import Registrations from './pages/Registrations.jsx';

const PAGE_TITLES = {
  '/': 'Dashboard',
  '/events': 'Manage Events',
  '/register': 'Student Registration',
  '/registrations': 'View Registrations',
};

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const currentTitle = PAGE_TITLES[location.pathname] || 'Dashboard';

  const todayLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="app-shell">
      <Navbar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="app-main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="menu-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={sidebarOpen}
            >
              <Menu size={20} />
            </button>

            <div className="topbar-breadcrumb">
              <span className="topbar-crumb-root">CampusEvents</span>
              <span className="topbar-crumb-sep">/</span>
              <span className="topbar-crumb-current">{currentTitle}</span>
            </div>
          </div>

          <div className="topbar-right">
            <span className="topbar-date">{todayLabel}</span>
          </div>
        </header>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/events" element={<Events />} />
            <Route path="/register" element={<Registrations mode="register" />} />
            <Route path="/registrations" element={<Registrations mode="list" />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </div>
  );
}

export default App;
