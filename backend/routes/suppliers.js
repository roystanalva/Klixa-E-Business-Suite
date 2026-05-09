const express = require('express');
const { queryAll, queryOne, execute, saveDb } = require('../database');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

router.get('/', (req, res) => {
  const { search } = req.query;
  let sql = `SELECT * FROM suppliers WHERE 1=1`;
  const params = [];
  if (search) { sql += ` AND (name LIKE ? OR email LIKE ? OR contact_name LIKE ?)`; params.push(`%${search}%`, `%${search}%`, `%${search}%`); }
  sql += ` ORDER BY name`;
  res.json(queryAll(sql, params));
});

router.get('/:id', (req, res) => {
  const supplier = queryOne(`SELECT * FROM suppliers WHERE id = ?`, [req.params.id]);
  if (!supplier) return res.status(404).json({ error: 'Supplier not found' });
  supplier.items = queryAll(`SELECT id, item_code, name, category, unit_price, current_stock FROM items WHERE supplier_id = ?`, [req.params.id]);
  res.json(supplier);
});

router.post('/', (req, res) => {
  const { name, contact_name, email, phone, address, city, state, zip, country, payment_terms } = req.body;
  if (!name) return res.status(400).json({ error: 'name is required' });
  const id = uuidv4();
  execute(`INSERT INTO suppliers (id, name, contact_name, email, phone, address, city, state, zip, country, payment_terms) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, name, contact_name, email, phone, address, city, state, zip, country || 'US', payment_terms || 'Net 30']);
  saveDb();
  res.status(201).json(queryOne(`SELECT * FROM suppliers WHERE id = ?`, [id]));
});

router.put('/:id', (req, res) => {
  const existing = queryOne(`SELECT * FROM suppliers WHERE id = ?`, [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Supplier not found' });
  const { name, contact_name, email, phone, address, city, state, zip, country, payment_terms, status } = req.body;
  execute(`UPDATE suppliers SET name=?, contact_name=?, email=?, phone=?, address=?, city=?, state=?, zip=?, country=?, payment_terms=?, status=?, updated_at=datetime('now') WHERE id=?`,
    [name || existing.name,
     contact_name !== undefined ? contact_name : existing.contact_name,
     email !== undefined ? email : existing.email,
     phone !== undefined ? phone : existing.phone,
     address !== undefined ? address : existing.address,
     city !== undefined ? city : existing.city,
     state !== undefined ? state : existing.state,
     zip !== undefined ? zip : existing.zip,
     country || existing.country,
     payment_terms || existing.payment_terms,
     status || existing.status,
     req.params.id]);
  saveDb();
  res.json(queryOne(`SELECT * FROM suppliers WHERE id = ?`, [req.params.id]));
});

router.delete('/:id', (req, res) => {
  const existing = queryOne(`SELECT * FROM suppliers WHERE id = ?`, [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Supplier not found' });
  execute(`DELETE FROM suppliers WHERE id = ?`, [req.params.id]);
  saveDb();
  res.json({ message: 'Supplier deleted' });
});

module.exports = router;
