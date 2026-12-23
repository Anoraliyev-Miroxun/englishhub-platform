// Ballarni o'qish to'loviga almashtirish (chegirma). O'quvchi so'rov yuboradi, admin tasdiqlaydi.
import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, requireRole } from '../auth.js';

db.exec(`
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS exchanges (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  points INTEGER NOT NULL,
  amount INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','cancelled')),
  admin_note TEXT DEFAULT '',
  decided_by INTEGER,
  decided_at TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);
`);
try { db.exec('ALTER TABLE users ADD COLUMN points_spent INTEGER DEFAULT 0'); } catch {}

const DEFAULTS = { rate: '100', minPoints: '500', enabled: '1' };
export function getSettings() {
  const rows = Object.fromEntries(db.prepare("SELECT key, value FROM settings WHERE key LIKE 'rewards.%'").all().map((x) => [x.key.slice(8), x.value]));
  const s = { ...DEFAULTS, ...rows };
  return { rate: Number(s.rate), minPoints: Number(s.minPoints), enabled: s.enabled === '1' };
}
const balanceOf = (u) => Math.max(0, (u.xp || 0) - (u.points_spent || 0));

const r = Router();
r.use(requireAuth);

r.get('/me', (req, res) => {
  const u = db.prepare('SELECT xp, points_spent FROM users WHERE id = ?').get(req.user.id);
  const requests = db.prepare('SELECT * FROM exchanges WHERE user_id = ? ORDER BY id DESC LIMIT 50').all(req.user.id);
  res.json({ xp: u.xp, spent: u.points_spent || 0, balance: balanceOf(u), ...getSettings(), requests });
});

r.post('/exchange', requireRole('student'), (req, res) => {
  const st = getSettings();
  if (!st.enabled) return res.status(400).json({ error: "Ballarni almashtirish hozircha o'chirilgan" });
  const points = Math.floor(Number(req.body?.points) || 0);
  const result = db.transaction(() => {
    const u = db.prepare('SELECT xp, points_spent FROM users WHERE id = ?').get(req.user.id);
    if (points < st.minPoints) return { error: `Kamida ${st.minPoints} ball almashtirish mumkin` };
    if (points > balanceOf(u)) return { error: `Balansingizda ${balanceOf(u)} ball bor` };
    if (db.prepare("SELECT 1 FROM exchanges WHERE user_id = ? AND status = 'pending'").get(req.user.id)) return { error: "Sizda ko'rib chiqilayotgan so'rov bor. Avval u hal bo'lsin" };
    db.prepare('UPDATE users SET points_spent = COALESCE(points_spent,0) + ? WHERE id = ?').run(points, req.user.id);
    const info = db.prepare('INSERT INTO exchanges (user_id, points, amount) VALUES (?,?,?)').run(req.user.id, points, points * st.rate);
    return { id: info.lastInsertRowid };
  })();
  if (result.error) return res.status(400).json(result);
  const io = req.app.get('io');
  db.prepare("SELECT id FROM users WHERE role IN ('admin','superadmin')").all().forEach((a) =>
    io?.to(`user:${a.id}`).emit('notify', { type: 'exchange', text: `${req.user.name}: ${points} ballni to'lovga almashtirish so'rovi` }));
  res.json({ ok: true, id: result.id });
});

r.delete('/exchange/:id', requireRole('student'), (req, res) => {
  const ok = db.transaction(() => {
    const e = db.prepare("SELECT * FROM exchanges WHERE id = ? AND user_id = ? AND status = 'pending'").get(req.params.id, req.user.id);
    if (!e) return false;
    db.prepare("UPDATE exchanges SET status = 'cancelled', decided_at = datetime('now') WHERE id = ?").run(e.id);
    db.prepare('UPDATE users SET points_spent = MAX(0, COALESCE(points_spent,0) - ?) WHERE id = ?').run(e.points, req.user.id);
    return true;
  })();
  if (!ok) return res.status(404).json({ error: "So'rov topilmadi" });
  res.json({ ok: true });
});

// ===== Admin =====
r.get('/requests', requireRole('admin', 'superadmin'), (req, res) => {
  const status = ['pending', 'approved', 'rejected', 'cancelled'].includes(req.query.status) ? req.query.status : 'pending';
  const rows = db.prepare(
    `SELECT e.*, u.name AS student_name, u.username, u.phone, u.xp, u.points_spent, g.name AS group_name, a.name AS decided_by_name
     FROM exchanges e JOIN users u ON u.id = e.user_id LEFT JOIN groups g ON g.id = u.group_id LEFT JOIN users a ON a.id = e.decided_by
     WHERE e.status = ? ORDER BY e.id DESC LIMIT 300`,
  ).all(status);
  const totals = db.prepare("SELECT status, COUNT(*) AS n, COALESCE(SUM(amount),0) AS amount FROM exchanges GROUP BY status").all();
  res.json({ items: rows.map((x) => ({ ...x, balance: balanceOf(x) })), totals, settings: getSettings() });
});

r.post('/requests/:id', requireRole('admin', 'superadmin'), (req, res) => {
  const action = req.body?.action;
  if (!['approve', 'reject'].includes(action)) return res.status(400).json({ error: "Noto'g'ri amal" });
  const note = String(req.body?.note || '').slice(0, 500);
  const e = db.transaction(() => {
    const e = db.prepare("SELECT * FROM exchanges WHERE id = ? AND status = 'pending'").get(req.params.id);
    if (!e) return null;
    db.prepare("UPDATE exchanges SET status = ?, admin_note = ?, decided_by = ?, decided_at = datetime('now') WHERE id = ?")
      .run(action === 'approve' ? 'approved' : 'rejected', note, req.user.id, e.id);
    if (action === 'reject') db.prepare('UPDATE users SET points_spent = MAX(0, COALESCE(points_spent,0) - ?) WHERE id = ?').run(e.points, e.user_id);
    return e;
  })();
  if (!e) return res.status(404).json({ error: "So'rov topilmadi yoki allaqachon ko'rib chiqilgan" });
  const fmt = e.amount.toLocaleString('ru-RU');
  req.app.get('io')?.to(`user:${e.user_id}`).emit('notify', {
    type: 'exchange',
    text: action === 'approve' ? `✅ ${e.points} ball qabul qilindi: o'qish to'lovingizdan ${fmt} so'm chegirildi` : `❌ ${e.points} ballik so'rovingiz rad etildi, ballar qaytarildi`,
  });
  res.json({ ok: true });
});

r.put('/settings', requireRole('admin', 'superadmin'), (req, res) => {
  const { rate, minPoints, enabled } = req.body || {};
  const up = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
  if (rate !== undefined) { const v = Math.floor(Number(rate)); if (!(v >= 1 && v <= 100000)) return res.status(400).json({ error: "Kurs 1 dan 100 000 so'mgacha bo'lsin" }); up.run('rewards.rate', String(v)); }
  if (minPoints !== undefined) { const v = Math.floor(Number(minPoints)); if (!(v >= 1)) return res.status(400).json({ error: "Minimal ball 1 dan katta bo'lsin" }); up.run('rewards.minPoints', String(v)); }
  if (enabled !== undefined) up.run('rewards.enabled', enabled ? '1' : '0');
  res.json(getSettings());
});

export default r;
