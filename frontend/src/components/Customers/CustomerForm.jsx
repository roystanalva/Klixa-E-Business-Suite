import { useState, useEffect } from 'react';
import { api } from '../../api';

export default function CustomerForm({ customer, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: '', email: '', phone: '', address: '', city: '', state: '', zip: '', country: 'US', credit_limit: 10000
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (customer) {
      setForm({
        name: customer.name || '',
        email: customer.email || '',
        phone: customer.phone || '',
        address: customer.address || '',
        city: customer.city || '',
        state: customer.state || '',
        zip: customer.zip || '',
        country: customer.country || 'US',
        credit_limit: customer.credit_limit ?? 10000
      });
    }
  }, [customer]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (customer) {
        await api.updateCustomer(customer.id, form);
      } else {
        await api.createCustomer(form);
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
          {customer ? 'Edit Customer' : 'New Customer'}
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
                <label>Email</label>
                <input className="form-control" type="email" value={form.email} onChange={set('email')} />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input className="form-control" value={form.phone} onChange={set('phone')} />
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
            <div className="form-group">
              <label>Credit Limit</label>
              <input className="form-control" type="number" value={form.credit_limit} onChange={set('credit_limit')} />
            </div>
            <div className="form-actions">
              <button type="button" className="btn" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary">{customer ? 'Update' : 'Create'} Customer</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
