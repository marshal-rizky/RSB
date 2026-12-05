// Content tables and the mapping between database rows and the JSON the website uses.
// Each content type has its own table; JSON lists (days, features, images...) are stored as JSON text.
import type { Row, Statement } from './db.js';

export const CONTENT_TYPES = ['doctors', 'services', 'facilities', 'news', 'beds'] as const;
export type ContentType = (typeof CONTENT_TYPES)[number];
export const isContentType = (t: string): t is ContentType => (CONTENT_TYPES as readonly string[]).includes(t);

type Kind = 'text' | 'int' | 'real' | 'bool' | 'list';
// [column, JSON key, kind, default]
type Column = [string, string, Kind, unknown?];

const COLUMNS: Record<ContentType, Column[]> = {
  doctors: [
    ['name', 'name', 'text'],
    ['specialty', 'specialty', 'text'],
    ['sub_specialty', 'subSpecialty', 'text'],
    ['sip_number', 'sipNumber', 'text'],
    ['days', 'days', 'list'],
    ['time', 'time', 'text'],
    ['room', 'room', 'text'],
    ['status', 'status', 'text', 'Tersedia'],
    ['quota_left', 'quotaLeft', 'int'],
    ['experience_years', 'experienceYears', 'int'],
    ['rating', 'rating', 'real', 5],
    ['image', 'image', 'text'],
  ],
  services: [
    ['name', 'name', 'text'],
    ['category', 'category', 'text', 'Rawat Jalan'],
    ['description', 'description', 'text'],
    ['icon', 'icon', 'text', 'Activity'],
    ['features', 'features', 'list'],
  ],
  facilities: [
    ['name', 'name', 'text'],
    ['category', 'category', 'text', 'Diagnostik'],
    ['tag', 'tag', 'text'],
    ['description', 'description', 'text'],
    ['specs', 'specs', 'list'],
    ['image', 'image', 'text'],
    ['images', 'images', 'list'],
  ],
  news: [
    ['title', 'title', 'text'],
    ['category', 'category', 'text', 'Berita'],
    ['date', 'date', 'text'],
    ['summary', 'summary', 'text'],
    ['body', 'body', 'text'],
    ['image', 'image', 'text'],
    ['images', 'images', 'list'],
    ['video_url', 'videoUrl', 'text'],
    ['published', 'published', 'bool', false],
  ],
  beds: [
    ['code', 'code', 'text'],
    ['type', 'type', 'text'], // ruang (ward), e.g. "Lantai 4"
    ['room', 'room', 'text'],
    ['kelas', 'kelas', 'text'], // room class: "1A", "1B", "2", "3", "VIP", or "" when not set (ICU, NICU...)
    ['total', 'total', 'int'],
    ['available', 'available', 'int'],
    ['percentage', 'percentage', 'text', '0%'],
    ['source', 'source', 'text', 'cms'],
  ],
};

export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(64) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash CHAR(64) PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at VARCHAR(32) NOT NULL
);
CREATE TABLE IF NOT EXISTS login_attempts (
  ip VARCHAR(45) NOT NULL,
  attempted_at BIGINT NOT NULL
);
CREATE INDEX IF NOT EXISTS login_attempts_ip ON login_attempts (ip);
CREATE TABLE IF NOT EXISTS api_keys (
  id SERIAL PRIMARY KEY,
  label VARCHAR(64) NOT NULL,
  key_hash CHAR(64) NOT NULL UNIQUE,
  revoked BOOLEAN NOT NULL DEFAULT FALSE,
  created_at VARCHAR(32) NOT NULL,
  last_used_at VARCHAR(32)
);
CREATE TABLE IF NOT EXISTS doctors (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  specialty VARCHAR(150) NOT NULL,
  sub_specialty VARCHAR(255) NOT NULL DEFAULT '',
  sip_number VARCHAR(100) NOT NULL DEFAULT '',
  days TEXT NOT NULL DEFAULT '[]',
  time VARCHAR(255) NOT NULL DEFAULT '',
  room VARCHAR(150) NOT NULL DEFAULT '',
  status VARCHAR(32) NOT NULL DEFAULT 'Tersedia',
  quota_left INT NOT NULL DEFAULT 0,
  experience_years INT NOT NULL DEFAULT 0,
  rating REAL NOT NULL DEFAULT 5,
  image VARCHAR(500) NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  created_at VARCHAR(32) NOT NULL,
  updated_at VARCHAR(32) NOT NULL
);
CREATE TABLE IF NOT EXISTS services (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  category VARCHAR(64) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  icon VARCHAR(64) NOT NULL DEFAULT 'Activity',
  features TEXT NOT NULL DEFAULT '[]',
  sort_order INT NOT NULL DEFAULT 0,
  created_at VARCHAR(32) NOT NULL,
  updated_at VARCHAR(32) NOT NULL
);
CREATE TABLE IF NOT EXISTS facilities (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  category VARCHAR(64) NOT NULL,
  tag VARCHAR(100) NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  specs TEXT NOT NULL DEFAULT '[]',
  image VARCHAR(500) NOT NULL DEFAULT '',
  images TEXT NOT NULL DEFAULT '[]',
  sort_order INT NOT NULL DEFAULT 0,
  created_at VARCHAR(32) NOT NULL,
  updated_at VARCHAR(32) NOT NULL
);
CREATE TABLE IF NOT EXISTS news (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(64) NOT NULL DEFAULT 'Berita',
  date VARCHAR(32) NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  image VARCHAR(500) NOT NULL DEFAULT '',
  images TEXT NOT NULL DEFAULT '[]',
  video_url VARCHAR(500) NOT NULL DEFAULT '',
  published BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at VARCHAR(32) NOT NULL,
  updated_at VARCHAR(32) NOT NULL
);
CREATE TABLE IF NOT EXISTS beds (
  id VARCHAR(64) PRIMARY KEY,
  code VARCHAR(32) NOT NULL DEFAULT '',
  type VARCHAR(100) NOT NULL,
  room VARCHAR(100) NOT NULL DEFAULT '',
  kelas VARCHAR(16) NOT NULL DEFAULT '',
  total INT NOT NULL DEFAULT 0,
  available INT NOT NULL DEFAULT 0,
  percentage VARCHAR(16) NOT NULL DEFAULT '0%',
  source VARCHAR(32) NOT NULL DEFAULT 'cms',
  sort_order INT NOT NULL DEFAULT 0,
  created_at VARCHAR(32) NOT NULL,
  updated_at VARCHAR(32) NOT NULL
);
-- Added 6 Dec 2026: room class (kelas). Safe to run again, existing rows get an empty class.
-- No semicolons in comments here: scripts/db.ts splits this text on them.
ALTER TABLE beds ADD COLUMN IF NOT EXISTS kelas VARCHAR(16) NOT NULL DEFAULT '';
`;

/** Room classes, in display order. Anything else is stored as "" (no class). */
export const BED_CLASSES = ['1A', '1B', '2', '3', 'VIP'];

const parseList = (value: unknown): unknown[] => {
  if (Array.isArray(value)) return value;
  try {
    const parsed = JSON.parse(String(value ?? ''));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export function rowToItem(type: ContentType, row: Row): Record<string, unknown> {
  const item: Record<string, unknown> = { id: String(row.id) };
  for (const [column, key, kind] of COLUMNS[type]) {
    const v = row[column];
    item[key] =
      kind === 'int' ? Number(v ?? 0)
      : kind === 'real' ? Number(v ?? 0)
      : kind === 'bool' ? Boolean(v)
      : kind === 'list' ? parseList(v)
      : String(v ?? '');
  }
  if (type === 'beds') item.updatedAt = String(row.updated_at ?? '');
  return item;
}

function toValue(kind: Kind, value: unknown, fallback: unknown): unknown {
  const v = value ?? fallback;
  switch (kind) {
    case 'int':
      return Math.trunc(Number(v) || 0);
    case 'real':
      return Number(v) || 0;
    case 'bool':
      return Boolean(v);
    case 'list':
      return JSON.stringify(Array.isArray(v) ? v : []);
    default:
      return String(v ?? '');
  }
}

/** Cleans an item from the CMS/API before it is stored. */
export function normalize(type: ContentType, item: Record<string, unknown>): Record<string, unknown> {
  const out = { ...item };
  if (type === 'news') {
    out.videoUrl = String(item.videoUrl ?? '').trim().slice(0, 500);
    out.images = parseList(item.images).filter((v): v is string => typeof v === 'string' && v.trim() !== '');
    out.date = String(item.date ?? '') || new Date().toISOString().slice(0, 10);
  }
  if (type === 'beds') {
    const total = Math.max(0, Math.trunc(Number(item.total) || 0));
    const available = Math.min(total, Math.max(0, Math.trunc(Number(item.available) || 0)));
    out.total = total;
    out.available = available;
    out.percentage = `${total ? Math.round((available / total) * 100) : 0}%`;
    out.room = String(item.room ?? '').trim().slice(0, 100);
    const kelas = String(item.kelas ?? '').trim();
    out.kelas = BED_CLASSES.includes(kelas) ? kelas : '';
    out.code = String(item.code ?? '') || String(item.type ?? '').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 32);
  }
  return out;
}

export function insertStatement(type: ContentType, item: Record<string, unknown>, sortOrder: number, now: string): Statement {
  const cols = COLUMNS[type];
  const names = ['id', ...cols.map((c) => c[0]), 'sort_order', 'created_at', 'updated_at'];
  const updatedAt = type === 'beds' && item.updatedAt ? String(item.updatedAt) : now;
  const params = [String(item.id), ...cols.map(([, key, kind, def]) => toValue(kind, item[key], def)), sortOrder, now, updatedAt];
  return {
    text: `INSERT INTO ${type} (${names.join(', ')}) VALUES (${names.map((_, i) => `$${i + 1}`).join(', ')})`,
    params,
  };
}

export function updateStatement(type: ContentType, item: Record<string, unknown>, now: string): Statement {
  const cols = COLUMNS[type];
  const sets = [...cols.map(([column], i) => `${column} = $${i + 1}`), `updated_at = $${cols.length + 1}`];
  const updatedAt = type === 'beds' && item.updatedAt ? String(item.updatedAt) : now;
  const params = [...cols.map(([, key, kind, def]) => toValue(kind, item[key], def)), updatedAt, String(item.id)];
  return { text: `UPDATE ${type} SET ${sets.join(', ')} WHERE id = $${params.length}`, params };
}
