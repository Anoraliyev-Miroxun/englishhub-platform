import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../auth.js';
import { dailyWords, answerWord, restartWord } from '../words.js';

const r = Router();
r.use(requireAuth);

const cache = new Map();
const LANGS = ['en', 'uz', 'ru', 'tr', 'kk', 'tg', 'ar', 'de', 'fr', 'es', 'ko', 'zh'];

async function googleFree(q, from, to) {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${from}&tl=${to}&dt=t&q=${encodeURIComponent(q)}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error('google ' + res.status);
  const data = await res.json();
  return { text: (data[0] || []).map((x) => x[0]).join(''), detected: data[2], engine: 'Google Translate' };
}

async function myMemory(q, from, to) {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=${from === 'auto' ? 'en' : from}|${to}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  const data = await res.json();
  if (!data?.responseData?.translatedText) throw new Error('mymemory');
  return { text: data.responseData.translatedText, engine: 'MyMemory' };
}

r.post('/translate', async (req, res) => {
  const q = String(req.body?.q || '').trim().slice(0, 3000);
  const from = req.body?.from === 'auto' || LANGS.includes(req.body?.from) ? req.body.from : 'auto';
  const to = LANGS.includes(req.body?.to) ? req.body.to : 'uz';
  if (!q) return res.json({ text: '' });
  const key = `${from}|${to}|${q}`;
  if (cache.has(key)) return res.json(cache.get(key));
  try {
    let out;
    try { out = await googleFree(q, from, to); } catch { out = await myMemory(q, from, to); }
    if (cache.size > 5000) cache.clear();
    cache.set(key, out);
    res.json(out);
  } catch {
    res.status(502).json({ error: "Tarjima xizmati hozir javob bermayapti. Birozdan so'ng urinib ko'ring" });
  }
});

// Inglizcha izohli lug'at (Free Dictionary API — Wiktionary asosida)
r.get('/dictionary/:word', async (req, res) => {
  const word = String(req.params.word || '').trim().toLowerCase().slice(0, 60);
  try {
    const resp = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`, { signal: AbortSignal.timeout(8000) });
    if (!resp.ok) return res.status(404).json({ error: "So'z lug'atda topilmadi" });
    const data = await resp.json();
    const e = data[0];
    res.json({
      word: e.word,
      phonetic: e.phonetic || e.phonetics?.find((p) => p.text)?.text || '',
      audio: e.phonetics?.find((p) => p.audio)?.audio || '',
      meanings: (e.meanings || []).slice(0, 4).map((m) => ({
        partOfSpeech: m.partOfSpeech,
        definitions: m.definitions.slice(0, 3).map((d) => ({ definition: d.definition, example: d.example })),
        synonyms: (m.synonyms || []).slice(0, 6),
      })),
      source: 'Free Dictionary API (dictionaryapi.dev, Wiktionary ma\'lumotlari asosida, CC BY-SA)',
    });
  } catch {
    res.status(502).json({ error: 'Lug\'at xizmati javob bermadi' });
  }
});

// Shaxsiy lug'at
r.get('/words', (req, res) => res.json(db.prepare('SELECT * FROM saved_words WHERE user_id = ? ORDER BY learned, id DESC').all(req.user.id)));

// Kunlik takrorlash
r.get('/words/daily', (req, res) => res.json(dailyWords(req.user)));
r.post('/words/daily/:id', (req, res) => {
  const out = answerWord(req.user, Number(req.params.id), String(req.body?.answer ?? '').slice(0, 300));
  if (!out) return res.status(404).json({ error: 'Topilmadi' });
  res.json(out);
});

r.post('/words', (req, res) => {
  const word = String(req.body?.word || '').trim().slice(0, 200);
  if (!word) return res.status(400).json({ error: "So'z bo'sh" });
  db.prepare(
    'INSERT INTO saved_words (user_id, word, translation, note) VALUES (?,?,?,?) ON CONFLICT(user_id, word) DO UPDATE SET translation = excluded.translation, note = excluded.note',
  ).run(req.user.id, word, String(req.body?.translation || '').slice(0, 500), String(req.body?.note || '').slice(0, 500));
  res.json({ ok: true });
});

r.put('/words/:id', (req, res) => {
  db.prepare('UPDATE saved_words SET learned = ? WHERE id = ? AND user_id = ?').run(req.body?.learned ? 1 : 0, req.params.id, req.user.id);
  const w = !req.body?.learned && db.prepare('SELECT word FROM saved_words WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (w) restartWord(req.user.id, w.word);
  res.json({ ok: true });
});

r.delete('/words/:id', (req, res) => {
  db.prepare('DELETE FROM saved_words WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  res.json({ ok: true });
});

export default r;
