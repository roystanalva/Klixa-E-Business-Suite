import { useState, useEffect } from 'react';
import { api } from '../../api';

export default function ItemForm({ item, onClose, onSaved }) {
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState({
    item_code: '', name: '', description: '', category: 'Electronics',
    unit_price: '', cost_price: '', uom: 'Each',
    min_stock: 0, max_stock: 1000, current_stock: 0, reorder_point: 10,
    supplier_id: '', location: ''
  });
  const [error, setError] = useState('');

  useEffect(() => {
    api.getSuppliers().then(setSuppliers).catch(() => {});
    if (item) {
      setForm({
        item_code: item.item_code || '',
        name: item.name || '',
        description: item.description || '',
        category: item.category || 'Electronics',
        unit_price: item.unit_price || '',
        cost_price: item.cost_price || '',
        uom: item.uom || 'Each',
        min_stock: item.min_stock ?? 0,
        max_stock: item.max_stock ?? 1000,
        current_stock: item.current_stock ?? 0,
        reorder_point: item.reorder_point ?? 10,
        supplier_id: item.supplier_id || '',
        location: item.location || ''
      });
    }
  }, [item]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = { ...form, unit_price: parseFloat(form.unit_price), cost_price: parseFloat(form.cost_price || 0) };
      if (item) {
        await api.updateItem(item.id, payload);
      } else {
        await api.createItem(payload);
      }
      onSaved();
    } catch (err) {
      setError(err.message);
    }
  };

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          {item ? 'Edit Item' : 'New Item'}
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Item Code *</label>
                <input className="form-control" value={form.item_code} onChange={set('item_code')} required />
              </div>
              <div className="form-group">
                <label>Name *</label>
                <input className="form-control" value={form.name} onChange={set('name')} required />
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea className="form-control" value={form.description} onChange={set('description')} rows={2} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Category</label>
                <select className="form-control" value={form.category} onChange={set('category')}>
                  {['Electronics','Accessories','Furniture','Components','Consumables','Other'].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>UOM</label>
                <select className="form-control" value={form.uom} onChange={set('uom')}>
                  {['Each','Box','Case','Pallet','Kg','Liter'].map(u => (
                    <option key={u} value={u}>{u}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Unit Price *</label>
                <input className="form-control" type="number" step="0.01" value={form.unit_price} onChange={set('unit_price')} required />
              </div>
              <div className="form-group">
                <label>Cost Price</label>
                <input className="form-control" type="number" step="0.01" value={form.cost_price} onChange={set('cost_price')} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Current Stock</label>
                <input className="form-control" type="number" value={form.current_stock} onChange={set('current_stock')} />
              </div>
              <div className="form-group">
                <label>Reorder Point</label>
                <input className="form-control" type="number" value={form.reorder_point} onChange={set('reorder_point')} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Min Stock</label>
                <input className="form-control" type="number" value={form.min_stock} onChange={set('min_stock')} />
              </div>
              <div className="form-group">
                <label>Max Stock</label>
                <input className="form-control" type="number" value={form.max_stock} onChange={set('max_stock')} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Supplier</label>
                <select className="form-control" value={form.supplier_id} onChange={set('supplier_id')}>
                  <option value="">-- None --</option>
                  {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Location</label>
                <input className="form-control" value={form.location} onChange={set('location')} placeholder="e.g. Aisle-A-01" />
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary">{item ? 'Update' : 'Create'} Item</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
