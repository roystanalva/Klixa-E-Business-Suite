import { useState, useEffect } from 'react';
import { api } from '../../api';

export default function JournalEntries() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [detail, setDetail] = useState(null);

  const load = () => { setLoading(true); api.getJournals().then(setEntries).catch(console.error).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  return (
    <div>
      <div className="page-header"><h1>Journal Entries</h1><button className="btn btn-primary" onClick={() => setShowForm(true)}>+ New Journal</button></div>
      {detail && <JournalDetail entry={detail} onClose={() => setDetail(null)} />}
      {loading ? <div className="loading">Loading...</div> : (
        <div className="card"><div className="table-container"><table>
          <thead><tr><th>Journal #</th><th>Date</th><th>Period</th><th>Description</th><th>Total Debit</th><th>Total Credit</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{entries.map(e => <tr key={e.id}>
            <td><strong>{e.journal_number}</strong></td>
            <td>{e.journal_date}</td><td>{e.period || '-'}</td><td>{e.description}</td>
            <td>${(e.total_debit || 0).toFixed(2)}</td><td>${(e.total_credit || 0).toFixed(2)}</td>
            <td><span className={`status-badge status-${e.status}`}>{e.status}</span></td>
            <td className="actions">
              <button className="btn btn-sm" onClick={() => api.getJournal(e.id).then(setDetail)}>View</button>
              <button className="btn btn-sm btn-danger" onClick={async () => { if (window.confirm('Delete?')) { await api.deleteJournal(e.id); load(); }}}>Delete</button>
            </td>
          </tr>)}</tbody>
        </table></div></div>
      )}
      {showForm && <JournalForm onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); load(); }} />}
    </div>
  );
}

function JournalDetail({ entry, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}><div className="modal" onClick={e => e.stopPropagation()} style={{maxWidth:700}}>
      <div className="modal-header">{entry.journal_number}<button className="close-btn" onClick={onClose}>&times;</button></div>
      <div className="modal-body">
        <div className="form-row"><div className="form-group"><label>Date</label><div>{entry.journal_date}</div></div><div className="form-group"><label>Period</label><div>{entry.period || '-'}</div></div></div>
        <div className="form-group"><label>Description</label><div>{entry.description}</div></div>
        <table><thead><tr><th>Account</th><th>Description</th><th>Debit</th><th>Credit</th></tr></thead>
          <tbody>{(entry.lines || []).map(l => <tr key={l.id}>
            <td>{l.account_code} - {l.account_name}</td><td>{l.description || ''}</td>
            <td>${(l.debit || 0).toFixed(2)}</td><td>${(l.credit || 0).toFixed(2)}</td>
          </tr>)}</tbody>
          <tfoot><tr><td colSpan={2} style={{textAlign:'right',fontWeight:700}}>Totals:</td>
            <td style={{fontWeight:700}}>${(entry.total_debit || 0).toFixed(2)}</td><td style={{fontWeight:700}}>${(entry.total_credit || 0).toFixed(2)}</td>
          </tr></tfoot>
        </table>
      </div>
    </div></div>
  );
}

function JournalForm({ onClose, onSaved }) {
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState({ journal_date: new Date().toISOString().split('T')[0], period: '', description: '' });
  const [lines, setLines] = useState([{ account_id: '', description: '', debit: '', credit: '' }]);
  const [error, setError] = useState('');

  useEffect(() => { api.getAccounts({ status: 'Active' }).then(setAccounts).catch(() => {}); }, []);

  const addLine = () => setLines([...lines, { account_id: '', description: '', debit: '', credit: '' }]);
  const removeLine = (i) => lines.length > 1 && setLines(lines.filter((_, idx) => idx !== i));
  const updateLine = (i, f, v) => { const n = [...lines]; n[i] = { ...n[i], [f]: v }; setLines(n); };

  const totalDebit = lines.reduce((s, l) => s + (parseFloat(l.debit) || 0), 0);
  const totalCredit = lines.reduce((s, l) => s + (parseFloat(l.credit) || 0), 0);
  const balanced = Math.abs(totalDebit - totalCredit) < 0.01;

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    if (!balanced) { setError('Debit and credit must balance'); return; }
    try { await api.createJournal({ ...form, lines: lines.map(l => ({ account_id: l.account_id, description: l.description, debit: parseFloat(l.debit) || 0, credit: parseFloat(l.credit) || 0 })) }); onSaved(); }
    catch (err) { setError(err.message); }
  };
  const set = f => e => setForm({ ...form, [f]: e.target.value });

  return (
    <div className="modal-overlay" onClick={onClose}><div className="modal" onClick={e => e.stopPropagation()} style={{maxWidth:800}}>
      <div className="modal-header">New Journal Entry<button className="close-btn" onClick={onClose}>&times;</button></div>
      <div className="modal-body">
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group"><label>Date *</label><input className="form-control" type="date" value={form.journal_date} onChange={set('journal_date')} required /></div>
            <div className="form-group"><label>Period</label><input className="form-control" value={form.period} onChange={set('period')} placeholder="e.g. 2026-05" /></div>
          </div>
          <div className="form-group"><label>Description</label><input className="form-control" value={form.description} onChange={set('description')} /></div>
          <div style={{marginTop:16,marginBottom:8,fontWeight:600}}>Journal Lines</div>
          <div className="line-item line-item-header"><span>Account</span><span>Description</span><span>Debit</span><span>Credit</span><span></span></div>
          {lines.map((l, i) => <div key={i} className="line-item">
            <select className="form-control" value={l.account_id} onChange={e => updateLine(i, 'account_id', e.target.value)}>
              <option value="">-- Select --</option>
              {accounts.filter(a => !a.is_header).map(a => <option key={a.id} value={a.id}>{a.account_code} - {a.account_name}</option>)}
            </select>
            <input className="form-control" value={l.description} onChange={e => updateLine(i, 'description', e.target.value)} />
            <input className="form-control" type="number" step="0.01" value={l.debit} onChange={e => updateLine(i, 'debit', e.target.value)} />
            <input className="form-control" type="number" step="0.01" value={l.credit} onChange={e => updateLine(i, 'credit', e.target.value)} />
            <button type="button" className="remove-btn" onClick={() => removeLine(i)}>&times;</button>
          </div>)}
          <button type="button" className="btn btn-sm" onClick={addLine} style={{marginTop:8}}>+ Add Line</button>
          <div className="total-display" style={{color: balanced ? 'var(--oracle-success)' : 'var(--oracle-danger)'}}>
            Debit: ${totalDebit.toFixed(2)} | Credit: ${totalCredit.toFixed(2)} {balanced ? '(Balanced)' : '(NOT Balanced)'}
          </div>
          <div className="form-actions"><button type="button" className="btn" onClick={onClose}>Cancel</button><button type="submit" className="btn btn-primary">Post Journal</button></div>
        </form>
      </div>
    </div></div>
  );
}
