// Dars Listening ssenariylarini gapiruvchilarga ajratadi va har biriga ovoz tanlaydi (jins bo'yicha).
// Natija: JSON — [{ key, level, no, file, speed, lines: [[ovoz, matn, kim], ...] }]
import crypto from 'node:crypto';
const { CURRICULUM } = await import('../../server/src/content/course.js');
const { LEVEL_EXAMS } = await import('../../server/src/content/level-exams.js');
const { MOCK_TESTS } = await import('../../server/src/content/mock.js');

const W = 'Laylo Anna Sevara Zilola Nilufar Rayhona Mum Mother Woman Oydin Nodira Rayhon Lola Kate Granddaughter Grandma Sara Durdona Jane Nigora Iroda Munisa Zarina Aziza Nargis Emma Dilya Malika Wife Anora Umida Zuhra Madina Gulya Daughter Dilnoza Sister Girl Grandmother Sasha Kamila Dilfuza Rano Lucy Gulnoz Sabina Oysha Laziza Mrs_Hall Grace Dildora Kamola Helen Mrs_Akhmedova Karimova Brandt Sevinch Umbrella'.split(' ');
const M = "Sardor Diyor Kamron Mark Dan Umid Son Alisher Ben Jamshid Tom Ravshan Bekzod Alex Olim Sam Jasur Harry Azamat Bobur Dad Sarvar Man Rustam Jahongir Amir Kevin Mr_Brown Botir Salesman Oybek Boy Shahzod Tim Husband Sherali Phil Aziz Feruz Behruz Nodir Chef Brother Timur Sobir Grandfather Kamol Nigel Dilshod Rakhimov Karl Laziz Father Alim Mr_Carter Otabek Farrukh Hale Jack Dale Yusupov Dr_Osei Sherzod Davron Commentator".split(' ');
const GENDER = Object.fromEntries([...W.map((x) => [x.replace('_', ' '), 'w']), ...M.map((x) => [x.replace('_', ' '), 'm'])]);
// Matndan ma'lum bo'lgan holatlar (Miss Nargiza, "my husband", Doctor Yuldasheva...)
const FIX = {
  'beginner 1': { A: 'w', B: 'm' }, 'beginner 3': { Teacher: 'w' }, 'beginner 4': { '': 'w' }, 'beginner 8': { '': 'm' }, 'elementary 6': { Caller: 'w' },
  'pre-intermediate 8': { Teacher: 'm' }, 'pre-intermediate 17': { Teacher: 'w', Student: 'm' }, 'pre-ielts 11': { Doctor: 'w' }, 'pre-ielts 15': { Teacher: 'm' },
  'exam-elementary 1': { Assistant: 'w', Caller: 'm' }, 'exam-elementary 2': { Presenter: 'w' }, 'exam-pre-intermediate 1': { Interviewer: 'm' }, 'exam-pre-intermediate 2': { Receptionist: 'm', Guest: 'w' },
  'exam-intermediate 1': { Presenter: 'm' }, 'exam-intermediate 2': { Manager: 'w' }, 'exam-pre-ielts 1': { Tutor: 'w' }, 'exam-pre-ielts 2': { Lecturer: 'w' },
  'pre-ielts 6': { Caller: 'm' }, 'ielts 6': { Presenter: 'w' }, 'ielts 15': { Doctor: 'w' }, 'ielts 28': { Doctor: 'w' },
};
// Gap boshida turib ":" bilan tugaydigan, lekin gapiruvchi bo'lmagan so'zlar
const NOT = new Set(['Question one', 'Next', 'Look', 'Second', 'Last one', 'Listen', 'Rule two', 'Now', 'First']);
const LABEL = /(^|[.!?…"”’')\]]\s+|\n)((?:Caller (?:one|two), )?(?:Radio drama narrator|Radio host|Quiz host|News reader|Examiner trainer|Woman's voice|[A-Z][A-Za-z'’]*\.?(?: [A-Z][a-z]+| one| two| three)?)):\s/g;
const SAME = { 'Radio drama narrator': 'Narrator', 'Radio host': 'Host', 'Quiz host': 'Host', "Woman's voice": 'Woman' };

export function split(script) {
  const out = []; let who = ''; let from = 0;
  for (const m of script.matchAll(LABEL)) {
    if (NOT.has(m[2])) continue;
    const text = script.slice(from, m.index + m[1].length).trim();
    if (text) out.push([who, text]);
    who = m[2].replace(/^Caller \w+, /, ''); who = SAME[who] || who;
    from = m.index + m[0].length;
  }
  const rest = script.slice(from).trim();
  if (rest) out.push([who, rest]);
  return out;
}

const VOICES = { w: ['bf_emma', 'af_heart', 'bf_isabella', 'af_bella'], m: ['bm_george', 'am_michael', 'bm_fable', 'am_fenrir'] };
const SPEED = { beginner: 0.82, elementary: 0.88, 'pre-intermediate': 0.93, intermediate: 0.97, 'pre-ielts': 1, ielts: 1 };

export const fileFor = (script) => crypto.createHash('sha1').update(script).digest('hex').slice(0, 16);

const jobs = [];
const all = [...Object.entries(CURRICULUM), ...Object.entries(LEVEL_EXAMS).map(([lv, list]) => [`exam-${lv}`, list])];
for (const [level, list] of all) list.forEach((l, i) => {
  const lines = split(l.listening.script); const id = `${level} ${i + 1}`;
  const names = [...new Set(lines.map((x) => x[0]))];
  const sex = {};
  names.forEach((n) => { sex[n] = FIX[id]?.[n] || GENDER[n]; });
  // Jinsi noma'lum (Teacher, Interviewer...) — suhbatdoshidan farq qilsin
  names.forEach((n, k) => { if (!sex[n]) { const near = names[k ? k - 1 : k + 1]; sex[n] = sex[near] ? (sex[near] === 'w' ? 'm' : 'w') : (i + k) % 2 ? 'm' : 'w'; } });
  const used = { w: i, m: i }; const voice = {};
  names.forEach((n) => { voice[n] = VOICES[sex[n]][used[sex[n]]++ % 4]; });
  jobs.push({ level, no: i + 1, file: fileFor(l.listening.script), speed: SPEED[level.replace('exam-', '')], lines: lines.map(([w, t]) => [voice[w], t, w]) });
});
// Mock testlar: gapiruvchilar ovozi ssenariyda belgilangan (N — diktor, F/F2 — ayol, M/M2 — erkak)
const MOCK = { N: 'bm_george', F: 'bf_emma', F2: 'af_heart', M: 'bm_fable', M2: 'am_michael' };
for (const t of MOCK_TESTS) t.listening.forEach((p, i) => jobs.push({ level: t.id, no: i + 1, file: fileFor(JSON.stringify(p.audio)), speed: 0.97, rate: '32k', lines: p.audio.map(([v, x]) => [MOCK[v], x, v]) }));
if (process.argv[1]?.endsWith('cast.mjs')) console.log(JSON.stringify(jobs));
