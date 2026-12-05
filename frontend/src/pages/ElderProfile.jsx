// Family member: connect to and view the elderly person's profile
import { useState } from 'react';
import api, { errMsg } from '../services/api';
import useFetch from '../services/useFetch';
import State from '../components/State';

export default function ElderProfile() {
  const { data, loading, error, reload } = useFetch('/families/elder');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState(null);

  const connect = async (e) => {
    e.preventDefault();
    setMsg(null);
    try { await api.post('/families/connect', { elderlyEmail: email }); setMsg({ type: 'ok', text: 'Connected successfully.' }); setEmail(''); reload(); }
    catch (err) { setMsg({ type: 'danger', text: errMsg(err) }); }
  };
  const elder = data && data.elder;

  return (
    <State loading={loading} error={error}>
      <h2>Elder Profile</h2>
      {elder && (
        <div className="panel">
          <h4>{elder.name}</h4>
          <p className="mb-1">Age: {elder.age} · Gender: {elder.gender || '-'}</p>
          <p className="mb-1">Phone: {elder.phone}</p>
          <p className="mb-1">Address: {elder.address}</p>
          <p className="mb-0">Saved location: {elder.location && elder.location.lat !== undefined ? `${elder.location.lat}, ${elder.location.lng}` : 'Not saved yet'}</p>
        </div>
      )}
      <div className="panel">
        <h5>{elder ? 'Connect to a different person' : 'Connect to the elderly person'}</h5>
        {msg && <div className={`notice ${msg.type === 'ok' ? 'notice-ok' : 'notice-danger'} mb-3`} role="alert">{msg.text}</div>}
        <form onSubmit={connect} className="d-flex flex-wrap gap-2">
          <input type="email" className="form-control" style={{ maxWidth: 340 }} placeholder="Elderly person's registered email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className="btn btn-primary">Connect</button>
        </form>
      </div>
    </State>
  );
}
