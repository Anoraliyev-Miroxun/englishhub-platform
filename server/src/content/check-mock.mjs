// Mock testlarni tekshirish: node server/src/content/check-mock.mjs
// 40+40 savol, javob matnda/ssenariyda bormi, takror savol yoki noto'g'ri kalit yo'qmi.
import { MOCK_TESTS } from './mock.js';
let bad = 0;
const flat = (s) => ` ${s.toLowerCase().replace(/[^a-z0-9.'öøéü]+/g, ' ')} `;
for (const t of MOCK_TESTS) {
  const say = (m) => { bad++; console.log(`${t.id}: ${m}`); };
  const want = t.kind === 'full' ? 40 : null; const info = [];
  for (const sec of ['listening', 'reading']) {
    if (want && t.counts[sec] !== want) say(`${sec} ${t.counts[sec]} ta savol`);
    t[sec].forEach((p, k) => {
      const text = sec === 'listening' ? p.audio.slice(1).map((x) => x[1]).join(' ') : p.paragraphs.join(' ');
      const body = flat(text); const bare = body.replace(/\./g, ' ').replace(/\s+/g, ' ');
      info.push(text.split(/\s+/).length);
      if (sec === 'listening') p.audio.forEach(([v]) => { if (!['N', 'F', 'M', 'F2', 'M2'].includes(v)) say(`ovoz ${v}`); });
      for (const g of p.groups) {
        const where = `${sec} ${k + 1} (${g.from}–${g.to})`;
        if (g.type === 'gap') for (let n = g.from; n <= g.to; n++) {
          const keys = t.key[sec][n].split('|');
          if (!keys.some((x) => bare.includes(flat(x).replace(/\./g, ' ').replace(/\s+/g, ' ')))) console.log(`  ko'ring: ${t.id} ${where} ${n}-savol "${keys[0]}" matnda aynan yo'q`);
        }
        if (g.type === 'match') {
          const L = g.options.map((o) => o[0]);
          g.items.forEach((x) => { if (!L.includes(t.key[sec][x.n])) say(`${where} ${x.n}: kalit`); });
          const used = g.items.map((x) => t.key[sec][x.n]);
          if (!g.options[0][1].startsWith('Paragraph') && new Set(used).size !== used.length) say(`${where}: bir javob ikki marta`);
          if (/^Paragraph/.test(g.options[0][1]) && g.options.length !== p.paragraphs.length) say(`${where}: abzas soni`);
        }
        if (g.type === 'mcq') g.items.forEach((x) => { if (!x.options['ABCD'.indexOf(t.key[sec][x.n])] || new Set(x.options).size !== x.options.length) say(`${where} ${x.n}: variant`); });
        if (/ng$/.test(g.type)) g.items.forEach((x) => { if (!(g.type === 'tfng' ? ['TRUE', 'FALSE', 'NOT GIVEN'] : ['YES', 'NO', 'NOT GIVEN']).includes(t.key[sec][x.n])) say(`${where} ${x.n}: kalit`); });
      }
    });
  }
  const mcq = [0, 0, 0, 0]; ['listening', 'reading'].forEach((s) => t[s].forEach((p) => p.groups.forEach((g) => { if (g.type === 'mcq') g.items.forEach((x) => mcq['ABCD'.indexOf(t.key[s][x.n])]++); })));
  console.log(`${t.id}: ${t.counts.listening}+${t.counts.reading} savol, so'zlar ${info.join('/')}, A/B/C/D ${mcq}`);
}
console.log(`${MOCK_TESTS.length} ta test, ${bad} muammo`);
process.exitCode = bad ? 1 : 0;
