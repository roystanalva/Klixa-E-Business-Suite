const express = require('express');
const { queryAll, queryOne, execute, saveDb } = require('../database');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

router.get('/', (req, res) => {
  const { category, status, search } = req.query;
  let sql = `SELECT i.*, s.name as supplier_name FROM items i LEFT JOIN suppliers s ON i.supplier_id = s.id WHERE 1=1`;
  const params = [];
  if (category) { sql += ` AND i.category = ?`; params.push(category); }
  if (status) { sql += ` AND i.status = ?`; params.push(status); }
  if (search) { sql += ` AND (i.name LIKE ? OR i.item_code LIKE ? OR i.description LIKE ?)`; params.push(`%${search}%`, `%${search}%`, `%${search}%`); }
  sql += ` ORDER BY i.name`;
  res.json(queryAll(sql, params));
});

router.get('/:id', (req, res) => {
  const item = queryOne(`SELECT i.*, s.name as supplier_name FROM items i LEFT JOIN suppliers s ON i.supplier_id = s.id WHERE i.id = ?`, [req.params.id]);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  res.json(item);
});

router.post('/', (req, res) => {
  const { item_code, name, description, category, unit_price, cost_price, uom, min_stock, max_stock, current_stock, reorder_point, supplier_id, location } = req.body;
  if (!item_code || !name || unit_price === undefined) {
    return res.status(400).json({ error: 'item_code, name, and unit_price are required' });
  }
  const id = uuidv4();
  execute(`INSERT INTO items (id, item_code, name, description, category, unit_price, cost_price, uom, min_stock, max_stock, current_stock, reorder_point, supplier_id, location) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, item_code, name, description, category, unit_price, cost_price || 0, uom || 'Each', min_stock || 0, max_stock || 1000, current_stock || 0, reorder_point || 10, supplier_id, location]);
  saveDb();
  const item = queryOne(`SELECT i.*, s.name as supplier_name FROM items i LEFT JOIN suppliers s ON i.supplier_id = s.id WHERE i.id = ?`, [id]);
  res.status(201).json(item);
});

router.put('/:id', (req, res) => {
  const existing = queryOne(`SELECT * FROM items WHERE id = ?`, [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Item not found' });
  const { item_code, name, description, category, unit_price, cost_price, uom, min_stock, max_stock, current_stock, reorder_point, supplier_id, location, status } = req.body;
  execute(`UPDATE items SET item_code=?, name=?, description=?, category=?, unit_price=?, cost_price=?, uom=?, min_stock=?, max_stock=?, current_stock=?, reorder_point=?, supplier_id=?, location=?, status=?, updated_at=datetime('now') WHERE id=?`,
    [
      item_code || existing.item_code,
      name || existing.name,
      description !== undefined ? description : existing.description,
      category || existing.category,
      unit_price !== undefined ? unit_price : existing.unit_price,
      cost_price !== undefined ? cost_price : existing.cost_price,
      uom || existing.uom,
      min_stock !== undefined ? min_stock : existing.min_stock,
      max_stock !== undefined ? max_stock : existing.max_stock,
      current_stock !== undefined ? current_stock : existing.current_stock,
      reorder_point !== undefined ? reorder_point : existing.reorder_point,
      supplier_id !== undefined ? supplier_id : existing.supplier_id,
      location !== undefined ? location : existing.location,
      status || existing.status,
      req.params.id
    ]);
  saveDb();
  res.json(queryOne(`SELECT i.*, s.name as supplier_name FROM items i LEFT JOIN suppliers s ON i.supplier_id = s.id WHERE i.id = ?`, [req.params.id]));
});

router.delete('/:id', (req, res) => {
  const existing = queryOne(`SELECT * FROM items WHERE id = ?`, [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Item not found' });
  execute(`DELETE FROM items WHERE id = ?`, [req.params.id]);
  saveDb();
  res.json({ message: 'Item deleted' });
});

router.get('/categories/list', (req, res) => {
  const rows = queryAll(`SELECT DISTINCT category FROM items WHERE category IS NOT NULL ORDER BY category`);
  res.json(rows.map(r => r.category));
});

module.exports = router;
