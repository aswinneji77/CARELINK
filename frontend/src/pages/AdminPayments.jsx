import useFetch from '../services/useFetch';
import State from '../components/State';

export default function AdminPayments() {
  const { data, loading, error } = useFetch('/admin/payments', 20000);
  return (
    <State loading={loading} error={error}>
      <h2>Payment Records</h2>
      {data && data.payments.length === 0 && <div className="panel">No payment records yet.</div>}
      {data && data.payments.length > 0 && (
        <div className="panel table-responsive">
          <table className="table align-middle mb-0">
            <thead><tr><th>Date</th><th>Service</th><th>Provider</th><th>Payer</th><th>Amount</th><th>Method</th><th>Status</th></tr></thead>
            <tbody>
              {data.payments.map((p) => (
                <tr key={p._id}>
                  <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                  <td>{p.requestId && p.requestId.category}</td>
                  <td>{p.providerId && p.providerId.businessName}</td>
                  <td>{p.payer}</td>
                  <td>Rs. {p.amount}</td>
                  <td>{p.paymentMethod || '-'}</td>
                  <td>{p.paymentStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </State>
  );
}
