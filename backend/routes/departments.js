const express = require('express');
const { queryAll, queryOne, execute, saveDb } = require('../database');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

router.get('/', (req, res) => {
  const { search } = req.query;
  let sql = `SELECT * FROM departments WHERE 1=1`;
  const params = [];
  if (search) { sql += ` AND (code LIKE ? OR name LIKE ?)`; params.push(`%${search}%`, `%${search}%`); }
  sql += ` ORDER BY name`;
  res.json(queryAll(sql, params));
});

router.get('/:id', (req, res) => {
  const dept = queryOne(`SELECT * FROM departments WHERE id = ?`, [req.params.id]);
  if (!dept) return res.status(404).json({ error: 'Department not found' });
  dept.employees = queryAll(`SELECT id, employee_number, first_name, last_name, job_title FROM employees WHERE department_id = ?`, [req.params.id]);
  res.json(dept);
});

router.post('/', (req, res) => {
  const { code, name, description, manager_id } = req.body;
  if (!code || !name) return res.status(400).json({ error: 'code and name required' });
  const id = uuidv4();
  execute(`INSERT INTO departments (id, code, name, description, manager_id) VALUES (?,?,?,?,?)`, [id, code, name, description, manager_id]);
  saveDb();
  res.status(201).json(queryOne(`SELECT * FROM departments WHERE id = ?`, [id]));
});

router.put('/:id', (req, res) => {
  const existing = queryOne(`SELECT * FROM departments WHERE id = ?`, [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Department not found' });
  const { code, name, description, manager_id, status } = req.body;
  execute(`UPDATE departments SET code=?, name=?, description=?, manager_id=?, status=?, updated_at=datetime('now') WHERE id=?`,
    [code || existing.code, name || existing.name, description !== undefined ? description : existing.description,
     manager_id !== undefined ? manager_id : existing.manager_id, status || existing.status, req.params.id]);
  saveDb();
  res.json(queryOne(`SELECT * FROM departments WHERE id = ?`, [req.params.id]));
});

router.delete('/:id', (req, res) => {
  const existing = queryOne(`SELECT * FROM departments WHERE id = ?`, [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Department not found' });
  execute(`DELETE FROM departments WHERE id = ?`, [req.params.id]);
  saveDb();
  res.json({ message: 'Department deleted' });
});

module.exports = router;
