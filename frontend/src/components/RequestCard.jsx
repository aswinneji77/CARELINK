import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import StatusBadge from './StatusBadge';

export default function RequestCard({ request }) {
  const { role } = useAuth();
  const helper = request.serviceProviderId ? request.serviceProviderId.businessName : request.volunteerId ? request.volunteerId.name : null;
  return (
    <Link to={`/${role}/requests/${request._id}`} className="req-card mb-3">
      <div className="panel">
        <div className="d-flex justify-content-between flex-wrap gap-2">
          <h5 className="mb-1">{request.category}</h5>
          <StatusBadge status={request.status} />
        </div>
        <p className="mb-1">{request.description.length > 110 ? `${request.description.slice(0, 110)}...` : request.description}</p>
        <small className="text-muted">
          {new Date(request.createdAt).toLocaleString()}
          {helper && <> · Helper: <strong>{helper}</strong></>}
          {request.userId && request.userId.name && role !== 'elderly' && <> · For: {request.userId.name}</>}
        </small>
      </div>
    </Link>
  );
}
