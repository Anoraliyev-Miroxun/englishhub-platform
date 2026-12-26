import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { db, LEVELS } from '../db.js';
import { requireAuth, requireRole, publicUser, ROLE_RANK, today } from '../auth.js';

import { lastExam } from '../level-exam.js';

const r = Router();
r.use(requireAuth);

const canManage = (actor, targetRole) =>
  actor.role === 'superadmin' ? targetRole !== 'superadmin' : actor.role === 'admin' && ['teacher', 'student'].includes(targetRole);

function studentStats(id) {
  const done = db
    .prepare(
      `SELECT COUNT(*) c FROM (SELECT lesson_id FROM progress WHERE user_id = ? AND skill IN ('reading','listening','writing','speaking')
       GROUP BY lesson_id HAVING COUNT(DISTINCT skill) = 4)`,
    )
    .get(id).c;
  const pending = db.prepare("SELECT COUNT(*) c FROM progress WHERE user_id = ? AND status = 'pending'").get(id).c;
  const avg = db
    .prepare('SELECT ROUND(AVG(CASE WHEN max_score > 0 THEN 100.0 * score / max_score END)) a FROM progress WHERE user_id = ? AND status != \'pending\'')
    .get(id).a;
  return { lessonsDone: done, pending, avgScore: avg ?? 0 };
}

// ===== Ro'yxatlar =====
r.get('/', requireRole('admin', 'superadmin'), (req, res) => {
  const { role, search = '', group_id } = req.query;
  let sql = `SELECT u.*, g.name AS group_name FROM users u LEFT JOIN groups g ON g.id = u.group_id WHERE 1=1`;
  const args = [];
  if (role) { sql += ' AND u.role = ?'; args.push(role); }
  if (group_id) { sql += ' AND u.group_id = ?'; args.push(group_id); }
  if (search) { sql += ' AND (u.name LIKE ? OR u.username LIKE ? OR u.phone LIKE ?)'; args.push(`%${search}%`, `%${search}%`, `%${search}%`); }
  sql += ' ORDER BY u.created_at DESC LIMIT 500';
  res.json(db.prepare(sql).all(...args).map(publicUser));
});

r.get('/teachers', (req, res) => {
  res.json(db.prepare("SELECT id, name, username, bio FROM users WHERE role = 'teacher' AND is_active = 1 ORDER BY name").all());
});

// O'qituvchining o'quvchilari
r.get('/my-students', requireRole('teacher', 'admin', 'superadmin'), (req, res) => {
  const rows =
    req.user.role === 'teacher'
      ? db
          .prepare(
            `SELECT u.*, g.name AS group_name FROM users u JOIN groups g ON g.id = u.group_id
             WHERE g.teacher_id = ? AND u.role = 'student' ORDER BY g.name, u.name`,
          )
          .all(req.user.id)
      : db.prepare(`SELECT u.*, g.name AS group_name FROM users u LEFT JOIN groups g ON g.id = u.group_id WHERE u.role = 'student' ORDER BY u.name`).all();
  res.json(rows.map((u) => ({ ...publicUser(u), stats: studentStats(u.id), exam: lastExam(u.id, u.level) })));
});

r.get('/:id', (req, res) => {
  const u = db.prepare('SELECT u.*, g.name AS group_name, g.teacher_id FROM users u LEFT JOIN groups g ON g.id = u.group_id WHERE u.id = ?').get(req.params.id);
  if (!u) return res.status(404).json({ error: 'Topilmadi' });
  const isSelf = u.id === req.user.id;
  const isTeacherOf = req.user.role === 'teacher' && u.teacher_id === req.user.id;
  if (!isSelf && !isTeacherOf && ROLE_RANK[req.user.role] < 3) {
    return res.json({ id: u.id, name: u.name, role: u.role, level: u.level, xp: u.xp, streak: u.streak, bio: u.bio });
  }
  const recent = db
    .prepare(
      `SELECT p.*, l.title AS lesson_title, l.level FROM progress p JOIN lessons l ON l.id = p.lesson_id
       WHERE p.user_id = ? ORDER BY p.updated_at DESC LIMIT 30`,
    )
    .all(u.id);
  res.json({ ...publicUser(u), stats: studentStats(u.id), exam: lastExam(u.id, u.level), recent });
});

// ===== Yaratish / tahrirlash =====
r.post('/', requireRole('admin', 'superadmin'), (req, res) => {
  const { name, username, password, role = 'student', phone = '', level, group_id, bio = '' } = req.body || {};
  if (!canManage(req.user, role)) return res.status(403).json({ error: "Bu rolni yaratishga ruxsatingiz yo'q" });
  if (!name || !username || !password) return res.status(400).json({ error: 'Ism, login va parol majburiy' });
  if (password.length < 6) return res.status(400).json({ error: "Parol kamida 6 belgi bo'lsin" });
  if (db.prepare('SELECT 1 FROM users WHERE username = ?').get(username.toLowerCase())) return res.status(409).json({ error: 'Bu login band' });
  const info = db
    .prepare('INSERT INTO users (name, username, phone, password_hash, role, level, group_id, bio) VALUES (?,?,?,?,?,?,?,?)')
    .run(name.trim(), username.toLowerCase(), phone, bcrypt.hashSync(password, 10), role, role === 'student' ? (LEVELS.includes(level) ? level : 'beginner') : null, group_id || null, bio);
  res.json(publicUser(db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid)));
});

r.put('/:id', requireRole('admin', 'superadmin'), (req, res) => {
  const u = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!u) return res.status(404).json({ error: 'Topilmadi' });
  if (!canManage(req.user, u.role)) return res.status(403).json({ error: "Ruxsat yo'q" });
  const { name, phone, role, level, group_id, is_active, password, bio } = req.body || {};
  if (role && !canManage(req.user, role)) return res.status(403).json({ error: "Bu rolni berishga ruxsat yo'q" });
  const levelChanged = level && level !== u.level && LEVELS.includes(level);
  db.prepare(
    `UPDATE users SET name = ?, phone = ?, role = ?, level = ?, group_id = ?, is_active = ?, bio = ?,
     level_started_at = CASE WHEN ? THEN ? ELSE level_started_at END WHERE id = ?`,
  ).run(
    name ?? u.name,
    phone ?? u.phone,
    role ?? u.role,
    LEVELS.includes(level) ? level : u.level,
    group_id === undefined ? u.group_id : group_id || null,
    is_active === undefined ? u.is_active : is_active ? 1 : 0,
    bio ?? u.bio,
    levelChanged ? 1 : 0,
    today(),
    u.id,
  );
  if (password) {
    if (password.length < 6) return res.status(400).json({ error: "Parol kamida 6 belgi bo'lsin" });
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(bcrypt.hashSync(password, 10), u.id);
  }
  res.json(publicUser(db.prepare('SELECT * FROM users WHERE id = ?').get(u.id)));
});

// O'qituvchi o'z o'quvchisini keyingi darajaga o'tkazadi
r.post('/:id/level', requireRole('teacher', 'admin', 'superadmin'), (req, res) => {
  const u = db.prepare('SELECT u.*, g.teacher_id FROM users u LEFT JOIN groups g ON g.id = u.group_id WHERE u.id = ?').get(req.params.id);
  if (!u || u.role !== 'student') return res.status(404).json({ error: "O'quvchi topilmadi" });
  if (req.user.role === 'teacher' && u.teacher_id !== req.user.id) return res.status(403).json({ error: "Bu o'quvchi sizning guruhingizda emas" });
  const { level } = req.body || {};
  if (!LEVELS.includes(level)) return res.status(400).json({ error: "Noto'g'ri daraja" });
  db.prepare('UPDATE users SET level = ?, level_started_at = ? WHERE id = ?').run(level, today(), u.id);
  res.json({ ok: true });
});

r.delete('/:id', requireRole('admin', 'superadmin'), (req, res) => {
  const u = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!u) return res.status(404).json({ error: 'Topilmadi' });
  if (!canManage(req.user, u.role)) return res.status(403).json({ error: "Ruxsat yo'q" });
  db.prepare('DELETE FROM users WHERE id = ?').run(u.id);
  res.json({ ok: true });
});

export default r;
