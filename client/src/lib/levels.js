import { _t } from './i18n.js';
export const LEVELS = [
  { id: 'beginner', name: 'Beginner', cefr: 'Pre-A1 – A1', color: 'from-emerald-400 to-teal-500', soft: 'bg-emerald-50 text-emerald-700', desc: _t("Noldan boshlovchilar uchun: salomlashish, o'zini tanishtirish, oddiy gaplar.") },
  { id: 'elementary', name: 'Elementary', cefr: 'A1 – A2', color: 'from-sky-400 to-blue-500', soft: 'bg-sky-50 text-sky-700', desc: _t("Kundalik mavzular, o'tgan va kelasi zamon, xarid, sayohat.") },
  { id: 'pre-intermediate', name: 'Pre-Intermediate', cefr: 'A2 – B1', color: 'from-indigo-400 to-violet-500', soft: 'bg-indigo-50 text-indigo-700', desc: _t("Hikoya qilish, shart gaplar, majhul nisbat, fikr bildirish.") },
  { id: 'intermediate', name: 'Intermediate', cefr: 'B1 – B2', color: 'from-fuchsia-400 to-purple-500', soft: 'bg-fuchsia-50 text-fuchsia-700', desc: _t("Murakkab grammatika, munozara, rasmiy xatlar, ravon nutq.") },
  { id: 'pre-ielts', name: 'Pre-IELTS', cefr: 'B1+ – B2 · Band 4.5–5.5', color: 'from-amber-400 to-orange-500', soft: 'bg-amber-50 text-amber-700', desc: _t("IELTS formati bilan tanishuv: 4 ko'nikma bo'yicha strategiyalar.") },
  { id: 'ielts', name: 'IELTS', cefr: 'B2 – C1 · Band 6–7.5+', color: 'from-rose-400 to-red-500', soft: 'bg-rose-50 text-rose-700', desc: _t("Band 7+ uchun: Writing Task 1/2, akademik Reading, Speaking Part 3.") },
];
export const levelOf = (id) => LEVELS.find((l) => l.id === id) || LEVELS[0];
export const ROLE_NAMES = { superadmin: _t("Super admin"), admin: _t("Administrator"), teacher: _t("O'qituvchi"), student: _t("O'quvchi") };
export const SKILL_NAMES = { reading: 'Reading', listening: 'Listening', writing: 'Writing', speaking: 'Speaking', vocabulary: _t("Lug'at") };
