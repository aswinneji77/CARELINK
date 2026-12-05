// Top navigation for public pages
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { role, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const cls = ({ isActive }) => `nav-link-item${isActive ? ' active' : ''}`;

  return (
    <header className="cl-nav">
      <div className="container py-2 d-flex flex-wrap align-items-center justify-content-between">
        <Link to="/" className="cl-brand">
          CARELINK<small>The Right Help. At the Right Time.</small>
        </Link>
        <button className="nav-btn d-md-none fs-3" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
        <nav className={`${open ? 'd-block' : 'd-none'} d-md-flex align-items-center gap-1 w-100 w-md-auto mt-2 mt-md-0`} style={{ flex: '0 1 auto' }}>
          <NavLink to="/" end className={cls} onClick={() => setOpen(false)}>Home</NavLink>
          <NavLink to="/about" className={cls} onClick={() => setOpen(false)}>About</NavLink>
          <NavLink to="/services" className={cls} onClick={() => setOpen(false)}>Services</NavLink>
          {role ? (
            <>
              <NavLink to={`/${role}`} className={cls}>My Dashboard</NavLink>
              <button className="nav-btn nav-link-item" onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={cls}>Login</NavLink>
              <Link to="/register" className="btn btn-teal ms-md-2">Register</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
