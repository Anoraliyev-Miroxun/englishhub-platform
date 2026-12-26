import 'dotenv/config';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db } from './db.js';
import { CURRICULUM } from './content/course.js';

const DEFAULT_MATERIALS = [
  ['LearnEnglish — Grammar (A1–C1)', null, 'grammar', 'https://learnenglish.britishcouncil.org/grammar', "Darajalar bo'yicha grammatika tushuntirishlari va mashqlar.", 'British Council'],
  ['LearnEnglish — Listening practice', null, 'listening', 'https://learnenglish.britishcouncil.org/skills/listening', "A1 dan C1 gacha tinglash mashqlari, transkriptlari bilan.", 'British Council'],
  ['BBC Learning English', null, 'general', 'https://www.bbc.co.uk/learningenglish', "6 Minute English, talaffuz va yangiliklar orqali til o'rganish.", 'BBC'],
  ['English Vocabulary Profile', null, 'vocabulary', 'https://englishprofile.org/', "Har bir so'z qaysi CEFR darajasiga tegishli ekanini tekshirish uchun.", 'Cambridge University Press & Assessment'],
  ['Cambridge A2 Key — sample papers', 'elementary', 'exam', 'https://www.cambridgeenglish.org/exams-and-tests/key/preparation/', 'Rasmiy namunaviy testlar.', 'Cambridge University Press & Assessment'],
  ['Cambridge B1 Preliminary — sample papers', 'pre-intermediate', 'exam', 'https://www.cambridgeenglish.org/exams-and-tests/preliminary/preparation/', 'Rasmiy namunaviy testlar.', 'Cambridge University Press & Assessment'],
  ['Cambridge B2 First — sample papers', 'intermediate', 'exam', 'https://www.cambridgeenglish.org/exams-and-tests/first/preparation/', 'Rasmiy namunaviy testlar.', 'Cambridge University Press & Assessment'],
  ['IELTS — free practice tests', 'pre-ielts', 'exam', 'https://takeielts.britishcouncil.org/take-ielts/prepare/free-ielts-english-practice-tests', 'Rasmiy bepul IELTS mashq testlari.', 'British Council'],
  ['IELTS — official band descriptors', 'ielts', 'exam', 'https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail', 'Writing va Speaking baholash mezonlari.', 'IELTS (British Council, IDP, Cambridge)'],
];

/** Savol variantlari tartibi o'zgarsa, saqlangan javob raqamlarini yangi tartibga o'tkazadi */
function remapAnswers(lessonId, before, after) {
  for (const skill of ['reading', 'listening']) {
    const old = before[skill]?.questions || [];
    const now = after[skill]?.questions || [];
    if (JSON.stringify(old.map((q) => q.options)) === JSON.stringify(now.map((q) => q.options))) continue;
    db.prepare('SELECT id, answer FROM progress WHERE lesson_id = ? AND skill = ?').all(lessonId, skill).forEach((p) => {
      const arr = p.answer ? JSON.parse(p.answer) : null;
      if (!Array.isArray(arr)) return;
      const next = now.map((q) => {
        const i = old.findIndex((x) => x.q === q.q);
        const chosen = i < 0 || arr[i] === null || arr[i] === undefined || arr[i] === '' ? undefined : old[i].options[Number(arr[i])];
        const j = q.options.indexOf(chosen);
        return j < 0 ? null : j;
      });
      db.prepare('UPDATE progress SET answer = ? WHERE id = ?').run(JSON.stringify(next), p.id);
    });
  }
}

export function syncCurriculum() {
  const find = db.prepare("SELECT id, data FROM lessons WHERE is_custom = 0 AND json_extract(data, '$.key') = ?");
  const ins = db.prepare('INSERT INTO lessons (level, order_no, title, topic, data, is_custom) VALUES (?,?,?,?,?,0)');
  const upd = db.prepare('UPDATE lessons SET level = ?, order_no = ?, title = ?, topic = ?, data = ? WHERE id = ?');
  let added = 0;
  db.transaction(() => {
    for (const [level, lessons] of Object.entries(CURRICULUM)) {
      lessons.forEach((l, i) => {
        const { title, topic, ...data } = l;
        const row = find.get(l.key);
        if (row) { remapAnswers(row.id, JSON.parse(row.data), data); upd.run(level, i + 1, title, topic, JSON.stringify(data), row.id); }
        else { ins.run(level, i + 1, title, topic, JSON.stringify(data)); added++; }
      });
    }
  })();
  return added;
}

export function ensureSeed() {
  const added = syncCurriculum();
  if (added) console.log(`[seed] ${added} ta dars qo'shildi`);

  if (!db.prepare('SELECT COUNT(*) c FROM materials').get().c) {
    const ins = db.prepare('INSERT INTO materials (title, level, skill, url, description, source) VALUES (?,?,?,?,?,?)');
    DEFAULT_MATERIALS.forEach((m) => ins.run(...m));
  }
  // Manzili o'zgargan rasmiy sahifalar: bazadagi eski havolalarni yangilash
  const moved = db.prepare('UPDATE materials SET url = ? WHERE url = ?');
  moved.run('https://englishprofile.org/', 'https://www.englishprofile.org/wordlists');
  moved.run('https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail', 'https://ielts.org/researchers/our-research/ielts-scoring-in-detail');

  if (!db.prepare("SELECT 1 FROM users WHERE role = 'superadmin'").get()) {
    const username = (process.env.SUPERADMIN_USERNAME || 'superadmin').toLowerCase();
    const password = process.env.SUPERADMIN_PASSWORD || crypto.randomBytes(9).toString('base64url');
    db.prepare("INSERT INTO users (name, username, password_hash, role) VALUES (?, ?, ?, 'superadmin')").run('Super Admin', username, bcrypt.hashSync(password, 10));
    if (!process.env.SUPERADMIN_PASSWORD) {
      const dir = path.dirname(fileURLToPath(import.meta.url));
      const file = path.join(process.env.DATA_DIR || path.join(dir, '..', 'data'), 'superadmin-credentials.txt');
      fs.writeFileSync(file, `login: ${username}\nparol: ${password}\n`, { mode: 0o600 });
      console.log(`[seed] Superadmin yaratildi. Login ma'lumotlari: ${file}`);
    } else console.log(`[seed] Superadmin yaratildi: ${username}`);
  }

  if (process.env.SEED_DEMO === '1' && !db.prepare("SELECT 1 FROM users WHERE username = 'demo_teacher'").get()) {
    const hash = bcrypt.hashSync('demo12345', 10);
    const t = db.prepare("INSERT INTO users (name, username, password_hash, role, bio) VALUES ('Madina Karimova', 'demo_teacher', ?, 'teacher', 'CELTA, IELTS 8.0 · 6 yillik tajriba')").run(hash);
    db.prepare("INSERT INTO users (name, username, password_hash, role) VALUES ('Admin Demo', 'demo_admin', ?, 'admin')").run(hash);
    const g = db.prepare("INSERT INTO groups (name, level, teacher_id, schedule) VALUES ('Elementary A-1', 'elementary', ?, 'Du/Chor/Ju 16:30')").run(t.lastInsertRowid);
    const start = new Date(Date.now() - 3 * 86400000).toISOString().slice(0, 10);
    [['Aziz Rahimov', 'demo_student', 120], ['Kamola Yusupova', 'kamola', 260], ['Timur Saidov', 'timur', 80]].forEach(([n, u, xp]) =>
      db.prepare("INSERT INTO users (name, username, password_hash, role, level, group_id, xp, level_started_at) VALUES (?, ?, ?, 'student', 'elementary', ?, ?, ?)").run(n, u, hash, g.lastInsertRowid, xp, start),
    );
    console.log('[seed] Demo hisoblar yaratildi (parol: demo12345)');
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  ensureSeed();
  console.log('[seed] Tayyor');
}
