const express = require('express');
const { queryAll, queryOne, execute, saveDb } = require('../database');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

const ACCOUNT_TYPES = ['Asset', 'Liability', 'Equity', 'Revenue', 'Expense'];

router.get('/', (req, res) => {
  const { type, status, search } = req.query;
  let sql = `SELECT * FROM chart_of_accounts WHERE 1=1`;
  const params = [];
  if (type) { sql += ` AND account_type = ?`; params.push(type); }
  if (status) { sql += ` AND status = ?`; params.push(status); }
  if (search) { sql += ` AND (account_code LIKE ? OR account_name LIKE ? OR description LIKE ?)`; params.push(`%${search}%`, `%${search}%`, `%${search}%`); }
  sql += ` ORDER BY account_code`;
  res.json(queryAll(sql, params));
});

router.get('/types', (req, res) => res.json(ACCOUNT_TYPES));

router.get('/:id', (req, res) => {
  const acct = queryOne(`SELECT * FROM chart_of_accounts WHERE id = ?`, [req.params.id]);
  if (!acct) return res.status(404).json({ error: 'Account not found' });
  acct.children = queryAll(`SELECT * FROM chart_of_accounts WHERE parent_id = ? ORDER BY account_code`, [req.params.id]);
  res.json(acct);
});

router.post('/', (req, res) => {
  const { account_code, account_name, account_type, description, parent_id, is_header } = req.body;
  if (!account_code || !account_name || !account_type) return res.status(400).json({ error: 'account_code, account_name, account_type required' });
  if (!ACCOUNT_TYPES.includes(account_type)) return res.status(400).json({ error: `Invalid type. Use: ${ACCOUNT_TYPES.join(', ')}` });
  const id = uuidv4();
  execute(`INSERT INTO chart_of_accounts (id, account_code, account_name, account_type, description, parent_id, is_header) VALUES (?,?,?,?,?,?,?)`,
    [id, account_code, account_name, account_type, description, parent_id, is_header ? 1 : 0]);
  saveDb();
  res.status(201).json(queryOne(`SELECT * FROM chart_of_accounts WHERE id = ?`, [id]));
});

router.put('/:id', (req, res) => {
  const existing = queryOne(`SELECT * FROM chart_of_accounts WHERE id = ?`, [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Account not found' });
  const { account_code, account_name, account_type, description, parent_id, is_header, status } = req.body;
  execute(`UPDATE chart_of_accounts SET account_code=?, account_name=?, account_type=?, description=?, parent_id=?, is_header=?, status=?, updated_at=datetime('now') WHERE id=?`,
    [account_code || existing.account_code, account_name || existing.account_name, account_type || existing.account_type,
     description !== undefined ? description : existing.description, parent_id !== undefined ? parent_id : existing.parent_id,
     is_header !== undefined ? (is_header ? 1 : 0) : existing.is_header, status || existing.status, req.params.id]);
  saveDb();
  res.json(queryOne(`SELECT * FROM chart_of_accounts WHERE id = ?`, [req.params.id]));
});

router.delete('/:id', (req, res) => {
  const existing = queryOne(`SELECT * FROM chart_of_accounts WHERE id = ?`, [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Account not found' });
  execute(`DELETE FROM chart_of_accounts WHERE id = ?`, [req.params.id]);
  saveDb();
  res.json({ message: 'Account deleted' });
});

module.exports = router;
