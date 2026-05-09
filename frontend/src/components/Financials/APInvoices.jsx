import { useState, useEffect } from 'react';
import { api } from '../../api';

export default function APInvoices() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState('');

  const load = () => { setLoading(true); api.getAPInvoices({ status: filter || undefined }).then(setInvoices).catch(console.error).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, [filter]);

  return (
    <div>
      <div className="page-header"><h1>Accounts Payable</h1><button className="btn btn-primary" onClick={() => setShowForm(true)}>+ New Invoice</button></div>
      <div className="search-bar">
        <select className="form-control" style={{maxWidth:200}} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="">All Status</option>
          {['Pending','Partial','Paid','Cancelled'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      {loading ? <div className="loading">Loading...</div> : (
        <div className="card"><div className="table-container"><table>
          <thead><tr><th>Invoice #</th><th>Supplier</th><th>Date</th><th>Due Date</th><th>Total</th><th>Paid</th><th>Balance</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{invoices.map(inv => {
            const bal = inv.total_amount - (inv.paid_amount || 0);
            return <tr key={inv.id}>
              <td><strong>{inv.invoice_number}</strong></td><td>{inv.supplier_name}</td>
              <td>{inv.invoice_date}</td><td>{inv.due_date || '-'}</td>
              <td>${(inv.total_amount||0).toFixed(2)}</td><td>${(inv.paid_amount||0).toFixed(2)}</td>
              <td style={{fontWeight:bal>0?700:400,color:bal>0?'var(--oracle-danger)':'var(--oracle-success)'}}>${bal.toFixed(2)}</td>
              <td><span className={`status-badge status-${inv.status}`}>{inv.status}</span></td>
              <td className="actions">
                <button className="btn btn-sm" onClick={async () => {
                  const amt = prompt('Payment amount:', bal.toFixed(2));
                  if (amt && parseFloat(amt) > 0) { await api.payAPInvoice(inv.id, parseFloat(amt)); load(); }
                }}>Pay</button>
                <button className="btn btn-sm btn-danger" onClick={async () => { if (window.confirm('Delete?')) { await api.deleteAPInvoice(inv.id); load(); }}}>Delete</button>
              </td>
            </tr>;
          })}</tbody>
        </table></div></div>
      )}
      {showForm && <APForm onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); load(); }} />}
    </div>
  );
}

function APForm({ onClose, onSaved }) {
  const [suppliers, setSuppliers] = useState([]);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ supplier_id: '', invoice_date: new Date().toISOString().split('T')[0], due_date: '', description: '' });
  const [lines, setLines] = useState([{ item_id: '', description: '', quantity: 1, unit_price: '' }]);
  const [error, setError] = useState('');
  useEffect(() => { api.getSuppliers().then(setSuppliers); api.getItems().then(setItems); }, []);

  const addLine = () => setLines([...lines, { item_id: '', description: '', quantity: 1, unit_price: '' }]);
  const removeLine = (i) => lines.length > 1 && setLines(lines.filter((_,idx) => idx !== i));
  const updateLine = (i, f, v) => { const n = [...lines]; n[i] = {...n[i], [f]: v}; if (f === 'item_id') { const it = items.find(x => x.id === v); if (it) { n[i].unit_price = it.unit_price; n[i].description = it.name; } } setLines(n); };
  const set = f => e => setForm({...form, [f]: e.target.value});
  const handleSubmit = async (e) => { e.preventDefault(); setError(''); try { await api.createAPInvoice({...form, lines: lines.map(l => ({item_id: l.item_id, description: l.description, quantity: parseInt(l.quantity), unit_price: parseFloat(l.unit_price)})) }); onSaved(); } catch(err) { setError(err.message); }};

  return (
    <div className="modal-overlay" onClick={onClose}><div className="modal" onClick={e => e.stopPropagation()} style={{maxWidth:700}}>
      <div className="modal-header">New AP Invoice<button className="close-btn" onClick={onClose}>&times;</button></div>
      <div className="modal-body">
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group"><label>Supplier *</label><select className="form-control" value={form.supplier_id} onChange={set('supplier_id')} required><option value="">-- Select --</option>{suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
            <div className="form-group"><label>Invoice Date *</label><input className="form-control" type="date" value={form.invoice_date} onChange={set('invoice_date')} required /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Due Date</label><input className="form-control" type="date" value={form.due_date} onChange={set('due_date')} /></div>
            <div className="form-group"><label>Description</label><input className="form-control" value={form.description} onChange={set('description')} /></div>
          </div>
          <div style={{marginTop:16,marginBottom:8,fontWeight:600}}>Invoice Lines</div>
          <div className="line-item line-item-header"><span>Item</span><span>Description</span><span>Qty</span><span>Price</span><span>Total</span><span></span></div>
          {lines.map((l,i) => <div key={i} className="line-item">
            <select className="form-control" value={l.item_id} onChange={e => updateLine(i,'item_id',e.target.value)}><option value="">--</option>{items.filter(x => x.status === 'Active').map(x => <option key={x.id} value={x.id}>{x.item_code}</option>)}</select>
            <input className="form-control" value={l.description} onChange={e => updateLine(i,'description',e.target.value)} />
            <input className="form-control" type="number" min="1" value={l.quantity} onChange={e => updateLine(i,'quantity',e.target.value)} />
            <input className="form-control" type="number" step="0.01" value={l.unit_price} onChange={e => updateLine(i,'unit_price',e.target.value)} />
            <span style={{fontWeight:600}}>${((parseFloat(l.unit_price)||0)*(l.quantity||0)).toFixed(2)}</span>
            <button type="button" className="remove-btn" onClick={() => removeLine(i)}>&times;</button>
          </div>)}
          <button type="button" className="btn btn-sm" onClick={addLine}>+ Add Line</button>
          <div className="form-actions"><button type="button" className="btn" onClick={onClose}>Cancel</button><button type="submit" className="btn btn-primary">Create Invoice</button></div>
        </form>
      </div>
    </div></div>
  );
}
