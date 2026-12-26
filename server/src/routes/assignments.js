import { audioFor } from '../audio.js';
// O'qituvchi vazifalari (shablonlar asosida) va guruhning kunlik dasturini boshqarish.
import { checkEssay } from '../review.js';
import { lessonDates } from '../schedule.js';
import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import crypto from 'node:crypto';
import { db, parseLesson, UPLOAD_DIR } from '../db.js';
import { requireAuth, requireRole, touchActivity, today } from '../auth.js';

db.exec(`
CREATE TABLE IF NOT EXISTS assignments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  teacher_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  group_id INTEGER NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  instructions TEXT DEFAULT '',
  template TEXT DEFAULT 'custom',
  data TEXT NOT NULL,
  available_from TEXT,
  due_date TEXT,
  allow_retry INTEGER DEFAULT 0,
  replaces_lesson_id INTEGER,
  status TEXT DEFAULT 'active' CHECK (status IN ('active','archived')),
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_assignments_group ON assignments(group_id, status);
CREATE TABLE IF NOT EXISTS assignment_submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  assignment_id INTEGER NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  answers TEXT,
  result TEXT,
  score INTEGER DEFAULT 0,
  max_score INTEGER DEFAULT 0,
  status TEXT DEFAULT 'auto' CHECK (status IN ('auto','pending','reviewed')),
  feedback TEXT DEFAULT '',
  attempts INTEGER DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  UNIQUE(assignment_id, user_id)
);
CREATE TABLE IF NOT EXISTS group_plan (
  group_id INTEGER NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  lesson_id INTEGER NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  hidden INTEGER DEFAULT 0,
  skills_off TEXT DEFAULT '[]',
  note TEXT DEFAULT '',
  updated_at TEXT DEFAULT (datetime('now')),
  PRIMARY KEY (group_id, lesson_id)
);
`);

export const BLOCK_TYPES = ['mcq', 'truefalse', 'gapfill', 'matching', 'reading', 'listening', 'vocab', 'writing', 'speaking'];
const MANUAL = new Set(['writing', 'speaking']);
const QUESTION_BLOCKS = new Set(['mcq', 'reading', 'listening']);

export const norm = (s) => String(s ?? '').toLowerCase().replace(/[’‘`]/g, "'").replace(/[.,!?;:]+$/g, '').replace(/\s+/g, ' ').trim();
const alts = (s) => String(s ?? '').split('|').map(norm).filter(Boolean);
const GAP_RE = /\[([^\]]+)\]/g;
export const gapsOf = (text) => [...String(text || '').matchAll(GAP_RE)].map((m) => m[1]);

// ===== Kunlik dastur (guruh bo'yicha) =====
export function planFor(groupId) {
  if (!groupId) return {};
  const rows = db.prepare('SELECT * FROM group_plan WHERE group_id = ?').all(groupId);
  const repl = db.prepare("SELECT id, title, replaces_lesson_id FROM assignments WHERE group_id = ? AND status = 'active' AND replaces_lesson_id IS NOT NULL").all(groupId);
  const map = {};
  rows.forEach((r) => (map[r.lesson_id] = { hidden: !!r.hidden, skills_off: JSON.parse(r.skills_off || '[]'), note: r.note || '' }));
  repl.forEach((a) => {
    map[a.replaces_lesson_id] ||= { hidden: false, skills_off: [], note: '' };
    map[a.replaces_lesson_id].replacement = { id: a.id, title: a.title };
  });
  return map;
}

// ===== Tekshirish =====
function validateBlocks(blocks) {
  if (!Array.isArray(blocks) || !blocks.length) return "Kamida bitta topshiriq qo'shing";
  if (blocks.length > 30) return "Ko'pi bilan 30 ta topshiriq";
  for (const [i, b] of blocks.entries()) {
    const n = `${i + 1}-topshiriq`;
    if (!BLOCK_TYPES.includes(b.type)) return `${n}: noma'lum shablon`;
    if (QUESTION_BLOCKS.has(b.type)) {
      if (!b.questions?.length) return `${n}: savollar yo'q`;
      for (const q of b.questions) {
        if (!q.q?.trim() || (q.options || []).filter((o) => String(o).trim()).length < 2) return `${n}: har bir savolda matn va kamida 2 variant bo'lsin`;
        if (!(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length)) return `${n}: to'g'ri javobni belgilang`;
      }
      if (b.type === 'reading' && !b.text?.trim()) return `${n}: o'qish matni yo'q`;
      if (b.type === 'listening' && !b.script?.trim() && !b.audioUrl?.trim()) return `${n}: tinglash matni yoki audio havola kerak`;
    }
    if (b.type === 'truefalse' && !(b.items?.length && b.items.every((x) => x.s?.trim() && typeof x.answer === 'boolean'))) return `${n}: har bir gap va javobini kiriting`;
    if (b.type === 'gapfill' && !gapsOf(b.text).length) return `${n}: matnda [javob] ko'rinishidagi bo'sh joy bo'lsin`;
    if (b.type === 'matching' && !((b.pairs || []).length >= 2 && b.pairs.every((p) => p.left?.trim() && p.right?.trim()))) return `${n}: kamida 2 ta to'liq juftlik kiriting`;
    if (b.type === 'vocab' && !(b.items?.length && b.items.every((x) => x.word?.trim() && x.answer?.trim()))) return `${n}: so'z va tarjimalarni kiriting`;
    if ((b.type === 'writing' || b.type === 'speaking') && !b.prompt?.trim()) return `${n}: topshiriq matnini yozing`;
  }
  return null;
}

function maxOf(b) {
  if (MANUAL.has(b.type)) return 10;
  if (QUESTION_BLOCKS.has(b.type)) return b.questions.length;
  if (b.type === 'truefalse' || b.type === 'vocab') return b.items.length;
  if (b.type === 'gapfill') return gapsOf(b.text).length;
  if (b.type === 'matching') return b.pairs.length;
  return 0;
}

// Javoblarsiz ko'rinish (o'quvchi topshirishidan oldin)
function seeded(arr, seed) {
  const a = [...arr];
  let s = seed;
  for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function stripBlock(b, seed) {
  const base = { id: b.id, type: b.type, title: b.title || '', instructions: b.instructions || '', max: maxOf(b) };
  if (QUESTION_BLOCKS.has(b.type)) return { ...base, text: b.text, script: b.type === 'listening' ? b.script : undefined, audioUrl: b.audioUrl, audio: b.type === 'listening' && !b.audioUrl ? audioFor(b.script) : undefined, voice: b.voice, questions: b.questions.map(({ q, options }) => ({ q, options })) };
  if (b.type === 'truefalse') return { ...base, items: b.items.map(({ s }) => ({ s })) };
  if (b.type === 'gapfill') return { ...base, parts: String(b.text).split(GAP_RE).map((t, i) => (i % 2 ? { gap: true } : { t })) };
  if (b.type === 'matching') return { ...base, lefts: b.pairs.map((p) => p.left), rights: seeded(b.pairs.map((p) => p.right), seed) };
  if (b.type === 'vocab') return { ...base, items: b.items.map(({ word }) => ({ word })) };
  return { ...base, prompt: b.prompt, promptUz: b.promptUz, minWords: b.minWords, seconds: b.seconds };
}

// Avtomatik baholash
function gradeBlock(b, ans) {
  const max = maxOf(b);
  if (MANUAL.has(b.type)) return { max, score: 0, pending: true };
  let correct = [];
  if (QUESTION_BLOCKS.has(b.type)) {
    const a = Array.isArray(ans) ? ans : [];
    correct = b.questions.map((q, i) => a[i] !== null && a[i] !== undefined && a[i] !== '' && Number(a[i]) === q.answer);
  } else if (b.type === 'truefalse') {
    const a = Array.isArray(ans) ? ans : [];
    correct = b.items.map((x, i) => typeof a[i] === 'boolean' && a[i] === x.answer);
  } else if (b.type === 'gapfill') {
    const a = Array.isArray(ans) ? ans : [];
    correct = gapsOf(b.text).map((g, i) => alts(g).includes(norm(a[i])));
  } else if (b.type === 'matching') {
    const a = Array.isArray(ans) ? ans : [];
    correct = b.pairs.map((p, i) => norm(a[i]) === norm(p.right));
  } else if (b.type === 'vocab') {
    const a = Array.isArray(ans) ? ans : [];
    correct = b.items.map((x, i) => alts(x.answer).includes(norm(a[i])));
  }
  return { max, score: correct.filter(Boolean).length, correct };
}

function canManageGroup(user, groupId) {
  if (['admin', 'superadmin'].includes(user.role)) return !!db.prepare('SELECT 1 FROM groups WHERE id = ?').get(groupId);
  return !!db.prepare('SELECT 1 FROM groups WHERE id = ? AND teacher_id = ?').get(groupId, user.id);
}
const parseA = (a) => (a ? { ...a, data: JSON.parse(a.data), allow_retry: !!a.allow_retry } : null);
const parseS = (s) => (s ? { ...s, answers: s.answers ? JSON.parse(s.answers) : {}, result: s.result ? JSON.parse(s.result) : {} } : null);
const pct = (s) => (s && s.status !== 'pending' && s.max_score ? Math.round((100 * s.score) / s.max_score) : null);

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (_req, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${path.extname(file.originalname) || '.webm'}`),
  }),
  limits: { fileSize: 15 * 1024 * 1024, files: 10 },
  fileFilter: (_req, file, cb) => cb(null, /^audio\//.test(file.mimetype) || file.mimetype === 'video/webm'),
});

// ======================================================================
export const assignments = Router();
assignments.use(requireAuth);

// O'quvchi: mening vazifalarim
assignments.get('/my', (req, res) => {
  if (req.user.role !== 'student' || !req.user.group_id) return res.json([]);
  const rows = db.prepare(
    `SELECT a.id, a.title, a.instructions, a.template, a.data, a.available_from, a.due_date, a.replaces_lesson_id, a.created_at, u.name AS teacher_name
     FROM assignments a JOIN users u ON u.id = a.teacher_id
     WHERE a.group_id = ? AND a.status = 'active' AND (a.available_from IS NULL OR a.available_from <= ?) ORDER BY COALESCE(a.due_date, '9999') ASC, a.id DESC`,
  ).all(req.user.group_id, today());
  const subs = db.prepare('SELECT assignment_id, score, max_score, status, updated_at FROM assignment_submissions WHERE user_id = ?').all(req.user.id);
  const byA = Object.fromEntries(subs.map((s) => [s.assignment_id, s]));
  res.json(rows.map(({ data, ...a }) => {
    const d = JSON.parse(data);
    const s = byA[a.id];
    return { ...a, blocks: d.blocks.length, types: [...new Set(d.blocks.map((b) => b.type))], submission: s ? { ...s, percent: pct(s) } : null, overdue: !s && a.due_date && a.due_date < today() };
  }));
});

// O'qituvchi/admin: vazifalar ro'yxati
assignments.get('/', requireRole('teacher', 'admin', 'superadmin'), (req, res) => {
  const status = req.query.status === 'archived' ? 'archived' : 'active';
  const mine = req.user.role === 'teacher';
  const rows = db.prepare(
    `SELECT a.*, g.name AS group_name, g.level AS group_level, u.name AS teacher_name,
       (SELECT COUNT(*) FROM users s WHERE s.group_id = a.group_id AND s.role = 'student' AND s.is_active = 1) AS students,
       (SELECT COUNT(*) FROM assignment_submissions x WHERE x.assignment_id = a.id) AS submitted,
       (SELECT COUNT(*) FROM assignment_submissions x WHERE x.assignment_id = a.id AND x.status = 'pending') AS pending,
       (SELECT ROUND(AVG(100.0 * x.score / x.max_score)) FROM assignment_submissions x WHERE x.assignment_id = a.id AND x.status != 'pending' AND x.max_score > 0) AS average
     FROM assignments a JOIN groups g ON g.id = a.group_id JOIN users u ON u.id = a.teacher_id
     WHERE a.status = ? ${mine ? 'AND g.teacher_id = ?' : ''} ORDER BY a.id DESC`,
  ).all(...(mine ? [status, req.user.id] : [status]));
  res.json(rows.map((a) => {
    const d = JSON.parse(a.data);
    return { ...a, data: undefined, blocks: d.blocks.length, types: [...new Set(d.blocks.map((b) => b.type))], allow_retry: !!a.allow_retry };
  }));
});

// Tizim darsidan vazifa nusxasi (tahrirlash uchun)
assignments.get('/from-lesson/:lessonId', requireRole('teacher', 'admin', 'superadmin'), (req, res) => {
  const row = db.prepare('SELECT * FROM lessons WHERE id = ?').get(req.params.lessonId);
  if (!row) return res.status(404).json({ error: 'Dars topilmadi' });
  const l = parseLesson(row);
  const id = () => crypto.randomBytes(4).toString('hex');
  const qs = (arr) => (arr || []).map(({ q, options, answer }) => ({ q, options: [...options], answer }));
  const blocks = [];
  if (l.vocabulary?.length) blocks.push({ id: id(), type: 'vocab', title: "Yangi so'zlar", items: l.vocabulary.map((v) => ({ word: v.word, answer: v.uz })) });
  if (l.practice?.length) blocks.push({ id: id(), type: 'gapfill', title: 'Grammatika mashqi', text: l.practice.map((p, i) => `${i + 1}. ${p.q.replace('___', `[${p.a.split('/').join('|')}]`)}`).join('\n') });
  if (l.reading) blocks.push({ id: id(), type: 'reading', title: l.reading.title || 'Reading', text: l.reading.text, questions: qs(l.reading.questions) });
  if (l.listening) blocks.push({ id: id(), type: 'listening', title: l.listening.title || 'Listening', script: l.listening.script, voice: l.listening.voice, questions: qs(l.listening.questions) });
  if (l.writing) blocks.push({ id: id(), type: 'writing', title: 'Writing', prompt: l.writing.prompt, promptUz: l.writing.promptUz, minWords: l.writing.minWords });
  if (l.speaking) blocks.push({ id: id(), type: 'speaking', title: 'Speaking', prompt: [l.speaking.prompt, ...(l.speaking.questions || [])].join('\n'), promptUz: l.speaking.promptUz, seconds: l.speaking.seconds });
  res.json({ title: l.title, instructions: `${l.topic} · ${l.grammar}`, blocks });
});

assignments.get('/:id', (req, res) => {
  const a = parseA(db.prepare('SELECT a.*, g.name AS group_name, g.teacher_id AS group_teacher, u.name AS teacher_name FROM assignments a JOIN groups g ON g.id = a.group_id JOIN users u ON u.id = a.teacher_id WHERE a.id = ?').get(req.params.id));
  if (!a) return res.status(404).json({ error: 'Vazifa topilmadi' });
  if (req.user.role === 'student') {
    if (a.group_id !== req.user.group_id || a.status !== 'active' || (a.available_from && a.available_from > today())) return res.status(403).json({ error: 'Bu vazifa sizga tegishli emas' });
    const sub = parseS(db.prepare('SELECT * FROM assignment_submissions WHERE assignment_id = ? AND user_id = ?').get(a.id, req.user.id));
    const showAnswers = !!sub && !a.allow_retry;
    const blocks = a.data.blocks.map((b) => (showAnswers ? { ...stripBlock(b, a.id + req.user.id), key: b } : stripBlock(b, a.id + req.user.id)));
    return res.json({ ...a, data: undefined, blocks, submission: sub ? { ...sub, percent: pct(sub) } : null, canSubmit: !sub || a.allow_retry, overdue: a.due_date && a.due_date < today() });
  }
  if (!canManageGroup(req.user, a.group_id)) return res.status(403).json({ error: "Ruxsat yo'q" });
  res.json(a);
});

function readBody(req) {
  const b = req.body || {};
  const blocks = (b.blocks || []).map((x) => ({ ...x, id: x.id || crypto.randomBytes(4).toString('hex') }));
  return {
    title: String(b.title || '').trim(),
    instructions: String(b.instructions || ''),
    template: String(b.template || 'custom'),
    blocks,
    group_id: Number(b.group_id),
    available_from: b.available_from || today(),
    due_date: b.due_date || null,
    allow_retry: b.allow_retry ? 1 : 0,
    replaces_lesson_id: b.replaces_lesson_id ? Number(b.replaces_lesson_id) : null,
  };
}

function notifyGroup(req, groupId, text) {
  const io = req.app.get('io');
  db.prepare("SELECT id FROM users WHERE group_id = ? AND role = 'student'").all(groupId).forEach((s) => io?.to(`user:${s.id}`).emit('notify', { type: 'assignment', text }));
}

assignments.post('/', requireRole('teacher', 'admin', 'superadmin'), (req, res) => {
  const b = readBody(req);
  if (!b.title) return res.status(400).json({ error: 'Vazifa nomini yozing' });
  if (!canManageGroup(req.user, b.group_id)) return res.status(403).json({ error: 'Bu guruh sizga biriktirilmagan' });
  const err = validateBlocks(b.blocks);
  if (err) return res.status(400).json({ error: err });
  const info = db.prepare(
    `INSERT INTO assignments (teacher_id, group_id, title, instructions, template, data, available_from, due_date, allow_retry, replaces_lesson_id)
     VALUES (?,?,?,?,?,?,?,?,?,?)`,
  ).run(req.user.id, b.group_id, b.title, b.instructions, b.template, JSON.stringify({ blocks: b.blocks }), b.available_from, b.due_date, b.allow_retry, b.replaces_lesson_id);
  if (b.available_from <= today()) notifyGroup(req, b.group_id, `📝 Yangi vazifa: ${b.title}`);
  res.json({ id: info.lastInsertRowid });
});

assignments.put('/:id', requireRole('teacher', 'admin', 'superadmin'), (req, res) => {
  const a = db.prepare('SELECT * FROM assignments WHERE id = ?').get(req.params.id);
  if (!a || !canManageGroup(req.user, a.group_id)) return res.status(404).json({ error: 'Vazifa topilmadi' });
  if (req.body?.status && Object.keys(req.body).length === 1) {
    db.prepare("UPDATE assignments SET status = ?, updated_at = datetime('now') WHERE id = ?").run(req.body.status === 'archived' ? 'archived' : 'active', a.id);
    return res.json({ ok: true });
  }
  const b = readBody(req);
  if (!b.title) return res.status(400).json({ error: 'Vazifa nomini yozing' });
  if (!canManageGroup(req.user, b.group_id)) return res.status(403).json({ error: 'Bu guruh sizga biriktirilmagan' });
  const err = validateBlocks(b.blocks);
  if (err) return res.status(400).json({ error: err });
  db.prepare(
    `UPDATE assignments SET group_id=?, title=?, instructions=?, template=?, data=?, available_from=?, due_date=?, allow_retry=?, replaces_lesson_id=?, updated_at=datetime('now') WHERE id=?`,
  ).run(b.group_id, b.title, b.instructions, b.template, JSON.stringify({ blocks: b.blocks }), b.available_from, b.due_date, b.allow_retry, b.replaces_lesson_id, a.id);
  res.json({ ok: true });
});

assignments.delete('/:id', requireRole('teacher', 'admin', 'superadmin'), (req, res) => {
  const a = db.prepare('SELECT * FROM assignments WHERE id = ?').get(req.params.id);
  if (!a || !canManageGroup(req.user, a.group_id)) return res.status(404).json({ error: 'Vazifa topilmadi' });
  db.prepare('DELETE FROM assignments WHERE id = ?').run(a.id);
  res.json({ ok: true });
});

// O'quvchi topshiradi (bir nechta audio fayl bo'lishi mumkin: audio_<blockId>)
assignments.post('/:id/submit', requireRole('student'), upload.any(), (req, res) => {
  const a = parseA(db.prepare('SELECT * FROM assignments WHERE id = ?').get(req.params.id));
  if (!a || a.group_id !== req.user.group_id || a.status !== 'active') return res.status(404).json({ error: 'Vazifa topilmadi' });
  const existing = db.prepare('SELECT * FROM assignment_submissions WHERE assignment_id = ? AND user_id = ?').get(a.id, req.user.id);
  if (existing && !a.allow_retry) return res.status(400).json({ error: 'Bu vazifani allaqachon topshirgansiz' });
  if (existing?.status === 'reviewed') return res.status(400).json({ error: "O'qituvchi baholab bo'lgan" });
  let answers = req.body.answers;
  if (typeof answers === 'string') { try { answers = JSON.parse(answers); } catch { answers = {}; } }
  answers = answers && typeof answers === 'object' ? answers : {};
  const files = Object.fromEntries((req.files || []).map((f) => [f.fieldname.replace(/^audio_/, ''), f.filename]));
  const prevAnswers = existing?.answers ? JSON.parse(existing.answers) : {};

  const result = {};
  let score = 0, max = 0, pending = false;
  for (const b of a.data.blocks) {
    let ans = answers[b.id];
    if (b.type === 'writing') {
      const text = String(ans?.text ?? ans ?? '').trim();
      const { words, few, repeated } = checkEssay(text, b.minWords);
      if (few) return res.status(400).json({ error: `«${b.title || 'Writing'}»: kamida ${b.minWords || 1} ta so'z yozing` });
      if (repeated) return res.status(400).json({ error: "Bir xil so'zlar ko'p takrorlangan. Javobni to'liq gaplar bilan yozing" });
      ans = { text, words };
    }
    if (b.type === 'speaking') {
      const audio = files[b.id] || prevAnswers[b.id]?.audio;
      if (!audio) return res.status(400).json({ error: `«${b.title || 'Speaking'}»: ovozli javob yozib yuboring` });
      ans = { audio, transcript: String(ans?.transcript || '').slice(0, 5000), seconds: Number(ans?.seconds) || 0 };
    }
    answers[b.id] = ans ?? null;
    const g = gradeBlock(b, ans);
    result[b.id] = g;
    score += g.score; max += g.max;
    if (g.pending) pending = true;
  }
  const status = pending ? 'pending' : 'auto';
  db.prepare(
    `INSERT INTO assignment_submissions (assignment_id, user_id, answers, result, score, max_score, status, updated_at) VALUES (?,?,?,?,?,?,?, datetime('now'))
     ON CONFLICT(assignment_id, user_id) DO UPDATE SET answers=excluded.answers, result=excluded.result, score=excluded.score, max_score=excluded.max_score,
       status=excluded.status, updated_at=datetime('now'), attempts=attempts+1`,
  ).run(a.id, req.user.id, JSON.stringify(answers), JSON.stringify(result), score, max, status);
  const xp = existing ? 0 : score * 5 + 10;
  touchActivity(req.user.id, xp);
  if (pending) req.app.get('io')?.to(`user:${a.teacher_id}`).emit('notify', { type: 'submission', text: `${req.user.name}: «${a.title}» vazifasini topshirdi` });
  res.json({ ok: true, score, max, status, xp, percent: status === 'pending' ? null : max ? Math.round((100 * score) / max) : 0 });
});

// O'qituvchi: topshiriqlar (guruhdagi har bir o'quvchi bo'yicha)
assignments.get('/:id/submissions', requireRole('teacher', 'admin', 'superadmin'), (req, res) => {
  const a = parseA(db.prepare('SELECT a.*, g.name AS group_name FROM assignments a JOIN groups g ON g.id = a.group_id WHERE a.id = ?').get(req.params.id));
  if (!a || !canManageGroup(req.user, a.group_id)) return res.status(404).json({ error: 'Vazifa topilmadi' });
  const students = db.prepare("SELECT id, name, username FROM users WHERE group_id = ? AND role = 'student' ORDER BY name").all(a.group_id);
  const subs = db.prepare('SELECT * FROM assignment_submissions WHERE assignment_id = ?').all(a.id).map(parseS);
  const byU = Object.fromEntries(subs.map((s) => [s.user_id, s]));
  res.json({
    assignment: a,
    rows: students.map((s) => ({ student: s, submission: byU[s.id] ? { ...byU[s.id], percent: pct(byU[s.id]) } : null })),
  });
});

// O'qituvchi: writing/speaking bloklarini baholash
assignments.post('/submissions/:sid/grade', requireRole('teacher', 'admin', 'superadmin'), (req, res) => {
  const s = parseS(db.prepare('SELECT * FROM assignment_submissions WHERE id = ?').get(req.params.sid));
  if (!s) return res.status(404).json({ error: 'Topilmadi' });
  const a = parseA(db.prepare('SELECT * FROM assignments WHERE id = ?').get(s.assignment_id));
  if (!canManageGroup(req.user, a.group_id)) return res.status(403).json({ error: "Ruxsat yo'q" });
  const grades = req.body?.grades || {};
  const result = s.result;
  let bonus = 0;
  for (const b of a.data.blocks.filter((x) => MANUAL.has(x.type))) {
    const g = grades[b.id];
    if (!g) continue;
    const sc = Math.max(0, Math.min(10, Math.round(Number(g.score) || 0)));
    if (result[b.id]?.pending) bonus += sc * 2;
    result[b.id] = { ...result[b.id], max: 10, score: sc, feedback: String(g.feedback || '').slice(0, 3000), pending: false };
  }
  const score = Object.values(result).reduce((x, r) => x + (r.score || 0), 0);
  const stillPending = a.data.blocks.some((b) => MANUAL.has(b.type) && result[b.id]?.pending);
  const status = stillPending ? 'pending' : 'reviewed';
  const feedback = String(req.body?.feedback ?? s.feedback ?? '').slice(0, 3000);
  db.prepare("UPDATE assignment_submissions SET result = ?, score = ?, status = ?, feedback = ?, updated_at = updated_at WHERE id = ?").run(JSON.stringify(result), score, status, feedback, s.id);
  if (bonus) touchActivity(s.user_id, bonus);
  req.app.get('io')?.to(`user:${s.user_id}`).emit('notify', { type: 'review', text: `✅ «${a.title}» vazifangiz baholandi` });
  res.json({ ok: true, score, status });
});

// ======================================================================
// Kunlik dastur: guruh uchun tizim darslarini boshqarish
export const plan = Router();
plan.use(requireAuth, requireRole('teacher', 'admin', 'superadmin'));

plan.get('/groups', (req, res) => {
  const rows = req.user.role === 'teacher'
    ? db.prepare('SELECT id, name, level FROM groups WHERE teacher_id = ? ORDER BY name').all(req.user.id)
    : db.prepare('SELECT id, name, level FROM groups ORDER BY name').all();
  res.json(rows);
});

plan.get('/:groupId', (req, res) => {
  const gid = Number(req.params.groupId);
  if (!canManageGroup(req.user, gid)) return res.status(403).json({ error: "Ruxsat yo'q" });
  const group = db.prepare('SELECT * FROM groups WHERE id = ?').get(gid);
  const students = db.prepare("SELECT id, name, level, level_started_at FROM users WHERE group_id = ? AND role = 'student' AND is_active = 1").all(gid);
  // Guruhning boshlanish sanasi: o'quvchilarning eng ko'p uchraydigan boshlash sanasi
  const counts = {};
  students.filter((s) => s.level === group.level).forEach((s) => { const d = (s.level_started_at || today()).slice(0, 10); counts[d] = (counts[d] || 0) + 1; });
  const start = Object.entries(counts).sort((x, y) => y[1] - x[1])[0]?.[0] || today();
  const lessons = db.prepare('SELECT * FROM lessons WHERE level = ? ORDER BY order_no, id').all(group.level).map(parseLesson);
  const p = planFor(gid);
  const ids = students.map((s) => s.id);
  const prog = ids.length ? db.prepare(`SELECT lesson_id, user_id, skill FROM progress WHERE user_id IN (${ids.map(() => '?').join(',')})`).all(...ids) : [];
  const dates = lessonDates(start, group.schedule, lessons.length);
  res.json({
    group, start, students: students.length,
    lessons: lessons.map((l, i) => {
      const done = new Set(prog.filter((x) => x.lesson_id === l.id).map((x) => x.user_id)).size;
      const date = dates[i];
      return {
        id: l.id, day: i + 1, date, title: l.title, topic: l.topic, grammar: l.grammar, cefr: l.cefr, is_custom: l.is_custom,
        when: date < today() ? 'past' : date === today() ? 'today' : 'future',
        started: done, plan: p[l.id] || { hidden: false, skills_off: [], note: '' },
        counts: { vocabulary: (l.vocabulary?.length || 0) + (l.practice?.length || 0), reading: l.reading?.questions?.length || 0, listening: l.listening?.questions?.length || 0 },
      };
    }),
  });
});

plan.put('/:groupId/:lessonId', (req, res) => {
  const gid = Number(req.params.groupId);
  if (!canManageGroup(req.user, gid)) return res.status(403).json({ error: "Ruxsat yo'q" });
  const lid = Number(req.params.lessonId);
  const cur = planFor(gid)[lid] || { hidden: false, skills_off: [], note: '' };
  const b = req.body || {};
  const hidden = b.hidden !== undefined ? !!b.hidden : cur.hidden;
  const skills = (b.skills_off !== undefined ? b.skills_off : cur.skills_off).filter((s) => ['vocabulary', 'reading', 'listening', 'writing', 'speaking'].includes(s));
  const note = b.note !== undefined ? String(b.note).slice(0, 1000) : cur.note;
  db.prepare(
    `INSERT INTO group_plan (group_id, lesson_id, hidden, skills_off, note, updated_at) VALUES (?,?,?,?,?, datetime('now'))
     ON CONFLICT(group_id, lesson_id) DO UPDATE SET hidden=excluded.hidden, skills_off=excluded.skills_off, note=excluded.note, updated_at=datetime('now')`,
  ).run(gid, lid, hidden ? 1 : 0, JSON.stringify(skills), note);
  res.json(planFor(gid)[lid]);
});
