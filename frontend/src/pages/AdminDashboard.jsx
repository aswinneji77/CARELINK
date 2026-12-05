import { Link } from 'react-router-dom';
import useFetch from '../services/useFetch';
import StatCard from '../components/StatCard';
import State from '../components/State';
import { STATUS_LABELS } from '../services/fields';

export default function AdminDashboard() {
  const { data, loading, error } = useFetch('/admin/stats', 20000);
  return (
    <State loading={loading} error={error}>
      <h2>Admin Dashboard</h2>
      {data && (
        <>
          <div className="row g-3 mb-3">
            {[['Elderly users', data.counts.users], ['Family members', data.counts.families], ['Volunteers', data.counts.volunteers], ['Providers', data.counts.providers],
              ['Total requests', data.counts.requests], ['Open reports', data.counts.openReports], ['Payments received', `Rs. ${data.totalPaid}`]].map(([l, v]) => (
              <div className="col-6 col-md-4" key={l}><StatCard value={v} label={l} /></div>
            ))}
          </div>
          {data.counts.unverifiedProviders > 0 && (
            <div className="notice mb-3">{data.counts.unverifiedProviders} provider(s) waiting for verification. <Link to="/admin/providers">Review now</Link></div>
          )}
          <div className="row g-3">
            <div className="col-md-6"><div className="panel"><h5>Requests by status</h5>
              {data.byStatus.length === 0 && <p className="mb-0 text-muted">No requests yet.</p>}
              {data.byStatus.map((s) => <div className="helper-row" key={s._id}><span>{STATUS_LABELS[s._id] || s._id}</span><strong>{s.count}</strong></div>)}
            </div></div>
            <div className="col-md-6"><div className="panel"><h5>Requests by category</h5>
              {data.byCategory.length === 0 && <p className="mb-0 text-muted">No requests yet.</p>}
              {data.byCategory.map((s) => <div className="helper-row" key={s._id}><span>{s._id}</span><strong>{s.count}</strong></div>)}
            </div></div>
          </div>
        </>
      )}
    </State>
  );
}
