// Interfeys tili (uz / ru / en). Faqat sayt yozuvlari tarjima qilinadi, o'quv mazmuni (dars, matn, savollar) o'zgarmaydi.
// Kalit — o'zbekcha matnning o'zi; lug'at: i18n-dict.js. Til almashganda sahifa qayta yuklanadi.
import DICT from './i18n-dict.js';

export const LANGS = [['uz', "O'zbekcha"], ['ru', 'Русский'], ['en', 'English']];
const KEY = 'eh_lang';
const stored = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
export const lang = LANGS.some(([id]) => id === stored()) ? stored() : 'uz';
const IDX = { ru: 0, en: 1 }[lang];
// Sahifada saqlanmagan yozuv bo'lsa, yangilashdan oldin so'raladi
const typed = new Set();
document.addEventListener('input', (e) => { if (e.target.closest?.('main, form') && e.target.matches('textarea, input:not([type=password])')) typed.add(e.target); });
export function setLang(id) {
  if (id === lang) return;
  if ([...typed].some((el) => el.isConnected && el.value.trim()) && !confirm(_t("Til almashsa sahifa yangilanadi va saqlanmagan yozuvlar o'chadi. Davom etasizmi?"))) return;
  try { localStorage.setItem(KEY, id); } catch { /* xotira yopiq */ }
  location.reload();
}
document.documentElement.lang = lang;
document.title = { uz: 'EnglishHub — Ingliz tili onlayn platformasi', ru: 'EnglishHub — онлайн-платформа английского языка', en: 'EnglishHub — online English platform' }[lang];

const fill = (s, a) => (a.length ? s.replace(/\{(\d)\}/g, (_, i) => { const v = a[i]; return v === null || v === undefined || v === false || v === true ? '' : Array.isArray(v) ? v.join('') : String(v); }) : s);

/** Interfeys matni. Chetdagi bo'shliqlar saqlanadi. */
export function _t(text, ...args) {
  let out = text;
  if (IDX !== undefined) {
    if (DICT[text]) out = DICT[text][IDX];
    else { const k = text.trim(); if (DICT[k]) out = text.match(/^\s*/)[0] + DICT[k][IDX] + text.match(/\s*$/)[0]; }
  }
  return fill(out, args);
}

/** Serverdan kelgan tayyor o'zbekcha matn (xato, bildirishnoma, tizim yozuvi). */
let patterns;
export function _s(text) {
  if (IDX === undefined || typeof text !== 'string') return text;
  if (DICT[text]) return DICT[text][IDX];
  // Aniqroq (uzunroq) andazalar oldin tekshiriladi
  patterns ||= Object.keys(DICT).filter((k) => SERVER.test(k)).sort((a, b) => b.length - a.length)
    .map((k) => ({ order: [...k.matchAll(/\{(\d)\}/g)].map((m) => Number(m[1])), re: new RegExp(`^${k.split(/\{\d\}/).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('([\\s\\S]+?)')}$`), out: DICT[k][IDX] }));
  for (const p of patterns) { const m = text.match(p.re); if (m) { const a = []; p.order.forEach((n, i) => { a[n] = m[i + 1]; }); return fill(p.out, a); } }
  return text;
}
const SERVER = /^\{0\}-topshiriq: |ovozli javob yozib yuboring|ta so'z yozing|^Balansingizda|ball almashtirish mumkin$|almashtirish so'rovi$|^✅ \{|^❌|^🎓|^📝|vazifasini topshirdi$|: yangi \{1\} vazifasi$|^Vazifangiz baholandi|^O'quvchi · |^Murojaat: |^Guruh: \{0\}$/;

const LOC = { uz: 'uz-UZ', ru: 'ru-RU', en: 'en-GB' }[lang];
export const locale = LOC;
const UZ_M = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const UZ_W = ['yakshanba', 'dushanba', 'seshanba', 'chorshanba', 'payshanba', 'juma', 'shanba'];
/** Kun va oy (ixtiyoriy hafta kuni, vaqt). Brauzerlarda o'zbekcha oy nomlari yo'qligi uchun qo'lda. */
export function dayMonth(d, { weekday, time } = {}) {
  const hm = time ? `, ${d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}` : '';
  if (lang === 'uz') return `${weekday ? `${UZ_W[d.getDay()]}, ` : ''}${d.getDate()}-${UZ_M[d.getMonth()]}${hm}`;
  return d.toLocaleDateString(LOC, { day: 'numeric', month: 'long', ...(weekday ? { weekday: 'long' } : {}) }) + hm;
}
