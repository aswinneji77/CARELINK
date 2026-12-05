import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import useFetch from '../services/useFetch';
import State from '../components/State';

export default function Notifications() {
  const { role } = useAuth();
  const { data, loading, error, reload } = useFetch('/assistance/notifications/mine', 15000);

  const markAll = async () => { await api.put('/assistance/notifications/read-all'); reload(); };
  const markOne = async (id) => { await api.put(`/assistance/notifications/${id}/read`); reload(); };

  return (
    <State loading={loading} error={error}>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Notifications</h2>
        {data && data.unread > 0 && <button className="btn btn-outline-primary" onClick={markAll}>Mark all as read</button>}
      </div>
      {data && data.notifications.length === 0 && <div className="panel">No notifications yet.</div>}
      {data && data.notifications.map((n) => (
        <div key={n._id} className="panel mb-2" style={{ borderLeft: `6px solid ${n.read ? '#d5e2ea' : '#138a7d'}` }}>
          <div className={n.read ? 'text-muted' : 'fw-bold'}>{n.message}</div>
          <div className="d-flex justify-content-between flex-wrap">
            <small className="text-muted">{new Date(n.createdAt).toLocaleString()}</small>
            <span>
              {n.requestId && <Link to={`/${role}/requests/${n.requestId}`} className="me-3">View request</Link>}
              {!n.read && <button className="btn btn-link p-0" onClick={() => markOne(n._id)}>Mark as read</button>}
            </span>
          </div>
        </div>
      ))}
    </State>
  );
}
