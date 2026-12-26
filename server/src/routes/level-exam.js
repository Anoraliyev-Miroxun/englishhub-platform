// Daraja imtihoni: o'quvchi topshiradi. Guruhsiz o'quvchi o'zi keyingi darajaga o'tadi, guruhdagini o'qituvchi o'tkazadi.
import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, requireRole, today, touchActivity } from '../auth.js';
import { audioFor } from '../audio.js';
import { canReview, notifyReviewers } from '../review.js';
import { courseFor, gapOk } from './lessons.js';
import { MINUTES, PASS, OPEN_AT, RETRY_MS, nextLevel, hasExam, makePaper, parseExam } from '../level-exam.js';

const GRACE = 30_000; // sekin internet uchun
const TITLES = { beginner: 'Beginner', elementary: 'Elementary', 'pre-intermediate': 'Pre-Intermediate', intermediate: 'Intermediate', 'pre-ielts': 'Pre-IELTS', ielts: 'IELTS' };
const r = Router();
r.use(requireAuth);

const PARTS = ['grammar', 'vocab', 'reading', 'listening'];
const items = (paper, part) => (part === 'grammar' || part === 'vocab' ? paper[part] : paper[part].questions);

function clean(paper, raw) {
  const out = {};
  for (const p of PARTS) {
    const src = Array.isArray(raw?.[p]) ? raw[p] : [];
    out[p] = items(paper, p).map((_, i) => (p === 'grammar' ? String(src[i] ?? '').slice(0, 80) : Number.isInteger(src[i]) ? src[i] : null));
  }
  return out;
}

function finish(x, req) {
  const right = {};
  PARTS.forEach((p) => { right[p] = items(x.paper, p).map((it, i) => (p === 'grammar' ? gapOk(x.answers[p]?.[i], it.a) : x.answers[p]?.[i] === it.answer)); });
  const total = PARTS.reduce((n, p) => n + right[p].length, 0);
  const score = PARTS.reduce((n, p) => n + right[p].filter(Boolean).length, 0);
  const percent = Math.round((100 * score) / total);
  const passed = 100 * score >= PASS * total;
  const u = db.prepare('SELECT id, name, level, group_id FROM users WHERE id = ?').get(x.user_id);
  const promoted = passed && !u.group_id && u.level === x.level;
  x.result = { right, score, total, promoted };
  Object.assign(x, { percent, passed: passed ? 1 : 0, finished_at: Date.now() });
  db.transaction(() => {
    db.prepare('UPDATE level_exams SET answers=?, result=?, percent=?, passed=?, finished_at=? WHERE id=?').run(JSON.stringify(x.answers), JSON.stringify(x.result), percent, x.passed, x.finished_at, x.id);
    if (promoted) db.prepare('UPDATE users SET level = ?, level_started_at = ? WHERE id = ?').run(nextLevel(x.level), today(), u.id);
  })();
  touchActivity(u.id, 0);
  if (u.group_id) notifyReviewers(req, u.id, `🏁 ${u.name}: ${TITLES[x.level]} daraja imtihoni — ${percent}%${passed ? " (o'tdi)" : ''}`);
  return x;
}

const expired = (x) => !x.finished_at && Date.now() > x.started_at + MINUTES * 60_000 + GRACE;
const load = (id, req) => { const x = parseExam(db.prepare('SELECT * FROM level_exams WHERE id = ?').get(id)); return x && expired(x) ? finish(x, req) : x; };
const openExam = (userId, req) => { const row = db.prepare('SELECT id FROM level_exams WHERE user_id = ? AND finished_at IS NULL ORDER BY id DESC').get(userId); const x = row && load(row.id, req); return x && !x.finished_at ? x : null; };

function view(x) {
  const base = { id: x.id, level: x.level, next: nextLevel(x.level), minutes: MINUTES, pass: PASS };
  const L = x.paper.listening; const audio = audioFor(L.script);
  if (!x.finished_at) {
    const hide = (list) => list.map(({ q, options, topic }) => ({ q, options, topic }));
    return {
      ...base, status: 'open', remaining: Math.max(0, x.started_at + MINUTES * 60_000 - Date.now()), answers: x.answers,
      paper: { grammar: hide(x.paper.grammar), vocab: hide(x.paper.vocab), reading: { ...x.paper.reading, questions: hide(x.paper.reading.questions) }, listening: { audio, script: audio ? undefined : L.script, questions: hide(L.questions) } },
    };
  }
  return { ...base, status: 'done', percent: x.percent, passed: !!x.passed, finished_at: new Date(x.finished_at).toISOString(), answers: x.answers, result: x.result, paper: { ...x.paper, listening: { ...L, audio } } };
}

// Imtihon ochiqmi va oldingi urinishlar
function state(user, req) {
  const open = openExam(user.id, req);
  user = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
  if (!hasExam(user.level)) return { level: user.level, next: null };
  const lessons = courseFor(user).lessons;
  const done = lessons.filter((l) => l.status === 'completed' || l.status === 'skipped').length;
  const need = Math.ceil(lessons.length * OPEN_AT);
  const past = db.prepare('SELECT id, percent, passed, finished_at FROM level_exams WHERE user_id = ? AND level = ? AND finished_at IS NOT NULL ORDER BY id DESC').all(user.id, user.level);
  const passed = past.some((p) => p.passed);
  const retry = !passed && past[0] ? past[0].finished_at + RETRY_MS : 0;
  return {
    level: user.level, next: nextLevel(user.level), minutes: MINUTES, pass: PASS, done, need, total: lessons.length, passed, grouped: !!user.group_id,
    ready: done >= need && !passed && Date.now() >= retry, retryAt: retry > Date.now() ? new Date(retry).toISOString() : null, openId: open?.id || null,
    past: past.map((p) => ({ id: p.id, percent: p.percent, passed: !!p.passed, finished_at: new Date(p.finished_at).toISOString() })),
  };
}

r.get('/', requireRole('student'), (req, res) => res.json(state(req.user, req)));

r.post('/start', requireRole('student'), (req, res) => {
  const s = state(req.user, req);
  if (s.openId) return res.json({ id: s.openId });
  if (!s.next) return res.status(400).json({ error: 'Bu darajada imtihon yo\'q' });
  if (s.passed) return res.status(400).json({ error: "Siz bu imtihondan o'tgansiz" });
  if (s.done < s.need) return res.status(403).json({ error: 'Imtihon ochilishi uchun avval darslarni tugating' });
  if (!s.ready) return res.status(403).json({ error: "Qayta topshirish uchun 1 kun kuting va xatolaringizni takrorlang" });
  const variant = db.prepare('SELECT COUNT(*) c FROM level_exams WHERE user_id = ? AND level = ?').get(req.user.id, s.level).c;
  const info = db.prepare('INSERT INTO level_exams (user_id, level, variant, paper, started_at) VALUES (?,?,?,?,?)').run(req.user.id, s.level, variant, JSON.stringify(makePaper(s.level, variant + req.user.id)), Date.now());
  res.json({ id: info.lastInsertRowid });
});

r.get('/:id', (req, res) => {
  const x = load(req.params.id, req);
  if (!x) return res.status(404).json({ error: 'Test topilmadi' });
  if (x.user_id !== req.user.id) {
    if (req.user.role === 'student' || !canReview(req.user, x.user_id)) return res.status(403).json({ error: "Ruxsat yo'q" });
    if (!x.finished_at) return res.status(400).json({ error: "O'quvchi hali testni tugatmagan" });
    return res.json({ ...view(x), student: db.prepare('SELECT name FROM users WHERE id = ?').get(x.user_id)?.name });
  }
  res.json(view(x));
});

function mine(req, res, next) {
  const x = load(req.params.id, req);
  if (!x || x.user_id !== req.user.id) return res.status(404).json({ error: 'Test topilmadi' });
  req.x = x; next();
}
r.put('/:id', mine, (req, res) => {
  if (req.x.finished_at) return res.status(409).json({ error: 'Imtihon vaqti tugagan' });
  db.prepare('UPDATE level_exams SET answers = ? WHERE id = ?').run(JSON.stringify(clean(req.x.paper, req.body?.answers)), req.x.id);
  res.json({ ok: true });
});
r.post('/:id/finish', mine, (req, res) => {
  if (!req.x.finished_at) {
    if (req.body?.answers) req.x.answers = clean(req.x.paper, req.body.answers);
    finish(req.x, req);
  }
  res.json(view(req.x));
});

export default r;
