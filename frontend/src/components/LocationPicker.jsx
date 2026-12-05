// Latitude/longitude input with "use my current location" button.
// Location is only used for matching and showing approximate distance (no live GPS tracking).
import { useState } from 'react';

export default function LocationPicker({ value, onChange }) {
  const [msg, setMsg] = useState('');
  const loc = value || {};

  const detect = () => {
    if (!navigator.geolocation) { setMsg('Your browser cannot detect location. Please type it in.'); return; }
    setMsg('Detecting...');
    navigator.geolocation.getCurrentPosition(
      (p) => { onChange({ lat: +p.coords.latitude.toFixed(5), lng: +p.coords.longitude.toFixed(5) }); setMsg('Location detected.'); },
      () => setMsg('Could not detect your location. Please type it in or use the Kochi demo location.')
    );
  };

  return (
    <div className="panel" style={{ background: '#f8fbfd' }}>
      <label className="form-label">Location</label>
      <div className="row g-2">
        <div className="col-6">
          <input className="form-control" type="number" step="any" placeholder="Latitude" aria-label="Latitude"
            value={loc.lat ?? ''} onChange={(e) => onChange({ ...loc, lat: e.target.value })} />
        </div>
        <div className="col-6">
          <input className="form-control" type="number" step="any" placeholder="Longitude" aria-label="Longitude"
            value={loc.lng ?? ''} onChange={(e) => onChange({ ...loc, lng: e.target.value })} />
        </div>
      </div>
      <div className="d-flex flex-wrap gap-2 mt-2">
        <button type="button" className="btn btn-outline-primary btn-sm" onClick={detect}>Use my current location</button>
        <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => onChange({ lat: 9.9312, lng: 76.2673 })}>Use Kochi demo location</button>
      </div>
      {msg && <small className="d-block mt-1 text-muted">{msg}</small>}
      <small className="d-block mt-1 text-muted">Used only to find nearby helpers and show approximate distance.</small>
    </div>
  );
}
