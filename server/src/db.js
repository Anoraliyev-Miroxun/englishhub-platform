import Database from 'better-sqlite3';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
fs.mkdirSync(dataDir, { recursive: true });
fs.mkdirSync(path.join(dataDir, 'uploads'), { recursive: true });

export const UPLOAD_DIR = path.join(dataDir, 'uploads');
export const db = new Database(path.join(dataDir, 'englishhub.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
CREATE TABLE IF NOT EXISTS groups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  level TEXT NOT NULL,
  teacher_id INTEGER,
  schedule TEXT DEFAULT '',
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  username TEXT NOT NULL UNIQUE,
  phone TEXT DEFAULT '',
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('superadmin','admin','teacher','student')),
  level TEXT,
  group_id INTEGER REFERENCES groups(id) ON DELETE SET NULL,
  bio TEXT DEFAULT '',
  xp INTEGER DEFAULT 0,
  streak INTEGER DEFAULT 0,
  last_active_date TEXT,
  level_started_at TEXT DEFAULT (date('now')),
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS lessons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  level TEXT NOT NULL,
  order_no INTEGER NOT NULL,
  title TEXT NOT NULL,
  topic TEXT DEFAULT '',
  data TEXT NOT NULL,
  is_custom INTEGER DEFAULT 0,
  created_by INTEGER,
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_lessons_level ON lessons(level, order_no);

CREATE TABLE IF NOT EXISTS progress (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id INTEGER NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  skill TEXT NOT NULL CHECK (skill IN ('reading','listening','writing','speaking','vocabulary')),
  score INTEGER DEFAULT 0,
  max_score INTEGER DEFAULT 0,
  answer TEXT,
  audio_path TEXT,
  status TEXT DEFAULT 'auto' CHECK (status IN ('auto','pending','reviewed')),
  feedback TEXT,
  reviewed_by INTEGER,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  UNIQUE(user_id, lesson_id, skill)
);

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  room TEXT NOT NULL,
  sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_messages_room ON messages(room, id);

CREATE TABLE IF NOT EXISTS room_reads (
  user_id INTEGER NOT NULL,
  room TEXT NOT NULL,
  last_read_id INTEGER DEFAULT 0,
  PRIMARY KEY (user_id, room)
);

CREATE TABLE IF NOT EXISTS announcements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  author_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  target TEXT DEFAULT 'all',
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS live_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  group_id INTEGER REFERENCES groups(id) ON DELETE CASCADE,
  teacher_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  starts_at TEXT NOT NULL,
  duration INTEGER DEFAULT 60,
  room_code TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS materials (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  level TEXT,
  skill TEXT DEFAULT 'general',
  url TEXT,
  description TEXT DEFAULT '',
  source TEXT DEFAULT '',
  created_by INTEGER,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS saved_words (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  word TEXT NOT NULL,
  translation TEXT DEFAULT '',
  note TEXT DEFAULT '',
  learned INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now')),
  UNIQUE(user_id, word)
);
`);

// Migratsiyalar (eski bazalar uchun)
try { db.exec('ALTER TABLE progress ADD COLUMN attempts INTEGER DEFAULT 1'); } catch {}
// Baho — birinchi urinish; qayta urinishning oxirgi natijasi (%) alohida
try { db.exec('ALTER TABLE progress ADD COLUMN last_percent INTEGER'); } catch {}

export const LEVELS = ['beginner', 'elementary', 'pre-intermediate', 'intermediate', 'pre-ielts', 'ielts'];

export function parseLesson(row) {
  if (!row) return null;
  const { data, ...rest } = row;
  return { ...rest, ...JSON.parse(data) };
}
