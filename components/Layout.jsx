import { Link, NavLink, Outlet } from 'react-router-dom';
import { FaBullseye, FaUser, FaSun, FaMoon } from 'react-icons/fa';
import { useAuth, useTheme } from '../context';
import { ToastProvider } from './UI';

const navLinks = [
  ['/', 'Home'],
  ['/prepare', 'Study Notes'],
  ['/quiz', 'Start Quiz'],
  ['/explorer', 'Explore'],
  ['/leaderboard', 'Leaderboard'],
  ['/history', 'History'],
];

function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  return (
    <header>
      <nav className="navbar">
        <Link to="/" className="logo"><FaBullseye style={{ color: 'var(--primary)' }} /> Quiz<span>Master</span></Link>
        <ul className="nav-links">
          {navLinks.map(([to, label]) => (
            <li key={to}><NavLink to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>{label}</NavLink></li>
          ))}
        </ul>
        <div className="nav-actions">
          <button type="button" className="theme-toggle-btn" onClick={toggle} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}>
            {theme === 'light' ? <FaMoon /> : <FaSun style={{ color: '#f59e0b' }} />}
          </button>
          {user ? (
            <>
              <span className="nav-user"><FaUser /> {user.name}</span>
              <button type="button" className="btn btn-outline btn-sm" onClick={logout}>Logout</button>
            </>
          ) : (
            <Link to="/login" className="btn btn-outline btn-sm">Login</Link>
          )}
        </div>
      </nav>
    </header>
  );
}

function Footer() {
  return (
    <footer>
      <div className="footer-inner">
        <div className="logo" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <FaBullseye style={{ color: 'var(--primary)' }} /> QuizMaster
        </div>
        <div className="footer-links">
          <Link to="/">Home</Link>
          <Link to="/prepare">Study Notes</Link>
          <Link to="/quiz">Start Quiz</Link>
          <Link to="/leaderboard">Leaderboard</Link>
          <Link to="/history">History</Link>
          <Link to="/login">Login</Link>
        </div>
      </div>
      <div style={{ marginTop: '1rem' }}>
        &copy; {new Date().getFullYear()} QuizMaster. Frontend Engineering (FEE) React SPA.
      </div>
    </footer>
  );
}

export default function Layout() {
  return (
    <ToastProvider>
      <Navbar />
      <Outlet />
      <Footer />
    </ToastProvider>
  );
}
