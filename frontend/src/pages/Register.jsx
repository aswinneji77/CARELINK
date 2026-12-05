import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { errMsg, ROLE_API } from '../services/api';
import { ROLE_LABELS } from '../services/fields';
import { useAuth } from '../context/AuthContext';
import useFetch from '../services/useFetch';
import AccountForm from '../components/AccountForm';

export default function Register() {
  const [role, setRole] = useState('elderly');
  const [values, setValues] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { data } = useFetch('/assistance/categories');

  const pickRole = (r) => { setRole(r); setValues({}); setError(''); };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!values.email || !values.password) { setError('Please enter an email and a password.'); return; }
    setBusy(true);
    try {
      const payload = { ...values };
      if (payload.age) payload.age = Number(payload.age);
      if (payload.serviceRadiusKm) payload.serviceRadiusKm = Number(payload.serviceRadiusKm);
      const res = await api.post(`${ROLE_API[role]}/register`, payload);
      login(res.data);
      navigate(`/${res.data.role}`);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container mt-4" style={{ maxWidth: 820 }}>
      <div className="panel">
        <h2>Create your account</h2>
        <label className="form-label">I am registering as</label>
        <div className="row g-2 mb-4">
          {['elderly', 'family', 'volunteer', 'provider'].map((r) => (
            <div className="col-6 col-md-3" key={r}>
              <button type="button" className={`role-pick${role === r ? ' active' : ''}`} onClick={() => pickRole(r)}>{ROLE_LABELS[r]}</button>
            </div>
          ))}
        </div>
        {role === 'provider' && <div className="notice mb-3">New provider accounts must be verified by the admin before they can receive requests.</div>}
        {error && <div className="notice notice-danger mb-3" role="alert">{error}</div>}
        <form onSubmit={submit}>
          <AccountForm role={role} values={values} setValues={setValues} categories={data ? data.categories : []} showCredentials />
          <button className="btn btn-primary btn-lg mt-4" disabled={busy}>{busy ? 'Creating account...' : 'Register'}</button>
        </form>
        <p className="mt-3 mb-0">Already have an account? <Link to="/login">Login</Link></p>
      </div>
    </div>
  );
}
