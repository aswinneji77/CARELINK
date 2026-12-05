// Profile page for every role (view + edit). Email cannot be changed here.
import { useEffect, useState } from 'react';
import api, { errMsg, ROLE_API } from '../services/api';
import { useAuth } from '../context/AuthContext';
import useFetch from '../services/useFetch';
import AccountForm from '../components/AccountForm';
import State from '../components/State';

export default function Profile() {
  const { role, updateUser } = useAuth();
  const { data, loading, error } = useFetch(`${ROLE_API[role]}/profile`);
  const { data: cats } = useFetch('/assistance/categories');
  const [values, setValues] = useState({});
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => { if (data) setValues(data.user); }, [data]);

  const save = async (e) => {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    try {
      const payload = { ...values };
      ['_id', 'email', 'password', 'createdAt', 'verified', 'isActive', 'availability', 'userId', '__v'].forEach((k) => delete payload[k]);
      if (payload.age) payload.age = Number(payload.age);
      if (payload.serviceRadiusKm) payload.serviceRadiusKm = Number(payload.serviceRadiusKm);
      const res = await api.put(`${ROLE_API[role]}/profile`, payload);
      updateUser(res.data.user);
      setMsg({ type: 'ok', text: 'Profile saved.' });
    } catch (err) {
      setMsg({ type: 'danger', text: errMsg(err) });
    }
  };

  return (
    <State loading={loading} error={error}>
      <h2>My Profile</h2>
      <div className="panel">
        <p className="text-muted">Email: <strong>{values.email}</strong>
          {role === 'provider' && <> · Status: <strong>{values.verified ? 'Verified' : 'Waiting for admin verification'}</strong></>}
        </p>
        {msg.text && <div className={`notice ${msg.type === 'ok' ? 'notice-ok' : 'notice-danger'} mb-3`} role="alert">{msg.text}</div>}
        <form onSubmit={save}>
          <AccountForm role={role} values={values} setValues={setValues} categories={cats ? cats.categories : []} />
          <button className="btn btn-primary btn-lg mt-4">Save changes</button>
        </form>
      </div>
    </State>
  );
}
