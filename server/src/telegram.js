// Telegram Mini App: initData tekshiruvi va bot (/start, menyu tugmasi).
import crypto from 'node:crypto';
import { db } from './db.js';

const TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const APP_URL = process.env.PUBLIC_URL || process.env.WEBAPP_URL || '';
export const telegramEnabled = () => !!TOKEN;

try { db.exec('ALTER TABLE users ADD COLUMN telegram_id TEXT'); } catch {}
db.exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_telegram ON users(telegram_id) WHERE telegram_id IS NOT NULL');

// https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
export function verifyInitData(initData, maxAgeSec = 24 * 3600) {
  if (!TOKEN || !initData) return null;
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash) return null;
  params.delete('hash');
  const check = [...params.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`).join('\n');
  const secret = crypto.createHmac('sha256', 'WebAppData').update(TOKEN).digest();
  const calc = crypto.createHmac('sha256', secret).update(check).digest('hex');
  if (calc.length !== hash.length || !crypto.timingSafeEqual(Buffer.from(calc), Buffer.from(hash))) return null;
  const authDate = Number(params.get('auth_date') || 0);
  if (!authDate || Date.now() / 1000 - authDate > maxAgeSec) return null;
  try { return JSON.parse(params.get('user') || 'null'); } catch { return null; }
}

async function call(method, body = {}) {
  const res = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
  });
  const j = await res.json().catch(() => ({}));
  if (!j.ok && method !== 'getUpdates') console.warn(`[telegram] ${method}:`, j.description);
  return j;
}

const startText = (name) =>
  `Salom${name ? ', ' + name : ''}! 👋\n\n<b>EnglishHub</b> — ingliz tilini Beginner dan IELTS gacha o'rganish platformasi.\n\n📚 Har kuni yangi dars\n🎧 Reading, Listening, Writing, Speaking\n💬 O'qituvchi bilan chat\n🌐 Tarjimon va lug'at\n\nPastdagi tugmani bosib ilovani oching. Birinchi marta login va parolingiz bilan kiring — keyingi safar Telegram orqali avtomatik kirasiz.`;

export async function startBot() {
  if (!TOKEN || !APP_URL) return console.log('[telegram] bot o\'chirilgan (TELEGRAM_BOT_TOKEN yoki PUBLIC_URL yo\'q)');
  await call('setChatMenuButton', { menu_button: { type: 'web_app', text: 'EnglishHub', web_app: { url: APP_URL } } });
  await call('setMyCommands', { commands: [{ command: 'start', description: 'Ilovani ochish' }, { command: 'help', description: 'Yordam' }] });
  await call('setMyShortDescription', { short_description: "Ingliz tilini Beginner dan IELTS gacha o'rganing — har kuni yangi dars." });
  await call('setMyDescription', { description: "EnglishHub — ingliz tili o'quv platformasi. Kunlik darslar, o'qituvchi bilan chat, tarjimon. «Start» ni bosing va ilovani oching." });
  await call('deleteWebhook', {});
  console.log('[telegram] bot ishga tushdi');
  let offset = 0;
  for (;;) {
    try {
      const j = await call('getUpdates', { offset, timeout: 50, allowed_updates: ['message'] });
      for (const u of j.result || []) {
        offset = u.update_id + 1;
        const m = u.message;
        if (!m?.text || m.chat?.type !== 'private') continue;
        await call('sendMessage', {
          chat_id: m.chat.id,
          parse_mode: 'HTML',
          text: m.text.startsWith('/help')
            ? "Yordam:\n• Ilovani ochish — pastdagi «EnglishHub» tugmasi\n• Login/parolni o'qituvchingiz yoki administrator beradi\n• Yangi o'quvchi ilovada «Ro'yxatdan o'tish» orqali hisob ochishi mumkin"
            : startText(m.from?.first_name),
          reply_markup: { inline_keyboard: [[{ text: '🚀 Ilovani ochish', web_app: { url: APP_URL } }], [{ text: '🌐 Brauzerda ochish', url: APP_URL }]] },
        });
      }
      if (!j.ok) await new Promise((r) => setTimeout(r, 5000));
    } catch (e) {
      console.warn('[telegram] polling xatosi:', e.message);
      await new Promise((r) => setTimeout(r, 5000));
    }
  }
}
