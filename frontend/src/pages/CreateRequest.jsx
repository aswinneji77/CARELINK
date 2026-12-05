// Create an assistance request (elderly user OR a family member on their behalf)
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext';
import useFetch from '../services/useFetch';
import LocationPicker from '../components/LocationPicker';
import HelperList from '../components/HelperList';
import State from '../components/State';

const hasLoc = (l) => l && l.lat !== undefined && l.lat !== '' && l.lat !== null;

export default function CreateRequest() {
  const { role } = useAuth();
  const navigate = useNavigate();
  const { data: elderData, loading, error } = useFetch(role === 'elderly' ? '/users/profile' : '/families/elder');
  const { data: cats } = useFetch('/assistance/categories');
  const elder = elderData && (elderData.user || elderData.elder);

  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (elder && location === null) setLocation(elder.location || {}); }, [elder, location]);

  const body = () => ({
    description, category: category || undefined,
    location: hasLoc(location) ? { ...location, address: elder && elder.address } : undefined,
  });

  const analyze = async () => {
    setMsg(''); setBusy(true);
    try {
      const res = await api.post('/assistance/classify', body());
      setPreview(res.data);
    } catch (e) { setMsg(errMsg(e)); } finally { setBusy(false); }
  };

  const submit = async (e) => {
    e.preventDefault();
    setMsg(''); setBusy(true);
    try {
      const res = await api.post('/assistance', body());
      setResult(res.data);
    } catch (err) { setMsg(errMsg(err)); } finally { setBusy(false); }
  };

  if (role === 'family' && elderData && !elderData.elder) {
    return (
      <div className="panel">
        <h2>Ask for help</h2>
        <p>You need to connect to the elderly person before creating a request.</p>
        <Link className="btn btn-primary" to="/family/elder">Connect to elderly person</Link>
      </div>
    );
  }

  // After submit: show what the system did
  if (result) {
    const r = result.request;
    return (
      <div>
        <h2>Request created</h2>
        {result.ai.medicalWarning && <div className="notice notice-danger mb-3"><strong>If this is a medical or life-threatening emergency, call 112 (ambulance: 108) now.</strong> CARELINK is not an emergency service.</div>}
        <div className="panel">
          <p className="mb-1"><strong>Type of help needed:</strong> {r.category}</p>
          {r.aiCategory !== r.category && <p className="mb-1 text-muted">AI suggested: {r.aiCategory}</p>}
          <p className="mb-1"><strong>Recommended:</strong> {r.recommendedServices.join(', ')}</p>
          <div className={`notice mt-3 ${result.stage === 'NONE' ? 'notice-danger' : 'notice-ok'}`}>{result.message}</div>
        </div>
        {result.matches.length > 0 && (
          <div className="panel">
            <HelperList title={result.stage === 'VOLUNTEER' ? 'Nearby volunteers notified' : 'Nearby professional providers notified'} helpers={result.matches} />
          </div>
        )}
        <button className="btn btn-primary btn-lg mt-3" onClick={() => navigate(`/${role}/requests/${r._id}`)}>Track this request</button>
      </div>
    );
  }

  return (
    <State loading={loading} error={error}>
      <h2>Ask for help</h2>
      {role === 'family' && elder && <div className="notice mb-3">You are creating a request for <strong>{elder.name}</strong>.</div>}
      <div className="panel">
        <form onSubmit={submit}>
          <label className="form-label" htmlFor="desc">What is the problem?</label>
          <textarea id="desc" className="form-control mb-1" rows={4} value={description}
            placeholder="Example: My car suddenly stopped and won't start."
            onChange={(e) => { setDescription(e.target.value); setPreview(null); }} />
          <small className="text-muted d-block mb-3">Describe the problem in your own words. Do not worry about the exact wording.</small>

          <label className="form-label" htmlFor="cat">Type of help</label>
          <select id="cat" className="form-select mb-3" value={category} onChange={(e) => { setCategory(e.target.value); setPreview(null); }}>
            <option value="">Let CARELINK decide (recommended)</option>
            {cats && cats.categories.map((c) => <option key={c._id} value={c.name}>{c.name}</option>)}
          </select>

          <LocationPicker value={location} onChange={setLocation} />

          {msg && <div className="notice notice-danger mt-3" role="alert">{msg}</div>}

          <div className="d-flex flex-wrap gap-2 mt-3">
            <button type="button" className="btn btn-outline-primary btn-lg" disabled={busy || description.trim().length < 5} onClick={analyze}>Check what help is needed</button>
            <button className="btn btn-teal btn-lg" disabled={busy || description.trim().length < 5}>{busy ? 'Please wait...' : 'Send request'}</button>
          </div>
        </form>
      </div>

      {preview && (
        <div className="panel">
          {preview.ai.medicalWarning && <div className="notice notice-danger mb-3"><strong>If this is a medical or life-threatening emergency, call 112 (ambulance: 108) now.</strong> CARELINK is not an emergency service.</div>}
          <h4>AI suggestion: {preview.ai.category}</h4>
          <p>Recommended: <strong>{preview.recommendedServices.join(', ') || '-'}</strong></p>
          <HelperList title="Nearby volunteers" helpers={preview.volunteers} />
          <HelperList title="Nearby professional providers" helpers={preview.providers} />
          <small className="text-muted">The AI only decides what kind of help is needed. Who can help is decided by availability, service area and distance.</small>
        </div>
      )}
    </State>
  );
}
