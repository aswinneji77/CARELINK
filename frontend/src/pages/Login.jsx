import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { errMsg, ROLE_API } from '../services/api';
import { ROLE_LABELS } from '../services/fields';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [role, setRole] = useState('elderly');
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email || !form.password) { setError('Please enter your email and password.'); return; }
    setBusy(true);
    try {
      const res = await api.post(`${ROLE_API[role]}/login`, form);
      login(res.data);
      navigate(`/${res.data.role}`);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container mt-4" style={{ maxWidth: 560 }}>
      <div className="panel">
        <h2>Login</h2>
        <label className="form-label">I am a</label>
        <div className="row g-2 mb-3">
          {Object.keys(ROLE_LABELS).map((r) => (
            <div className="col-6" key={r}>
              <button type="button" className={`role-pick${role === r ? ' active' : ''}`} onClick={() => setRole(r)}>{ROLE_LABELS[r]}</button>
            </div>
          ))}
        </div>
        {error && <div className="notice notice-danger mb-3" role="alert">{error}</div>}
        <form onSubmit={submit}>
          <label className="form-label" htmlFor="email">Email</label>
          <input id="email" type="email" className="form-control mb-3" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <label className="form-label" htmlFor="password">Password</label>
          <input id="password" type="password" className="form-control mb-3" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <button className="btn btn-primary btn-lg w-100" disabled={busy}>{busy ? 'Logging in...' : 'Login'}</button>
        </form>
        {role !== 'admin' && <p className="mt-3 mb-0">New here? <Link to="/register">Create an account</Link></p>}
      </div>
    </div>
  );
}
