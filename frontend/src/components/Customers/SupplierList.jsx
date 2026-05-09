import { useState, useEffect } from 'react';
import { api } from '../../api';
import SupplierForm from './SupplierForm';

export default function SupplierList() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editSupplier, setEditSupplier] = useState(null);

  const load = () => {
    setLoading(true);
    api.getSuppliers({ search }).then(setSuppliers).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [search]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this supplier?')) return;
    await api.deleteSupplier(id);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <h1>Suppliers</h1>
        <button className="btn btn-primary" onClick={() => { setEditSupplier(null); setShowForm(true); }}>+ New Supplier</button>
      </div>

      <div className="search-bar">
        <input className="form-control" placeholder="Search suppliers..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {loading ? <div className="loading">Loading...</div> : (
        <div className="card">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Contact</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Payment Terms</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map(s => (
                  <tr key={s.id}>
                    <td><strong>{s.name}</strong></td>
                    <td>{s.contact_name}</td>
                    <td>{s.email}</td>
                    <td>{s.phone}</td>
                    <td>{s.payment_terms}</td>
                    <td><span className={`status-badge status-${s.status}`}>{s.status}</span></td>
                    <td className="actions">
                      <button className="btn btn-sm" onClick={() => { setEditSupplier(s); setShowForm(true); }}>Edit</button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(s.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showForm && (
        <SupplierForm
          supplier={editSupplier}
          onClose={() => { setShowForm(false); setEditSupplier(null); }}
          onSaved={() => { setShowForm(false); setEditSupplier(null); load(); }}
        />
      )}
    </div>
  );
}
