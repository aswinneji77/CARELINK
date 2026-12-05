// Requests that were sent to this volunteer / provider
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useFetch from '../services/useFetch';
import State from '../components/State';

export default function AvailableRequests() {
  const { role, user } = useAuth();
  const { data, loading, error } = useFetch('/assistance/available', 10000);
  const list = data ? data.requests : [];

  return (
    <State loading={loading} error={error}>
      <h2>Available Requests</h2>
      {role === 'provider' && !user.verified && <div className="notice mb-3">Your business is waiting for admin verification. You will receive requests once it is verified.</div>}
      {list.length === 0 && <div className="panel">No new requests right now. This page refreshes automatically.</div>}
      {list.map((r) => (
        <div className="panel mb-3" key={r._id}>
          <div className="d-flex justify-content-between flex-wrap gap-2">
            <h5 className="mb-1">{r.category}</h5>
            {r.distanceKm !== null && <strong>{r.distanceKm} km away</strong>}
          </div>
          <p className="mb-1">{r.description}</p>
          <p className="text-muted mb-2">For {r.userId && r.userId.name}{r.userId && r.userId.age ? `, ${r.userId.age} yrs` : ''} · {new Date(r.createdAt).toLocaleString()}</p>
          <Link className="btn btn-primary" to={`/${role}/requests/${r._id}`}>View and respond</Link>
        </div>
      ))}
    </State>
  );
}
