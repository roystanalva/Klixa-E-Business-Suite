import { useState, useEffect } from 'react';
import { api } from '../../api';

export default function SupplierForm({ supplier, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: '', contact_name: '', email: '', phone: '', address: '', city: '', state: '', zip: '', country: 'US', payment_terms: 'Net 30'
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (supplier) {
      setForm({
        name: supplier.name || '',
        contact_name: supplier.contact_name || '',
        email: supplier.email || '',
        phone: supplier.phone || '',
        address: supplier.address || '',
        city: supplier.city || '',
        state: supplier.state || '',
        zip: supplier.zip || '',
        country: supplier.country || 'US',
        payment_terms: supplier.payment_terms || 'Net 30'
      });
    }
  }, [supplier]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (supplier) {
        await api.updateSupplier(supplier.id, form);
      } else {
        await api.createSupplier(form);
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
          {supplier ? 'Edit Supplier' : 'New Supplier'}
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Name *</label>
              <input className="form-control" value={form.name} onChange={set('name')} required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Contact Name</label>
                <input className="form-control" value={form.contact_name} onChange={set('contact_name')} />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input className="form-control" type="email" value={form.email} onChange={set('email')} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Phone</label>
                <input className="form-control" value={form.phone} onChange={set('phone')} />
              </div>
              <div className="form-group">
                <label>Payment Terms</label>
                <select className="form-control" value={form.payment_terms} onChange={set('payment_terms')}>
                  {['Net 15','Net 30','Net 45','Net 60'].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Address</label>
              <input className="form-control" value={form.address} onChange={set('address')} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>City</label>
                <input className="form-control" value={form.city} onChange={set('city')} />
              </div>
              <div className="form-group">
                <label>State</label>
                <input className="form-control" value={form.state} onChange={set('state')} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>ZIP</label>
                <input className="form-control" value={form.zip} onChange={set('zip')} />
              </div>
              <div className="form-group">
                <label>Country</label>
                <input className="form-control" value={form.country} onChange={set('country')} />
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary">{supplier ? 'Update' : 'Create'} Supplier</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
