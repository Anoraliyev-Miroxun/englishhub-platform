import 'dotenv/config';
import express from 'express';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import helmet from 'helmet';
import compression from 'compression';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import { canReview } from './review.js';
import { Server } from 'socket.io';

import { db, UPLOAD_DIR } from './db.js';
import { requireAuth, userFromToken, touchActivity } from './auth.js';
import { ensureSeed } from './seed.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import schoolRoutes from './routes/school.js';
import lessonRoutes from './routes/lessons.js';
import chatRoutes, { canAccessRoom, saveMessage, roomMembers } from './routes/chat.js';
import translateRoutes from './routes/translate.js';
import { startBot } from './telegram.js';
import rewardsRoutes from './routes/rewards.js';
import mockRoutes from './routes/mock.js';
import levelExamRoutes from './routes/level-exam.js';
import { assignments as assignmentRoutes, plan as planRoutes } from './routes/assignments.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 4000;

ensureSeed();

const app = express();
app.set('trust proxy', 1);
// frameguard o'chirilgan: Telegram Web mini ilovani iframe ichida ochadi
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false, frameguard: false }));
app.use(compression());
app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, max: 100, skip: (req) => req.method === 'GET' }), authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/lessons', lessonRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/tools', translateRoutes);
app.use('/api/rewards', rewardsRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/plan', planRoutes);
app.use('/api/mock', mockRoutes);
app.use('/api/level-exam', levelExamRoutes);
app.use('/api', schoolRoutes);

// Ovozli javoblar — faqat egasi, uning o'qituvchisi va adminlar uchun
app.get('/api/uploads/:file', requireAuth, (req, res) => {
  const file = path.basename(req.params.file);
  if (file.length < 20) return res.status(404).end();
  // Fayl dars, o'qituvchi vazifasi yoki mock testga tegishli bo'lishi mumkin
  const owner = (from, where, by = 'p.reviewed_by') => db.prepare(`SELECT p.user_id, ${by} AS reviewed_by FROM ${from} p WHERE ${where}`).get(file);
  const p = owner('progress', 'p.audio_path = ?') || owner('assignment_submissions', 'instr(p.answers, ?) > 0', 'NULL') || owner('mock_attempts', 'instr(p.answers, ?) > 0');
  if (!p) return res.status(404).end();
  const u = req.user;
  if (u.id !== p.user_id && !canReview(u, p.user_id, p.reviewed_by)) return res.status(403).end();
  res.sendFile(path.join(UPLOAD_DIR, file));
});

// Frontend (Vite build)
const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist, { maxAge: '7d', index: false }));
  app.get(/^\/(?!api|socket\.io).*/, (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Server xatosi' });
});

// ============ Socket.io: real vaqtli chat ============
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
app.set('io', io);

const online = new Map(); // userId -> ulanishlar soni

io.use((socket, next) => {
  const user = userFromToken(socket.handshake.auth?.token);
  if (!user) return next(new Error('unauthorized'));
  socket.data.user = user;
  next();
});

io.on('connection', (socket) => {
  const u = socket.data.user;
  socket.join(`user:${u.id}`);
  online.set(u.id, (online.get(u.id) || 0) + 1);
  io.emit('presence', { userId: u.id, online: true });
  touchActivity(u.id);

  socket.on('room:join', (room, ack) => {
    if (typeof room !== 'string' || !canAccessRoom(u, room)) return ack?.({ error: "Ruxsat yo'q" });
    [...socket.rooms].filter((r) => r.startsWith('room:')).forEach((r) => socket.leave(r));
    socket.join(`room:${room}`);
    ack?.({ ok: true });
  });

  socket.on('message:send', ({ room, body } = {}, ack) => {
    if (typeof room !== 'string' || !canAccessRoom(u, room)) return ack?.({ error: "Ruxsat yo'q" });
    const msg = saveMessage(u, room, body);
    if (!msg) return ack?.({ error: "Xabar bo'sh" });
    io.to(`room:${room}`).emit('message:new', msg);
    const members = roomMembers(room);
    if (members) members.filter((id) => id !== u.id).forEach((id) => io.to(`user:${id}`).emit('message:notify', msg));
    ack?.({ ok: true, msg });
  });

  socket.on('typing', ({ room } = {}) => {
    if (typeof room === 'string' && socket.rooms.has(`room:${room}`)) socket.to(`room:${room}`).emit('typing', { room, name: u.name });
  });

  socket.on('presence:list', (ack) => ack?.([...online.keys()]));

  socket.on('disconnect', () => {
    const n = (online.get(u.id) || 1) - 1;
    if (n <= 0) {
      online.delete(u.id);
      io.emit('presence', { userId: u.id, online: false });
    } else online.set(u.id, n);
  });
});

server.listen(PORT, () => {
  console.log(`EnglishHub server: http://localhost:${PORT}`);
  startBot();
});
