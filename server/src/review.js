import { db } from './db.js';

/**
 * Yozma/og'zaki ishni kim tekshiradi: guruhining o'qituvchisi. O'quvchi hali guruhga qo'shilmagan
 * (yoki guruhida o'qituvchi yo'q) bo'lsa — istalgan o'qituvchi, ish e'tiborsiz qolmasligi uchun.
 */
const teacherOf = (studentId) => db.prepare('SELECT g.teacher_id FROM users u LEFT JOIN groups g ON g.id = u.group_id WHERE u.id = ?').get(studentId)?.teacher_id || null;

/** reviewedBy — egasiz ishni kim baholagan: boshqa o'qituvchi uning bahosini o'zgartira olmaydi */
export function canReview(user, studentId, reviewedBy = null) {
  if (['admin', 'superadmin'].includes(user.role)) return true;
  if (user.role !== 'teacher') return false;
  const t = teacherOf(studentId);
  return t ? t === user.id : !reviewedBy || reviewedBy === user.id;
}

/** SQL sharti (g — groups, a — ish jadvali): ikkita `?` ham o'qituvchi id si */
export const reviewWhere = (a) => `(g.teacher_id = ? OR (g.teacher_id IS NULL AND (${a}.reviewed_by IS NULL OR ${a}.reviewed_by = ?)))`;

export function notifyReviewers(req, studentId, text) {
  const t = teacherOf(studentId);
  const ids = t ? [t] : db.prepare("SELECT id FROM users WHERE role IN ('teacher','admin','superadmin') AND is_active = 1").all().map((x) => x.id);
  ids.forEach((id) => req.app.get('io')?.to(`user:${id}`).emit('notify', { type: 'submission', text }));
}

/** Insho so'zlari: so'z soni yetarli va bir xil so'z takrorlanib to'ldirilmagan bo'lishi kerak */
export function checkEssay(text, minWords) {
  const list = String(text).toLowerCase().split(/\s+/).filter((w) => /[a-z0-9]/.test(w)).map((w) => w.replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, ''));
  const min = Number(minWords) || 1;
  return { words: list.length, few: list.length < min, repeated: new Set(list).size < Math.ceil(min * 0.3) };
}
