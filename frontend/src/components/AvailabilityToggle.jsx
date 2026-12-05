// Volunteer / provider can switch "available for requests" on or off
import { useState } from 'react';
import api, { errMsg, ROLE_API } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AvailabilityToggle() {
  const { role, user, updateUser } = useAuth();
  const [err, setErr] = useState('');
  const available = user.availability !== false;

  const toggle = async () => {
    setErr('');
    try {
      const res = await api.put(`${ROLE_API[role]}/availability`, { availability: !available });
      updateUser(res.data.user);
    } catch (e) { setErr(errMsg(e)); }
  };

  return (
    <div className="panel d-flex justify-content-between align-items-center flex-wrap gap-2">
      <div>
        <h5 className="mb-0">You are {available ? 'available' : 'not available'}</h5>
        <small className="text-muted">{available ? 'You can receive new nearby requests.' : 'You will not receive new requests.'}</small>
        {err && <div className="text-danger">{err}</div>}
      </div>
      <button className={`btn btn-lg ${available ? 'btn-outline-primary' : 'btn-teal'}`} onClick={toggle}>
        {available ? 'Pause requests' : 'Become available'}
      </button>
    </div>
  );
}
