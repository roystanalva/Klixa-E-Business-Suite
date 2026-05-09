import { useState, useEffect } from 'react';
import { api } from '../../api';

export default function Departments() {
  const [depts, setDepts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editRow, setEditRow] = useState(null);

  const load = () => { setLoading(true); api.getDepartments().then(setDepts).catch(console.error).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  return (
    <div>
      <div className="page-header"><h1>Departments</h1><button className="btn btn-primary" onClick={() => { setEditRow(null); setShowForm(true); }}>+ New Department</button></div>
      {loading ? <div className="loading">Loading...</div> : (
        <div className="card"><div className="table-container"><table>
          <thead><tr><th>Code</th><th>Name</th><th>Description</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{depts.map(d => <tr key={d.id}>
            <td><strong>{d.code}</strong></td><td>{d.name}</td><td>{d.description || ''}</td>
            <td><span className={`status-badge status-${d.status}`}>{d.status}</span></td>
            <td className="actions">
              <button className="btn btn-sm" onClick={() => { setEditRow(d); setShowForm(true); }}>Edit</button>
              <button className="btn btn-sm btn-danger" onClick={async () => { if (window.confirm('Delete?')) { await api.deleteDepartment(d.id); load(); }}}>Delete</button>
            </td>
          </tr>)}</tbody>
        </table></div></div>
      )}
      {showForm && <DeptForm row={editRow} onClose={() => { setShowForm(false); setEditRow(null); }} onSaved={() => { setShowForm(false); setEditRow(null); load(); }} />}
    </div>
  );
}

function DeptForm({ row, onClose, onSaved }) {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({ code: '', name: '', description: '', manager_id: '' });
  const [error, setError] = useState('');
  useEffect(() => { api.getEmployees().then(setEmployees).catch(() => {}); if (row) setForm({ code: row.code, name: row.name, description: row.description || '', manager_id: row.manager_id || '' }); }, [row]);
  const set = f => e => setForm({...form, [f]: e.target.value});
  const handleSubmit = async (e) => { e.preventDefault(); setError(''); try { if (row) { await api.updateDepartment(row.id, form); } else { await api.createDepartment(form); } onSaved(); } catch(err) { setError(err.message); }};
  return (
    <div className="modal-overlay" onClick={onClose}><div className="modal" onClick={e => e.stopPropagation()}>
      <div className="modal-header">{row ? 'Edit' : 'New'} Department<button className="close-btn" onClick={onClose}>&times;</button></div>
      <div className="modal-body">
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group"><label>Code *</label><input className="form-control" value={form.code} onChange={set('code')} required /></div>
            <div className="form-group"><label>Name *</label><input className="form-control" value={form.name} onChange={set('name')} required /></div>
          </div>
          <div className="form-group"><label>Description</label><textarea className="form-control" value={form.description} onChange={set('description')} rows={2} /></div>
          <div className="form-group"><label>Manager</label><select className="form-control" value={form.manager_id} onChange={set('manager_id')}><option value="">-- None --</option>{employees.map(e => <option key={e.id} value={e.id}>{e.first_name} {e.last_name}</option>)}</select></div>
          <div className="form-actions"><button type="button" className="btn" onClick={onClose}>Cancel</button><button type="submit" className="btn btn-primary">{row ? 'Update' : 'Create'}</button></div>
        </form>
      </div>
    </div></div>
  );
}
