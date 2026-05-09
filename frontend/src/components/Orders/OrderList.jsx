import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import OrderForm from './OrderForm';

export default function OrderList() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showForm, setShowForm] = useState(false);

  const loadOrders = () => {
    setLoading(true);
    api.getOrders({ search, status: statusFilter || undefined }).then(setOrders)
      .catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { loadOrders(); }, [search, statusFilter]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this order?')) return;
    await api.deleteOrder(id);
    loadOrders();
  };

  return (
    <div>
      <div className="page-header">
        <h1>Orders</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ New Order</button>
      </div>

      <div className="search-bar">
        <input className="form-control" placeholder="Search orders..." value={search} onChange={e => setSearch(e.target.value)} />
        <select className="form-control" style={{ maxWidth: 160 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          {['Draft','Submitted','Approved','Shipped','Delivered','Cancelled'].map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {loading ? <div className="loading">Loading...</div> : (
        <div className="card">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order.id}>
                    <td><Link to={`/orders/${order.id}`}><strong>{order.order_number}</strong></Link></td>
                    <td>{order.customer_name}</td>
                    <td>{new Date(order.created_at).toLocaleDateString()}</td>
                    <td>${(order.total_amount || 0).toFixed(2)}</td>
                    <td><span className={`status-badge status-${order.status}`}>{order.status}</span></td>
                    <td className="actions">
                      <Link to={`/orders/${order.id}`} className="btn btn-sm">View</Link>
                      {order.status === 'Draft' && (
                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(order.id)}>Delete</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showForm && <OrderForm onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); loadOrders(); }} />}
    </div>
  );
}
