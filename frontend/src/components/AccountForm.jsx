// Reusable form for Register and Profile pages (fields depend on the role)
import { FIELDS, HAS_LOCATION } from '../services/fields';
import LocationPicker from './LocationPicker';

export default function AccountForm({ role, values, setValues, categories = [], showCredentials = false }) {
  const set = (name, value) => setValues({ ...values, [name]: value });
  const skills = values.skills || [];

  const toggleSkill = (name) => set('skills', skills.includes(name) ? skills.filter((s) => s !== name) : [...skills, name]);

  return (
    <>
      <div className="row g-3">
        {FIELDS[role].map((f) => (
          <div className="col-md-6" key={f.name}>
            <label className="form-label" htmlFor={f.name}>{f.label}{f.required && ' *'}</label>
            {f.type === 'select' ? (
              <select id={f.name} className="form-select" value={values[f.name] || ''} onChange={(e) => set(f.name, e.target.value)}>
                <option value="">Select...</option>
                {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            ) : (
              <input id={f.name} className="form-control" type={f.type || 'text'} value={values[f.name] ?? ''}
                onChange={(e) => set(f.name, e.target.value)} />
            )}
          </div>
        ))}

        {showCredentials && (
          <>
            <div className="col-md-6">
              <label className="form-label" htmlFor="email">Email *</label>
              <input id="email" className="form-control" type="email" value={values.email || ''} onChange={(e) => set('email', e.target.value)} />
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="password">Password * (min 6 characters)</label>
              <input id="password" className="form-control" type="password" value={values.password || ''} onChange={(e) => set('password', e.target.value)} />
            </div>
            {role === 'family' && (
              <div className="col-12">
                <label className="form-label" htmlFor="elderlyEmail">Elderly person's registered email (optional - you can connect later)</label>
                <input id="elderlyEmail" className="form-control" type="email" value={values.elderlyEmail || ''} onChange={(e) => set('elderlyEmail', e.target.value)} />
              </div>
            )}
          </>
        )}
      </div>

      {role === 'volunteer' && (
        <div className="mt-3">
          <label className="form-label">Skills - what can you help with?</label>
          <div className="row">
            {categories.map((c) => (
              <div className="col-md-6" key={c._id}>
                <label className="d-flex gap-2 align-items-center py-1">
                  <input type="checkbox" className="form-check-input mt-0" checked={skills.includes(c.name)} onChange={() => toggleSkill(c.name)} />
                  {c.name}
                </label>
              </div>
            ))}
          </div>
          <small className="text-muted">Volunteers give basic human help (reaching the person, staying with them, coordinating). Technical work is done by professional providers.</small>
        </div>
      )}

      {HAS_LOCATION[role] && (
        <div className="mt-3">
          <LocationPicker value={values.location} onChange={(loc) => set('location', loc)} />
        </div>
      )}
    </>
  );
}
