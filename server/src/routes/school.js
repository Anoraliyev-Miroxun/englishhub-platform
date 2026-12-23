import { Router } from 'express';
import crypto from 'node:crypto';
import { db, LEVELS } from '../db.js';
import { requireAuth, requireRole, publicUser } from '../auth.js';
import { SOURCES } from '../content/sources.js';
import { PLACEMENT_TEST } from '../content/placement.js';

const r = Router();
r.use(requireAuth);
const isStaff = (u) => ['admin', 'superadmin'].includes(u.role);

// ===================== GURUHLAR =====================
r.get('/groups', (req, res) => {
  const base = `SELECT g.*, t.name AS teacher_name, (SELECT COUNT(*) FROM users s WHERE s.group_id = g.id AND s.role='student') AS student_count
                FROM groups g LEFT JOIN users t ON t.id = g.teacher_id`;
  if (isStaff(req.user)) return res.json(db.prepare(base + ' ORDER BY g.created_at DESC').all());
  if (req.user.role === 'teacher') return res.json(db.prepare(base + ' WHERE g.teacher_id = ? ORDER BY g.name').all(req.user.id));
  res.json(req.user.group_id ? db.prepare(base + ' WHERE g.id = ?').all(req.user.group_id) : []);
});

r.get('/groups/:id', (req, res) => {
  const g = db.prepare('SELECT g.*, t.name AS teacher_name FROM groups g LEFT JOIN users t ON t.id = g.teacher_id WHERE g.id = ?').get(req.params.id);
  if (!g) return res.status(404).json({ error: 'Guruh topilmadi' });
  if (!isStaff(req.user) && g.teacher_id !== req.user.id && req.user.group_id !== g.id) return res.status(403).json({ error: "Ruxsat yo'q" });
  const students = db.prepare("SELECT * FROM users WHERE group_id = ? AND role = 'student' ORDER BY xp DESC").all(g.id).map(publicUser);
  res.json({ ...g, students });
});

r.post('/groups', requireRole('admin', 'superadmin'), (req, res) => {
  const { name, level, teacher_id, schedule = '' } = req.body || {};
  if (!name || !LEVELS.includes(level)) return res.status(400).json({ error: 'Guruh nomi va darajasi majburiy' });
  const info = db.prepare('INSERT INTO groups (name, level, teacher_id, schedule) VALUES (?,?,?,?)').run(name, level, teacher_id || null, schedule);
  res.json(db.prepare('SELECT * FROM groups WHERE id = ?').get(info.lastInsertRowid));
});

r.put('/groups/:id', requireRole('admin', 'superadmin'), (req, res) => {
  const g = db.prepare('SELECT * FROM groups WHERE id = ?').get(req.params.id);
  if (!g) return res.status(404).json({ error: 'Topilmadi' });
  const { name, level, teacher_id, schedule } = req.body || {};
  db.prepare('UPDATE groups SET name=?, level=?, teacher_id=?, schedule=? WHERE id=?').run(
    name ?? g.name,
    LEVELS.includes(level) ? level : g.level,
    teacher_id === undefined ? g.teacher_id : teacher_id || null,
    schedule ?? g.schedule,
    g.id,
  );
  res.json(db.prepare('SELECT * FROM groups WHERE id = ?').get(g.id));
});

r.post('/groups/:id/students', requireRole('admin', 'superadmin'), (req, res) => {
  const { student_ids = [], sync_level = true } = req.body || {};
  const g = db.prepare('SELECT * FROM groups WHERE id = ?').get(req.params.id);
  if (!g) return res.status(404).json({ error: 'Topilmadi' });
  const upd = db.prepare(
    `UPDATE users SET group_id = ?, level = CASE WHEN ? THEN ? ELSE level END,
     level_started_at = CASE WHEN ? AND level != ? THEN date('now') ELSE level_started_at END WHERE id = ? AND role = 'student'`,
  );
  db.transaction(() => student_ids.forEach((id) => upd.run(g.id, sync_level ? 1 : 0, g.level, sync_level ? 1 : 0, g.level, id)))();
  res.json({ ok: true });
});

r.delete('/groups/:id', requireRole('admin', 'superadmin'), (req, res) => {
  db.prepare('DELETE FROM groups WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// ===================== E'LONLAR =====================
r.get('/announcements', (req, res) => {
  const u = req.user;
  if (u.role !== 'student') return res.json(db.prepare('SELECT a.*, u.name AS author_name FROM announcements a LEFT JOIN users u ON u.id = a.author_id ORDER BY a.id DESC LIMIT 50').all());
  res.json(
    db
      .prepare(
        `SELECT a.*, u.name AS author_name FROM announcements a LEFT JOIN users u ON u.id = a.author_id
         WHERE a.target IN ('all', ?, ?) ORDER BY a.id DESC LIMIT 30`,
      )
      .all(`group:${u.group_id}`, `level:${u.level}`),
  );
});

r.post('/announcements', requireRole('teacher', 'admin', 'superadmin'), (req, res) => {
  const { title, body, target = 'all' } = req.body || {};
  if (!title || !body) return res.status(400).json({ error: 'Sarlavha va matn majburiy' });
  if (req.user.role === 'teacher') {
    const gid = Number(String(target).split(':')[1]);
    const g = db.prepare('SELECT * FROM groups WHERE id = ? AND teacher_id = ?').get(gid, req.user.id);
    if (!String(target).startsWith('group:') || !g) return res.status(403).json({ error: "O'qituvchi faqat o'z guruhiga e'lon yubora oladi" });
  }
  const info = db.prepare('INSERT INTO announcements (author_id, target, title, body) VALUES (?,?,?,?)').run(req.user.id, target, title, body);
  const a = db.prepare('SELECT * FROM announcements WHERE id = ?').get(info.lastInsertRowid);
  req.app.get('io')?.emit('announcement', a);
  res.json(a);
});

r.delete('/announcements/:id', requireRole('teacher', 'admin', 'superadmin'), (req, res) => {
  const a = db.prepare('SELECT * FROM announcements WHERE id = ?').get(req.params.id);
  if (a && (isStaff(req.user) || a.author_id === req.user.id)) db.prepare('DELETE FROM announcements WHERE id = ?').run(a.id);
  res.json({ ok: true });
});

// ===================== JONLI DARSLAR (video) =====================
r.get('/live', (req, res) => {
  const u = req.user;
  const base = `SELECT l.*, g.name AS group_name, t.name AS teacher_name FROM live_sessions l
                LEFT JOIN groups g ON g.id = l.group_id LEFT JOIN users t ON t.id = l.teacher_id`;
  const since = "datetime(l.starts_at, '+' || l.duration || ' minutes') >= datetime('now', '-1 day')";
  let rows;
  if (isStaff(u)) rows = db.prepare(`${base} WHERE ${since} ORDER BY l.starts_at`).all();
  else if (u.role === 'teacher') rows = db.prepare(`${base} WHERE l.teacher_id = ? AND ${since} ORDER BY l.starts_at`).all(u.id);
  else rows = db.prepare(`${base} WHERE l.group_id = ? AND ${since} ORDER BY l.starts_at`).all(u.group_id || -1);
  res.json(rows);
});

r.post('/live', requireRole('teacher', 'admin', 'superadmin'), (req, res) => {
  const { group_id, title, starts_at, duration = 60 } = req.body || {};
  if (!group_id || !title || !starts_at) return res.status(400).json({ error: 'Guruh, mavzu va vaqt majburiy' });
  const g = db.prepare('SELECT * FROM groups WHERE id = ?').get(group_id);
  if (!g || (req.user.role === 'teacher' && g.teacher_id !== req.user.id)) return res.status(403).json({ error: "Bu guruhga ruxsat yo'q" });
  const code = `EnglishHub-${g.id}-${crypto.randomBytes(6).toString('hex')}`;
  const info = db
    .prepare('INSERT INTO live_sessions (group_id, teacher_id, title, starts_at, duration, room_code) VALUES (?,?,?,?,?,?)')
    .run(g.id, g.teacher_id || req.user.id, title, starts_at, duration, code);
  res.json(db.prepare('SELECT * FROM live_sessions WHERE id = ?').get(info.lastInsertRowid));
});

r.delete('/live/:id', requireRole('teacher', 'admin', 'superadmin'), (req, res) => {
  const l = db.prepare('SELECT * FROM live_sessions WHERE id = ?').get(req.params.id);
  if (l && (isStaff(req.user) || l.teacher_id === req.user.id)) db.prepare('DELETE FROM live_sessions WHERE id = ?').run(l.id);
  res.json({ ok: true });
});

// ===================== MATERIALLAR va MANBALAR =====================
r.get('/sources', (req, res) => res.json(SOURCES));

r.get('/materials', (req, res) => {
  const { level } = req.query;
  const rows = level
    ? db.prepare('SELECT m.*, u.name AS author_name FROM materials m LEFT JOIN users u ON u.id = m.created_by WHERE m.level = ? OR m.level IS NULL ORDER BY m.id DESC').all(level)
    : db.prepare('SELECT m.*, u.name AS author_name FROM materials m LEFT JOIN users u ON u.id = m.created_by ORDER BY m.id DESC').all();
  res.json(rows);
});

r.post('/materials', requireRole('teacher', 'admin', 'superadmin'), (req, res) => {
  const { title, level = null, skill = 'general', url = '', description = '', source = '' } = req.body || {};
  if (!title || !source) return res.status(400).json({ error: "Nom va manba majburiy (material qayerdan olinganini ko'rsating)" });
  const info = db.prepare('INSERT INTO materials (title, level, skill, url, description, source, created_by) VALUES (?,?,?,?,?,?,?)').run(title, level || null, skill, url, description, source, req.user.id);
  res.json(db.prepare('SELECT * FROM materials WHERE id = ?').get(info.lastInsertRowid));
});

r.delete('/materials/:id', requireRole('teacher', 'admin', 'superadmin'), (req, res) => {
  const m = db.prepare('SELECT * FROM materials WHERE id = ?').get(req.params.id);
  if (m && (isStaff(req.user) || m.created_by === req.user.id)) db.prepare('DELETE FROM materials WHERE id = ?').run(m.id);
  res.json({ ok: true });
});

// ===================== REYTING =====================
r.get('/leaderboard', (req, res) => {
  const { scope = 'all' } = req.query;
  let sql = `SELECT u.id, u.name, u.level, u.xp, u.streak, MAX(0, u.xp - COALESCE(u.points_spent,0)) AS balance, g.name AS group_name
             FROM users u LEFT JOIN groups g ON g.id = u.group_id WHERE u.role = 'student' AND u.is_active = 1`;
  const args = [];
  if (scope === 'group' && req.user.group_id) { sql += ' AND u.group_id = ?'; args.push(req.user.group_id); }
  if (scope === 'level' && req.user.level) { sql += ' AND u.level = ?'; args.push(req.user.level); }
  if (scope === 'mine' && req.user.role === 'teacher') { sql += ' AND g.teacher_id = ?'; args.push(req.user.id); }
  const staff = req.user.role !== 'student';
  const rows = db.prepare(sql + ` ORDER BY u.xp DESC, u.streak DESC LIMIT ${staff ? 300 : 50}`).all(...args);
  // Balans (sarflanadigan ball) faqat xodimlarga va o'quvchining o'ziga ko'rinadi
  res.json(rows.map((x, i) => ({ ...x, rank: i + 1, balance: staff || x.id === req.user.id ? x.balance : undefined })));
});

// ===================== DARAJANI ANIQLASH TESTI =====================
r.get('/placement', (req, res) => res.json(PLACEMENT_TEST.map(({ answer, ...q }) => q)));

r.post('/placement', (req, res) => {
  const answers = req.body?.answers || {};
  let score = 0;
  PLACEMENT_TEST.forEach((q, i) => { if (Number(answers[i]) === q.answer) score++; });
  const total = PLACEMENT_TEST.length;
  const pct = score / total;
  const level = pct < 0.2 ? 'beginner' : pct < 0.4 ? 'elementary' : pct < 0.55 ? 'pre-intermediate' : pct < 0.7 ? 'intermediate' : pct < 0.85 ? 'pre-ielts' : 'ielts';
  const apply = req.body?.apply && req.user.role === 'student' && !req.user.group_id;
  if (apply) db.prepare("UPDATE users SET level = ?, level_started_at = date('now') WHERE id = ?").run(level, req.user.id);
  res.json({ score, total, level, applied: !!apply });
});

// ===================== STATISTIKA (admin) =====================
r.get('/stats', requireRole('admin', 'superadmin', 'teacher'), (req, res) => {
  const count = (sql, ...a) => db.prepare(sql).get(...a).c;
  const byLevel = db.prepare("SELECT level, COUNT(*) c FROM users WHERE role='student' GROUP BY level").all();
  const activity = db
    .prepare("SELECT date(created_at) d, COUNT(*) c FROM progress WHERE created_at >= date('now','-13 days') GROUP BY d ORDER BY d")
    .all();
  res.json({
    students: count("SELECT COUNT(*) c FROM users WHERE role='student'"),
    teachers: count("SELECT COUNT(*) c FROM users WHERE role='teacher'"),
    admins: count("SELECT COUNT(*) c FROM users WHERE role IN ('admin','superadmin')"),
    groups: count('SELECT COUNT(*) c FROM groups'),
    lessons: count('SELECT COUNT(*) c FROM lessons'),
    pending: count("SELECT COUNT(*) c FROM progress WHERE status='pending'"),
    activeToday: count("SELECT COUNT(*) c FROM users WHERE last_active_date = date('now','+5 hours')"),
    submissions: count('SELECT COUNT(*) c FROM progress'),
    byLevel,
    activity,
  });
});

export default r;
