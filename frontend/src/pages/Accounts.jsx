// Admin: list / activate / deactivate accounts. type = users | families | volunteers | providers
import { useState } from 'react';
import api, { errMsg } from '../services/api';
import useFetch from '../services/useFetch';
import State from '../components/State';

const TITLES = { users: 'Elderly Users', families: 'Family Members', volunteers: 'Volunteers', providers: 'Service Providers' };

const detail = (type, a) => {
  if (type === 'users') return `Age ${a.age || '-'} · ${a.address || ''}`;
  if (type === 'families') return a.relation || '';
  if (type === 'volunteers') return `${a.serviceArea || ''} · ${a.availability ? 'Available' : 'Not available'} · ${(a.skills || []).join(', ')}`;
  return `${a.serviceType} · ${a.serviceArea || ''} · ${a.availability ? 'Available' : 'Not available'}`;
};

export default function Accounts({ type }) {
  const { data, loading, error, reload } = useFetch(`/admin/accounts/${type}`);
  const [msg, setMsg] = useState('');

  const run = async (fn) => { setMsg(''); try { await fn(); reload(); } catch (e) { setMsg(errMsg(e)); } };

  return (
    <State loading={loading} error={error}>
      <h2>{TITLES[type]}</h2>
      {msg && <div className="notice notice-danger mb-3">{msg}</div>}
      {data && data.accounts.length === 0 && <div className="panel">No accounts yet.</div>}
      {data && data.accounts.length > 0 && (
        <div className="panel table-responsive">
          <table className="table align-middle mb-0">
            <thead><tr><th>Name</th><th>Contact</th><th>Details</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {data.accounts.map((a) => (
                <tr key={a._id}>
                  <td><strong>{a.businessName || a.name}</strong>{a.businessName && <div className="text-muted">{a.name}</div>}</td>
                  <td>{a.email}<div className="text-muted">{a.phone}</div></td>
                  <td>{detail(type, a)}</td>
                  <td>
                    <span className={`status ${a.isActive ? 'status-COMPLETED' : 'status-PENDING'}`}>{a.isActive ? 'Active' : 'Deactivated'}</span>
                    {type === 'providers' && <div className="mt-1"><span className={`status ${a.verified ? 'status-IN_PROGRESS' : 'status-NOTIFIED'}`}>{a.verified ? 'Verified' : 'Not verified'}</span></div>}
                  </td>
                  <td>
                    <div className="d-flex flex-column gap-1">
                      {type === 'providers' && (
                        <button className="btn btn-sm btn-teal" onClick={() => run(() => api.put(`/admin/providers/${a._id}/verify`, { verified: !a.verified }))}>{a.verified ? 'Remove verification' : 'Verify'}</button>
                      )}
                      <button className="btn btn-sm btn-outline-primary" onClick={() => run(() => api.put(`/admin/accounts/${type}/${a._id}/toggle`))}>{a.isActive ? 'Deactivate' : 'Activate'}</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </State>
  );
}
