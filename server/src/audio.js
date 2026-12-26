// Darslarning tayyor audiolari: client/public/lesson-audio/<matn xeshi>.mp3 (deploy/lesson-audio/make.py yasaydi).
// Matn o'zgarsa xesh ham o'zgaradi, shunda eski audio ishlatilmaydi va brauzer ovoziga qaytiladi.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const client = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'client');
const files = new Set(['dist', 'public'].flatMap((d) => { try { return fs.readdirSync(path.join(client, d, 'lesson-audio')); } catch { return []; } }));

export function audioFor(script) {
  if (!script) return null;
  const f = `${crypto.createHash('sha1').update(script).digest('hex').slice(0, 16)}.mp3`;
  return files.has(f) ? `/lesson-audio/${f}` : null;
}
