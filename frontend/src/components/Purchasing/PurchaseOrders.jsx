import { useState, useEffect } from 'react';
import { api } from '../../api';

export default function PurchaseOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState('');
  const [detail, setDetail] = useState(null);

  const load = () => { setLoading(true); api.getPurchaseOrders({ status: filter || undefined }).then(setOrders).catch(console.error).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, [filter]);

  return (
    <div>
      <div className="page-header"><h1>Purchase Orders</h1><button className="btn btn-primary" onClick={() => setShowForm(true)}>+ New PO</button></div>
      {detail && <PODetail po={detail} onClose={() => setDetail(null)} onUpdated={() => { setDetail(null); load(); }} />}
      <div className="search-bar">
        <select className="form-control" style={{maxWidth:200}} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="">All Status</option>
          {['Draft','Submitted','Approved','Received','Cancelled'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      {loading ? <div className="loading">Loading...</div> : (
        <div className="card"><div className="table-container"><table>
          <thead><tr><th>PO #</th><th>Supplier</th><th>Date</th><th>Expected</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{orders.map(po => <tr key={po.id}>
            <td><strong>{po.po_number}</strong></td><td>{po.supplier_name}</td><td>{po.order_date}</td><td>{po.expected_date || '-'}</td>
            <td>${(po.total_amount||0).toFixed(2)}</td>
            <td><span className={`status-badge status-${po.status}`}>{po.status}</span></td>
            <td className="actions">
              <button className="btn btn-sm" onClick={() => api.getPurchaseOrder(po.id).then(setDetail)}>View</button>
              {po.status === 'Draft' && <button className="btn btn-sm btn-danger" onClick={async () => { if (window.confirm('Delete?')) { await api.deletePurchaseOrder(po.id); load(); }}}>Delete</button>}
            </td>
          </tr>)}</tbody>
        </table></div></div>
      )}
      {showForm && <POForm onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); load(); }} />}
    </div>
  );
}

function PODetail({ po, onClose, onUpdated }) {
  const statusFlow = ['Draft','Submitted','Approved','Received'];
  const stat = (s) => async () => { await api.updatePOStatus(po.id, s); onUpdated(); };

  return (
    <div className="modal-overlay" onClick={onClose}><div className="modal" onClick={e => e.stopPropagation()} style={{maxWidth:800}}>
      <div className="modal-header">{po.po_number}<button className="close-btn" onClick={onClose}>&times;</button></div>
      <div className="modal-body">
        <div className="stat-grid" style={{gridTemplateColumns:'1fr 1fr 1fr'}}>
          <div className="stat-card"><div className="stat-label">Supplier</div><div className="stat-value" style={{fontSize:18}}>{po.supplier_name}</div></div>
          <div className="stat-card"><div className="stat-label">Status</div><div className="stat-value"><span className={`status-badge status-${po.status}`}>{po.status}</span></div></div>
          <div className="stat-card"><div className="stat-label">Total</div><div className="stat-value" style={{fontSize:18,color:'var(--oracle-red)'}}>${(po.total_amount||0).toFixed(2)}</div></div>
        </div>
        <div style={{display:'flex',gap:8,marginBottom:16}}>
          {statusFlow.map(s => {
            const idx = statusFlow.indexOf(po.status);
            const nextIdx = statusFlow.indexOf(s);
            if (nextIdx > idx + 1 && po.status !== 'Received') return null;
            return <button key={s} className={`btn btn-sm ${s === po.status ? 'btn-primary' : ''}`} disabled={s === po.status} onClick={stat(s)}>{s}</button>;
          })}
          {po.status !== 'Cancelled' && <button className="btn btn-sm btn-danger" onClick={stat('Cancelled')}>Cancel</button>}
        </div>
        <table><thead><tr><th>#</th><th>Item</th><th>Qty</th><th>Price</th><th>Total</th><th>Received</th><th>Status</th></tr></thead>
          <tbody>{(po.lines||[]).map(l => <tr key={l.id}>
            <td>{l.line_number}</td><td>{l.item_name} ({l.item_code})</td><td>{l.quantity}</td><td>${(l.unit_price||0).toFixed(2)}</td>
            <td>${(l.line_total||0).toFixed(2)}</td><td>{l.quantity_received||0}</td>
            <td><span className={`status-badge status-${l.status}`}>{l.status}</span></td>
          </tr>)}</tbody>
        </table>
      </div>
    </div></div>
  );
}

function POForm({ onClose, onSaved }) {
  const [suppliers, setSuppliers] = useState([]);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ supplier_id: '', expected_date: '', notes: '', shipping_address: '' });
  const [lines, setLines] = useState([{ item_id: '', quantity: 1, unit_price: '' }]);
  const [error, setError] = useState('');
  useEffect(() => { api.getSuppliers().then(setSuppliers); api.getItems().then(setItems); }, []);

  const addLine = () => setLines([...lines, { item_id: '', quantity: 1, unit_price: '' }]);
  const removeLine = (i) => lines.length > 1 && setLines(lines.filter((_,idx) => idx !== i));
  const updateLine = (i, f, v) => { const n = [...lines]; n[i] = {...n[i], [f]: v}; if (f === 'item_id') { const it = items.find(x => x.id === v); if (it) n[i].unit_price = it.cost_price || it.unit_price; } setLines(n); };
  const set = f => e => setForm({...form, [f]: e.target.value});
  const handleSubmit = async (e) => { e.preventDefault(); setError(''); try { await api.createPurchaseOrder({...form, lines: lines.map(l => ({item_id: l.item_id, quantity: parseInt(l.quantity), unit_price: parseFloat(l.unit_price)})) }); onSaved(); } catch(err) { setError(err.message); }};

  return (
    <div className="modal-overlay" onClick={onClose}><div className="modal" onClick={e => e.stopPropagation()} style={{maxWidth:700}}>
      <div className="modal-header">New Purchase Order<button className="close-btn" onClick={onClose}>&times;</button></div>
      <div className="modal-body">
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group"><label>Supplier *</label><select className="form-control" value={form.supplier_id} onChange={set('supplier_id')} required><option value="">-- Select --</option>{suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
            <div className="form-group"><label>Expected</label><input className="form-control" type="date" value={form.expected_date} onChange={set('expected_date')} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Notes</label><input className="form-control" value={form.notes} onChange={set('notes')} /></div>
            <div className="form-group"><label>Ship To</label><input className="form-control" value={form.shipping_address} onChange={set('shipping_address')} /></div>
          </div>
          <div style={{marginTop:16,marginBottom:8,fontWeight:600}}>PO Lines</div>
          <div className="line-item line-item-header"><span>Item</span><span>Qty</span><span>Cost Price</span><span>Total</span><span></span></div>
          {lines.map((l,i) => <div key={i} className="line-item">
            <select className="form-control" value={l.item_id} onChange={e => updateLine(i,'item_id',e.target.value)}><option value="">--</option>{items.filter(x => x.status === 'Active').map(x => <option key={x.id} value={x.id}>{x.item_code} - {x.name}</option>)}</select>
            <input className="form-control" type="number" min="1" value={l.quantity} onChange={e => updateLine(i,'quantity',e.target.value)} />
            <input className="form-control" type="number" step="0.01" value={l.unit_price} onChange={e => updateLine(i,'unit_price',e.target.value)} />
            <span style={{fontWeight:600}}>${((parseFloat(l.unit_price)||0)*(l.quantity||0)).toFixed(2)}</span>
            <button type="button" className="remove-btn" onClick={() => removeLine(i)}>&times;</button>
          </div>)}
          <button type="button" className="btn btn-sm" onClick={addLine}>+ Add Line</button>
          <div className="form-actions"><button type="button" className="btn" onClick={onClose}>Cancel</button><button type="submit" className="btn btn-primary">Create PO</button></div>
        </form>
      </div>
    </div></div>
  );
}
