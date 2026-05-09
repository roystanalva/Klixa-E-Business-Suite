import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getDashboard().then(setData).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading dashboard...</div>;
  if (!data) return <div className="alert alert-error">Failed to load dashboard</div>;

  return (
    <div>
      <div className="page-header">
        <h1>Oracle EBS Dashboard</h1>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">Orders</div>
          <div className="stat-value">{data.totalOrders}</div>
          <div className="stat-sub">{data.recentOrders?.[0]?.status || 'No recent activity'}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Revenue</div>
          <div className="stat-value">${(data.totalRevenue || 0).toLocaleString()}</div>
          <div className="stat-sub">Shipped & Delivered</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Inventory</div>
          <div className="stat-value">{data.totalItems}</div>
          <div className="stat-sub" style={{color: data.lowStockItems > 0 ? 'var(--oracle-danger)' : 'var(--oracle-success)'}}>
            {data.lowStockItems} low stock alerts
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Stock Value</div>
          <div className="stat-value">${(data.totalStockValue || 0).toLocaleString()}</div>
          <div className="stat-sub">{data.totalPOs} POs, {data.totalQuotes} Quotes</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Employees</div>
          <div className="stat-value">{data.totalEmployees || 0}</div>
          <div className="stat-sub">Active staff</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Outstanding</div>
          <div className="stat-value">${((data.pendingAP || 0) + (data.pendingAR || 0)).toLocaleString()}</div>
          <div className="stat-sub">AP: ${(data.pendingAP || 0).toLocaleString()} | AR: ${(data.pendingAR || 0).toLocaleString()}</div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            Recent Orders
            <Link to="/orders" className="btn btn-sm">View All</Link>
          </div>
          <div className="card-body">
            {data.recentOrders?.length === 0 ? <div className="loading">No orders yet</div> : (
              <div className="table-container">
                <table>
                  <thead><tr><th>Order #</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
                  <tbody>{data.recentOrders?.map(order => (
                    <tr key={order.id}>
                      <td><Link to={`/orders/${order.id}`}>{order.order_number}</Link></td>
                      <td>{order.customer_name}</td>
                      <td>{new Date(order.created_at).toLocaleDateString()}</td>
                      <td>${(order.total_amount || 0).toFixed(2)}</td>
                      <td><span className={`status-badge status-${order.status}`}>{order.status}</span></td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">Low Stock Alerts</div>
          <div className="card-body">
            {data.lowStockDetails?.length === 0 ? <div className="loading">All items well-stocked</div> : (
              <div className="table-container">
                <table>
                  <thead><tr><th>Item</th><th>Stock</th><th>Reorder</th></tr></thead>
                  <tbody>{data.lowStockDetails?.map(item => (
                    <tr key={item.id}>
                      <td>{item.name}</td>
                      <td style={{color:'var(--oracle-danger)',fontWeight:700}}>{item.current_stock}</td>
                      <td>{item.reorder_point}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
