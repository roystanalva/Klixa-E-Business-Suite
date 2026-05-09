const express = require('express');
const { queryAll, queryOne, execute, saveDb } = require('../database');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

function generatePONumber() {
  const year = new Date().getFullYear();
  const seq = Math.floor(Math.random() * 9000) + 1000;
  return `PO-${year}-${seq}`;
}

router.get('/', (req, res) => {
  const { status, supplier_id, search } = req.query;
  let sql = `SELECT po.*, s.name as supplier_name FROM purchase_orders po LEFT JOIN suppliers s ON po.supplier_id = s.id WHERE 1=1`;
  const params = [];
  if (status) { sql += ` AND po.status = ?`; params.push(status); }
  if (supplier_id) { sql += ` AND po.supplier_id = ?`; params.push(supplier_id); }
  if (search) { sql += ` AND (po.po_number LIKE ? OR s.name LIKE ?)`; params.push(`%${search}%`, `%${search}%`); }
  sql += ` ORDER BY po.created_at DESC`;
  res.json(queryAll(sql, params));
});

router.get('/:id', (req, res) => {
  const po = queryOne(`SELECT po.*, s.name as supplier_name FROM purchase_orders po LEFT JOIN suppliers s ON po.supplier_id = s.id WHERE po.id = ?`, [req.params.id]);
  if (!po) return res.status(404).json({ error: 'Purchase Order not found' });
  po.lines = queryAll(`SELECT pol.*, i.item_code, i.name as item_name FROM purchase_order_lines pol LEFT JOIN items i ON pol.item_id = i.id WHERE pol.po_id = ? ORDER BY pol.line_number`, [req.params.id]);
  res.json(po);
});

router.post('/', (req, res) => {
  const { supplier_id, expected_date, notes, shipping_address, lines } = req.body;
  if (!supplier_id) return res.status(400).json({ error: 'supplier_id required' });
  if (!lines || lines.length === 0) return res.status(400).json({ error: 'At least one line required' });
  let subtotal = 0;
  const poLines = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    const lineTotal = Math.round((parseFloat(l.unit_price) || 0) * (l.quantity || 1) * 100) / 100;
    subtotal += lineTotal;
    poLines.push({ id: uuidv4(), line_number: i + 1, item_id: l.item_id, quantity: l.quantity || 1, unit_price: parseFloat(l.unit_price) || 0, line_total: lineTotal });
  }
  subtotal = Math.round(subtotal * 100) / 100;
  const taxAmount = Math.round(subtotal * 0.08 * 100) / 100;
  const totalAmount = subtotal + taxAmount;
  const id = uuidv4(); const poNum = generatePONumber();
  execute(`INSERT INTO purchase_orders (id, po_number, supplier_id, expected_date, status, subtotal, tax_amount, total_amount, notes, shipping_address) VALUES (?,?,?,?,'Draft',?,?,?,?,?)`,
    [id, poNum, supplier_id, expected_date || null, subtotal, taxAmount, totalAmount, notes, shipping_address]);
  for (const l of poLines) {
    execute(`INSERT INTO purchase_order_lines (id, po_id, line_number, item_id, quantity, unit_price, line_total) VALUES (?,?,?,?,?,?,?)`,
      [l.id, id, l.line_number, l.item_id, l.quantity, l.unit_price, l.line_total]);
  }
  saveDb();
  res.status(201).json(queryOne(`SELECT * FROM purchase_orders WHERE id = ?`, [id]));
});

router.put('/:id/status', (req, res) => {
  const { status } = req.body;
  const valid = ['Draft', 'Submitted', 'Approved', 'Received', 'Cancelled'];
  if (!valid.includes(status)) return res.status(400).json({ error: `Invalid status. Use: ${valid.join(', ')}` });
  const existing = queryOne(`SELECT * FROM purchase_orders WHERE id = ?`, [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'PO not found' });
  execute(`UPDATE purchase_orders SET status=?, updated_at=datetime('now') WHERE id=?`, [status, req.params.id]);

  if (status === 'Received') {
    const lines = queryAll(`SELECT * FROM purchase_order_lines WHERE po_id = ?`, [req.params.id]);
    for (const l of lines) {
      const toReceive = l.quantity - (l.quantity_received || 0);
      if (toReceive > 0) {
        execute(`UPDATE purchase_order_lines SET quantity_received = quantity, status = 'Received' WHERE id = ?`, [l.id]);
        execute(`UPDATE items SET current_stock = current_stock + ? WHERE id = ?`, [toReceive, l.item_id]);
        execute(`INSERT INTO inventory_transactions (id, item_id, transaction_type, quantity, reference_type, reference_id) VALUES (?,?,'PO Receipt',?,'Purchase Order',?)`,
          [uuidv4(), l.item_id, toReceive, req.params.id]);
      }
    }
  }
  saveDb();
  res.json(queryOne(`SELECT * FROM purchase_orders WHERE id = ?`, [req.params.id]));
});

router.put('/:id', (req, res) => {
  const existing = queryOne(`SELECT * FROM purchase_orders WHERE id = ?`, [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'PO not found' });
  const { expected_date, notes, shipping_address } = req.body;
  execute(`UPDATE purchase_orders SET expected_date=?, notes=?, shipping_address=?, updated_at=datetime('now') WHERE id=?`,
    [expected_date || existing.expected_date, notes !== undefined ? notes : existing.notes, shipping_address || existing.shipping_address, req.params.id]);
  saveDb();
  res.json(queryOne(`SELECT * FROM purchase_orders WHERE id = ?`, [req.params.id]));
});

router.delete('/:id', (req, res) => {
  const existing = queryOne(`SELECT * FROM purchase_orders WHERE id = ?`, [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'PO not found' });
  execute(`DELETE FROM purchase_orders WHERE id = ?`, [req.params.id]);
  saveDb();
  res.json({ message: 'Purchase Order deleted' });
});

module.exports = router;
