import { useState, useEffect } from 'react';
import { api } from '../../api';

export default function OrderForm({ onClose, onSaved }) {
  const [customers, setCustomers] = useState([]);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    customer_id: '', required_date: '', shipping_method: '', notes: '', billing_address: '', shipping_address: ''
  });
  const [lines, setLines] = useState([{ item_id: '', quantity: 1, unit_price: '' }]);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getCustomers().then(setCustomers).catch(() => {});
    api.getItems().then(setItems).catch(() => {});
  }, []);

  const getItemPrice = (itemId) => {
    const item = items.find(i => i.id === itemId);
    return item ? item.unit_price : 0;
  };

  const addLine = () => setLines([...lines, { item_id: '', quantity: 1, unit_price: '' }]);

  const removeLine = (idx) => {
    if (lines.length === 1) return;
    setLines(lines.filter((_, i) => i !== idx));
  };

  const updateLine = (idx, field, value) => {
    const newLines = [...lines];
    newLines[idx] = { ...newLines[idx], [field]: value };
    if (field === 'item_id') {
      newLines[idx].unit_price = getItemPrice(value);
    }
    setLines(newLines);
  };

  const subtotal = lines.reduce((sum, l) => sum + (parseFloat(l.unit_price) || 0) * (l.quantity || 0), 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.customer_id) { setError('Please select a customer'); return; }
    const validLines = lines.filter(l => l.item_id);
    if (validLines.length === 0) { setError('Add at least one item'); return; }
    try {
      await api.createOrder({
        ...form,
        lines: validLines.map(l => ({ item_id: l.item_id, quantity: parseInt(l.quantity), unit_price: parseFloat(l.unit_price) }))
      });
      onSaved();
    } catch (err) {
      setError(err.message);
    }
  };

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 800 }}>
        <div className="modal-header">
          New Order
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Customer *</label>
                <select className="form-control" value={form.customer_id} onChange={set('customer_id')} required>
                  <option value="">-- Select Customer --</option>
                  {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Required Date</label>
                <input className="form-control" type="date" value={form.required_date} onChange={set('required_date')} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Shipping Method</label>
                <select className="form-control" value={form.shipping_method} onChange={set('shipping_method')}>
                  <option value="">-- Select --</option>
                  <option value="Standard">Standard</option>
                  <option value="Express">Express</option>
                  <option value="Overnight">Overnight</option>
                  <option value="Pickup">Pickup</option>
                </select>
              </div>
              <div className="form-group">
                <label>Shipping Address</label>
                <input className="form-control" value={form.shipping_address} onChange={set('shipping_address')} />
              </div>
            </div>
            <div className="form-group">
              <label>Notes</label>
              <textarea className="form-control" value={form.notes} onChange={set('notes')} rows={2} />
            </div>

            <div style={{ marginTop: 16, marginBottom: 8, fontWeight: 600, fontSize: 13 }}>Order Lines</div>
            <div className="line-item line-item-header">
              <span>Item</span><span>Quantity</span><span>Unit Price</span><span>Total</span><span></span>
            </div>
            {lines.map((line, idx) => (
              <div key={idx} className="line-item">
                <select className="form-control" value={line.item_id} onChange={e => updateLine(idx, 'item_id', e.target.value)}>
                  <option value="">-- Select --</option>
                  {items.filter(i => i.status === 'Active').map(i => (
                    <option key={i.id} value={i.id}>{i.item_code} - {i.name}</option>
                  ))}
                </select>
                <input className="form-control" type="number" min="1" value={line.quantity} onChange={e => updateLine(idx, 'quantity', e.target.value)} />
                <input className="form-control" type="number" step="0.01" value={line.unit_price} onChange={e => updateLine(idx, 'unit_price', e.target.value)} />
                <span style={{ fontWeight: 600 }}>${((parseFloat(line.unit_price) || 0) * (line.quantity || 0)).toFixed(2)}</span>
                <button type="button" className="remove-btn" onClick={() => removeLine(idx)}>&times;</button>
              </div>
            ))}
            <button type="button" className="btn btn-sm" onClick={addLine} style={{ marginTop: 8 }}>+ Add Line</button>

            <div className="total-display">
              Subtotal: ${subtotal.toFixed(2)}<br />
              Tax (8%): ${tax.toFixed(2)}<br />
              <span className="total-amount">Total: ${total.toFixed(2)}</span>
            </div>

            <div className="form-actions">
              <button type="button" className="btn" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary">Create Order</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
