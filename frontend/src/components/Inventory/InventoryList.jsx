import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import ItemForm from './ItemForm';

export default function InventoryList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);

  const loadItems = () => {
    setLoading(true);
    api.getItems({ search }).then(setItems).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { loadItems(); }, [search]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this item?')) return;
    await api.deleteItem(id);
    loadItems();
  };

  return (
    <div>
      <div className="page-header">
        <h1>Inventory</h1>
        <button className="btn btn-primary" onClick={() => { setEditItem(null); setShowForm(true); }}>+ New Item</button>
      </div>

      <div className="search-bar">
        <input className="form-control" placeholder="Search items..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {loading ? <div className="loading">Loading...</div> : (
        <div className="card">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Item Code</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item.id}>
                    <td><strong>{item.item_code}</strong></td>
                    <td>{item.name}</td>
                    <td>{item.category}</td>
                    <td>${item.unit_price?.toFixed(2)}</td>
                    <td style={{ fontWeight: item.current_stock <= item.reorder_point ? 700 : 400, color: item.current_stock <= item.reorder_point ? 'var(--oracle-danger)' : 'inherit' }}>
                      {item.current_stock}
                    </td>
                    <td>{item.location}</td>
                    <td><span className={`status-badge status-${item.status}`}>{item.status}</span></td>
                    <td className="actions">
                      <button className="btn btn-sm" onClick={() => { setEditItem(item); setShowForm(true); }}>Edit</button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(item.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showForm && (
        <ItemForm
          item={editItem}
          onClose={() => { setShowForm(false); setEditItem(null); }}
          onSaved={() => { setShowForm(false); setEditItem(null); loadItems(); }}
        />
      )}
    </div>
  );
}
