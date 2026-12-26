import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import crypto from 'node:crypto';
import { db, LEVELS, parseLesson, UPLOAD_DIR } from '../db.js';
import { requireAuth, requireRole, touchActivity, today } from '../auth.js';
import { planFor, norm } from './assignments.js';
import { lessonDates } from '../schedule.js';
import { audioFor } from '../audio.js';
import { canReview, reviewWhere, notifyReviewers, checkEssay } from '../review.js';

const r = Router();
r.use(requireAuth);

const SKILLS = ['reading', 'listening', 'writing', 'speaking'];

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (_req, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${path.extname(file.originalname) || '.webm'}`),
  }),
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => cb(null, /^audio\//.test(file.mimetype) || file.mimetype === 'video/webm'),
});

// Grammatika mashqi: "/" — bir nechta to'g'ri variant, qisqa va to'liq shakl teng (isn't = is not)
const full = (s) => norm(s).replace(/\bwon't\b/g, 'will not').replace(/\bcan't\b|\bcan not\b/g, 'cannot').replace(/n't\b/g, ' not').replace(/'re\b/g, ' are').replace(/'ll\b/g, ' will').replace(/'ve\b/g, ' have').replace(/\bi'm\b/g, 'i am');
export const gapOk = (given, a) => !!norm(given) && a.split('/').some((x) => full(x) === full(given));

/** Javoblarni yashirib, o'quvchiga xavfsiz ko'rinish */
function stripAnswers(lesson) {
  const strip = (sec) => sec && { ...sec, questions: (sec.questions || []).map(({ answer, explain, ...q }) => q) };
  return { ...lesson, reading: strip(lesson.reading), listening: strip(lesson.listening), practice: (lesson.practice || []).map(({ q }) => ({ q })) };
}

function progressFor(userId, lessonId) {
  const rows = db.prepare('SELECT * FROM progress WHERE user_id = ? AND lesson_id = ?').all(userId, lessonId);
  const map = {};
  rows.forEach((p) => (map[p.skill] = { ...p, answer: p.answer ? JSON.parse(p.answer) : null }));
  return map;
}

export function courseFor(user) {
  const lessons = db.prepare('SELECT id, level, order_no, title, topic, data FROM lessons WHERE level = ? ORDER BY order_no, id').all(user.level || 'beginner');
  // Guruhning har dars kunida (odatda haftada 3 marta) bitta yangi dars ochiladi
  const schedule = user.group_id ? db.prepare('SELECT schedule FROM groups WHERE id = ?').get(user.group_id)?.schedule : '';
  const dates = lessonDates(user.level_started_at || today(), schedule, lessons.length);
  const unlocked = dates.filter((d) => d <= today()).length;
  const done = db.prepare('SELECT lesson_id, skill, status, score, max_score FROM progress WHERE user_id = ?').all(user.id);
  const byLesson = {};
  done.forEach((p) => ((byLesson[p.lesson_id] ||= []).push(p)));
  let todayLesson = null;
  const plan = planFor(user.group_id);
  const list = lessons.map((l, idx) => {
    const d = JSON.parse(l.data);
    const skills = byLesson[l.id] || [];
    const pl = plan[l.id] || {};
    const required = SKILLS.filter((s) => !(pl.skills_off || []).includes(s));
    const doneSkills = SKILLS.filter((s) => skills.some((p) => p.skill === s));
    const locked = idx >= Math.max(1, unlocked) && !skills.length; // boshlangan dars qayta yopilmaydi
    // O'qituvchi darsni yashirgan yoki o'z vazifasi bilan almashtirgan bo'lsa — "skipped"
    const skipped = pl.hidden || !!pl.replacement || required.length === 0;
    const status = locked ? 'locked' : skipped ? 'skipped' : required.every((s) => doneSkills.includes(s)) ? 'completed' : doneSkills.length ? 'in-progress' : 'available';
    const item = {
      id: l.id, order_no: l.order_no, title: l.title, topic: l.topic, grammar: d.grammar, cefr: d.cefr, status, doneSkills, day: idx + 1, date: dates[idx],
      required, note: pl.note || '', replacement: pl.replacement || null,
    };
    if (!locked && status !== 'completed' && status !== 'skipped' && !todayLesson) todayLesson = item;
    return item;
  });
  return { level: user.level, lessons: list, today: todayLesson, unlocked: Math.min(unlocked, lessons.length), total: lessons.length, nextDate: list.find((l) => l.status === 'locked')?.date || null };
}

// O'quvchining kursi va bugungi darsi
r.get('/course', (req, res) => {
  if (req.user.role !== 'student') return res.json({ lessons: [], today: null });
  res.json(courseFor(req.user));
});

// Barcha darslar (o'qituvchi/admin uchun) — daraja bo'yicha
r.get('/', (req, res) => {
  const level = LEVELS.includes(req.query.level) ? req.query.level : null;
  const rows = level
    ? db.prepare('SELECT * FROM lessons WHERE level = ? ORDER BY order_no, id').all(level)
    : db.prepare('SELECT * FROM lessons ORDER BY level, order_no, id').all();
  res.json(
    rows.map((row) => {
      const l = parseLesson(row);
      return { id: l.id, level: l.level, order_no: l.order_no, title: l.title, topic: l.topic, grammar: l.grammar, cefr: l.cefr, is_custom: l.is_custom, created_by: l.created_by, sources: l.sources };
    }),
  );
});

r.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM lessons WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Dars topilmadi' });
  const lesson = parseLesson(row);
  if (lesson.listening) lesson.listening.audio = audioFor(lesson.listening.script);
  if (req.user.role !== 'student') return res.json({ ...lesson, progress: {} });
  if (lesson.level !== req.user.level) return res.status(403).json({ error: 'Bu dars sizning darajangizga tegishli emas' });
  const course = courseFor(req.user);
  const item = course.lessons.find((l) => l.id === lesson.id);
  if (!item || item.status === 'locked') return res.status(403).json({ error: "Bu dars hali ochilmagan. Darslar guruh jadvali bo'yicha ochiladi" });
  if (item.status === 'skipped') return res.status(403).json({ error: item.replacement ? `O'qituvchingiz bu darsni «${item.replacement.title}» vazifasi bilan almashtirgan` : "O'qituvchingiz bu darsni dasturdan olib tashlagan" });
  const progress = progressFor(req.user.id, lesson.id);
  const pl = planFor(req.user.group_id)[lesson.id] || {};
  const safe = stripAnswers(lesson);
  // Topshirilgan bo'limlar uchun to'g'ri javoblarni ko'rsatamiz
  ['reading', 'listening'].forEach((s) => {
    if (progress[s]) safe[s] = lesson[s];
  });
  if (Array.isArray(progress.vocabulary?.answer?.__g)) {
    safe.practice = lesson.practice || [];
    progress.vocabulary.gapCorrect = safe.practice.map((p, i) => gapOk(progress.vocabulary.answer.__g[i], p.a));
  }
  res.json({ ...safe, progress, skills_off: pl.skills_off || [], teacher_note: pl.note || '' });
});

// ===== Topshirish =====
r.post('/:id/submit', upload.single('audio'), (req, res) => {
  if (req.user.role !== 'student') return res.status(403).json({ error: "Faqat o'quvchilar topshiradi" });
  const row = db.prepare('SELECT * FROM lessons WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Dars topilmadi' });
  const lesson = parseLesson(row);
  const item = courseFor(req.user).lessons.find((l) => l.id === lesson.id);
  if (!item || item.status === 'locked') return res.status(403).json({ error: 'Dars hali ochilmagan' });

  const skill = req.body.skill;
  if (![...SKILLS, 'vocabulary'].includes(skill)) return res.status(400).json({ error: "Noto'g'ri bo'lim" });
  const existing = db.prepare('SELECT * FROM progress WHERE user_id = ? AND lesson_id = ? AND skill = ?').get(req.user.id, lesson.id, skill);
  if (existing?.status === 'reviewed') return res.status(400).json({ error: "Bu vazifa allaqachon o'qituvchi tomonidan baholangan" });

  let score = 0, max = 0, status = 'auto', answer = null, audioPath = existing?.audio_path || null, xp = 0, result = {};
  let answers = req.body.answers;
  if (typeof answers === 'string') { try { answers = JSON.parse(answers); } catch { answers = null; } }

  if (skill === 'reading' || skill === 'listening') {
    const qs = lesson[skill]?.questions || [];
    max = qs.length;
    const arr = Array.isArray(answers) ? answers : [];
    result.correct = qs.map((q, i) => Number(arr[i]) === q.answer);
    score = result.correct.filter(Boolean).length;
    answer = arr;
    result.answers = qs.map((q) => q.answer);
    result.explain = qs.map((q) => q.explain || '');
    xp = existing ? 0 : score * 5 + 5;
  } else if (skill === 'vocabulary') {
    const vocab = lesson.vocabulary || [];
    const practice = lesson.practice || [];
    max = vocab.length + practice.length;
    const obj = answers && typeof answers === 'object' && !Array.isArray(answers) ? answers : {};
    const gaps = practice.map((_, i) => String(obj.__g?.[i] ?? '').slice(0, 200));
    answer = { ...Object.fromEntries(vocab.map((v) => [v.word, String(obj[v.word] ?? '').slice(0, 200)])), __g: gaps };
    result.correct = vocab.map((v) => norm(answer[v.word]) === norm(v.uz));
    result.gapCorrect = practice.map((p, i) => gapOk(gaps[i], p.a));
    result.gapAnswers = practice.map((p) => p.a);
    score = [...result.correct, ...result.gapCorrect].filter(Boolean).length;
    xp = existing ? 0 : score;
  } else if (skill === 'writing') {
    const text = String(req.body.text || '').trim();
    const minWords = lesson.writing?.minWords || 20;
    const { words, few, repeated } = checkEssay(text, minWords);
    if (few) return res.status(400).json({ error: `Kamida ${minWords} ta so'z yozing (hozir ${words} ta)` });
    if (repeated) return res.status(400).json({ error: "Bir xil so'zlar ko'p takrorlangan. Javobni to'liq gaplar bilan yozing" });
    answer = { text, words };
    status = 'pending';
    max = 10;
    xp = existing ? 0 : 15;
  } else if (skill === 'speaking') {
    if (req.file) audioPath = req.file.filename;
    if (!audioPath) return res.status(400).json({ error: 'Ovozli javobingizni yozib yuboring' });
    answer = { transcript: String(req.body.transcript || '').slice(0, 5000), seconds: Number(req.body.seconds) || 0 };
    status = 'pending';
    max = 10;
    xp = existing ? 0 : 15;
  }

  if (existing && status === 'auto') {
    // Baho birinchi urinishda qo'yiladi: javoblar ko'rsatilgandan keyingi urinish faqat mashq
    db.prepare("UPDATE progress SET last_percent = ?, attempts = COALESCE(attempts,1)+1, updated_at = datetime('now') WHERE id = ?").run(max ? Math.round((100 * score) / max) : 0, existing.id);
    result.first = { score: existing.score, max: existing.max_score };
  } else db.prepare(
    `INSERT INTO progress (user_id, lesson_id, skill, score, max_score, answer, audio_path, status, updated_at)
     VALUES (?,?,?,?,?,?,?,?, datetime('now'))
     ON CONFLICT(user_id, lesson_id, skill) DO UPDATE SET score=excluded.score, max_score=excluded.max_score, answer=excluded.answer,
       audio_path=excluded.audio_path, status=excluded.status, updated_at=datetime('now'), attempts=COALESCE(attempts,1)+1`,
  ).run(req.user.id, lesson.id, skill, score, max, JSON.stringify(answer), audioPath, status);

  touchActivity(req.user.id, xp);
  if (status === 'pending') notifyReviewers(req, req.user.id, `${req.user.name}: yangi ${skill} vazifasi`);
  res.json({ ok: true, skill, score, max, status, xp, ...result, course: courseFor(db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id)) });
});

// ===== O'qituvchi: o'quvchilarning barcha uy vazifalari =====
function canSeeStudent(viewer, studentId) {
  if (viewer.role !== 'teacher') return true;
  return !!db.prepare("SELECT 1 FROM users u JOIN groups g ON g.id = u.group_id WHERE u.id = ? AND g.teacher_id = ?").get(studentId, viewer.id);
}
const pct = (p) => (p.status === 'pending' || !p.max_score ? null : Math.round((100 * p.score) / p.max_score));

r.get('/homework/list', requireRole('teacher', 'admin', 'superadmin'), (req, res) => {
  const where = [];
  const args = [];
  if (req.user.role === 'teacher') { where.push('g.teacher_id = ?'); args.push(req.user.id); }
  if (req.query.studentId) { where.push('u.id = ?'); args.push(Number(req.query.studentId)); }
  if (req.query.groupId) { where.push('u.group_id = ?'); args.push(Number(req.query.groupId)); }
  if (req.query.skill) { where.push('p.skill = ?'); args.push(String(req.query.skill)); }
  const rows = db.prepare(
    `SELECT p.id, p.user_id, p.lesson_id, p.skill, p.score, p.max_score, p.status, p.created_at, p.updated_at, p.attempts, p.last_percent,
            u.name AS student_name, u.username AS student_username, g.name AS group_name, l.title AS lesson_title, l.level, l.order_no
     FROM progress p JOIN users u ON u.id = p.user_id JOIN lessons l ON l.id = p.lesson_id LEFT JOIN groups g ON g.id = u.group_id
     ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY p.updated_at DESC LIMIT 500`,
  ).all(...args);
  const list = rows.map((p) => ({ ...p, percent: pct(p) }));
  const graded = list.filter((x) => x.percent !== null);
  const avg = (arr) => (arr.length ? Math.round(arr.reduce((a, x) => a + x.percent, 0) / arr.length) : null);
  const bySkill = {};
  ['vocabulary', ...SKILLS].forEach((sk) => { bySkill[sk] = avg(graded.filter((x) => x.skill === sk)); });
  res.json({
    items: list,
    summary: { total: list.length, average: avg(graded), pending: list.filter((x) => x.status === 'pending').length, lessons: new Set(list.map((x) => x.lesson_id)).size, bySkill },
  });
});

r.get('/homework/:progressId', requireRole('teacher', 'admin', 'superadmin'), (req, res) => {
  const p = db.prepare(
    `SELECT p.*, u.name AS student_name, g.name AS group_name, l.data AS lesson_data, l.title AS lesson_title, l.level, l.order_no
     FROM progress p JOIN users u ON u.id = p.user_id JOIN lessons l ON l.id = p.lesson_id LEFT JOIN groups g ON g.id = u.group_id WHERE p.id = ?`,
  ).get(req.params.progressId);
  if (!p) return res.status(404).json({ error: 'Topilmadi' });
  if (!canSeeStudent(req.user, p.user_id)) return res.status(403).json({ error: "Bu o'quvchi sizning guruhingizda emas" });
  const d = JSON.parse(p.lesson_data);
  const answer = p.answer ? JSON.parse(p.answer) : null;
  const out = { ...p, lesson_data: undefined, answer, percent: pct(p) };
  if (p.skill === 'reading' || p.skill === 'listening') {
    const arr = Array.isArray(answer) ? answer : [];
    out.items = (d[p.skill]?.questions || []).map((q, i) => {
      const chosen = arr[i] === undefined || arr[i] === null || arr[i] === '' ? null : Number(arr[i]);
      return { q: q.q, options: q.options, chosen, correct: q.answer, isCorrect: chosen === q.answer, explain: q.explain || '' };
    });
    out.text = p.skill === 'reading' ? d.reading?.text : d.listening?.script;
  } else if (p.skill === 'vocabulary') {
    const obj = answer && typeof answer === 'object' ? answer : {};
    // Mashqlar qo'shilishidan oldingi ishlarda faqat o'sha paytdagi so'zlar ko'rsatiladi
    const isNew = Array.isArray(obj.__g);
    out.gaps = isNew ? (d.practice || []).map((x, i) => ({ q: x.q, given: obj.__g[i] || '', correct: x.a, isCorrect: gapOk(obj.__g[i], x.a) })) : [];
    out.items = (d.vocabulary || []).filter((v) => isNew || v.word in obj).map((v) => {
      const given = (obj[v.word] || '').trim();
      return { word: v.word, given, correct: v.uz, isCorrect: given.toLowerCase() === v.uz.trim().toLowerCase() };
    });
  } else {
    out.task = d[p.skill];
  }
  res.json(out);
});

// ===== O'qituvchi: tekshirish =====
r.get('/review/submissions', requireRole('teacher', 'admin', 'superadmin'), (req, res) => {
  const status = req.query.status === 'reviewed' ? 'reviewed' : 'pending';
  const base = `SELECT p.*, u.name AS student_name, u.level AS student_level, g.name AS group_name, l.title AS lesson_title, l.data AS lesson_data
     FROM progress p JOIN users u ON u.id = p.user_id JOIN lessons l ON l.id = p.lesson_id LEFT JOIN groups g ON g.id = u.group_id
     WHERE p.status = ? AND p.skill IN ('writing','speaking')`;
  const rows =
    req.user.role === 'teacher'
      ? db.prepare(`${base} AND ${reviewWhere('p')} ORDER BY p.updated_at DESC LIMIT 200`).all(status, req.user.id, req.user.id)
      : db.prepare(base + ' ORDER BY p.updated_at DESC LIMIT 200').all(status);
  res.json(
    rows.map(({ lesson_data, ...p }) => {
      const d = JSON.parse(lesson_data);
      return { ...p, answer: p.answer ? JSON.parse(p.answer) : null, task: d[p.skill] };
    }),
  );
});

r.post('/review/:progressId', requireRole('teacher', 'admin', 'superadmin'), (req, res) => {
  const p = db
    .prepare("SELECT * FROM progress WHERE id = ? AND skill IN ('writing','speaking')")
    .get(req.params.progressId);
  if (!p) return res.status(404).json({ error: 'Topilmadi' });
  if (!canReview(req.user, p.user_id, p.reviewed_by)) return res.status(403).json({ error: p.reviewed_by ? "Bu ishni boshqa o'qituvchi baholagan" : "Bu o'quvchi sizning guruhingizda emas" });
  const score = Math.max(0, Math.min(10, Number(req.body.score) || 0));
  const feedback = String(req.body.feedback || '').slice(0, 5000);
  const firstReview = p.status !== 'reviewed';
  db.prepare("UPDATE progress SET score = ?, feedback = ?, status = 'reviewed', reviewed_by = ?, updated_at = datetime('now') WHERE id = ?").run(score, feedback, req.user.id, p.id);
  if (firstReview) db.prepare('UPDATE users SET xp = xp + ? WHERE id = ?').run(score * 2, p.user_id);
  req.app.get('io')?.to(`user:${p.user_id}`).emit('notify', { type: 'review', text: `Vazifangiz baholandi: ${score}/10` });
  res.json({ ok: true });
});

// O'quvchining baholangan ishlari va statistikasi
r.get('/me/results', (req, res) => {
  const rows = db
    .prepare(
      `SELECT p.id, p.skill, p.score, p.max_score, p.status, p.feedback, p.updated_at, p.attempts, p.last_percent, l.title AS lesson_title, l.id AS lesson_id
       FROM progress p JOIN lessons l ON l.id = p.lesson_id WHERE p.user_id = ? ORDER BY p.updated_at DESC LIMIT 100`,
    )
    .all(req.user.id);
  const bySkill = {};
  SKILLS.forEach((s) => {
    const list = rows.filter((x) => x.skill === s && x.status !== 'pending' && x.max_score > 0);
    bySkill[s] = list.length ? Math.round((100 * list.reduce((a, x) => a + x.score / x.max_score, 0)) / list.length) : 0;
  });
  res.json({ results: rows, bySkill });
});

// ===== Dars yaratish (o'qituvchi/admin) =====
function validateLesson(b) {
  if (!LEVELS.includes(b.level)) return "Daraja noto'g'ri";
  if (!b.title) return 'Dars nomi majburiy';
  if (!b.sources?.length && !b.sourceNote) return "Material manbasini ko'rsating";
  return null;
}

function lessonData(b) {
  const { level, order_no, title, topic, id, progress, is_custom, created_by, created_at, ...data } = b;
  if (data.listening) delete data.listening.audio; // har safar matndan topiladi
  return data;
}

// Umumiy dasturga dars qo'shish — faqat admin (o'qituvchilar guruhiga vazifa beradi)
r.post('/', requireRole('admin', 'superadmin'), (req, res) => {
  const b = req.body || {};
  const err = validateLesson(b);
  if (err) return res.status(400).json({ error: err });
  const max = db.prepare('SELECT COALESCE(MAX(order_no), 0) m FROM lessons WHERE level = ?').get(b.level).m;
  const info = db
    .prepare('INSERT INTO lessons (level, order_no, title, topic, data, is_custom, created_by) VALUES (?,?,?,?,?,1,?)')
    .run(b.level, Number(b.order_no) || max + 1, b.title, b.topic || '', JSON.stringify(lessonData(b)), req.user.id);
  res.json(parseLesson(db.prepare('SELECT * FROM lessons WHERE id = ?').get(info.lastInsertRowid)));
});

r.put('/:id', requireRole('teacher', 'admin', 'superadmin'), (req, res) => {
  const row = db.prepare('SELECT * FROM lessons WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Topilmadi' });
  if (req.user.role === 'teacher' && row.created_by !== req.user.id) return res.status(403).json({ error: "Faqat o'zingiz yaratgan darsni tahrirlay olasiz" });
  const b = { ...parseLesson(row), ...req.body };
  const err = validateLesson(b);
  if (err) return res.status(400).json({ error: err });
  db.prepare('UPDATE lessons SET level=?, order_no=?, title=?, topic=?, data=? WHERE id=?').run(b.level, Number(b.order_no) || row.order_no, b.title, b.topic || '', JSON.stringify(lessonData(b)), row.id);
  res.json(parseLesson(db.prepare('SELECT * FROM lessons WHERE id = ?').get(row.id)));
});

r.delete('/:id', requireRole('teacher', 'admin', 'superadmin'), (req, res) => {
  const row = db.prepare('SELECT * FROM lessons WHERE id = ?').get(req.params.id);
  if (!row) return res.json({ ok: true });
  if (req.user.role === 'teacher' && row.created_by !== req.user.id) return res.status(403).json({ error: "Ruxsat yo'q" });
  db.prepare('DELETE FROM lessons WHERE id = ?').run(row.id);
  res.json({ ok: true });
});

export default r;
