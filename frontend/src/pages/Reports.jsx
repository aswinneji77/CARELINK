// Admin: complaints / reports
import { useState } from 'react';
import api, { errMsg } from '../services/api';
import useFetch from '../services/useFetch';
import State from '../components/State';

export default function Reports() {
  const { data, loading, error, reload } = useFetch('/admin/reports', 20000);
  const [notes, setNotes] = useState({});
  const [msg, setMsg] = useState('');

  const resolve = async (id) => {
    setMsg('');
    try { await api.put(`/admin/reports/${id}`, { adminNote: notes[id] || '' }); reload(); } catch (e) { setMsg(errMsg(e)); }
  };

  return (
    <State loading={loading} error={error}>
      <h2>Complaints and Reports</h2>
      {msg && <div className="notice notice-danger mb-3">{msg}</div>}
      {data && data.reports.length === 0 && <div className="panel">No reports have been submitted.</div>}
      {data && data.reports.map((r) => (
        <div className="panel mb-3" key={r._id}>
          <div className="d-flex justify-content-between flex-wrap gap-2">
            <h5 className="mb-1">{r.subject}</h5>
            <span className={`status ${r.status === 'OPEN' ? 'status-NOTIFIED' : 'status-COMPLETED'}`}>{r.status === 'OPEN' ? 'Open' : 'Resolved'}</span>
          </div>
          <p className="mb-1">{r.message}</p>
          <small className="text-muted">From {r.reporterName || 'user'} ({r.reporterRole}) · {new Date(r.createdAt).toLocaleString()}</small>
          {r.status === 'OPEN' ? (
            <div className="d-flex flex-wrap gap-2 mt-2">
              <input className="form-control" style={{ maxWidth: 360 }} placeholder="Admin note (optional)" value={notes[r._id] || ''} onChange={(e) => setNotes({ ...notes, [r._id]: e.target.value })} />
              <button className="btn btn-teal" onClick={() => resolve(r._id)}>Mark resolved</button>
            </div>
          ) : r.adminNote && <p className="mt-2 mb-0"><strong>Admin note:</strong> {r.adminNote}</p>}
        </div>
      ))}
    </State>
  );
}
