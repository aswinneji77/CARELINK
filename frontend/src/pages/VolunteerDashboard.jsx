import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useFetch from '../services/useFetch';
import AvailabilityToggle from '../components/AvailabilityToggle';
import StatCard from '../components/StatCard';
import State from '../components/State';

export default function VolunteerDashboard() {
  const { user } = useAuth();
  const { data: avail } = useFetch('/assistance/available', 10000);
  const { data, loading, error } = useFetch('/assistance/mine', 15000);
  const list = data ? data.requests : [];

  return (
    <State loading={loading} error={error}>
      <h2>Hello, {user.name}</h2>
      <AvailabilityToggle />
      <div className="row g-3 mb-3">
        <div className="col-md-4"><StatCard value={avail ? avail.requests.length : 0} label="New requests for you" /></div>
        <div className="col-md-4"><StatCard value={list.filter((r) => r.status !== 'COMPLETED').length} label="Ongoing" /></div>
        <div className="col-md-4"><StatCard value={list.filter((r) => r.status === 'COMPLETED').length} label="People helped" /></div>
      </div>
      <Link to="/volunteer/available" className="btn btn-primary btn-lg">See available requests</Link>
    </State>
  );
}
