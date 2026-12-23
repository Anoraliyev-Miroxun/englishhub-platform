import jwt from 'jsonwebtoken';
import { db } from './db.js';

export const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

export const ROLE_RANK = { student: 1, teacher: 2, admin: 3, superadmin: 4 };

export function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '30d' });
}

export function publicUser(u) {
  if (!u) return null;
  const { password_hash, telegram_id, ...rest } = u;
  return { ...rest, telegram_linked: !!telegram_id };
}

export function userFromToken(token) {
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const u = db.prepare('SELECT * FROM users WHERE id = ? AND is_active = 1').get(payload.id);
    return u || null;
  } catch {
    return null;
  }
}

export function requireAuth(req, res, next) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : req.query.token;
  const user = token && userFromToken(token);
  if (!user) return res.status(401).json({ error: 'Avval tizimga kiring' });
  req.user = user;
  next();
}

export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ error: "Bu amal uchun ruxsat yo'q" });
  }
  next();
};

/** Bugungi sana (Toshkent vaqti) YYYY-MM-DD */
export function today() {
  return new Date(Date.now() + 5 * 3600 * 1000).toISOString().slice(0, 10);
}

/** Har kuni faol bo'lsa streak va XP ni yangilaydi */
export function touchActivity(userId, xpGain = 0) {
  const u = db.prepare('SELECT streak, last_active_date FROM users WHERE id = ?').get(userId);
  if (!u) return;
  const t = today();
  let streak = u.streak || 0;
  if (u.last_active_date !== t) {
    const y = new Date(Date.parse(t) - 86400000).toISOString().slice(0, 10);
    streak = u.last_active_date === y ? streak + 1 : 1;
  }
  db.prepare('UPDATE users SET streak = ?, last_active_date = ?, xp = xp + ? WHERE id = ?').run(streak, t, xpGain, userId);
}
