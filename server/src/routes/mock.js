import { canReview, reviewWhere, notifyReviewers } from '../review.js';
// IELTS mock testlar: vaqt serverda hisoblanadi, Listening/Reading avtomatik, Writing/Speaking o'qituvchi tomonidan baholanadi.
import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { db, UPLOAD_DIR } from '../db.js';
import { audioFor } from '../audio.js';
import { requireAuth, requireRole, touchActivity } from '../auth.js';
import { MOCK_TESTS, mockById } from '../content/mock.js';

db.exec(`
CREATE TABLE IF NOT EXISTS mock_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  test_id TEXT NOT NULL,
  sections TEXT NOT NULL,
  cur INTEGER DEFAULT 0,
  section_started INTEGER,
  answers TEXT DEFAULT '{}',
  result TEXT DEFAULT '{}',
  overall REAL,
  status TEXT DEFAULT 'in_progress' CHECK (status IN ('in_progress','pending','done')),
  feedback TEXT DEFAULT '',
  reviewed_by INTEGER,
  created_at TEXT DEFAULT (datetime('now')),
  finished_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_mock_user ON mock_attempts(user_id, status);
`);

const ORDER = ['listening', 'reading', 'writing', 'speaking'];
const GRACE = 30_000; // sekin internet uchun qo'shimcha vaqt
export const CRITERIA = {
  writing: ['task', 'coherence', 'lexis', 'grammar'],
  speaking: ['fluency', 'lexis', 'grammar', 'pronunciation'],
};

// 40 ta savolga to'g'ri javoblar -> band (Academic, e'lon qilingan o'rtacha jadval bo'yicha taxminiy)
const TABLE = {
  listening: [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [11, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1]],
  reading: [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1]],
};
export const bandFor = (sec, correct, total) => {
  const raw = Math.round((40 * correct) / total);
  return (TABLE[sec].find(([min]) => raw >= min) || [0, 0])[1];
};
export const roundBand = (x) => Math.floor(x * 2 + 0.5) / 2; // .25 -> .5, .75 -> 1

const norm = (s) => String(s ?? '').toLowerCase().replace(/[’‘`]/g, "'").replace(/[£$€,]/g, '').replace(/(\d)[:](\d)/g, '$1.$2')
  .replace(/-/g, ' ').replace(/[.!?;]+$/g, '').replace(/\s+/g, ' ').trim().replace(/^(the|a|an) (?=.)/, '');
export const isRight = (given, key) => {
  const g = norm(given);
  if (!g) return false;
  const digits = g.replace(/\s/g, '');
  return key.split('|').some((k) => norm(k) === g || (/^[\d.]+$/.test(norm(k)) && norm(k) === digits));
};

const parse = (a) => a && { ...a, sections: JSON.parse(a.sections), answers: JSON.parse(a.answers || '{}'), result: JSON.parse(a.result || '{}') };
const getA = (id) => parse(db.prepare('SELECT * FROM mock_attempts WHERE id = ?').get(id));
const save = (a) => db.prepare('UPDATE mock_attempts SET cur=?, section_started=?, answers=?, result=?, overall=?, status=?, finished_at=? WHERE id=?')
  .run(a.cur, a.section_started, JSON.stringify(a.answers), JSON.stringify(a.result), a.overall, a.status, a.finished_at, a.id);
const deadline = (a, t) => (a.section_started ? a.section_started + t.minutes[a.sections[a.cur]] * 60_000 : null);
const sqlNow = () => new Date().toISOString().slice(0, 19).replace('T', ' ');

function computeOverall(a) {
  const bands = ORDER.map((s) => a.result[s]?.band);
  a.overall = bands.every((b) => typeof b === 'number') ? roundBand(bands.reduce((x, y) => x + y, 0) / 4) : null;
}

function cleanAnswers(sec, t, raw) {
  const out = {};
  if (!raw || typeof raw !== 'object') return out;
  if (sec === 'listening' || sec === 'reading') {
    for (const n of Object.keys(t.key[sec])) if (raw[n]) out[n] = String(raw[n]).slice(0, 100);
  } else if (sec === 'writing') t.writing.forEach((_, i) => { if (raw[i]) out[i] = String(raw[i]).slice(0, 20000); });
  return out;
}

function finishSection(a, t, req) {
  const sec = a.sections[a.cur];
  const ans = a.answers[sec] || {};
  if (sec === 'listening' || sec === 'reading') {
    const key = t.key[sec];
    const nums = Object.keys(key);
    const right = nums.filter((n) => isRight(ans[n], key[n]));
    a.result[sec] = { correct: right.length, total: nums.length, right: right.map(Number), band: bandFor(sec, right.length, nums.length) };
  } else {
    // Hech narsa topshirilmagan bo'lsa, tekshiradigan narsa yo'q
    const any = Object.values(ans).some((v) => (sec === 'writing' ? String(v || '').trim() : v?.audio));
    a.result[sec] = any ? { pending: true } : { band: 0, empty: true };
  }
  a.cur += 1;
  a.section_started = null;
  if (a.cur < a.sections.length) return save(a);

  a.status = a.sections.some((s) => a.result[s]?.pending) ? 'pending' : 'done';
  a.finished_at = sqlNow();
  computeOverall(a);
  // XP faqat shu bo'lim birinchi marta ishlanganda (ball pulga almashadi, qayta yechib yig'ib bo'lmasin)
  const prev = db.prepare("SELECT sections FROM mock_attempts WHERE user_id = ? AND test_id = ? AND status != 'in_progress'").all(a.user_id, a.test_id);
  const seen = new Set(prev.flatMap((p) => JSON.parse(p.sections)));
  let xp = 0;
  a.sections.forEach((s) => { if (!seen.has(s) && a.result[s]?.correct) xp += a.result[s].correct * 2; });
  a.result.xp = xp;
  save(a);
  touchActivity(a.user_id, xp);
  if (a.status === 'pending') {
    const u = db.prepare('SELECT name FROM users WHERE id = ?').get(a.user_id);
    notifyReviewers(req, a.user_id, `🎓 ${u.name}: IELTS mock testni topshirdi`);
  }
}

// Vaqti o'tgan bo'limni saqlangan javoblar bilan yopadi
function settle(a, t, req) {
  const d = a.status === 'in_progress' && deadline(a, t);
  if (d && Date.now() > d + GRACE) finishSection(a, t, req);
  return a;
}

// Tabiiy ovozli audio yasalguncha eski testlarning zaxira fayllari
const OLD_AUDIO = ['academic-1', 'academic-2', 'academic-3', 'mini-1'];
const examPart = ({ audio, ...p }, i, testId, sec, done) => {
  if (sec !== 'listening') return p;
  const ready = audioFor(JSON.stringify(audio)); // tabiiy ovozli tayyor fayl bo'lsa, faqat o'sha ishlatiladi
  return ready ? { ...p, file: ready, ready: true, script: done ? audio : undefined } : { ...p, script: audio, file: OLD_AUDIO.includes(testId) ? `/mock-audio/${testId}-${i + 1}.mp3` : null };
};

function view(a, t) {
  const base = { id: a.id, test_id: a.test_id, title: t.title, kind: t.kind, minutes: t.minutes, sections: a.sections, cur: a.cur, status: a.status, created_at: a.created_at, finished_at: a.finished_at };
  if (a.status === 'in_progress') {
    const sec = a.sections[a.cur];
    const d = deadline(a, t);
    return { ...base, section: sec, started: !!d, remaining: d ? Math.max(0, d - Date.now()) : null, answers: a.answers[sec] || {}, content: d ? t[sec].map((p, i) => examPart(p, i, t.id, sec)) : null, parts: t[sec].length, count: t.counts[sec] };
  }
  const content = {}; const key = {};
  a.sections.forEach((s) => { content[s] = t[s].map((p, i) => examPart(p, i, t.id, s, true)); if (t.key[s]) key[s] = t.key[s]; });
  return { ...base, overall: a.overall, feedback: a.feedback, result: a.result, answers: a.answers, content, key };
}

const r = Router();
r.use(requireAuth);
const STAFF = ['teacher', 'admin', 'superadmin'];

const summary = (a) => ({ id: a.id, test_id: a.test_id, title: mockById(a.test_id)?.title, sections: a.sections, cur: a.cur, status: a.status, overall: a.overall, bands: Object.fromEntries(a.sections.map((s) => [s, a.result[s]?.band ?? null])), created_at: a.created_at, finished_at: a.finished_at });

r.get('/tests', (req, res) => {
  const attempts = db.prepare('SELECT * FROM mock_attempts WHERE user_id = ? ORDER BY id DESC LIMIT 100').all(req.user.id).map(parse)
    .filter((a) => mockById(a.test_id)).map((a) => summary(settle(a, mockById(a.test_id), req)));
  res.json({ tests: MOCK_TESTS.map((t) => ({ id: t.id, title: t.title, kind: t.kind, desc: t.desc, minutes: t.minutes, counts: t.counts, writing: t.writing.length, speaking: t.speaking.length })), attempts });
});

r.post('/tests/:id/start', requireRole('student'), (req, res) => {
  const t = mockById(req.params.id);
  if (!t) return res.status(404).json({ error: 'Test topilmadi' });
  const want = Array.isArray(req.body?.sections) ? req.body.sections : ORDER;
  const sections = ORDER.filter((s) => want.includes(s));
  if (!sections.length) return res.status(400).json({ error: "Bo'limni tanlang" });
  const open = db.prepare("SELECT id FROM mock_attempts WHERE user_id = ? AND status = 'in_progress'").get(req.user.id);
  if (open) return res.status(409).json({ error: 'Sizda tugallanmagan mock test bor. Avval uni davom ettiring yoki bekor qiling', id: open.id });
  const info = db.prepare('INSERT INTO mock_attempts (user_id, test_id, sections) VALUES (?,?,?)').run(req.user.id, t.id, JSON.stringify(sections));
  res.json({ id: info.lastInsertRowid });
});

function mine(req, res, next) {
  const a = getA(req.params.id);
  const t = a && mockById(a.test_id);
  if (!t || a.user_id !== req.user.id) return res.status(404).json({ error: 'Test topilmadi' });
  req.a = settle(a, t, req); req.t = t;
  next();
}
const active = (req, res, next) => {
  const a = req.a;
  if (a.status !== 'in_progress' || !a.section_started || a.sections[a.cur] !== (req.body?.section || req.query.section)) return res.status(409).json({ error: "Bu bo'lim vaqti tugagan", stale: true });
  next();
};


r.get('/attempts/:id', (req, res) => {
  const a = getA(req.params.id);
  const t = a && mockById(a.test_id);
  if (!t) return res.status(404).json({ error: 'Test topilmadi' });
  if (a.user_id === req.user.id) return res.json(view(settle(a, t, req), t));
  if (!STAFF.includes(req.user.role) || !canReview(req.user, a.user_id, a.reviewed_by)) return res.status(403).json({ error: "Ruxsat yo'q" });
  settle(a, t, req);
  if (a.status === 'in_progress') return res.status(400).json({ error: "O'quvchi hali testni tugatmagan" });
  const u = db.prepare('SELECT u.name, g.name AS group_name FROM users u LEFT JOIN groups g ON g.id = u.group_id WHERE u.id = ?').get(a.user_id);
  res.json({ ...view(a, t), student: u });
});

r.post('/attempts/:id/begin', mine, (req, res) => {
  const a = req.a;
  if (a.status === 'in_progress' && !a.section_started) { a.section_started = Date.now(); save(a); }
  res.json(view(a, req.t));
});

r.put('/attempts/:id/answers', mine, active, (req, res) => {
  const { a, t } = req; const sec = a.sections[a.cur];
  if (sec !== 'speaking') { a.answers[sec] = cleanAnswers(sec, t, req.body.answers); save(a); }
  res.json({ ok: true, remaining: Math.max(0, deadline(a, t) - Date.now()) });
});

r.post('/attempts/:id/finish', mine, active, (req, res) => {
  const { a, t } = req; const sec = a.sections[a.cur];
  if (sec !== 'speaking' && req.body.answers) a.answers[sec] = cleanAnswers(sec, t, req.body.answers);
  finishSection(a, t, req);
  res.json(view(a, t));
});

const upload = multer({
  storage: multer.diskStorage({ destination: UPLOAD_DIR, filename: (_q, _f, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.webm`) }),
  limits: { fileSize: 20 * 1024 * 1024, files: 1 },
  fileFilter: (_q, f, cb) => cb(null, /^audio\//.test(f.mimetype) || f.mimetype === 'video/webm'),
});
const unlink = (f) => f && fs.unlink(path.join(UPLOAD_DIR, path.basename(f)), () => {});

r.post('/attempts/:id/audio/:part', mine, active, upload.single('audio'), (req, res) => {
  const a = getA(req.a.id); const part = Number(req.params.part); // yuklash davomida o'zgargan bo'lishi mumkin
  const ok = req.file && a.status === 'in_progress' && a.sections[a.cur] === 'speaking' && req.t.speaking[part];
  if (!ok) { unlink(req.file?.filename); return res.status(400).json({ error: 'Ovozni saqlab bo\'lmadi' }); }
  a.answers.speaking ||= {};
  unlink(a.answers.speaking[part]?.audio);
  a.answers.speaking[part] = { audio: req.file.filename, transcript: String(req.body.transcript || '').slice(0, 8000), seconds: Number(req.body.seconds) || 0 };
  save(a);
  res.json(a.answers.speaking[part]);
});

r.delete('/attempts/:id', mine, (req, res) => {
  if (req.a.status !== 'in_progress') return res.status(400).json({ error: 'Tugallangan testni o\'chirib bo\'lmaydi' });
  Object.values(req.a.answers.speaking || {}).forEach((x) => unlink(x.audio));
  db.prepare('DELETE FROM mock_attempts WHERE id = ?').run(req.a.id);
  res.json({ ok: true });
});

// ===== O'qituvchi / admin =====
r.get('/review', requireRole(...STAFF), (req, res) => {
  const status = req.query.status === 'done' ? 'done' : 'pending';
  const teacher = req.user.role === 'teacher';
  // Vaqti o'tib, o'quvchi qaytib kirmagan testlarni ham yopib qo'yamiz
  db.prepare("SELECT * FROM mock_attempts WHERE status = 'in_progress' AND section_started IS NOT NULL").all().map(parse)
    .forEach((a) => { const t = mockById(a.test_id); if (t) settle(a, t, req); });
  const rows = db.prepare(
    `SELECT a.*, u.name AS student_name, g.name AS group_name FROM mock_attempts a JOIN users u ON u.id = a.user_id LEFT JOIN groups g ON g.id = u.group_id
     WHERE a.status = ? ${teacher ? `AND ${reviewWhere('a')}` : ''} ORDER BY a.finished_at DESC LIMIT 200`,
  ).all(...(teacher ? [status, req.user.id, req.user.id] : [status]));
  res.json(rows.map((x) => ({ ...summary(parse(x)), student_name: x.student_name, group_name: x.group_name })));
});

const okBand = (x) => typeof x === 'number' && x >= 0 && x <= 9 && Number.isInteger(x * 2);
r.post('/attempts/:id/grade', requireRole(...STAFF), (req, res) => {
  const a = getA(req.params.id); const t = a && mockById(a.test_id);
  if (!t || a.status === 'in_progress') return res.status(404).json({ error: 'Test topilmadi' });
  if (!canReview(req.user, a.user_id, a.reviewed_by)) return res.status(403).json({ error: "Bu o'quvchi sizning guruhingizda emas" });
  const avg = (sec, g) => CRITERIA[sec].reduce((x, c) => x + g[c], 0) / 4;
  for (const sec of ['writing', 'speaking']) {
    if (!a.sections.includes(sec) || a.result[sec]?.empty) continue;
    const g = req.body?.[sec];
    const n = sec === 'writing' ? t.writing.length : 1;
    if (!Array.isArray(g) || g.length !== n || !g.every((x) => x && CRITERIA[sec].every((c) => okBand(x[c])))) return res.status(400).json({ error: 'Barcha mezonlarga ball qo\'ying' });
    const scores = g.map((x) => avg(sec, x));
    // Writing: Task 2 ikki barobar og'irroq
    const band = roundBand(scores.length === 2 ? (scores[0] + 2 * scores[1]) / 3 : scores[0]);
    a.result[sec] = { band, criteria: g.map((x) => Object.fromEntries(CRITERIA[sec].map((c) => [c, x[c]]))) };
  }
  a.status = 'done';
  computeOverall(a);
  save(a);
  db.prepare('UPDATE mock_attempts SET feedback = ?, reviewed_by = ? WHERE id = ?').run(String(req.body?.feedback || '').slice(0, 5000), req.user.id, a.id);
  req.app.get('io')?.to(`user:${a.user_id}`).emit('notify', { type: 'review', text: `🎓 IELTS mock natijangiz tayyor${a.overall !== null ? `: ${a.overall.toFixed(1)}` : ''}` });
  res.json({ ok: true, overall: a.overall, result: a.result });
});

export default r;
