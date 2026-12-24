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

const BOT = {
  uz: { start: (name) => `Salom${name ? ', ' + name : ''}! 👋\n\n<b>EnglishHub</b> — ingliz tilini Beginner dan IELTS gacha o'rganish platformasi.\n\n📚 Haftada 3 ta yangi dars: har daraja 3 oy, 36 dars\n🎧 Reading, Listening, Writing, Speaking\n💬 O'qituvchi bilan chat\n🌐 Tarjimon va lug'at\n\nPastdagi tugmani bosib ilovani oching. Birinchi marta login va parolingiz bilan kiring — keyingi safar Telegram orqali avtomatik kirasiz.`,
    help: "Yordam:\n• Ilovani ochish — pastdagi «EnglishHub» tugmasi\n• Login/parolni o'qituvchingiz yoki administrator beradi\n• Yangi o'quvchi ilovada «Ro'yxatdan o'tish» orqali hisob ochishi mumkin",
    open: '🚀 Ilovani ochish', web: '🌐 Brauzerda ochish' },
  ru: { start: (name) => `Здравствуйте${name ? ', ' + name : ''}! 👋\n\n<b>EnglishHub</b> — платформа для изучения английского от Beginner до IELTS.\n\n📚 3 новых урока в неделю: каждый уровень — 3 месяца, 36 уроков\n🎧 Reading, Listening, Writing, Speaking\n💬 Чат с учителем\n🌐 Переводчик и словарь\n\nНажмите кнопку ниже, чтобы открыть приложение. В первый раз войдите с логином и паролем — дальше вход через Telegram будет автоматическим.`,
    help: 'Помощь:\n• Открыть приложение — кнопка «EnglishHub» внизу\n• Логин и пароль выдаёт учитель или администратор\n• Новый ученик может зарегистрироваться в приложении',
    open: '🚀 Открыть приложение', web: '🌐 Открыть в браузере' },
  en: { start: (name) => `Hello${name ? ', ' + name : ''}! 👋\n\n<b>EnglishHub</b> is a platform for learning English from Beginner to IELTS.\n\n📚 3 new lessons a week: each level is 3 months, 36 lessons\n🎧 Reading, Listening, Writing, Speaking\n💬 Chat with your teacher\n🌐 Translator and dictionary\n\nPress the button below to open the app. Log in with your username and password the first time, and Telegram will sign you in automatically after that.`,
    help: 'Help:\n• Open the app with the “EnglishHub” button below\n• Your teacher or an administrator gives you a username and password\n• New students can sign up in the app',
    open: '🚀 Open the app', web: '🌐 Open in browser' },
};

export async function startBot() {
  if (!TOKEN || !APP_URL) return console.log('[telegram] bot o\'chirilgan (TELEGRAM_BOT_TOKEN yoki PUBLIC_URL yo\'q)');
  await call('setChatMenuButton', { menu_button: { type: 'web_app', text: 'EnglishHub', web_app: { url: APP_URL } } });
  await call('setMyCommands', { commands: [{ command: 'start', description: 'Ilovani ochish' }, { command: 'help', description: 'Yordam' }] });
  await call('setMyShortDescription', { short_description: "Ingliz tilini Beginner dan IELTS gacha o'rganing — 6 daraja, 216 dars." });
  await call('setMyDescription', { description: "EnglishHub — ingliz tili o'quv platformasi. 6 daraja, 216 dars, o'qituvchi bilan chat, tarjimon. «Start» ni bosing va ilovani oching." });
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
        const L = BOT[(m.from?.language_code || '').slice(0, 2)] || BOT.uz;
        await call('sendMessage', {
          chat_id: m.chat.id,
          parse_mode: 'HTML',
          text: m.text.startsWith('/help')
            ? L.help
            : L.start(m.from?.first_name),
          reply_markup: { inline_keyboard: [[{ text: L.open, web_app: { url: APP_URL } }], [{ text: L.web, url: APP_URL }]] },
        });
      }
      if (!j.ok) await new Promise((r) => setTimeout(r, 5000));
    } catch (e) {
      console.warn('[telegram] polling xatosi:', e.message);
      await new Promise((r) => setTimeout(r, 5000));
    }
  }
}
