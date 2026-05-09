import { useState, useEffect } from 'react';
import { api } from '../../api';

export default function Reports() {
  const [payments, setPayments] = useState(null);
  const [valuation, setValuation] = useState(null);
  const [sales, setSales] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getPaymentsSummary(), api.getInventoryValuation(), api.getSalesReport()]).then(([p, v, s]) => {
      setPayments(p); setValuation(v); setSales(s);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading reports...</div>;

  return (
    <div>
      <div className="page-header"><h1>Financial Reports</h1></div>

      <div className="stat-grid">
        <div className="stat-card"><div className="stat-label">AP Outstanding</div><div className="stat-value" style={{color:'var(--oracle-danger)'}}>${(payments?.totalAP||0).toLocaleString()}</div></div>
        <div className="stat-card"><div className="stat-label">AR Outstanding</div><div className="stat-value" style={{color:'var(--oracle-danger)'}}>${(payments?.totalAR||0).toLocaleString()}</div></div>
        <div className="stat-card"><div className="stat-label">Total Paid</div><div className="stat-value" style={{color:'var(--oracle-success)'}}>${(payments?.totalPayments||0).toLocaleString()}</div></div>
        <div className="stat-card"><div className="stat-label">Inventory Value</div><div className="stat-value">${(valuation?.total||0).toLocaleString()}</div></div>
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">AP Aging</div>
          <div className="card-body">
            <table><thead><tr><th>Bucket</th><th>Count</th><th>Amount</th></tr></thead>
              <tbody>{(payments?.agingAP||[]).map(a => <tr key={a.bucket}><td>{a.bucket}</td><td>{a.count}</td><td>${(a.amount||0).toFixed(2)}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
        <div className="card">
          <div className="card-header">AR Aging</div>
          <div className="card-body">
            <table><thead><tr><th>Bucket</th><th>Count</th><th>Amount</th></tr></thead>
              <tbody>{(payments?.agingAR||[]).map(a => <tr key={a.bucket}><td>{a.bucket}</td><td>{a.count}</td><td>${(a.amount||0).toFixed(2)}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      </div>

      <div style={{marginTop:16,display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        <div className="card">
          <div className="card-header">Inventory by Category</div>
          <div className="card-body">
            <table><thead><tr><th>Category</th><th>Items</th><th>Total Qty</th><th>Value</th></tr></thead>
              <tbody>{(valuation?.categories||[]).map(c => <tr key={c.category}><td><strong>{c.category}</strong></td><td>{c.items}</td><td>{c.total_qty}</td><td>${(c.total_value||0).toFixed(2)}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
        <div className="card">
          <div className="card-header">Top Customers</div>
          <div className="card-body">
            <table><thead><tr><th>Customer</th><th>Orders</th><th>Total</th></tr></thead>
              <tbody>{(sales?.topCustomers||[]).map(c => <tr key={c.name}><td>{c.name}</td><td>{c.orders}</td><td>${(c.total||0).toFixed(2)}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      </div>

      <div style={{marginTop:16}} className="card">
        <div className="card-header">Monthly Sales</div>
        <div className="card-body">
          <table><thead><tr><th>Month</th><th>Orders</th><th>Revenue</th></tr></thead>
            <tbody>{(sales?.monthly||[]).map(m => <tr key={m.month}><td><strong>{m.month}</strong></td><td>{m.orders}</td><td>${(m.revenue||0).toFixed(2)}</td></tr>)}</tbody>
          </table>
        </div>
      </div>

      <div style={{marginTop:16}} className="card">
        <div className="card-header">Top Selling Items</div>
        <div className="card-body">
          <table><thead><tr><th>Item</th><th>Code</th><th>Qty Sold</th><th>Revenue</th></tr></thead>
            <tbody>{(sales?.topItems||[]).map(it => <tr key={it.item_code}><td>{it.name}</td><td>{it.item_code}</td><td>{it.qty}</td><td>${(it.total||0).toFixed(2)}</td></tr>)}</tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
