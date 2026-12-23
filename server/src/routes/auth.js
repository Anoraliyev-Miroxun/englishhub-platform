import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { db, LEVELS } from '../db.js';
import { signToken, publicUser, requireAuth, touchActivity } from '../auth.js';
import { verifyInitData } from '../telegram.js';

const r = Router();

r.post('/register', (req, res) => {
  const { name, username, password, phone = '', level } = req.body || {};
  if (!name || !username || !password) return res.status(400).json({ error: "Ism, login va parol majburiy" });
  if (!/^[a-zA-Z0-9_.]{3,30}$/.test(username)) return res.status(400).json({ error: "Login 3-30 ta lotin harf/raqamdan iborat bo'lsin" });
  if (password.length < 6) return res.status(400).json({ error: "Parol kamida 6 belgi bo'lsin" });
  if (db.prepare('SELECT 1 FROM users WHERE username = ?').get(username.toLowerCase())) {
    return res.status(409).json({ error: 'Bu login band' });
  }
  const lvl = LEVELS.includes(level) ? level : 'beginner';
  const info = db
    .prepare("INSERT INTO users (name, username, phone, password_hash, role, level) VALUES (?, ?, ?, ?, 'student', ?)")
    .run(name.trim(), username.toLowerCase(), phone, bcrypt.hashSync(password, 10), lvl);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
  res.json({ token: signToken(user), user: publicUser(user) });
});

r.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(String(username || '').toLowerCase());
  if (!user || !bcrypt.compareSync(String(password || ''), user.password_hash)) {
    return res.status(401).json({ error: "Login yoki parol noto'g'ri" });
  }
  if (!user.is_active) return res.status(403).json({ error: 'Hisobingiz bloklangan. Administratorga murojaat qiling' });
  touchActivity(user.id);
  res.json({ token: signToken(user), user: publicUser(db.prepare('SELECT * FROM users WHERE id = ?').get(user.id)) });
});

// Telegram Mini App: bog'langan hisob bilan avtomatik kirish
r.post('/telegram', (req, res) => {
  const tg = verifyInitData(req.body?.initData);
  if (!tg?.id) return res.status(401).json({ error: "Telegram ma'lumoti tasdiqlanmadi" });
  const user = db.prepare('SELECT * FROM users WHERE telegram_id = ?').get(String(tg.id));
  if (!user) return res.json({ linked: false });
  if (!user.is_active) return res.status(403).json({ error: 'Hisobingiz bloklangan. Administratorga murojaat qiling' });
  touchActivity(user.id);
  res.json({ linked: true, token: signToken(user) });
});

r.post('/telegram/link', requireAuth, (req, res) => {
  const tg = verifyInitData(req.body?.initData);
  if (!tg?.id) return res.status(401).json({ error: "Telegram ma'lumoti tasdiqlanmadi" });
  db.prepare('UPDATE users SET telegram_id = NULL WHERE telegram_id = ?').run(String(tg.id));
  db.prepare('UPDATE users SET telegram_id = ? WHERE id = ?').run(String(tg.id), req.user.id);
  res.json({ ok: true });
});

r.delete('/telegram/link', requireAuth, (req, res) => {
  db.prepare('UPDATE users SET telegram_id = NULL WHERE id = ?').run(req.user.id);
  res.json({ ok: true });
});

r.get('/me', requireAuth, (req, res) => {
  const u = req.user;
  let group = null;
  let teacher = null;
  if (u.group_id) {
    group = db.prepare('SELECT * FROM groups WHERE id = ?').get(u.group_id);
    if (group?.teacher_id) teacher = publicUser(db.prepare('SELECT id, name, username, role, bio FROM users WHERE id = ?').get(group.teacher_id));
  }
  res.json({ user: publicUser(u), group, teacher });
});

r.put('/me', requireAuth, (req, res) => {
  const { name, phone, bio, currentPassword, newPassword } = req.body || {};
  if (newPassword) {
    if (!bcrypt.compareSync(String(currentPassword || ''), req.user.password_hash)) {
      return res.status(400).json({ error: "Joriy parol noto'g'ri" });
    }
    if (newPassword.length < 6) return res.status(400).json({ error: "Yangi parol kamida 6 belgi bo'lsin" });
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(bcrypt.hashSync(newPassword, 10), req.user.id);
  }
  db.prepare('UPDATE users SET name = COALESCE(?, name), phone = COALESCE(?, phone), bio = COALESCE(?, bio) WHERE id = ?').run(
    name?.trim() || null,
    phone ?? null,
    bio ?? null,
    req.user.id,
  );
  res.json({ user: publicUser(db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id)) });
});

export default r;
