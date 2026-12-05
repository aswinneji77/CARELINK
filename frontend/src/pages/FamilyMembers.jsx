// Elderly user: see which family members are connected
import { useAuth } from '../context/AuthContext';
import useFetch from '../services/useFetch';
import State from '../components/State';

export default function FamilyMembers() {
  const { user } = useAuth();
  const { data, loading, error } = useFetch('/users/family');
  return (
    <State loading={loading} error={error}>
      <h2>Family Members</h2>
      {data && data.family.length === 0 && (
        <div className="panel">No family member is connected yet. Ask them to register as a Family Member and enter your email <strong>{user.email}</strong>.</div>
      )}
      {data && data.family.map((f) => (
        <div className="panel mb-2 d-flex justify-content-between flex-wrap gap-2" key={f._id}>
          <div><strong>{f.name}</strong><div className="text-muted">{f.relation || 'Family'} · {f.email}</div></div>
          <a className="btn btn-teal" href={`tel:${f.phone}`}>Call {f.phone}</a>
        </div>
      ))}
    </State>
  );
}
