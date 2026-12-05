import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useFetch from '../services/useFetch';
import StatCard from '../components/StatCard';
import RequestCard from '../components/RequestCard';
import State from '../components/State';

export default function FamilyDashboard() {
  const { user } = useAuth();
  const { data: elderData } = useFetch('/families/elder');
  const { data, loading, error } = useFetch('/assistance/mine', 15000);
  const list = data ? data.requests : [];
  const elder = elderData && elderData.elder;

  return (
    <State loading={loading} error={error}>
      <h2>Hello, {user.name}</h2>
      {elderData && !elder ? (
        <div className="panel mb-3"><h4>Connect to your elderly family member</h4>
          <p>Enter their registered email to see their requests and create requests for them.</p>
          <Link className="btn btn-primary" to="/family/elder">Connect now</Link></div>
      ) : (
        <div className="panel mb-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div><h4 className="mb-0">{elder && elder.name}</h4><span className="text-muted">Connected elderly person</span></div>
          <Link to="/family/create-request" className="btn btn-teal btn-lg">Ask for help on their behalf</Link>
        </div>
      )}
      <div className="row g-3 mb-3">
        <div className="col-6"><StatCard value={list.filter((r) => r.status !== 'COMPLETED').length} label="Ongoing assistance" /></div>
        <div className="col-6"><StatCard value={list.filter((r) => r.status === 'COMPLETED').length} label="Completed" /></div>
      </div>
      <h4>Latest requests</h4>
      {list.length === 0 && <div className="panel">No requests yet.</div>}
      {list.slice(0, 3).map((r) => <RequestCard key={r._id} request={r} />)}
    </State>
  );
}
