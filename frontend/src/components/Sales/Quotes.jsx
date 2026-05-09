import { useState, useEffect } from 'react';
import { api } from '../../api';

export default function Quotes() {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState('');
  const [detail, setDetail] = useState(null);

  const load = () => { setLoading(true); api.getQuotes({ status: filter || undefined }).then(setQuotes).catch(console.error).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, [filter]);

  return (
    <div>
      <div className="page-header"><h1>Quotes</h1><button className="btn btn-primary" onClick={() => setShowForm(true)}>+ New Quote</button></div>
      {detail && <QuoteDetail quote={detail} onClose={() => setDetail(null)} onUpdated={() => { setDetail(null); load(); }} />}
      <div className="search-bar">
        <select className="form-control" style={{maxWidth:200}} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="">All Status</option>
          {['Draft','Sent','Accepted','Expired','Cancelled'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      {loading ? <div className="loading">Loading...</div> : (
        <div className="card"><div className="table-container"><table>
          <thead><tr><th>Quote #</th><th>Customer</th><th>Date</th><th>Valid Until</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{quotes.map(q => <tr key={q.id}>
            <td><strong>{q.quote_number}</strong></td><td>{q.customer_name}</td><td>{q.quote_date}</td><td>{q.valid_until || '-'}</td>
            <td>${(q.total_amount||0).toFixed(2)}</td>
            <td><span className={`status-badge status-${q.status}`}>{q.status}</span></td>
            <td className="actions">
              <button className="btn btn-sm" onClick={() => api.getQuote(q.id).then(setDetail)}>View</button>
              {q.status === 'Draft' && <button className="btn btn-sm btn-danger" onClick={async () => { if (window.confirm('Delete?')) { await api.deleteQuote(q.id); load(); }}}>Delete</button>}
            </td>
          </tr>)}</tbody>
        </table></div></div>
      )}
      {showForm && <QuoteForm onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); load(); }} />}
    </div>
  );
}

function QuoteDetail({ quote, onClose, onUpdated }) {
  const statusFlow = ['Draft','Sent','Accepted','Expired','Cancelled'];
  const stat = (s) => async () => { await api.updateQuoteStatus(quote.id, s); onUpdated(); };
  return (
    <div className="modal-overlay" onClick={onClose}><div className="modal" onClick={e => e.stopPropagation()} style={{maxWidth:700}}>
      <div className="modal-header">{quote.quote_number}<button className="close-btn" onClick={onClose}>&times;</button></div>
      <div className="modal-body">
        <div className="stat-grid" style={{gridTemplateColumns:'1fr 1fr'}}>
          <div className="stat-card"><div className="stat-label">Customer</div><div className="stat-value" style={{fontSize:18}}>{quote.customer_name}</div></div>
          <div className="stat-card"><div className="stat-label">Total</div><div className="stat-value" style={{fontSize:18,color:'var(--oracle-red)'}}>${(quote.total_amount||0).toFixed(2)}</div></div>
        </div>
        <div style={{display:'flex',gap:8,marginBottom:16}}>
          {statusFlow.map(s => <button key={s} className={`btn btn-sm ${s === quote.status ? 'btn-primary' : ''}`} disabled={s === quote.status} onClick={stat(s)}>{s}</button>)}
        </div>
        <table><thead><tr><th>#</th><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead>
          <tbody>{(quote.lines||[]).map(l => <tr key={l.id}>
            <td>{l.line_number}</td><td>{l.item_name} ({l.item_code})</td><td>{l.quantity}</td>
            <td>${(l.unit_price||0).toFixed(2)}</td><td>${(l.line_total||0).toFixed(2)}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </div></div>
  );
}

function QuoteForm({ onClose, onSaved }) {
  const [customers, setCustomers] = useState([]);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ customer_id: '', valid_until: '', notes: '' });
  const [lines, setLines] = useState([{ item_id: '', quantity: 1, unit_price: '' }]);
  const [error, setError] = useState('');
  useEffect(() => { api.getCustomers().then(setCustomers); api.getItems().then(setItems); }, []);

  const addLine = () => setLines([...lines, { item_id: '', quantity: 1, unit_price: '' }]);
  const removeLine = (i) => lines.length > 1 && setLines(lines.filter((_,idx) => idx !== i));
  const updateLine = (i, f, v) => { const n = [...lines]; n[i] = {...n[i], [f]: v}; if (f === 'item_id') { const it = items.find(x => x.id === v); if (it) n[i].unit_price = it.unit_price; } setLines(n); };
  const set = f => e => setForm({...form, [f]: e.target.value});
  const handleSubmit = async (e) => { e.preventDefault(); setError(''); try { await api.createQuote({...form, lines: lines.map(l => ({item_id: l.item_id, quantity: parseInt(l.quantity), unit_price: parseFloat(l.unit_price)})) }); onSaved(); } catch(err) { setError(err.message); }};

  return (
    <div className="modal-overlay" onClick={onClose}><div className="modal" onClick={e => e.stopPropagation()} style={{maxWidth:700}}>
      <div className="modal-header">New Quote<button className="close-btn" onClick={onClose}>&times;</button></div>
      <div className="modal-body">
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group"><label>Customer *</label><select className="form-control" value={form.customer_id} onChange={set('customer_id')} required><option value="">-- Select --</option>{customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
            <div className="form-group"><label>Valid Until</label><input className="form-control" type="date" value={form.valid_until} onChange={set('valid_until')} /></div>
          </div>
          <div className="form-group"><label>Notes</label><textarea className="form-control" value={form.notes} onChange={set('notes')} rows={2} /></div>
          <div style={{marginTop:16,marginBottom:8,fontWeight:600}}>Quote Lines</div>
          <div className="line-item line-item-header"><span>Item</span><span>Qty</span><span>Price</span><span>Total</span><span></span></div>
          {lines.map((l,i) => <div key={i} className="line-item">
            <select className="form-control" value={l.item_id} onChange={e => updateLine(i,'item_id',e.target.value)}><option value="">--</option>{items.filter(x => x.status === 'Active').map(x => <option key={x.id} value={x.id}>{x.item_code}</option>)}</select>
            <input className="form-control" type="number" min="1" value={l.quantity} onChange={e => updateLine(i,'quantity',e.target.value)} />
            <input className="form-control" type="number" step="0.01" value={l.unit_price} onChange={e => updateLine(i,'unit_price',e.target.value)} />
            <span style={{fontWeight:600}}>${((parseFloat(l.unit_price)||0)*(l.quantity||0)).toFixed(2)}</span>
            <button type="button" className="remove-btn" onClick={() => removeLine(i)}>&times;</button>
          </div>)}
          <button type="button" className="btn btn-sm" onClick={addLine}>+ Add Line</button>
          <div className="form-actions"><button type="button" className="btn" onClick={onClose}>Cancel</button><button type="submit" className="btn btn-primary">Create Quote</button></div>
        </form>
      </div>
    </div></div>
  );
}
