// Мінімальний REST API: реєстрація/вхід (bcrypt + JWT у cookie), завдання, статистика, адмінка.
// Дані зберігаються у файлі data.json (лаби 5-6: "контент із файлової системи").
import express from 'express';
import cookieParser from 'cookie-parser';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_FILE = path.join(__dirname, 'data.json');
const SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const PORT = process.env.PORT || 3001;

// ---------- "база даних" у JSON-файлі ----------
function loadDb() {
  if (!fs.existsSync(DB_FILE)) return { users: [], tasks: [] };
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}
function saveDb(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

const app = express();
app.use(express.json());
app.use(cookieParser());

//  допоміжне 
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function setAuthCookie(res, user) {
  const token = jwt.sign({ id: user.id }, SECRET, { expiresIn: '7d' });
  res.cookie('token', token, { httpOnly: true, sameSite: 'lax', maxAge: 7 * 24 * 3600 * 1000 });
}
const publicUser = (u) => ({ id: u.id, email: u.email, role: u.role });

function requireAuth(req, res, next) {
  try {
    const { id } = jwt.verify(req.cookies.token, SECRET);
    const user = loadDb().users.find((u) => u.id === id);
    if (!user) throw new Error('no user');
    req.user = user;
    next();
  } catch {
    res.status(401).json({ error: 'Потрібно увійти' });
  }
}
function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Лише для адміністратора' });
  next();
}

//  авторизація 
app.post('/api/auth/register', async (req, res) => {
  const { email, password } = req.body || {};
  if (!EMAIL_RE.test(email || '')) return res.status(400).json({ error: 'Некоректний email' });
  if (!password || password.length < 6) return res.status(400).json({ error: 'Пароль — мінімум 6 символів' });
  const db = loadDb();
  if (db.users.some((u) => u.email === email.toLowerCase()))
    return res.status(409).json({ error: 'Такий email уже зареєстровано' });
  const user = {
    id: crypto.randomUUID(),
    email: email.toLowerCase(),
    passwordHash: await bcrypt.hash(password, 10),
    role: db.users.length === 0 ? 'admin' : 'user', // перший користувач = адмін
  };
  db.users.push(user);
  saveDb(db);
  setAuthCookie(res, user);
  res.status(201).json(publicUser(user));
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  const user = loadDb().users.find((u) => u.email === (email || '').toLowerCase());
  if (!user || !(await bcrypt.compare(password || '', user.passwordHash)))
    return res.status(401).json({ error: 'Невірний email або пароль' });
  setAuthCookie(res, user);
  res.json(publicUser(user));
});

app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ ok: true });
});

app.get('/api/auth/me', requireAuth, (req, res) => res.json(publicUser(req.user)));

// завдання 

app.get('/api/tasks', requireAuth, (req, res) => {
  const { month, date } = req.query;
  let tasks = loadDb().tasks.filter((t) => t.userId === req.user.id);
  if (date) tasks = tasks.filter((t) => t.date === date);
  else if (month) tasks = tasks.filter((t) => t.date.startsWith(month));
  res.json(tasks);
});

app.post('/api/tasks', requireAuth, (req, res) => {
  const { title, date } = req.body || {};
  if (!title || !title.trim()) return res.status(400).json({ error: 'Введіть назву завдання' });
  if (!DATE_RE.test(date || '')) return res.status(400).json({ error: 'Некоректна дата' });
  const db = loadDb();
  const task = { id: crypto.randomUUID(), userId: req.user.id, title: title.trim().slice(0, 100), date, done: false };
  db.tasks.push(task);
  saveDb(db);
  res.status(201).json(task);
});

app.patch('/api/tasks/:id', requireAuth, (req, res) => {
  const db = loadDb();
  const task = db.tasks.find((t) => t.id === req.params.id && t.userId === req.user.id);
  if (!task) return res.status(404).json({ error: 'Завдання не знайдено' });
  if (typeof req.body.done === 'boolean') task.done = req.body.done;
  saveDb(db);
  res.json(task);
});

app.delete('/api/tasks/:id', requireAuth, (req, res) => {
  const db = loadDb();
  const before = db.tasks.length;
  db.tasks = db.tasks.filter((t) => !(t.id === req.params.id && t.userId === req.user.id));
  if (db.tasks.length === before) return res.status(404).json({ error: 'Завдання не знайдено' });
  saveDb(db);
  res.json({ ok: true });
});

// статистика для "Карти досягнень" 
app.get('/api/stats', requireAuth, (req, res) => {
  const tasks = loadDb().tasks.filter((t) => t.userId === req.user.id);
  const byDay = {};
  for (const t of tasks) {
    byDay[t.date] ??= { total: 0, done: 0 };
    byDay[t.date].total++;
    if (t.done) byDay[t.date].done++;
  }
  const fullDays = Object.values(byDay).filter((d) => d.total > 0 && d.done === d.total).length;
  res.json({ totalDone: tasks.filter((t) => t.done).length, fullDays });
});

//  адмін 
app.get('/api/admin/users', requireAuth, requireAdmin, (req, res) => {
  const db = loadDb();
  res.json(db.users.map((u) => ({ ...publicUser(u), tasks: db.tasks.filter((t) => t.userId === u.id).length })));
});
app.delete('/api/admin/users/:id', requireAuth, requireAdmin, (req, res) => {
  const db = loadDb();
  if (req.params.id === req.user.id) return res.status(400).json({ error: 'Не можна видалити себе' });
  db.users = db.users.filter((u) => u.id !== req.params.id);
  db.tasks = db.tasks.filter((t) => t.userId !== req.params.id);
  saveDb(db);
  res.json({ ok: true });
});


//  роздача зібраного клієнта (для хостингу) 
const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}
app.listen(PORT, () => console.log(`API: http://localhost:${PORT}`));
