import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../api';

const STATUSES = ['Draft', 'Submitted', 'Approved', 'Shipped', 'Delivered', 'Cancelled'];

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getOrder(id).then(setOrder).catch(err => setError(err.message)).finally(() => setLoading(false));
  }, [id]);

  const handleStatusChange = async (newStatus) => {
    try {
      const updated = await api.updateOrderStatus(id, newStatus);
      setOrder(updated);
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="loading">Loading order...</div>;
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!order) return <div className="alert alert-error">Order not found</div>;

  const currentIdx = STATUSES.indexOf(order.status);

  return (
    <div>
      <div className="page-header">
        <h1>Order {order.order_number}</h1>
        <div className="actions">
          <button className="btn" onClick={() => navigate('/orders')}>Back to Orders</button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">Status</div>
          <div className="stat-value"><span className={`status-badge status-${order.status}`}>{order.status}</span></div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Customer</div>
          <div className="stat-value" style={{ fontSize: 20 }}>{order.customer_name}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Order Date</div>
          <div className="stat-value" style={{ fontSize: 20 }}>{new Date(order.created_at).toLocaleDateString()}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total</div>
          <div className="stat-value" style={{ color: 'var(--oracle-red)' }}>${(order.total_amount || 0).toFixed(2)}</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20, alignItems: 'center' }}>
        <span style={{ fontWeight: 600, fontSize: 13 }}>Update Status:</span>
        {STATUSES.map((s, idx) => (
          idx <= currentIdx + 1 || order.status === 'Shipped' || order.status === 'Delivered' || order.status === 'Cancelled' ? (
            <button
              key={s}
              className={`btn btn-sm ${s === order.status ? 'btn-primary' : ''}`}
              onClick={() => handleStatusChange(s)}
              disabled={s === order.status}
            >{s}</button>
          ) : null
        ))}
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">Order Details</div>
          <div className="card-body">
            <div className="form-row">
              <div className="form-group">
                <label>Order Number</label>
                <div>{order.order_number}</div>
              </div>
              <div className="form-group">
                <label>Required Date</label>
                <div>{order.required_date ? new Date(order.required_date).toLocaleDateString() : 'N/A'}</div>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Shipping Method</label>
                <div>{order.shipping_method || 'N/A'}</div>
              </div>
              <div className="form-group">
                <label>Tracking Number</label>
                <div>{order.tracking_number || 'N/A'}</div>
              </div>
            </div>
            <div className="form-group">
              <label>Shipping Address</label>
              <div>{order.shipping_address || 'N/A'}</div>
            </div>
            <div className="form-group">
              <label>Notes</label>
              <div>{order.notes || 'None'}</div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">Order Lines</div>
          <div className="card-body">
            <div className="table-container">
              <table>
                <thead>
                  <tr><th>#</th><th>Item</th><th>Qty</th><th>Price</th><th>Total</th><th>Shipped</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {order.lines?.map(line => (
                    <tr key={line.id}>
                      <td>{line.line_number}</td>
                      <td>{line.item_name} ({line.item_code})</td>
                      <td>{line.quantity}</td>
                      <td>${line.unit_price?.toFixed(2)}</td>
                      <td>${line.line_total?.toFixed(2)}</td>
                      <td>{line.quantity_shipped || 0}</td>
                      <td><span className={`status-badge status-${line.status}`}>{line.status}</span></td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'right', fontWeight: 600 }}>Subtotal:</td>
                    <td>${(order.subtotal || 0).toFixed(2)}</td>
                    <td colSpan={2}></td>
                  </tr>
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'right' }}>Tax (8%):</td>
                    <td>${(order.tax_amount || 0).toFixed(2)}</td>
                    <td colSpan={2}></td>
                  </tr>
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'right', fontWeight: 700, fontSize: 16 }}>Total:</td>
                    <td style={{ fontWeight: 700, fontSize: 16, color: 'var(--oracle-red)' }}>${(order.total_amount || 0).toFixed(2)}</td>
                    <td colSpan={2}></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
