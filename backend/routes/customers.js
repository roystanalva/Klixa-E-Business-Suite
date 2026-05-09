const express = require('express');
const { queryAll, queryOne, execute, saveDb } = require('../database');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

router.get('/', (req, res) => {
  const { search } = req.query;
  let sql = `SELECT * FROM customers WHERE 1=1`;
  const params = [];
  if (search) { sql += ` AND (name LIKE ? OR email LIKE ? OR phone LIKE ?)`; params.push(`%${search}%`, `%${search}%`, `%${search}%`); }
  sql += ` ORDER BY name`;
  res.json(queryAll(sql, params));
});

router.get('/:id', (req, res) => {
  const customer = queryOne(`SELECT * FROM customers WHERE id = ?`, [req.params.id]);
  if (!customer) return res.status(404).json({ error: 'Customer not found' });
  customer.recent_orders = queryAll(`SELECT id, order_number, order_date, status, total_amount FROM orders WHERE customer_id = ? ORDER BY created_at DESC LIMIT 20`, [req.params.id]);
  res.json(customer);
});

router.post('/', (req, res) => {
  const { name, email, phone, address, city, state, zip, country, credit_limit } = req.body;
  if (!name) return res.status(400).json({ error: 'name is required' });
  const id = uuidv4();
  execute(`INSERT INTO customers (id, name, email, phone, address, city, state, zip, country, credit_limit) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, name, email, phone, address, city, state, zip, country || 'US', credit_limit || 10000]);
  saveDb();
  res.status(201).json(queryOne(`SELECT * FROM customers WHERE id = ?`, [id]));
});

router.put('/:id', (req, res) => {
  const existing = queryOne(`SELECT * FROM customers WHERE id = ?`, [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Customer not found' });
  const { name, email, phone, address, city, state, zip, country, credit_limit, status } = req.body;
  execute(`UPDATE customers SET name=?, email=?, phone=?, address=?, city=?, state=?, zip=?, country=?, credit_limit=?, status=?, updated_at=datetime('now') WHERE id=?`,
    [name || existing.name,
     email !== undefined ? email : existing.email,
     phone !== undefined ? phone : existing.phone,
     address !== undefined ? address : existing.address,
     city !== undefined ? city : existing.city,
     state !== undefined ? state : existing.state,
     zip !== undefined ? zip : existing.zip,
     country || existing.country,
     credit_limit !== undefined ? credit_limit : existing.credit_limit,
     status || existing.status,
     req.params.id]);
  saveDb();
  res.json(queryOne(`SELECT * FROM customers WHERE id = ?`, [req.params.id]));
});

router.delete('/:id', (req, res) => {
  const existing = queryOne(`SELECT * FROM customers WHERE id = ?`, [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Customer not found' });
  execute(`DELETE FROM customers WHERE id = ?`, [req.params.id]);
  saveDb();
  res.json({ message: 'Customer deleted' });
});

module.exports = router;
