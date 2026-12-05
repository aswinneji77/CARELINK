// Request list for all roles. filter="active" / "completed" is used for provider pages.
import useFetch from '../services/useFetch';
import RequestCard from '../components/RequestCard';
import State from '../components/State';

export default function MyRequests({ title = 'My Requests', filter }) {
  const { data, loading, error } = useFetch('/assistance/mine', 15000);
  let list = data ? data.requests : [];
  if (filter === 'active') list = list.filter((r) => r.status !== 'COMPLETED');
  if (filter === 'completed') list = list.filter((r) => r.status === 'COMPLETED');

  return (
    <State loading={loading} error={error}>
      <h2>{title}</h2>
      {list.length === 0 && <div className="panel">Nothing here yet.</div>}
      {list.map((r) => <RequestCard key={r._id} request={r} />)}
    </State>
  );
}
