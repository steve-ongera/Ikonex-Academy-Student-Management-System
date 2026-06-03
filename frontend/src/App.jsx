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
  { to: '/', label: 'Dashboard', icon: '⊞' },
  { to: '/streams', label: 'Streams', icon: '🏫' },
  { to: '/students', label: 'Students', icon: '👤' },
  { to: '/subjects', label: 'Subjects', icon: '📚' },
  { to: '/scores', label: 'Scores', icon: '📝' },
  { to: '/reports', label: 'Reports', icon: '📊' },
];

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <aside className="sidebar">
          <div className="sidebar-brand">
            <span className="brand-icon">🎓</span>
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
                className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              >
                <span className="nav-icon">{icon}</span>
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
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
