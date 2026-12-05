import { useState } from 'react';
import useFetch from '../services/useFetch';
import StatusBadge from '../components/StatusBadge';
import State from '../components/State';
import { STATUS_LABELS } from '../services/fields';

export default function AdminRequests() {
  const [status, setStatus] = useState('');
  const { data, loading, error } = useFetch(`/admin/requests${status ? `?status=${status}` : ''}`, 20000);
  return (
    <State loading={loading} error={error}>
      <div className="d-flex justify-content-between flex-wrap gap-2 mb-3">
        <h2 className="mb-0">All Requests</h2>
        <select className="form-select" style={{ maxWidth: 220 }} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          {Object.keys(STATUS_LABELS).map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </select>
      </div>
      {data && data.requests.length === 0 && <div className="panel">No requests found.</div>}
      {data && data.requests.length > 0 && (
        <div className="panel table-responsive">
          <table className="table align-middle mb-0">
            <thead><tr><th>Date</th><th>Elderly user</th><th>Category</th><th>Problem</th><th>Helper</th><th>Status</th></tr></thead>
            <tbody>
              {data.requests.map((r) => (
                <tr key={r._id}>
                  <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                  <td>{r.userId && r.userId.name}</td>
                  <td>{r.category}</td>
                  <td style={{ maxWidth: 260 }}>{r.description}</td>
                  <td>{r.serviceProviderId ? r.serviceProviderId.businessName : r.volunteerId ? r.volunteerId.name : '-'}</td>
                  <td><StatusBadge status={r.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </State>
  );
}
