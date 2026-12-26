// Darajadan darajaga o'tish imtihoni: variant tuzish, baholash va natijani saqlash.
import crypto from 'node:crypto';
import { db, LEVELS } from './db.js';
import { CURRICULUM } from './content/course.js';
import { LEVEL_EXAMS } from './content/level-exams.js';

db.exec(`
CREATE TABLE IF NOT EXISTS level_exams (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  level TEXT NOT NULL,
  variant INTEGER NOT NULL,
  paper TEXT NOT NULL,
  answers TEXT DEFAULT '{}',
  result TEXT,
  percent INTEGER,
  passed INTEGER DEFAULT 0,
  started_at INTEGER NOT NULL,
  finished_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_level_exams_user ON level_exams(user_id, level);
`);

export const MINUTES = 45;
export const PASS = 70; // foiz
export const OPEN_AT = 0.8; // darslarning shuncha qismi tugasa ochiladi
export const RETRY_MS = 24 * 3600 * 1000;
export const nextLevel = (level) => LEVELS[LEVELS.indexOf(level) + 1] || null;
/** Oxirgi darajadan keyin daraja yo'q: u yerda imtihon o'rniga mock testlar */
export const hasExam = (level) => !!LEVEL_EXAMS[level] && !!nextLevel(level);

const shuffle = (a) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [x[i], x[j]] = [x[j], x[i]]; } return x; };

// "katta, yirik (hajm)" -> ['katta', 'yirik']: tarjimasi qisman mos so'z noto'g'ri variant bo'lib tushmasin
const sense = (uz) => uz.toLowerCase().replace(/\(.*?\)/g, '').split(/[,;/]/).map((x) => x.trim()).filter(Boolean);

/** 16 grammatika (har xil darslardan), 12 so'z, 6 Reading, 6 Listening = 40 savol */
export function makePaper(level, variant) {
  const lessons = CURRICULUM[level];
  // Qavsda yordamchi so'zi bor mashqlar afzal: darsdan tashqarida ham javobi bitta. Mavzu nomi ham ko'rsatiladi
  const grammar = shuffle(lessons).slice(0, 16).map((l) => { const cued = l.practice.filter((p) => /\(/.test(p.q)); const p = shuffle(cued.length ? cued : l.practice)[0]; return { q: p.q, a: p.a, topic: l.grammar }; });
  const all = lessons.flatMap((l) => l.vocabulary.map((v) => ({ word: v.word, uz: v.uz })));
  const vocab = shuffle(lessons).slice(0, 12).map((l) => {
    const right = shuffle(l.vocabulary)[0];
    const wrong = []; // tarjimasi ham, yozilishi ham boshqa so'zlar
    for (const v of shuffle(all)) {
      if (!sense(v.uz).some((x) => sense(right.uz).includes(x)) && v.word !== right.word && !wrong.some((x) => x.word === v.word)) wrong.push(v);
      if (wrong.length === 3) break;
    }
    const options = shuffle([right.word, ...wrong.map((x) => x.word)]);
    return { q: right.uz, options, answer: options.indexOf(right.word) };
  });
  const v = LEVEL_EXAMS[level][variant % LEVEL_EXAMS[level].length];
  return { grammar, vocab, reading: v.reading, listening: v.listening };
}

export const parseExam = (row) => row && { ...row, paper: JSON.parse(row.paper), answers: JSON.parse(row.answers || '{}'), result: row.result ? JSON.parse(row.result) : null };

/** Shu darajadagi oxirgi tugallangan imtihon (o'qituvchi ro'yxati uchun) */
export function lastExam(userId, level) {
  const x = db.prepare('SELECT id, percent, passed, finished_at FROM level_exams WHERE user_id = ? AND level = ? AND finished_at IS NOT NULL ORDER BY passed DESC, id DESC LIMIT 1').get(userId, level);
  return x ? { id: x.id, percent: x.percent, passed: !!x.passed, finished_at: new Date(x.finished_at).toISOString(), next: nextLevel(level) } : null;
}
