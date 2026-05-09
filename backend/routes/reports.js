const express = require('express');
const { queryAll, queryOne } = require('../database');
const router = express.Router();

router.get('/', (req, res) => {
  const { type } = req.query;
  let sql = `SELECT * FROM payments WHERE 1=1`;
  const params = [];
  if (type) { sql += ` AND payment_type = ?`; params.push(type); }
  sql += ` ORDER BY payment_date DESC LIMIT 50`;
  res.json(queryAll(sql, params));
});

router.get('/summary', (req, res) => {
  const totalAP = queryOne(`SELECT COALESCE(SUM(total_amount - paid_amount), 0) as total FROM ap_invoices WHERE status IN ('Pending','Partial')`).total;
  const totalAR = queryOne(`SELECT COALESCE(SUM(total_amount - paid_amount), 0) as total FROM ar_invoices WHERE status IN ('Pending','Partial')`).total;
  const totalPayments = queryOne(`SELECT COALESCE(SUM(amount), 0) as total FROM payments`).total;
  const agingAP = queryAll(`SELECT CASE WHEN julianday('now') - julianday(due_date) > 90 THEN '90+'
    WHEN julianday('now') - julianday(due_date) > 60 THEN '61-90'
    WHEN julianday('now') - julianday(due_date) > 30 THEN '31-60'
    WHEN julianday('now') - julianday(due_date) > 0 THEN '1-30'
    ELSE 'Current' END as bucket, COUNT(*) as count, COALESCE(SUM(total_amount - paid_amount), 0) as amount
    FROM ap_invoices WHERE status IN ('Pending','Partial') GROUP BY bucket ORDER BY bucket`);
  const agingAR = queryAll(`SELECT CASE WHEN julianday('now') - julianday(due_date) > 90 THEN '90+'
    WHEN julianday('now') - julianday(due_date) > 60 THEN '61-90'
    WHEN julianday('now') - julianday(due_date) > 30 THEN '31-60'
    WHEN julianday('now') - julianday(due_date) > 0 THEN '1-30'
    ELSE 'Current' END as bucket, COUNT(*) as count, COALESCE(SUM(total_amount - paid_amount), 0) as amount
    FROM ar_invoices WHERE status IN ('Pending','Partial') GROUP BY bucket ORDER BY bucket`);
  res.json({ totalAP, totalAR, totalPayments, agingAP, agingAR });
});

router.get('/inventory-valuation', (req, res) => {
  const data = queryAll(`SELECT category, COUNT(*) as items, SUM(current_stock) as total_qty, SUM(current_stock * cost_price) as total_value FROM items WHERE status = 'Active' GROUP BY category ORDER BY category`);
  const total = queryOne(`SELECT SUM(current_stock * cost_price) as total FROM items WHERE status = 'Active'`).total || 0;
  res.json({ categories: data, total });
});

router.get('/sales', (req, res) => {
  const monthly = queryAll(`SELECT strftime('%Y-%m', created_at) as month, COUNT(*) as orders, SUM(total_amount) as revenue FROM orders WHERE status IN ('Shipped','Delivered') GROUP BY month ORDER BY month DESC LIMIT 12`);
  const topCustomers = queryAll(`SELECT c.name, COUNT(*) as orders, SUM(o.total_amount) as total FROM orders o JOIN customers c ON o.customer_id = c.id WHERE o.status IN ('Shipped','Delivered') GROUP BY o.customer_id ORDER BY total DESC LIMIT 5`);
  const topItems = queryAll(`SELECT i.name, i.item_code, SUM(ol.quantity) as qty, SUM(ol.line_total) as total FROM order_lines ol JOIN items i ON ol.item_id = i.id JOIN orders o ON ol.order_id = o.id WHERE o.status IN ('Shipped','Delivered') GROUP BY ol.item_id ORDER BY total DESC LIMIT 5`);
  res.json({ monthly, topCustomers, topItems });
});

module.exports = router;
