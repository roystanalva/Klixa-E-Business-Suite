import { useState, useEffect } from 'react';
import { api } from '../../api';

export default function ChartOfAccounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editRow, setEditRow] = useState(null);

  const load = () => { setLoading(true); api.getAccounts({ type: typeFilter || undefined }).then(setAccounts).catch(console.error).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, [typeFilter]);

  return (
    <div>
      <div className="page-header"><h1>Chart of Accounts</h1><button className="btn btn-primary" onClick={() => { setEditRow(null); setShowForm(true); }}>+ New Account</button></div>
      <div className="search-bar">
        <select className="form-control" style={{ maxWidth: 200 }} value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
          <option value="">All Types</option>
          {['Asset','Liability','Equity','Revenue','Expense'].map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      {loading ? <div className="loading">Loading...</div> : (
        <div className="card"><div className="table-container"><table>
          <thead><tr><th>Code</th><th>Name</th><th>Type</th><th>Header</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{accounts.map(a => <tr key={a.id}>
            <td><strong>{a.account_code}</strong></td>
            <td>{a.account_name}</td>
            <td>{a.account_type}</td>
            <td>{a.is_header ? 'Yes' : ''}</td>
            <td><span className={`status-badge status-${a.status}`}>{a.status}</span></td>
            <td className="actions">
              <button className="btn btn-sm" onClick={() => { setEditRow(a); setShowForm(true); }}>Edit</button>
              <button className="btn btn-sm btn-danger" onClick={async () => { if (window.confirm('Delete?')) { await api.deleteAccount(a.id); load(); }}}>Delete</button>
            </td>
          </tr>)}</tbody>
        </table></div></div>
      )}
      {showForm && <AccountForm row={editRow} onClose={() => { setShowForm(false); setEditRow(null); }} onSaved={() => { setShowForm(false); setEditRow(null); load(); }} />}
    </div>
  );
}

function AccountForm({ row, onClose, onSaved }) {
  const [form, setForm] = useState({ account_code: '', account_name: '', account_type: 'Asset', description: '', is_header: false });
  const [error, setError] = useState('');
  useEffect(() => { if (row) setForm({ account_code: row.account_code, account_name: row.account_name, account_type: row.account_type, description: row.description || '', is_header: !!row.is_header }); }, [row]);
  const set = f => e => setForm({ ...form, [f]: e.target.value });
  const handleSubmit = async (e) => { e.preventDefault(); setError(''); try { if (row) { await api.updateAccount(row.id, form); } else { await api.createAccount(form); } onSaved(); } catch (err) { setError(err.message); } };
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">{row ? 'Edit Account' : 'New Account'}<button className="close-btn" onClick={onClose}>&times;</button></div>
        <div className="modal-body">
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group"><label>Account Code *</label><input className="form-control" value={form.account_code} onChange={set('account_code')} required /></div>
              <div className="form-group"><label>Account Name *</label><input className="form-control" value={form.account_name} onChange={set('account_name')} required /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Type *</label><select className="form-control" value={form.account_type} onChange={set('account_type')}>{['Asset','Liability','Equity','Revenue','Expense'].map(t => <option key={t}>{t}</option>)}</select></div>
              <div className="form-group"><label>Header Account</label><select className="form-control" value={form.is_header ? 'yes' : 'no'} onChange={e => setForm({...form, is_header: e.target.value === 'yes'})}><option value="no">No</option><option value="yes">Yes</option></select></div>
            </div>
            <div className="form-group"><label>Description</label><textarea className="form-control" value={form.description} onChange={set('description')} rows={2} /></div>
            <div className="form-actions"><button type="button" className="btn" onClick={onClose}>Cancel</button><button type="submit" className="btn btn-primary">{row ? 'Update' : 'Create'}</button></div>
          </form>
        </div>
      </div>
    </div>
  );
}
