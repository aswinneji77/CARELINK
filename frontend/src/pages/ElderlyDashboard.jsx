import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useFetch from '../services/useFetch';
import StatCard from '../components/StatCard';
import RequestCard from '../components/RequestCard';
import State from '../components/State';

export default function ElderlyDashboard() {
  const { user } = useAuth();
  const { data, loading, error } = useFetch('/assistance/mine', 15000);
  const list = data ? data.requests : [];

  return (
    <State loading={loading} error={error}>
      <h2>Hello, {user.name}</h2>
      <div className="panel mb-3 text-center py-4">
        <h3>Need help with something?</h3>
        <Link to="/elderly/create-request" className="btn btn-teal btn-lg">Ask for help</Link>
      </div>
      <div className="notice notice-danger mb-3">For a medical or life-threatening emergency, call <strong>112</strong> (ambulance <strong>108</strong>) first. CARELINK is not an emergency service.</div>
      <div className="row g-3 mb-3">
        <div className="col-6"><StatCard value={list.filter((r) => r.status !== 'COMPLETED').length} label="Active requests" /></div>
        <div className="col-6"><StatCard value={list.filter((r) => r.status === 'COMPLETED').length} label="Completed requests" /></div>
      </div>
      <h4>Latest requests</h4>
      {list.length === 0 && <div className="panel">You have not made any requests yet.</div>}
      {list.slice(0, 3).map((r) => <RequestCard key={r._id} request={r} />)}
    </State>
  );
}
