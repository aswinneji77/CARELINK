// Layout for every logged-in page: top bar + role-based side menu + page content
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { ROLE_LABELS } from '../services/fields';
import Footer from './Footer';

const NAV = {
  elderly: [['', 'Dashboard'], ['create-request', 'Ask for Help'], ['requests', 'My Requests'], ['payments', 'Payments'], ['family', 'Family Members'], ['notifications', 'Notifications'], ['profile', 'My Profile']],
  family: [['', 'Dashboard'], ['create-request', 'Ask for Help'], ['requests', 'Requests'], ['payments', 'Payments'], ['elder', 'Elder Profile'], ['notifications', 'Notifications'], ['profile', 'My Profile']],
  volunteer: [['', 'Dashboard'], ['available', 'Available Requests'], ['requests', 'My Requests'], ['availability', 'Availability'], ['notifications', 'Notifications'], ['profile', 'My Profile']],
  provider: [['', 'Dashboard'], ['available', 'Available Requests'], ['services', 'My Services'], ['history', 'Service History'], ['payments', 'Payment Records'], ['notifications', 'Notifications'], ['profile', 'Business Profile']],
  admin: [['', 'Dashboard'], ['users', 'Elderly Users'], ['families', 'Families'], ['volunteers', 'Volunteers'], ['providers', 'Providers'], ['requests', 'Requests'], ['payments', 'Payments'], ['categories', 'Categories'], ['reports', 'Reports']],
};

export default function DashboardLayout() {
  const { role, user, logout } = useAuth();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);

  // Check for new notifications every 20 seconds (admin has none)
  useEffect(() => {
    if (role === 'admin') return undefined;
    const check = () => api.get('/assistance/notifications/mine').then((r) => setUnread(r.data.unread)).catch(() => {});
    check();
    const timer = setInterval(check, 20000);
    return () => clearInterval(timer);
  }, [role]);

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <>
      <header className="cl-nav">
        <div className="container py-2 d-flex flex-wrap align-items-center justify-content-between gap-2">
          <Link to="/" className="cl-brand">CARELINK<small>The Right Help. At the Right Time.</small></Link>
          <div className="d-flex align-items-center gap-3 flex-wrap">
            {role !== 'admin' && (
              <Link to={`/${role}/notifications`}>🔔 Alerts{unread > 0 && <span className="bell-badge">{unread}</span>}</Link>
            )}
            <span>{user && (user.businessName || user.name)} <small className="opacity-75">({ROLE_LABELS[role]})</small></span>
            <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>Logout</button>
          </div>
        </div>
      </header>

      <div className="container mt-4">
        <div className="row g-4">
          <aside className="col-lg-3">
            <nav>
              {NAV[role].map(([path, label]) => (
                <NavLink key={path} end to={path ? `/${role}/${path}` : `/${role}`}
                  className={({ isActive }) => `side-link${isActive ? ' active' : ''}`}>{label}</NavLink>
              ))}
            </nav>
          </aside>
          <main className="col-lg-9"><Outlet context={{ unread }} /></main>
        </div>
      </div>
      <Footer />
    </>
  );
}
