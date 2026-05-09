import { useState, useEffect } from 'react';
import { api } from '../../api';
import CustomerForm from './CustomerForm';

export default function CustomerList() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editCustomer, setEditCustomer] = useState(null);

  const load = () => {
    setLoading(true);
    api.getCustomers({ search }).then(setCustomers).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [search]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this customer?')) return;
    await api.deleteCustomer(id);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <h1>Customers</h1>
        <button className="btn btn-primary" onClick={() => { setEditCustomer(null); setShowForm(true); }}>+ New Customer</button>
      </div>

      <div className="search-bar">
        <input className="form-control" placeholder="Search customers..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {loading ? <div className="loading">Loading...</div> : (
        <div className="card">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>City</th>
                  <th>State</th>
                  <th>Credit Limit</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.map(c => (
                  <tr key={c.id}>
                    <td><strong>{c.name}</strong></td>
                    <td>{c.email}</td>
                    <td>{c.phone}</td>
                    <td>{c.city}</td>
                    <td>{c.state}</td>
                    <td>${(c.credit_limit || 0).toLocaleString()}</td>
                    <td><span className={`status-badge status-${c.status}`}>{c.status}</span></td>
                    <td className="actions">
                      <button className="btn btn-sm" onClick={() => { setEditCustomer(c); setShowForm(true); }}>Edit</button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(c.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showForm && (
        <CustomerForm
          customer={editCustomer}
          onClose={() => { setShowForm(false); setEditCustomer(null); }}
          onSaved={() => { setShowForm(false); setEditCustomer(null); load(); }}
        />
      )}
    </div>
  );
}
