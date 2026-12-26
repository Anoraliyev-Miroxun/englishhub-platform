// Dars mazmunini tekshirish: node src/content/check-course.mjs
import { CURRICULUM, LESSONS_PER_LEVEL } from './course.js';
let bad = 0, total = 0; const all = new Set();
const say = (l, m) => { bad++; console.log(`${l.key}: ${m}`); };
for (const [level, ls] of Object.entries(CURRICULUM)) {
  const seen = new Map(); const pos = [0, 0, 0, 0];
  if (ls.length !== LESSONS_PER_LEVEL) console.log(`${level}: ${ls.length}/${LESSONS_PER_LEVEL} dars`);
  for (const l of ls) {
    total++;
    for (const f of ['title', 'topic', 'cefr', 'grammar', 'grammarNote']) if (!l[f]) say(l, `${f} yo'q`);
    if (l.vocabulary.length < 14) say(l, `so'z kam: ${l.vocabulary.length}`);
    if (l.practice.length < 8) say(l, `mashq kam: ${l.practice.length}`);
    const uz = new Set();
    for (const v of l.vocabulary) {
      if (!v.word || !v.uz || !v.example) say(l, `so'z to'liq emas: ${JSON.stringify(v)}`);
      if (uz.has(v.uz)) say(l, `takror tarjima: ${v.uz}`); uz.add(v.uz);
      { if (seen.has(v.word)) say(l, `takror so'z: ${v.word} (${seen.get(v.word)})`); seen.set(v.word, l.key); all.add(v.word); }
    }
    for (const p of l.practice) if (!p.q.includes('___') || !p.a) say(l, `mashq xato: ${p.q}`);
    for (const s of ['reading', 'listening']) {
      const q = l[s].questions; if (q.length < 3) say(l, `${s}: savol kam`);
      const len = (l[s].text || l[s].script).split(/\s+/).length; if (len < 38) say(l, `${s}: matn qisqa (${len})`);
      q.forEach((x) => { if (x.answer < 0 || x.options.length < 2 || new Set(x.options).size !== x.options.length || x.options.some((o) => !o)) say(l, `${s} savol xato: ${x.q}`); pos[x.answer]++; });
    }
    if (!l.writing?.prompt || !l.writing.promptUz || !(l.speaking?.questions?.length >= 3) || !l.speaking.promptUz) say(l, "writing/speaking to'liq emas");
  }
  console.log(`${level}: ${ls.length} dars, ${seen.size} so'z, ${ls.reduce((a, l) => a + l.reading.questions.length + l.listening.questions.length, 0)} savol, ${ls.reduce((a, l) => a + l.practice.length, 0)} mashq, javob o'rni ${pos}`);
}
const { FACT_SOURCES } = await import('./fact-sources.js');
const keys = new Set(Object.values(CURRICULUM).flat().map((l) => l.key));
for (const k of Object.keys(FACT_SOURCES)) if (!keys.has(k)) say({ key: k }, "fact-sources.js da bor, lekin bunday dars yo'q");
console.log(`Jami ${total} dars, ${all.size} xil so'z, ${bad} muammo`);
process.exitCode = bad ? 1 : 0;

// Tayyor audiosi yo'q darslar (deploy/lesson-audio)
const { audioFor } = await import('../audio.js');
const mute = Object.entries(CURRICULUM).flatMap(([lv, ls]) => ls.map((l, i) => [lv, i + 1, l.listening.script])).filter((x) => !audioFor(x[2]));
console.log(mute.length ? `Audiosi yo'q: ${mute.length} ta — ${mute.slice(0, 10).map((x) => `${x[0]} ${x[1]}`).join(', ')}` : "Hamma darsning audiosi bor");
