const express = require('express');
const { queryAll, queryOne } = require('../database');
const router = express.Router();

router.get('/', (req, res) => {
  const totalItems = queryOne(`SELECT COUNT(*) as count FROM items WHERE status = 'Active'`).count;
  const lowStockItems = queryOne(`SELECT COUNT(*) as count FROM items WHERE status = 'Active' AND current_stock <= reorder_point`).count;
  const totalCustomers = queryOne(`SELECT COUNT(*) as count FROM customers WHERE status = 'Active'`).count;
  const totalOrders = queryOne(`SELECT COUNT(*) as count FROM orders`).count;
  const totalEmployees = queryOne(`SELECT COUNT(*) as count FROM employees WHERE status = 'Active'`).count;
  const totalPOs = queryOne(`SELECT COUNT(*) as count FROM purchase_orders`).count;
  const totalQuotes = queryOne(`SELECT COUNT(*) as count FROM quotes`).count;

  const ordersByStatus = queryAll(`SELECT status, COUNT(*) as count FROM orders GROUP BY status`);
  const recentOrders = queryAll(`SELECT o.*, c.name as customer_name FROM orders o LEFT JOIN customers c ON o.customer_id = c.id ORDER BY o.created_at DESC LIMIT 5`);
  const lowStockDetails = queryAll(`SELECT i.*, s.name as supplier_name FROM items i LEFT JOIN suppliers s ON i.supplier_id = s.id WHERE i.status = 'Active' AND i.current_stock <= i.reorder_point ORDER BY i.current_stock ASC LIMIT 5`);

  const totalStockValue = queryOne(`SELECT SUM(current_stock * cost_price) as value FROM items WHERE status = 'Active'`).value || 0;
  const totalRevenue = queryOne(`SELECT SUM(total_amount) as total FROM orders WHERE status IN ('Shipped', 'Delivered')`).total || 0;
  const pendingAP = queryOne(`SELECT COALESCE(SUM(total_amount - paid_amount), 0) as total FROM ap_invoices WHERE status IN ('Pending','Partial')`).total;
  const pendingAR = queryOne(`SELECT COALESCE(SUM(total_amount - paid_amount), 0) as total FROM ar_invoices WHERE status IN ('Pending','Partial')`).total;
  const openPOs = queryOne(`SELECT COUNT(*) as count FROM purchase_orders WHERE status NOT IN ('Received','Cancelled')`).count;

  res.json({
    totalItems, lowStockItems, totalCustomers, totalOrders, totalEmployees, totalPOs, totalQuotes,
    ordersByStatus, recentOrders, lowStockDetails,
    totalStockValue, totalRevenue, pendingAP, pendingAR, openPOs
  });
});

module.exports = router;
