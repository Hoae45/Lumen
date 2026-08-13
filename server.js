const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());

// Basic CORS so a separately hosted frontend (e.g. the Lumen artifact) can call this API
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'students.json');

function loadDB() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, JSON.stringify({ students: {} }, null, 2));
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function saveDB(db) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
}

function generateId(subject, db) {
  const tag = (subject || 'ST').replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase() || 'ST';
  let id;
  do {
    const n = () => Math.floor(1000 + Math.random() * 9000);
    id = `${n()}-${n()}-${tag}`;
  } while (db.students[id]);
  return id;
}

// Register a new student. Returns their profile, including a unique ID for re-entry.
app.post('/api/register', (req, res) => {
  const { name, subject, language } = req.body || {};
  if (!name || !name.trim()) return res.status(400).json({ error: 'name is required' });

  const db = loadDB();
  const id = generateId(subject, db);
  const profile = {
    id,
    name: name.trim(),
    subject: (subject || 'General studies').trim(),
    language: (language || 'English').trim(),
    created: new Date().toISOString(),
  };
  db.students[id] = { profile, sessions: [] };
  saveDB(db);
  res.status(201).json(profile);
});

// Look up a student by ID — powers "resume with my ID" on any device.
app.get('/api/students/:id', (req, res) => {
  const db = loadDB();
  const record = db.students[req.params.id];
  if (!record) return res.status(404).json({ error: 'no student with that ID' });
  res.json(record.profile);
});

// Append a completed study/quiz session for a student (memory timeline data).
app.post('/api/students/:id/sessions', (req, res) => {
  const db = loadDB();
  const record = db.students[req.params.id];
  if (!record) return res.status(404).json({ error: 'no student with that ID' });

  const { subject, topic, language, score, total } = req.body || {};
  const session = { date: new Date().toISOString(), subject, topic, language, score, total };
  record.sessions.push(session);
  saveDB(db);
  res.status(201).json(record.sessions);
});

// Get all sessions for a student (streak + score history).
app.get('/api/students/:id/sessions', (req, res) => {
  const db = loadDB();
  const record = db.students[req.params.id];
  if (!record) return res.status(404).json({ error: 'no student with that ID' });
  res.json(record.sessions);
});

// Health check
app.get('/api/health', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Lumen registration server running on port ${PORT}`));
