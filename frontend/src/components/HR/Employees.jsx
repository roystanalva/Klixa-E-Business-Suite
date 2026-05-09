import { useState, useEffect } from 'react';
import { api } from '../../api';

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editRow, setEditRow] = useState(null);
  const [search, setSearch] = useState('');

  const load = () => { setLoading(true); api.getEmployees({ search }).then(setEmployees).catch(console.error).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, [search]);

  return (
    <div>
      <div className="page-header"><h1>Employees</h1><button className="btn btn-primary" onClick={() => { setEditRow(null); setShowForm(true); }}>+ New Employee</button></div>
      <div className="search-bar"><input className="form-control" placeholder="Search employees..." value={search} onChange={e => setSearch(e.target.value)} /></div>
      {loading ? <div className="loading">Loading...</div> : (
        <div className="card"><div className="table-container"><table>
          <thead><tr><th>Employee #</th><th>Name</th><th>Email</th><th>Department</th><th>Job Title</th><th>Salary</th><th>Hire Date</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{employees.map(e => <tr key={e.id}>
            <td><strong>{e.employee_number}</strong></td><td>{e.first_name} {e.last_name}</td><td>{e.email}</td>
            <td>{e.department_name || '-'}</td><td>{e.job_title || '-'}</td>
            <td>${(e.salary||0).toLocaleString()}</td><td>{e.hire_date || '-'}</td>
            <td><span className={`status-badge status-${e.status}`}>{e.status}</span></td>
            <td className="actions">
              <button className="btn btn-sm" onClick={() => { setEditRow(e); setShowForm(true); }}>Edit</button>
              <button className="btn btn-sm btn-danger" onClick={async () => { if (window.confirm('Delete?')) { await api.deleteEmployee(e.id); load(); }}}>Delete</button>
            </td>
          </tr>)}</tbody>
        </table></div></div>
      )}
      {showForm && <EmpForm row={editRow} onClose={() => { setShowForm(false); setEditRow(null); }} onSaved={() => { setShowForm(false); setEditRow(null); load(); }} />}
    </div>
  );
}

function EmpForm({ row, onClose, onSaved }) {
  const [depts, setDepts] = useState([]);
  const [form, setForm] = useState({ employee_number: '', first_name: '', last_name: '', email: '', phone: '', department_id: '', job_title: '', salary: '', hire_date: '' });
  const [error, setError] = useState('');
  useEffect(() => { api.getDepartments().then(setDepts); if (row) setForm({ employee_number: row.employee_number, first_name: row.first_name, last_name: row.last_name, email: row.email || '', phone: row.phone || '', department_id: row.department_id || '', job_title: row.job_title || '', salary: row.salary || '', hire_date: row.hire_date || '' }); }, [row]);
  const set = f => e => setForm({...form, [f]: e.target.value});
  const handleSubmit = async (e) => { e.preventDefault(); setError(''); try { if (row) { await api.updateEmployee(row.id, form); } else { await api.createEmployee(form); } onSaved(); } catch(err) { setError(err.message); }};
  return (
    <div className="modal-overlay" onClick={onClose}><div className="modal" onClick={e => e.stopPropagation()} style={{maxWidth:700}}>
      <div className="modal-header">{row ? 'Edit' : 'New'} Employee<button className="close-btn" onClick={onClose}>&times;</button></div>
      <div className="modal-body">
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group"><label>Employee # *</label><input className="form-control" value={form.employee_number} onChange={set('employee_number')} required /></div>
            <div className="form-group"><label>Job Title</label><input className="form-control" value={form.job_title} onChange={set('job_title')} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>First Name *</label><input className="form-control" value={form.first_name} onChange={set('first_name')} required /></div>
            <div className="form-group"><label>Last Name *</label><input className="form-control" value={form.last_name} onChange={set('last_name')} required /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Email</label><input className="form-control" type="email" value={form.email} onChange={set('email')} /></div>
            <div className="form-group"><label>Phone</label><input className="form-control" value={form.phone} onChange={set('phone')} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Department</label><select className="form-control" value={form.department_id} onChange={set('department_id')}><option value="">-- None --</option>{depts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
            <div className="form-group"><label>Salary</label><input className="form-control" type="number" value={form.salary} onChange={set('salary')} /></div>
          </div>
          <div className="form-group"><label>Hire Date</label><input className="form-control" type="date" value={form.hire_date} onChange={set('hire_date')} /></div>
          <div className="form-actions"><button type="button" className="btn" onClick={onClose}>Cancel</button><button type="submit" className="btn btn-primary">{row ? 'Update' : 'Create'}</button></div>
        </form>
      </div>
    </div></div>
  );
}
