import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="topbar">
      <Link to="/" className="topbar-brand">
        <span className="dot" />
        Crisis Connect
      </Link>

      {user?.role === 'admin' && (
        <nav className="topbar-links">
          <NavLink to="/admin/sos">SOS signals</NavLink>
          <NavLink to="/admin/shelters">Shelters</NavLink>
          <NavLink to="/admin/updates">Crisis updates</NavLink>
          <NavLink to="/admin/incidents">Incidents</NavLink>
          <NavLink to="/admin/resources">Resource needs</NavLink>
          <NavLink to="/admin/volunteers">Volunteers</NavLink>
          <NavLink to="/admin/contacts">Contacts &amp; donations</NavLink>
        </nav>
      )}

      {user?.role === 'public' && (
        <nav className="topbar-links">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/shelters">Shelters</NavLink>
          <NavLink to="/updates">Updates</NavLink>
          <NavLink to="/report-incident">Report incident</NavLink>
          <NavLink to="/resource-needs">Resource needs</NavLink>
          <NavLink to="/volunteer">Volunteer</NavLink>
          <NavLink to="/donate">Donate</NavLink>
        </nav>
      )}

      {user?.role === 'volunteer' && (
        <nav className="topbar-links">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/my-tasks">My tasks</NavLink>
          <NavLink to="/shelters">Shelters</NavLink>
          <NavLink to="/updates">Updates</NavLink>
        </nav>
      )}

      <div className="topbar-user">
        {user ? (
          <>
            <span>{user.name}</span>
            <button className="btn-logout" onClick={logout}>
              Log out
            </button>
          </>
        ) : (
          <Link to="/login" className="btn-logout">
            Log in
          </Link>
        )}
      </div>
    </header>
  );
}