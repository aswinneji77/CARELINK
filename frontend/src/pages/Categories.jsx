// Admin: add / edit / enable / disable assistance categories
import { useState } from 'react';
import api, { errMsg } from '../services/api';
import useFetch from '../services/useFetch';
import { PROVIDER_TYPES } from '../services/fields';
import State from '../components/State';

const EMPTY = { name: '', description: '', recommendedServices: '', providerTypes: '' };

export default function Categories() {
  const { data, loading, error, reload } = useFetch('/admin/categories');
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState(null);

  const save = async (e) => {
    e.preventDefault();
    setMsg(null);
    try {
      if (editId) await api.put(`/admin/categories/${editId}`, form);
      else await api.post('/admin/categories', form);
      setForm(EMPTY); setEditId(null); setMsg({ type: 'ok', text: 'Category saved.' }); reload();
    } catch (err) { setMsg({ type: 'danger', text: errMsg(err) }); }
  };

  const edit = (c) => {
    setEditId(c._id);
    setForm({ name: c.name, description: c.description || '', recommendedServices: c.recommendedServices.join(', '), providerTypes: c.providerTypes.join(', ') });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggle = async (c) => { try { await api.put(`/admin/categories/${c._id}`, { isActive: !c.isActive }); reload(); } catch (err) { setMsg({ type: 'danger', text: errMsg(err) }); } };

  return (
    <State loading={loading} error={error}>
      <h2>Assistance Categories</h2>
      <div className="panel">
        <h5>{editId ? 'Edit category' : 'Add a category'}</h5>
        {msg && <div className={`notice ${msg.type === 'ok' ? 'notice-ok' : 'notice-danger'} mb-3`} role="alert">{msg.text}</div>}
        <form onSubmit={save} className="row g-2">
          <div className="col-md-6"><input className="form-control" placeholder="Category name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div className="col-md-6"><input className="form-control" placeholder="Short description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="col-md-6"><input className="form-control" placeholder="Recommended services (comma separated)" value={form.recommendedServices} onChange={(e) => setForm({ ...form, recommendedServices: e.target.value })} /></div>
          <div className="col-md-6"><input className="form-control" placeholder="Provider types that can handle it" value={form.providerTypes} onChange={(e) => setForm({ ...form, providerTypes: e.target.value })} /></div>
          <small className="text-muted">Provider types must match the service types providers choose: {PROVIDER_TYPES.join(', ')}.</small>
          <div className="col-12">
            <button className="btn btn-primary me-2">{editId ? 'Update' : 'Add category'}</button>
            {editId && <button type="button" className="btn btn-outline-primary" onClick={() => { setEditId(null); setForm(EMPTY); }}>Cancel</button>}
          </div>
        </form>
      </div>

      <div className="panel table-responsive">
        <table className="table align-middle mb-0">
          <thead><tr><th>Category</th><th>Recommended services</th><th>Provider types</th><th>Status</th><th /></tr></thead>
          <tbody>
            {data && data.categories.map((c) => (
              <tr key={c._id}>
                <td><strong>{c.name}</strong><div className="text-muted">{c.description}</div></td>
                <td>{c.recommendedServices.join(', ')}</td>
                <td>{c.providerTypes.join(', ')}</td>
                <td><span className={`status ${c.isActive ? 'status-COMPLETED' : 'status-PENDING'}`}>{c.isActive ? 'Active' : 'Disabled'}</span></td>
                <td>
                  <button className="btn btn-sm btn-outline-primary me-1" onClick={() => edit(c)}>Edit</button>
                  <button className="btn btn-sm btn-outline-primary" onClick={() => toggle(c)}>{c.isActive ? 'Disable' : 'Enable'}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </State>
  );
}
