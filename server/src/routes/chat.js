import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../auth.js';

const r = Router();
const isStaff = (u) => ['admin', 'superadmin'].includes(u.role);

export const dmRoom = (a, b) => `dm:${Math.min(a, b)}:${Math.max(a, b)}`;

/** Ikki foydalanuvchi bir-biriga yozishi mumkinmi (o'qituvchi ↔ o'z o'quvchisi, admin ↔ hamma) */
function dmAllowed(u, other) {
  if (!other || !other.is_active) return false;
  if (isStaff(u) || isStaff(other)) return true;
  const teacherOf = (teacher, student) =>
    student.role === 'student' && !!db.prepare('SELECT 1 FROM groups WHERE id = ? AND teacher_id = ?').get(student.group_id || -1, teacher.id);
  if (u.role === 'teacher' && other.role === 'student') return teacherOf(u, other);
  if (u.role === 'student' && other.role === 'teacher') return teacherOf(other, u);
  if (u.role === 'teacher' && other.role === 'teacher') return true;
  return false;
}

export function canAccessRoom(u, room) {
  if (room === 'general') return true;
  if (room.startsWith('support:')) return isStaff(u) || Number(room.split(':')[1]) === u.id;
  if (room.startsWith('dm:')) {
    const [, a, b] = room.split(':').map(Number);
    if (u.id !== a && u.id !== b) return false;
    const other = db.prepare('SELECT * FROM users WHERE id = ?').get(u.id === a ? b : a);
    return dmAllowed(u, other);
  }
  if (room.startsWith('group:')) {
    const g = db.prepare('SELECT * FROM groups WHERE id = ?').get(Number(room.split(':')[1]));
    return !!g && (isStaff(u) || g.teacher_id === u.id || u.group_id === g.id);
  }
  return false;
}

export function saveMessage(u, room, body) {
  const text = String(body || '').trim().slice(0, 4000);
  if (!text) return null;
  const info = db.prepare('INSERT INTO messages (room, sender_id, body) VALUES (?,?,?)').run(room, u.id, text);
  return db
    .prepare('SELECT m.*, u.name AS sender_name, u.role AS sender_role FROM messages m JOIN users u ON u.id = m.sender_id WHERE m.id = ?')
    .get(info.lastInsertRowid);
}

/** Xona ishtirokchilari — yangi xabar haqida xabar berish uchun */
export function roomMembers(room) {
  if (room.startsWith('dm:')) return room.split(':').slice(1).map(Number);
  if (room.startsWith('support:')) {
    const admins = db.prepare("SELECT id FROM users WHERE role IN ('admin','superadmin')").all().map((x) => x.id);
    return [Number(room.split(':')[1]), ...admins];
  }
  if (room.startsWith('group:')) {
    const gid = Number(room.split(':')[1]);
    const g = db.prepare('SELECT teacher_id FROM groups WHERE id = ?').get(gid);
    const ids = db.prepare('SELECT id FROM users WHERE group_id = ?').all(gid).map((x) => x.id);
    return g?.teacher_id ? [...ids, g.teacher_id] : ids;
  }
  return null; // general — faqat ochiq xona orqali
}

r.use(requireAuth);

function lastAndUnread(u, room) {
  const last = db.prepare('SELECT m.body, m.created_at, m.id, u.name AS sender_name FROM messages m JOIN users u ON u.id = m.sender_id WHERE room = ? ORDER BY m.id DESC LIMIT 1').get(room);
  const read = db.prepare('SELECT last_read_id FROM room_reads WHERE user_id = ? AND room = ?').get(u.id, room)?.last_read_id || 0;
  const unread = db.prepare('SELECT COUNT(*) c FROM messages WHERE room = ? AND id > ? AND sender_id != ?').get(room, read, u.id).c;
  return { last, unread };
}

// Foydalanuvchiga ko'rinadigan barcha suhbatlar
r.get('/rooms', (req, res) => {
  const u = req.user;
  const rooms = [];
  rooms.push({ room: 'general', title: "Umumiy chat", subtitle: "Barcha o'quvchilar uchun — faqat ingliz tilida yozishga harakat qiling!", type: 'general' });

  // Guruh chati
  const groups = isStaff(u)
    ? db.prepare('SELECT * FROM groups').all()
    : u.role === 'teacher'
      ? db.prepare('SELECT * FROM groups WHERE teacher_id = ?').all(u.id)
      : u.group_id ? db.prepare('SELECT * FROM groups WHERE id = ?').all(u.group_id) : [];
  groups.forEach((g) => rooms.push({ room: `group:${g.id}`, title: `Guruh: ${g.name}`, subtitle: g.level, type: 'group' }));

  // Shaxsiy (DM) kontaktlar
  let contacts = [];
  if (u.role === 'student') {
    contacts = db.prepare('SELECT t.* FROM users t JOIN groups g ON g.teacher_id = t.id WHERE g.id = ?').all(u.group_id || -1);
  } else if (u.role === 'teacher') {
    contacts = db.prepare("SELECT s.* FROM users s JOIN groups g ON g.id = s.group_id WHERE g.teacher_id = ? AND s.role = 'student' AND s.is_active = 1 ORDER BY s.name").all(u.id);
  } else {
    // admin: avval yozishgan DM'lar
    const ids = db
      .prepare("SELECT DISTINCT room FROM messages WHERE room LIKE ? OR room LIKE ?")
      .all(`dm:${u.id}:%`, `dm:%:${u.id}`)
      .map(({ room }) => room.split(':').slice(1).map(Number).find((x) => x !== u.id));
    contacts = ids.map((id) => db.prepare('SELECT * FROM users WHERE id = ?').get(id)).filter(Boolean);
  }
  contacts.forEach((c) =>
    rooms.push({ room: dmRoom(u.id, c.id), title: c.name, subtitle: c.role === 'teacher' ? "O'qituvchi" : c.role === 'student' ? `O'quvchi · ${c.level || ''}` : 'Administrator', type: 'dm', peer: { id: c.id, name: c.name, role: c.role } }),
  );

  // Administratsiyaga murojaat
  if (isStaff(u)) {
    db.prepare("SELECT DISTINCT room FROM messages WHERE room LIKE 'support:%'").all().forEach(({ room }) => {
      const owner = db.prepare('SELECT name, role FROM users WHERE id = ?').get(Number(room.split(':')[1]));
      if (owner) rooms.push({ room, title: `Murojaat: ${owner.name}`, subtitle: owner.role === 'teacher' ? "O'qituvchi" : "O'quvchi", type: 'support' });
    });
  } else {
    rooms.push({ room: `support:${u.id}`, title: 'Administratsiyaga murojaat', subtitle: "Savol, taklif yoki muammo bo'lsa yozing", type: 'support' });
  }

  res.json(rooms.map((x) => ({ ...x, ...lastAndUnread(u, x.room) })).sort((a, b) => (b.last?.id || 0) - (a.last?.id || 0)));
});

r.get('/unread', (req, res) => {
  // Tezkor umumiy son (navbar badge uchun)
  const u = req.user;
  const rooms = db.prepare('SELECT DISTINCT room FROM messages WHERE sender_id != ?').all(u.id).map((x) => x.room).filter((room) => room !== 'general' && canAccessRoom(u, room));
  const total = rooms.reduce((a, room) => a + lastAndUnread(u, room).unread, 0);
  res.json({ total });
});

r.get('/rooms/:room/messages', (req, res) => {
  const room = req.params.room;
  if (!canAccessRoom(req.user, room)) return res.status(403).json({ error: "Bu suhbatga ruxsat yo'q" });
  const before = Number(req.query.before) || 1e12;
  const rows = db
    .prepare('SELECT m.*, u.name AS sender_name, u.role AS sender_role FROM messages m JOIN users u ON u.id = m.sender_id WHERE room = ? AND m.id < ? ORDER BY m.id DESC LIMIT 60')
    .all(room, before)
    .reverse();
  const lastId = rows.at(-1)?.id;
  if (lastId) {
    db.prepare('INSERT INTO room_reads (user_id, room, last_read_id) VALUES (?,?,?) ON CONFLICT(user_id, room) DO UPDATE SET last_read_id = MAX(last_read_id, excluded.last_read_id)').run(req.user.id, room, lastId);
  }
  res.json(rows);
});

r.post('/rooms/:room/read', (req, res) => {
  const { room } = req.params;
  if (!canAccessRoom(req.user, room)) return res.status(403).json({ error: "Ruxsat yo'q" });
  const last = db.prepare('SELECT MAX(id) m FROM messages WHERE room = ?').get(room).m || 0;
  db.prepare('INSERT INTO room_reads (user_id, room, last_read_id) VALUES (?,?,?) ON CONFLICT(user_id, room) DO UPDATE SET last_read_id = excluded.last_read_id').run(req.user.id, room, last);
  res.json({ ok: true });
});

r.delete('/messages/:id', (req, res) => {
  const m = db.prepare('SELECT * FROM messages WHERE id = ?').get(req.params.id);
  if (!m) return res.json({ ok: true });
  const can = m.sender_id === req.user.id || isStaff(req.user) || (req.user.role === 'teacher' && m.room.startsWith('group:'));
  if (!can) return res.status(403).json({ error: "Ruxsat yo'q" });
  db.prepare('DELETE FROM messages WHERE id = ?').run(m.id);
  req.app.get('io')?.to(`room:${m.room}`).emit('message:deleted', { id: m.id, room: m.room });
  res.json({ ok: true });
});

export default r;
