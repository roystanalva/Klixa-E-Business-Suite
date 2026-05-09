const express = require('express');
const { queryAll, queryOne, execute, saveDb } = require('../database');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

function generateNumber(prefix) {
  const year = new Date().getFullYear();
  const seq = Math.floor(Math.random() * 9000) + 1000;
  return `${prefix}-${year}-${seq}`;
}

router.get('/', (req, res) => {
  const { status, supplier_id, search } = req.query;
  let sql = `SELECT ai.*, s.name as supplier_name FROM ap_invoices ai LEFT JOIN suppliers s ON ai.supplier_id = s.id WHERE 1=1`;
  const params = [];
  if (status) { sql += ` AND ai.status = ?`; params.push(status); }
  if (supplier_id) { sql += ` AND ai.supplier_id = ?`; params.push(supplier_id); }
  if (search) { sql += ` AND (ai.invoice_number LIKE ? OR s.name LIKE ? OR ai.description LIKE ?)`; params.push(`%${search}%`, `%${search}%`, `%${search}%`); }
  sql += ` ORDER BY ai.invoice_date DESC`;
  res.json(queryAll(sql, params));
});

router.get('/:id', (req, res) => {
  const inv = queryOne(`SELECT ai.*, s.name as supplier_name FROM ap_invoices ai LEFT JOIN suppliers s ON ai.supplier_id = s.id WHERE ai.id = ?`, [req.params.id]);
  if (!inv) return res.status(404).json({ error: 'AP Invoice not found' });
  inv.lines = queryAll(`SELECT * FROM ap_invoice_lines WHERE ap_invoice_id = ? ORDER BY line_number`, [req.params.id]);
  res.json(inv);
});

router.post('/', (req, res) => {
  const { supplier_id, invoice_date, due_date, description, lines } = req.body;
  if (!supplier_id || !invoice_date) return res.status(400).json({ error: 'supplier_id and invoice_date required' });
  if (!lines || lines.length === 0) return res.status(400).json({ error: 'At least one line required' });
  let subtotal = 0;
  const invLines = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    const lineTotal = Math.round((parseFloat(l.unit_price) || 0) * (l.quantity || 1) * 100) / 100;
    subtotal += lineTotal;
    invLines.push({ id: uuidv4(), line_number: i + 1, item_id: l.item_id || null, description: l.description, quantity: l.quantity || 1, unit_price: parseFloat(l.unit_price) || 0, line_total: lineTotal });
  }
  subtotal = Math.round(subtotal * 100) / 100;
  const taxAmount = Math.round(subtotal * 0.08 * 100) / 100;
  const totalAmount = subtotal + taxAmount;
  const id = uuidv4(); const invNum = generateNumber('AP');
  execute(`INSERT INTO ap_invoices (id, invoice_number, supplier_id, invoice_date, due_date, description, subtotal, tax_amount, total_amount, status) VALUES (?,?,?,?,?,?,?,?,?,'Pending')`,
    [id, invNum, supplier_id, invoice_date, due_date, description, subtotal, taxAmount, totalAmount]);
  for (const l of invLines) {
    execute(`INSERT INTO ap_invoice_lines (id, ap_invoice_id, line_number, item_id, description, quantity, unit_price, line_total) VALUES (?,?,?,?,?,?,?,?)`,
      [l.id, id, l.line_number, l.item_id, l.description, l.quantity, l.unit_price, l.line_total]);
  }
  saveDb();
  res.status(201).json(queryOne(`SELECT * FROM ap_invoices WHERE id = ?`, [id]));
});

router.put('/:id/pay', (req, res) => {
  const { amount } = req.body;
  const inv = queryOne(`SELECT * FROM ap_invoices WHERE id = ?`, [req.params.id]);
  if (!inv) return res.status(404).json({ error: 'Invoice not found' });
  const paidAmount = Math.round((parseFloat(inv.paid_amount || 0) + parseFloat(amount || 0)) * 100) / 100;
  const status = paidAmount >= inv.total_amount ? 'Paid' : 'Partial';
  execute(`UPDATE ap_invoices SET paid_amount=?, status=?, updated_at=datetime('now') WHERE id=?`, [paidAmount, status, req.params.id]);
  saveDb();
  if (amount > 0) {
    execute(`INSERT INTO payments (id, payment_number, payment_type, reference_type, reference_id, amount, payment_date) VALUES (?,?,?,?,?,?,datetime('now'))`,
      [uuidv4(), generateNumber('PAY'), 'AP Payment', 'AP Invoice', req.params.id, parseFloat(amount)]);
  }
  saveDb();
  res.json(queryOne(`SELECT * FROM ap_invoices WHERE id = ?`, [req.params.id]));
});

router.put('/:id/status', (req, res) => {
  const { status } = req.body;
  execute(`UPDATE ap_invoices SET status=?, updated_at=datetime('now') WHERE id=?`, [status, req.params.id]);
  saveDb();
  res.json(queryOne(`SELECT * FROM ap_invoices WHERE id = ?`, [req.params.id]));
});

router.delete('/:id', (req, res) => {
  const existing = queryOne(`SELECT * FROM ap_invoices WHERE id = ?`, [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Invoice not found' });
  execute(`DELETE FROM ap_invoices WHERE id = ?`, [req.params.id]);
  saveDb();
  res.json({ message: 'AP Invoice deleted' });
});

module.exports = router;
