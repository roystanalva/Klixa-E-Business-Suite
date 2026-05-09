const express = require('express');
const { queryAll, queryOne, execute, saveDb } = require('../database');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

function generateNumber() {
  const seq = Math.floor(Math.random() * 9000) + 1000;
  return `QTE-${new Date().getFullYear()}-${seq}`;
}

router.get('/', (req, res) => {
  const { status, customer_id, search } = req.query;
  let sql = `SELECT q.*, c.name as customer_name FROM quotes q LEFT JOIN customers c ON q.customer_id = c.id WHERE 1=1`;
  const params = [];
  if (status) { sql += ` AND q.status = ?`; params.push(status); }
  if (customer_id) { sql += ` AND q.customer_id = ?`; params.push(customer_id); }
  if (search) { sql += ` AND (q.quote_number LIKE ? OR c.name LIKE ?)`; params.push(`%${search}%`, `%${search}%`); }
  sql += ` ORDER BY q.created_at DESC`;
  res.json(queryAll(sql, params));
});

router.get('/:id', (req, res) => {
  const q = queryOne(`SELECT q.*, c.name as customer_name FROM quotes q LEFT JOIN customers c ON q.customer_id = c.id WHERE q.id = ?`, [req.params.id]);
  if (!q) return res.status(404).json({ error: 'Quote not found' });
  q.lines = queryAll(`SELECT ql.*, i.item_code, i.name as item_name FROM quote_lines ql LEFT JOIN items i ON ql.item_id = i.id WHERE ql.quote_id = ? ORDER BY ql.line_number`, [req.params.id]);
  res.json(q);
});

router.post('/', (req, res) => {
  const { customer_id, valid_until, notes, lines } = req.body;
  if (!customer_id) return res.status(400).json({ error: 'customer_id required' });
  if (!lines || lines.length === 0) return res.status(400).json({ error: 'At least one line required' });
  let subtotal = 0;
  const qLines = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    const lineTotal = Math.round((parseFloat(l.unit_price) || 0) * (l.quantity || 1) * 100) / 100;
    subtotal += lineTotal;
    qLines.push({ id: uuidv4(), line_number: i + 1, item_id: l.item_id, quantity: l.quantity || 1, unit_price: parseFloat(l.unit_price) || 0, line_total: lineTotal });
  }
  subtotal = Math.round(subtotal * 100) / 100;
  const taxAmount = Math.round(subtotal * 0.08 * 100) / 100;
  const totalAmount = subtotal + taxAmount;
  const id = uuidv4(); const qn = generateNumber();
  execute(`INSERT INTO quotes (id, quote_number, customer_id, valid_until, status, subtotal, tax_amount, total_amount, notes) VALUES (?,?,?,?,'Draft',?,?,?,?)`,
    [id, qn, customer_id, valid_until || null, subtotal, taxAmount, totalAmount, notes]);
  for (const l of qLines) {
    execute(`INSERT INTO quote_lines (id, quote_id, line_number, item_id, quantity, unit_price, line_total) VALUES (?,?,?,?,?,?,?)`,
      [l.id, id, l.line_number, l.item_id, l.quantity, l.unit_price, l.line_total]);
  }
  saveDb();
  res.status(201).json(queryOne(`SELECT * FROM quotes WHERE id = ?`, [id]));
});

router.put('/:id/status', (req, res) => {
  const { status } = req.body;
  const valid = ['Draft', 'Sent', 'Accepted', 'Expired', 'Cancelled'];
  if (!valid.includes(status)) return res.status(400).json({ error: `Invalid status` });
  execute(`UPDATE quotes SET status=?, updated_at=datetime('now') WHERE id=?`, [status, req.params.id]);
  saveDb();
  res.json(queryOne(`SELECT * FROM quotes WHERE id = ?`, [req.params.id]));
});

router.delete('/:id', (req, res) => {
  const existing = queryOne(`SELECT * FROM quotes WHERE id = ?`, [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Quote not found' });
  execute(`DELETE FROM quotes WHERE id = ?`, [req.params.id]);
  saveDb();
  res.json({ message: 'Quote deleted' });
});

module.exports = router;
