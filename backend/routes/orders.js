const express = require('express');
const { queryAll, queryOne, execute, saveDb } = require('../database');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

function generateOrderNumber() {
  const year = new Date().getFullYear();
  const seq = Math.floor(Math.random() * 9000) + 1000;
  return `ORD-${year}-${seq}`;
}

router.get('/', (req, res) => {
  const { status, customer_id, search } = req.query;
  let sql = `SELECT o.*, c.name as customer_name FROM orders o LEFT JOIN customers c ON o.customer_id = c.id WHERE 1=1`;
  const params = [];
  if (status) { sql += ` AND o.status = ?`; params.push(status); }
  if (customer_id) { sql += ` AND o.customer_id = ?`; params.push(customer_id); }
  if (search) { sql += ` AND (o.order_number LIKE ? OR c.name LIKE ?)`; params.push(`%${search}%`, `%${search}%`); }
  sql += ` ORDER BY o.created_at DESC`;
  res.json(queryAll(sql, params));
});

router.get('/:id', (req, res) => {
  const order = queryOne(`SELECT o.*, c.name as customer_name FROM orders o LEFT JOIN customers c ON o.customer_id = c.id WHERE o.id = ?`, [req.params.id]);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  order.lines = queryAll(`SELECT ol.*, i.item_code, i.name as item_name FROM order_lines ol LEFT JOIN items i ON ol.item_id = i.id WHERE ol.order_id = ? ORDER BY ol.line_number`, [req.params.id]);
  res.json(order);
});

router.post('/', (req, res) => {
  const { customer_id, required_date, shipping_method, notes, billing_address, shipping_address, lines } = req.body;
  if (!customer_id) return res.status(400).json({ error: 'customer_id is required' });
  if (!lines || lines.length === 0) return res.status(400).json({ error: 'At least one order line is required' });

  const customer = queryOne(`SELECT * FROM customers WHERE id = ?`, [customer_id]);
  if (!customer) return res.status(404).json({ error: 'Customer not found' });

  let subtotal = 0;
  const orderLines = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const item = queryOne(`SELECT * FROM items WHERE id = ?`, [line.item_id]);
    if (!item) return res.status(404).json({ error: `Item ${line.item_id} not found` });
    const unitPrice = line.unit_price || item.unit_price;
    const lineTotal = Math.round(unitPrice * line.quantity * 100) / 100;
    subtotal += lineTotal;
    orderLines.push({
      id: uuidv4(),
      line_number: i + 1,
      item_id: line.item_id,
      quantity: line.quantity,
      unit_price: unitPrice,
      line_total: lineTotal,
      quantity_shipped: 0,
      status: 'Pending'
    });
  }

  subtotal = Math.round(subtotal * 100) / 100;
  const taxAmount = Math.round(subtotal * 0.08 * 100) / 100;
  const totalAmount = subtotal + taxAmount;
  const orderId = uuidv4();
  const orderNumber = generateOrderNumber();

  execute(`INSERT INTO orders (id, order_number, customer_id, required_date, status, subtotal, tax_amount, total_amount, shipping_method, notes, billing_address, shipping_address) VALUES (?, ?, ?, ?, 'Draft', ?, ?, ?, ?, ?, ?, ?)`,
    [orderId, orderNumber, customer_id, required_date || null, subtotal, taxAmount, totalAmount, shipping_method || null, notes || null, billing_address || null, shipping_address || null]);

  for (const ol of orderLines) {
    execute(`INSERT INTO order_lines (id, order_id, line_number, item_id, quantity, unit_price, line_total, quantity_shipped, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [ol.id, orderId, ol.line_number, ol.item_id, ol.quantity, ol.unit_price, ol.line_total, ol.quantity_shipped, ol.status]);
  }

  saveDb();

  const order = queryOne(`SELECT o.*, c.name as customer_name FROM orders o LEFT JOIN customers c ON o.customer_id = c.id WHERE o.id = ?`, [orderId]);
  order.lines = orderLines;
  res.status(201).json(order);
});

router.put('/:id/status', (req, res) => {
  const { status } = req.body;
  const validStatuses = ['Draft', 'Submitted', 'Approved', 'Shipped', 'Delivered', 'Cancelled'];
  if (!validStatuses.includes(status)) return res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });

  const existing = queryOne(`SELECT * FROM orders WHERE id = ?`, [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Order not found' });

  execute(`UPDATE orders SET status=?, shipped_date=CASE WHEN ?='Shipped' AND shipped_date IS NULL THEN datetime('now') ELSE shipped_date END, updated_at=datetime('now') WHERE id=?`,
    [status, status, req.params.id]);

  if (status === 'Shipped') {
    const lines = queryAll(`SELECT * FROM order_lines WHERE order_id = ?`, [req.params.id]);
    for (const line of lines) {
      if (line.status !== 'Shipped') {
        execute(`UPDATE items SET current_stock = current_stock - ? WHERE id = ?`, [line.quantity, line.item_id]);
        execute(`UPDATE order_lines SET quantity_shipped = quantity, status = 'Shipped' WHERE id = ?`, [line.id]);
        execute(`INSERT INTO inventory_transactions (id, item_id, transaction_type, quantity, reference_type, reference_id) VALUES (?, ?, 'Ship', ?, 'Order', ?)`,
          [uuidv4(), line.item_id, -line.quantity, req.params.id]);
      }
    }
  }

  saveDb();

  const order = queryOne(`SELECT o.*, c.name as customer_name FROM orders o LEFT JOIN customers c ON o.customer_id = c.id WHERE o.id = ?`, [req.params.id]);
  order.lines = queryAll(`SELECT ol.*, i.item_code, i.name as item_name FROM order_lines ol LEFT JOIN items i ON ol.item_id = i.id WHERE ol.order_id = ? ORDER BY ol.line_number`, [req.params.id]);
  res.json(order);
});

router.put('/:id', (req, res) => {
  const existing = queryOne(`SELECT * FROM orders WHERE id = ?`, [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Order not found' });
  if (existing.status !== 'Draft') return res.status(400).json({ error: 'Only Draft orders can be edited' });

  const { required_date, shipping_method, notes, billing_address, shipping_address, lines } = req.body;

  if (lines) {
    let subtotal = 0;
    const newLines = [];
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const item = queryOne(`SELECT * FROM items WHERE id = ?`, [line.item_id]);
      if (!item) return res.status(404).json({ error: `Item ${line.item_id} not found` });
      const unitPrice = line.unit_price || item.unit_price;
      const lineTotal = Math.round(unitPrice * line.quantity * 100) / 100;
      subtotal += lineTotal;
      newLines.push({
        id: line.id || uuidv4(),
        line_number: i + 1,
        item_id: line.item_id,
        quantity: line.quantity,
        unit_price: unitPrice,
        line_total: lineTotal,
        quantity_shipped: 0,
        status: 'Pending'
      });
    }

    subtotal = Math.round(subtotal * 100) / 100;
    const taxAmount = Math.round(subtotal * 0.08 * 100) / 100;
    const totalAmount = subtotal + taxAmount;

    execute(`DELETE FROM order_lines WHERE order_id = ?`, [req.params.id]);
    for (const ol of newLines) {
      execute(`INSERT INTO order_lines (id, order_id, line_number, item_id, quantity, unit_price, line_total, quantity_shipped, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [ol.id, req.params.id, ol.line_number, ol.item_id, ol.quantity, ol.unit_price, ol.line_total, ol.quantity_shipped, ol.status]);
    }
    execute(`UPDATE orders SET subtotal=?, tax_amount=?, total_amount=?, required_date=?, shipping_method=?, notes=?, billing_address=?, shipping_address=?, updated_at=datetime('now') WHERE id=?`,
      [subtotal, taxAmount, totalAmount, required_date || existing.required_date, shipping_method || existing.shipping_method, notes !== undefined ? notes : existing.notes, billing_address || existing.billing_address, shipping_address || existing.shipping_address, req.params.id]);
  } else {
    execute(`UPDATE orders SET required_date=?, shipping_method=?, notes=?, billing_address=?, shipping_address=?, updated_at=datetime('now') WHERE id=?`,
      [required_date || existing.required_date, shipping_method || existing.shipping_method, notes !== undefined ? notes : existing.notes, billing_address || existing.billing_address, shipping_address || existing.shipping_address, req.params.id]);
  }

  saveDb();

  const order = queryOne(`SELECT o.*, c.name as customer_name FROM orders o LEFT JOIN customers c ON o.customer_id = c.id WHERE o.id = ?`, [req.params.id]);
  order.lines = queryAll(`SELECT ol.*, i.item_code, i.name as item_name FROM order_lines ol LEFT JOIN items i ON ol.item_id = i.id WHERE ol.order_id = ? ORDER BY ol.line_number`, [req.params.id]);
  res.json(order);
});

router.delete('/:id', (req, res) => {
  const existing = queryOne(`SELECT * FROM orders WHERE id = ?`, [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Order not found' });
  if (existing.status !== 'Draft') return res.status(400).json({ error: 'Only Draft orders can be deleted' });
  execute(`DELETE FROM orders WHERE id = ?`, [req.params.id]);
  saveDb();
  res.json({ message: 'Order deleted' });
});

module.exports = router;
