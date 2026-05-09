const express = require('express');
const { queryAll, queryOne, execute, saveDb } = require('../database');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

router.get('/', (req, res) => {
  const { department_id, status, search } = req.query;
  let sql = `SELECT e.*, d.name as department_name FROM employees e LEFT JOIN departments d ON e.department_id = d.id WHERE 1=1`;
  const params = [];
  if (department_id) { sql += ` AND e.department_id = ?`; params.push(department_id); }
  if (status) { sql += ` AND e.status = ?`; params.push(status); }
  if (search) { sql += ` AND (e.first_name LIKE ? OR e.last_name LIKE ? OR e.employee_number LIKE ? OR e.email LIKE ?)`; params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`); }
  sql += ` ORDER BY e.last_name, e.first_name`;
  res.json(queryAll(sql, params));
});

router.get('/:id', (req, res) => {
  const emp = queryOne(`SELECT e.*, d.name as department_name FROM employees e LEFT JOIN departments d ON e.department_id = d.id WHERE e.id = ?`, [req.params.id]);
  if (!emp) return res.status(404).json({ error: 'Employee not found' });
  res.json(emp);
});

router.post('/', (req, res) => {
  const { employee_number, first_name, last_name, email, phone, department_id, job_title, salary, hire_date, address, city, state, zip } = req.body;
  if (!employee_number || !first_name || !last_name) return res.status(400).json({ error: 'employee_number, first_name, last_name required' });
  const id = uuidv4();
  execute(`INSERT INTO employees (id, employee_number, first_name, last_name, email, phone, department_id, job_title, salary, hire_date, address, city, state, zip) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [id, employee_number, first_name, last_name, email, phone, department_id, job_title, salary || 0, hire_date || null, address, city, state, zip]);
  saveDb();
  res.status(201).json(queryOne(`SELECT * FROM employees WHERE id = ?`, [id]));
});

router.put('/:id', (req, res) => {
  const existing = queryOne(`SELECT * FROM employees WHERE id = ?`, [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Employee not found' });
  const { first_name, last_name, email, phone, department_id, job_title, salary, hire_date, status, address, city, state, zip } = req.body;
  execute(`UPDATE employees SET first_name=?, last_name=?, email=?, phone=?, department_id=?, job_title=?, salary=?, hire_date=?, status=?, address=?, city=?, state=?, zip=?, updated_at=datetime('now') WHERE id=?`,
    [first_name || existing.first_name, last_name || existing.last_name, email !== undefined ? email : existing.email,
     phone !== undefined ? phone : existing.phone, department_id !== undefined ? department_id : existing.department_id,
     job_title || existing.job_title, salary !== undefined ? salary : existing.salary, hire_date !== undefined ? hire_date : existing.hire_date,
     status || existing.status, address !== undefined ? address : existing.address,
     city !== undefined ? city : existing.city, state !== undefined ? state : existing.state,
     zip !== undefined ? zip : existing.zip, req.params.id]);
  saveDb();
  res.json(queryOne(`SELECT * FROM employees WHERE id = ?`, [req.params.id]));
});

router.delete('/:id', (req, res) => {
  const existing = queryOne(`SELECT * FROM employees WHERE id = ?`, [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Employee not found' });
  execute(`DELETE FROM employees WHERE id = ?`, [req.params.id]);
  saveDb();
  res.json({ message: 'Employee deleted' });
});

module.exports = router;
