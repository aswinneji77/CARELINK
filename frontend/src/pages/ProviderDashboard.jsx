import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useFetch from '../services/useFetch';
import AvailabilityToggle from '../components/AvailabilityToggle';
import StatCard from '../components/StatCard';
import State from '../components/State';

export default function ProviderDashboard() {
  const { user } = useAuth();
  const { data: avail } = useFetch('/assistance/available', 10000);
  const { data: pay } = useFetch('/assistance/payments', 20000);
  const { data, loading, error } = useFetch('/assistance/mine', 15000);
  const list = data ? data.requests : [];
  const earned = pay ? pay.payments.filter((p) => p.paymentStatus === 'PAID').reduce((s, p) => s + p.amount, 0) : 0;

  return (
    <State loading={loading} error={error}>
      <h2>{user.businessName}</h2>
      {!user.verified && <div className="notice mb-3"><strong>Waiting for admin verification.</strong> You can receive requests only after the admin verifies your business.</div>}
      <AvailabilityToggle />
      <div className="row g-3 mb-3">
        <div className="col-6 col-md-3"><StatCard value={avail ? avail.requests.length : 0} label="New requests" /></div>
        <div className="col-6 col-md-3"><StatCard value={list.filter((r) => r.status !== 'COMPLETED').length} label="Active services" /></div>
        <div className="col-6 col-md-3"><StatCard value={list.filter((r) => r.status === 'COMPLETED').length} label="Completed" /></div>
        <div className="col-6 col-md-3"><StatCard value={`Rs. ${earned}`} label="Payments received" /></div>
      </div>
      <Link to="/provider/available" className="btn btn-primary btn-lg">See available requests</Link>
    </State>
  );
}
