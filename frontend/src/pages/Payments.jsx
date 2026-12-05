// Payment records (elderly, family and provider)
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useFetch from '../services/useFetch';
import State from '../components/State';

const LABEL = { NOT_DUE: 'Not due yet (after service)', DUE: 'Payment due', PAID: 'Paid', FAILED: 'Failed' };

export default function Payments() {
  const { role } = useAuth();
  const { data, loading, error } = useFetch('/assistance/payments', 20000);
  const list = data ? data.payments : [];

  return (
    <State loading={loading} error={error}>
      <h2>{role === 'provider' ? 'Payment Records' : 'Payments'}</h2>
      <p className="text-muted">Help first, pay after service. Payment is requested only after a professional completes the service.</p>
      {list.length === 0 && <div className="panel">No payment records yet. Volunteer help is free.</div>}
      {list.length > 0 && (
        <div className="panel table-responsive">
          <table className="table align-middle mb-0">
            <thead><tr><th>Date</th><th>Service</th><th>Provider</th><th>Amount</th><th>Status</th><th /></tr></thead>
            <tbody>
              {list.map((p) => (
                <tr key={p._id}>
                  <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                  <td>{p.requestId ? p.requestId.category : '-'}</td>
                  <td>{p.providerId ? p.providerId.businessName : '-'}</td>
                  <td>Rs. {p.amount}</td>
                  <td><span className={`status status-${p.paymentStatus === 'PAID' ? 'COMPLETED' : p.paymentStatus === 'DUE' ? 'NOTIFIED' : 'PENDING'}`}>{LABEL[p.paymentStatus]}</span></td>
                  <td>{p.requestId && <Link to={`/${role}/requests/${p.requestId._id}`}>Open</Link>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </State>
  );
}
