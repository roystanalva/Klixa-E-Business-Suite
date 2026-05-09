const express = require('express');
const { queryAll, queryOne, execute, saveDb } = require('../database');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

function generateJournalNumber() {
  const year = new Date().getFullYear();
  const seq = Math.floor(Math.random() * 9000) + 1000;
  return `GL-${year}-${seq}`;
}

router.get('/', (req, res) => {
  const { status, search } = req.query;
  let sql = `SELECT * FROM journal_entries WHERE 1=1`;
  const params = [];
  if (status) { sql += ` AND status = ?`; params.push(status); }
  if (search) { sql += ` AND (journal_number LIKE ? OR description LIKE ?)`; params.push(`%${search}%`, `%${search}%`); }
  sql += ` ORDER BY journal_date DESC`;
  res.json(queryAll(sql, params));
});

router.get('/:id', (req, res) => {
  const je = queryOne(`SELECT * FROM journal_entries WHERE id = ?`, [req.params.id]);
  if (!je) return res.status(404).json({ error: 'Journal entry not found' });
  je.lines = queryAll(`SELECT jl.*, ca.account_code, ca.account_name FROM journal_lines jl LEFT JOIN chart_of_accounts ca ON jl.account_id = ca.id WHERE jl.journal_id = ? ORDER BY jl.line_number`, [req.params.id]);
  res.json(je);
});

router.post('/', (req, res) => {
  const { journal_date, period, description, lines } = req.body;
  if (!journal_date) return res.status(400).json({ error: 'journal_date is required' });
  if (!lines || lines.length === 0) return res.status(400).json({ error: 'At least one journal line is required' });
  let totalDebit = 0, totalCredit = 0;
  const journalLines = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    const debit = parseFloat(l.debit) || 0;
    const credit = parseFloat(l.credit) || 0;
    totalDebit += debit;
    totalCredit += credit;
    journalLines.push({ id: uuidv4(), line_number: i + 1, account_id: l.account_id, description: l.description, debit, credit });
  }
  if (Math.abs(totalDebit - totalCredit) > 0.01) return res.status(400).json({ error: 'Debit and credit totals must balance' });
  totalDebit = Math.round(totalDebit * 100) / 100;
  totalCredit = Math.round(totalCredit * 100) / 100;
  const id = uuidv4();
  const jn = generateJournalNumber();
  execute(`INSERT INTO journal_entries (id, journal_number, journal_date, period, description, status, total_debit, total_credit) VALUES (?,?,?,?,?,'Posted',?,?)`,
    [id, jn, journal_date, period || null, description, totalDebit, totalCredit]);
  for (const jl of journalLines) {
    execute(`INSERT INTO journal_lines (id, journal_id, account_id, line_number, description, debit, credit) VALUES (?,?,?,?,?,?,?)`,
      [jl.id, id, jl.account_id, jl.line_number, jl.description, jl.debit, jl.credit]);
  }
  saveDb();
  const je = queryOne(`SELECT * FROM journal_entries WHERE id = ?`, [id]);
  je.lines = journalLines;
  res.status(201).json(je);
});

router.delete('/:id', (req, res) => {
  const existing = queryOne(`SELECT * FROM journal_entries WHERE id = ?`, [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Journal entry not found' });
  execute(`DELETE FROM journal_entries WHERE id = ?`, [req.params.id]);
  saveDb();
  res.json({ message: 'Journal entry deleted' });
});

module.exports = router;
