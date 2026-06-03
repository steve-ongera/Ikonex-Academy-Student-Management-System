import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard/Dashboard';
import Streams from './pages/Streams/Streams';
import Students from './pages/Students/Students';
import StudentDetail from './pages/Students/StudentDetail';
import Subjects from './pages/Subjects/Subjects';
import Scores from './pages/Scores/Scores';
import Reports from './pages/Reports/Reports';
import './styles/global.css';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: 'bi-house-door-fill' },
  { to: '/streams', label: 'Streams', icon: 'bi-diagram-3-fill' },
  { to: '/students', label: 'Students', icon: 'bi-person-vcard-fill' },
  { to: '/subjects', label: 'Subjects', icon: 'bi-journal-bookmark-fill' },
  { to: '/scores', label: 'Scores', icon: 'bi-clipboard-data-fill' },
  { to: '/reports', label: 'Reports', icon: 'bi-file-earmark-bar-graph-fill' },
];

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <aside className="sidebar">
          <div className="sidebar-brand">
            <span className="brand-icon">
              <i className="bi bi-mortarboard-fill"></i>
            </span>

            <div>
              <div className="brand-title">Ikonex</div>
              <div className="brand-sub">Academy</div>
            </div>
          </div>

          <nav className="sidebar-nav">
            {NAV_ITEMS.map(({ to, label, icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `nav-item${isActive ? ' active' : ''}`
                }
              >
                <span className="nav-icon">
                  <i className={`bi ${icon}`}></i>
                </span>

                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/streams" element={<Streams />} />
            <Route path="/students" element={<Students />} />
            <Route path="/students/:id" element={<StudentDetail />} />
            <Route path="/subjects" element={<Subjects />} />
            <Route path="/scores" element={<Scores />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}