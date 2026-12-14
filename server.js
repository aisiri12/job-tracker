const express = require('express');
const path = require('node:path');
const db = require('./db');

const app = express();
const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];
const clean = (v) => (typeof v === 'string' ? v.trim().slice(0, 100) : '');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/jobs', (req, res) => {
  res.json(db.prepare('SELECT * FROM jobs ORDER BY id DESC').all());
});

app.post('/api/jobs', (req, res) => {
  const company = clean(req.body?.company);
  const role = clean(req.body?.role);
  if (!company || !role) return res.status(400).json({ error: 'Company and role are required.' });
  const { lastInsertRowid } = db.prepare('INSERT INTO jobs (company, role) VALUES (?, ?)').run(company, role);
  res.status(201).json(db.prepare('SELECT * FROM jobs WHERE id = ?').get(lastInsertRowid));
});

app.patch('/api/jobs/:id', (req, res) => {
  const { status } = req.body ?? {};
  if (!STATUSES.includes(status)) return res.status(400).json({ error: 'Invalid status.' });
  const { changes } = db.prepare('UPDATE jobs SET status = ? WHERE id = ?').run(status, Number(req.params.id));
  if (!changes) return res.status(404).json({ error: 'Job not found.' });
  res.sendStatus(204);
});

app.delete('/api/jobs/:id', (req, res) => {
  const { changes } = db.prepare('DELETE FROM jobs WHERE id = ?').run(Number(req.params.id));
  if (!changes) return res.status(404).json({ error: 'Job not found.' });
  res.sendStatus(204);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Running at http://localhost:${PORT}`));
