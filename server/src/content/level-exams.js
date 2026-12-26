// Daraja imtihonining Reading va Listening matnlari (level-exams.txt): { beginner: [variant, variant], ... }
import fs from 'node:fs';
import { parseUnits } from './course.js';

const TEXT = fs.readFileSync(new URL('./level-exams.txt', import.meta.url), 'utf8');
const count = {};
// "@beginner" -> "@1 beginner": dars fayllari bilan bir xil o'quvchi (parser) ishlatiladi
const units = parseUnits(TEXT.replace(/^@([a-z-]+)$/gm, (_, lv) => `@${(count[lv] = (count[lv] || 0) + 1)} ${lv}`));
const qs = (list) => list.map(([q, options, answer]) => ({ q, options, answer }));

export const LEVEL_EXAMS = {};
for (const u of units) {
  (LEVEL_EXAMS[u.title] ||= []).push({
    reading: { title: u.reading.title, text: u.reading.text, questions: qs(u.reading.q) },
    listening: { script: u.listening.script, questions: qs(u.listening.q) },
  });
}
