import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { hashPassword } from './password.js';
import { DEFAULT_SITE_SETTINGS, SEED_APPLICATIONS, SEED_MENTORS, SEED_SESSIONS, SEED_SESSION_FORMATS, SEED_TESTIMONIALS, } from './seedData.js';
const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const DB_PATH = path.join(DATA_DIR, 'mentorcampus.db');
let dbInstance = null;
export function getDb() {
    if (dbInstance)
        return dbInstance;
    fs.mkdirSync(DATA_DIR, { recursive: true });
    dbInstance = new DatabaseSync(DB_PATH);
    dbInstance.exec('PRAGMA journal_mode = WAL;');
    dbInstance.exec('PRAGMA foreign_keys = ON;');
    initSchema(dbInstance);
    seedIfEmpty(dbInstance);
    return dbInstance;
}
export function closeDb() {
    if (dbInstance) {
        dbInstance.close();
        dbInstance = null;
    }
}
function initSchema(db) {
    db.exec(`
    CREATE TABLE IF NOT EXISTS mentors (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      company TEXT NOT NULL DEFAULT '',
      track TEXT NOT NULL,
      track_label TEXT NOT NULL,
      initials TEXT NOT NULL DEFAULT '',
      highlight TEXT NOT NULL DEFAULT '',
      bio TEXT NOT NULL DEFAULT '',
      topics_json TEXT NOT NULL DEFAULT '[]',
      sessions_taken INTEGER NOT NULL DEFAULT 0,
      color TEXT NOT NULL DEFAULT 'bg-[#1961e6]',
      image TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL DEFAULT '',
      address TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS applications (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      institution TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      role TEXT NOT NULL,
      preferred_track TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending',
      submitted_at TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      mentor_name TEXT NOT NULL,
      track TEXT NOT NULL,
      format TEXT NOT NULL,
      institution TEXT NOT NULL,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Scheduled'
    );

    CREATE TABLE IF NOT EXISTS session_formats (
      id TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      eyebrow TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      duration TEXT NOT NULL,
      format TEXT NOT NULL,
      attendee_cap TEXT NOT NULL,
      outcome TEXT NOT NULL,
      cta_label TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS testimonials (
      id TEXT PRIMARY KEY,
      quote TEXT NOT NULL,
      author TEXT NOT NULL,
      role TEXT NOT NULL,
      highlight INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admins (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL,
      added_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      token_hash TEXT PRIMARY KEY,
      admin_id TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE
    );
  `);
}
function seedMentors(db) {
    const insert = db.prepare(`
    INSERT INTO mentors (
      id, name, role, company, track, track_label, initials, highlight, bio,
      topics_json, sessions_taken, color, image, phone, email, address, sort_order, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
    const now = new Date().toISOString();
    SEED_MENTORS.forEach((m, idx) => {
        insert.run(m.id, m.name, m.role, m.company, m.track, m.trackLabel, m.initials, m.highlight, m.bio, JSON.stringify(m.topics), m.sessionsTaken, m.color, m.image, m.phone, m.email, m.address, idx, now);
    });
}
function seedApplications(db) {
    const insert = db.prepare(`
    INSERT INTO applications (
      id, name, institution, email, phone, role, preferred_track, status, submitted_at, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
    SEED_APPLICATIONS.forEach((a) => {
        insert.run(a.id, a.name, a.institution, a.email, a.phone, a.role, a.preferredTrack, a.status, a.submittedAt, a.notes);
    });
}
function seedSessions(db) {
    const insert = db.prepare(`
    INSERT INTO sessions (
      id, title, mentor_name, track, format, institution, date, time, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
    SEED_SESSIONS.forEach((s) => {
        insert.run(s.id, s.title, s.mentorName, s.track, s.format, s.institution, s.date, s.time, s.status);
    });
}
function seedFormats(db) {
    const insert = db.prepare(`
    INSERT INTO session_formats (
      id, label, eyebrow, title, description, duration, format, attendee_cap, outcome, cta_label, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
    SEED_SESSION_FORMATS.forEach((f, idx) => {
        insert.run(f.id, f.label, f.eyebrow, f.title, f.description, f.duration, f.format, f.attendeeCap, f.outcome, f.ctaLabel, f.sortOrder ?? idx);
    });
}
function seedTestimonials(db) {
    const insert = db.prepare(`
    INSERT INTO testimonials (id, quote, author, role, highlight, sort_order)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
    SEED_TESTIMONIALS.forEach((t, idx) => {
        insert.run(t.id, t.quote, t.author, t.role, t.highlight ? 1 : 0, t.sortOrder ?? idx);
    });
}
function seedSettings(db) {
    const upsert = db.prepare(`
    INSERT INTO site_settings (key, value) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `);
    upsert.run('eyebrow', DEFAULT_SITE_SETTINGS.eyebrow);
    upsert.run('heroCta', DEFAULT_SITE_SETTINGS.heroCta);
    upsert.run('bannerEnabled', JSON.stringify(DEFAULT_SITE_SETTINGS.bannerEnabled));
    upsert.run('bannerText', DEFAULT_SITE_SETTINGS.bannerText);
}
function seedDefaultOwner(db) {
    const count = db.prepare('SELECT COUNT(*) as c FROM admins').get().c;
    if (count > 0)
        return;
    const email = (process.env.SEED_ADMIN_EMAIL || 'admin@mentorcampus.in').trim().toLowerCase();
    const password = process.env.SEED_ADMIN_PASSWORD || 'admin123';
    const name = (process.env.SEED_ADMIN_NAME || 'Primary Administrator').trim();
    db.prepare('INSERT INTO admins (id, name, email, password_hash, role, added_at) VALUES (?, ?, ?, ?, ?, ?)').run('adm-owner', name, email, hashPassword(password), 'Owner', new Date().toISOString().slice(0, 10));
}
function seedIfEmpty(db) {
    seedDefaultOwner(db);
    if (db.prepare('SELECT COUNT(*) as c FROM mentors').get().c === 0) {
        seedMentors(db);
    }
    if (db.prepare('SELECT COUNT(*) as c FROM applications').get().c === 0) {
        seedApplications(db);
    }
    if (db.prepare('SELECT COUNT(*) as c FROM sessions').get().c === 0) {
        seedSessions(db);
    }
    if (db.prepare('SELECT COUNT(*) as c FROM session_formats').get().c === 0) {
        seedFormats(db);
    }
    if (db.prepare('SELECT COUNT(*) as c FROM testimonials').get().c === 0) {
        seedTestimonials(db);
    }
    if (db.prepare('SELECT COUNT(*) as c FROM site_settings').get().c === 0) {
        seedSettings(db);
    }
}
export function resetContentToDefaults() {
    const db = getDb();
    db.exec('BEGIN TRANSACTION');
    try {
        db.exec('DELETE FROM mentors;');
        db.exec('DELETE FROM applications;');
        db.exec('DELETE FROM sessions;');
        db.exec('DELETE FROM session_formats;');
        db.exec('DELETE FROM testimonials;');
        db.exec('DELETE FROM site_settings;');
        seedMentors(db);
        seedApplications(db);
        seedSessions(db);
        seedFormats(db);
        seedTestimonials(db);
        seedSettings(db);
        db.exec('COMMIT');
    }
    catch (err) {
        db.exec('ROLLBACK');
        throw err;
    }
}
export function getSiteSettings() {
    const db = getDb();
    const rows = db.prepare('SELECT key, value FROM site_settings').all();
    const map = new Map(rows.map((r) => [r.key, r.value]));
    let bannerEnabled = DEFAULT_SITE_SETTINGS.bannerEnabled;
    try {
        if (map.has('bannerEnabled'))
            bannerEnabled = Boolean(JSON.parse(map.get('bannerEnabled')));
    }
    catch {
        bannerEnabled = false;
    }
    return {
        eyebrow: map.get('eyebrow') ?? DEFAULT_SITE_SETTINGS.eyebrow,
        heroCta: map.get('heroCta') ?? DEFAULT_SITE_SETTINGS.heroCta,
        bannerEnabled,
        bannerText: map.get('bannerText') ?? DEFAULT_SITE_SETTINGS.bannerText,
    };
}
