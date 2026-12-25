// Kunlik so'z takrorlash: o'tilgan darslar so'zlari va shaxsiy lug'at 1, 3, 7, 30 kun oralig'ida qayta so'raladi
import { db, parseLesson } from './db.js';
import { today, touchActivity } from './auth.js';
import { norm } from './routes/assignments.js';

db.exec(`
CREATE TABLE IF NOT EXISTS word_reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  word TEXT NOT NULL COLLATE NOCASE,
  uz TEXT NOT NULL,
  example TEXT DEFAULT '',
  lesson_id INTEGER,
  box INTEGER NOT NULL DEFAULT 0,
  due TEXT NOT NULL,
  last_day TEXT,
  UNIQUE(user_id, word)
);
CREATE INDEX IF NOT EXISTS idx_word_reviews_due ON word_reviews(user_id, due);
`);
try { db.exec('ALTER TABLE users ADD COLUMN words_bonus_day TEXT'); } catch {}

const STEPS = [1, 3, 7, 30]; // box → keyingi so'rovgacha kun; box = 4 — yodlangan
const DONE = STEPS.length;
const SET = 30; // bir o'tirishda ko'pi bilan
const BONUS = 5; // kunlik takrorlash tugagach, kuniga bir marta
const addDays = (d, n) => new Date(Date.parse(d) + n * 86400000).toISOString().slice(0, 10);
const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
// Shaxsiy so'z faqat lug'atda turgan va "yodlangan" deb belgilanmagan bo'lsa so'raladi
const ACTIVE = `(w.lesson_id IS NOT NULL OR EXISTS (SELECT 1 FROM saved_words s WHERE s.user_id = w.user_id AND s.word = w.word COLLATE NOCASE AND s.learned = 0))`;

const put = db.prepare(`INSERT INTO word_reviews (user_id, word, uz, example, lesson_id, due) VALUES (?,?,?,?,?,?)
  ON CONFLICT(user_id, word) DO UPDATE SET uz = excluded.uz, example = excluded.example, lesson_id = excluded.lesson_id
  WHERE excluded.lesson_id IS NOT NULL AND (word_reviews.lesson_id IS NULL OR (word_reviews.lesson_id = excluded.lesson_id AND (word_reviews.uz != excluded.uz OR word_reviews.example != excluded.example)))`);

const sync = db.transaction((userId) => {
  // Boshlangan har bir dars: birinchi topshirilgan kunidan keyingi kundan so'raladi
  db.prepare(`SELECT l.*, MIN(date(p.created_at, '+5 hours')) AS day FROM progress p JOIN lessons l ON l.id = p.lesson_id WHERE p.user_id = ? GROUP BY l.id`).all(userId).forEach(({ day, ...row }) => {
    (parseLesson(row).vocabulary || []).forEach((v) => { if (v.word && v.uz) put.run(userId, v.word, v.uz, v.example || '', row.id, addDays(day, STEPS[0])); });
  });
  db.prepare("SELECT word, translation, date(created_at, '+5 hours') AS day FROM saved_words WHERE user_id = ? AND learned = 0").all(userId).forEach((s) => {
    if (norm(s.translation) && s.translation !== '—' && norm(s.translation) !== norm(s.word)) put.run(userId, s.word, s.translation, '', null, addDays(s.day, STEPS[0]));
  });
});

// "goal (football)" → "goal": qavsdagi izohni yozish talab qilinmaydi
const bare = (s) => norm(String(s).replace(/\([^)]*\)/g, ' '));
const kindOf = (w) => (w.box === 0 ? 'uz' : w.box >= 2 && bare(w.word).split(' ').length <= 2 && !/[/…]|\.\.\./.test(w.word) && bare(w.word) ? 'type' : 'en');

function question(w, pool) {
  const kind = kindOf(w);
  const base = { id: w.id, kind, box: w.box, prompt: kind === 'uz' ? w.word : w.uz };
  if (kind === 'type') { const b = bare(w.word); return { ...base, hint: b[0], length: b.length }; }
  const field = kind === 'uz' ? 'uz' : 'word';
  const wrong = [];
  for (const x of shuffle(pool)) {
    if (norm(x.uz) === norm(w.uz) || norm(x.word) === norm(w.word) || wrong.some((y) => norm(y) === norm(x[field]))) continue;
    wrong.push(x[field]);
    if (wrong.length === 3) break;
  }
  return { ...base, options: shuffle([w[field], ...wrong]) };
}

const dueCount = (userId) => db.prepare(`SELECT COUNT(*) c FROM word_reviews w WHERE w.user_id = ? AND w.box < ${DONE} AND w.due <= ? AND ${ACTIVE}`).get(userId, today()).c;

export function dailyWords(user) {
  sync(user.id);
  const all = db.prepare(`SELECT w.* FROM word_reviews w WHERE w.user_id = ? AND ${ACTIVE}`).all(user.id);
  const waiting = all.filter((w) => w.box < DONE);
  const due = waiting.filter((w) => w.due <= today()).sort((a, b) => a.due.localeCompare(b.due) || a.id - b.id);
  let pool = all;
  if (due.length && pool.length < 12) {
    const l = parseLesson(db.prepare('SELECT * FROM lessons WHERE level = ? ORDER BY order_no, id').get(user.level || 'beginner'));
    pool = [...pool, ...(l?.vocabulary || [])];
  }
  const next = waiting.map((w) => w.due).filter((d) => d > today()).sort()[0] || null;
  return {
    due: due.length, total: all.length, learned: all.length - waiting.length, next,
    bonus: user.words_bonus_day === today() ? 0 : BONUS,
    items: due.slice(0, SET).map((w) => question(w, pool)),
  };
}

/** Javobni tekshiradi. Vaqti kelmagan so'z (shu kuni xato qilinib qayta so'ralgani) jadvalni o'zgartirmaydi. */
export function answerWord(user, id, given) {
  const w = db.prepare(`SELECT w.* FROM word_reviews w WHERE w.id = ? AND w.user_id = ?`).get(id, user.id);
  if (!w) return null;
  const g = bare(given);
  // Bir xil tarjimali boshqa o'tilgan so'z ham to'g'ri hisoblanadi
  const right = db.prepare('SELECT word, uz FROM word_reviews WHERE user_id = ?').all(user.id).filter((x) => norm(x.uz) === norm(w.uz)).map((x) => bare(x.word));
  const correct = !!norm(given) && (norm(given) === norm(w.uz) || norm(given) === norm(w.word) || (!!g && right.includes(g)));
  let xp = 0;
  if (w.box < DONE && w.due <= today()) {
    const box = correct ? w.box + 1 : 0;
    db.prepare('UPDATE word_reviews SET box = ?, due = ?, last_day = ? WHERE id = ?').run(box, addDays(today(), STEPS[Math.min(box, DONE - 1)]), today(), w.id);
    if (box === DONE && !w.lesson_id) db.prepare('UPDATE saved_words SET learned = 1 WHERE user_id = ? AND word = ? COLLATE NOCASE').run(user.id, w.word);
    const answered = db.prepare('SELECT COUNT(*) c FROM word_reviews WHERE user_id = ? AND last_day = ?').get(user.id, today()).c;
    if (user.words_bonus_day !== today() && (answered >= SET || dueCount(user.id) === 0)) {
      xp = BONUS;
      db.prepare('UPDATE users SET words_bonus_day = ? WHERE id = ?').run(today(), user.id);
    }
    touchActivity(user.id, xp);
  }
  return { correct, word: w.word, uz: w.uz, example: w.example, xp, left: dueCount(user.id) };
}

/** "Qayta o'rganish" bosilganda so'z boshidan so'raladi */
export const restartWord = (userId, word) => db.prepare('UPDATE word_reviews SET box = 0, due = ? WHERE user_id = ? AND word = ?').run(addDays(today(), STEPS[0]), userId, word);
