// 6 daraja x 36 dars. Oldingi 8 tadan dars (*.js) + yangi darslar (units/*.txt) shu yerda birlashtiriladi.
// Matn formati: units/PLAN.md oxirida. To'g'ri javob faylda doim birinchi yoziladi, bu yerda barqaror aralashtiriladi.
import fs from 'node:fs';
import { lesson } from './helpers.js';
import beginner from './beginner.js';
import elementary from './elementary.js';
import preIntermediate from './preIntermediate.js';
import intermediate from './intermediate.js';
import preIelts from './preIelts.js';
import ielts from './ielts.js';

// Oldingi 8 ta darsning yangi dasturdagi o'rni
const LEVELS = {
  beginner: { file: 'beginner', old: beginner, at: [1, 4, 7, 8, 13, 16, 19, 21], sources: ['cefr', 'egp', 'evp', 'learnEnglish'] },
  elementary: { file: 'elementary', old: elementary, at: [3, 7, 13, 16, 2, 19, 25, 31], sources: ['cefr', 'egp', 'evp', 'cambridge'] },
  'pre-intermediate': { file: 'pre-intermediate', old: preIntermediate, at: [3, 4, 13, 19, 8, 25, 27, 31], sources: ['cefr', 'egp', 'evp', 'cambridge'] },
  intermediate: { file: 'intermediate', old: intermediate, at: [10, 19, 3, 13, 2, 15, 28, 25], sources: ['cefr', 'egp', 'evp', 'cambridge'] },
  'pre-ielts': { file: 'pre-ielts', old: preIelts, at: [1, 2, 3, 7, 13, 19, 25, 31], sources: ['cefr', 'evp', 'ieltsOfficial', 'takeIelts'] },
  ielts: { file: 'ielts', old: ielts, at: [2, 7, 13, 4, 10, 19, 25, 35], sources: ['cefr', 'evp', 'ieltsOfficial', 'takeIelts'] },
};
export const LESSONS_PER_LEVEL = 36;

const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };
const FIXED = [['True', 'False', 'Not Given'], ['Yes', 'No', 'Not Given'], ['True', 'False'], ['Yes', 'No']];
function question(line) {
  const [q, ...opts] = line.split(' | ').map((x) => x.trim());
  const right = opts[0];
  const fixed = FIXED.find((f) => f.length === opts.length && opts.every((o) => f.includes(o)));
  const options = fixed ? [...fixed] : [...opts].sort((a, b) => hash(q + a) - hash(q + b));
  return [q, options, options.indexOf(right)];
}

// Eski darslarda to'g'ri javob ko'pincha bir xil o'rinda edi — ularni ham aralashtiramiz
const reshuffle = (sec) => ({ ...sec, questions: sec.questions.map((x) => {
  const [q, options, answer] = question([x.q, x.options[x.answer], ...x.options.filter((_, i) => i !== x.answer)].join(' | '));
  return { ...x, q, options, answer };
}) });

export function parseUnits(text) {
  const units = [];
  let u, mode = '';
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    if (line[0] === '@' || line[0] === '+') {
      const [, kind, n, rest] = line.match(/^([@+])(\d+)\s*(.*)$/);
      const [title, topic, cefr] = rest.split(' | ');
      u = { add: kind === '+', n: Number(n), title, topic, cefr, vocab: [], practice: [] };
      units.push(u); mode = '';
    } else if (/^G /.test(line)) u.grammar = line.slice(2);
    else if (/^N /.test(line)) u.grammarNote = line.slice(2);
    else if (/^E /.test(line)) u.examples = line.slice(2).split(' | ');
    else if (line === 'V' || line === 'P') mode = line;
    else if (/^R /.test(line)) { mode = 'R'; u.reading = { title: line.slice(2), text: '', q: [] }; }
    else if (line === 'L') { mode = 'L'; u.listening = { script: '', q: [] }; }
    else if (/^W \d/.test(line)) { const [min, prompt, uz] = line.slice(2).split(' | '); u.writing = { min: Number(min), prompt, uz }; mode = ''; }
    else if (/^S \d/.test(line)) { const [sec, prompt, uz, ...questions] = line.slice(2).split(' | '); u.speaking = { seconds: Number(sec), prompt, uz, questions }; mode = ''; }
    else if (mode === 'V') u.vocab.push(line.split(' = ').map((x) => x.trim()));
    else if (mode === 'P') { const i = line.lastIndexOf(' = '); u.practice.push({ q: line.slice(0, i), a: line.slice(i + 3).trim() }); }
    else if (mode === 'R' || mode === 'L') {
      const sec = mode === 'R' ? u.reading : u.listening;
      if (line.startsWith('? ')) sec.q.push(question(line.slice(2)));
      else if (mode === 'R') sec.text += (sec.text ? '\n\n' : '') + line;
      else sec.script += (sec.script ? ' ' : '') + line;
    } else throw new Error(`Tushunarsiz qator: ${line}`);
  }
  return units;
}

function buildLevel(level, { file, old, at, sources }) {
  const path = new URL(`./units/${file}.txt`, import.meta.url);
  const units = fs.existsSync(path) ? parseUnits(fs.readFileSync(path, 'utf8')) : [];
  const slots = Array(LESSONS_PER_LEVEL).fill(null);
  old.forEach((l, i) => {
    const more = units.find((u) => u.add && u.n === i + 1);
    slots[at[i] - 1] = { ...l, reading: reshuffle(l.reading), listening: reshuffle(l.listening), vocabulary: [...l.vocabulary, ...(more?.vocab || []).map(([word, uz, example]) => ({ word, uz, example }))], practice: more?.practice || [] };
  });
  const extra = old[0].extra;
  units.filter((u) => !u.add).forEach((u) => {
    if (slots[u.n - 1]) throw new Error(`${level}: ${u.n}-o'rin band`);
    let { vocab, practice, grammar, grammarNote, examples } = u;
    if (u.n % 6 === 0) {
      // Takrorlash darsi: so'z va mashqlar shu moduldagi 5 ta darsdan olinadi
      const mod = slots.slice(u.n - 6, u.n - 1).filter(Boolean);
      const pick = (arr, k) => [...arr].sort((a, b) => hash(u.n + (a.word || a.q)) - hash(u.n + (b.word || b.q))).slice(0, k);
      vocab = mod.flatMap((l) => pick(l.vocabulary, 4)).map((v) => [v.word, v.uz, v.example]);
      practice = mod.flatMap((l) => pick(l.practice, 3));
      grammar = `Review ${u.n / 6}: ${mod.map((l) => l.grammar.split(/[:(;]/)[0].trim()).join(' · ')}`;
      grammarNote = `Bu takrorlash darsi. Oldingi 5 ta darsdagi mavzular va so'zlarni mustahkamlaysiz: ${mod.map((l) => `«${l.title}»`).join(', ')}. Avval eski darslarning izohini bir ko'rib chiqing, keyin testni ishlang.`;
      examples = mod.map((l) => l.grammarExamples[0]).filter(Boolean);
    }
    const key = `${file}-u${String(u.n).padStart(2, '0')}`;
    slots[u.n - 1] = { ...lesson({ ...u, key, vocab, grammar, grammarNote, examples, sources, extra }), practice, review: u.n % 6 === 0 };
  });
  return slots.filter(Boolean);
}

export const CURRICULUM = Object.fromEntries(Object.entries(LEVELS).map(([k, v]) => [k, buildLevel(k, v)]));
