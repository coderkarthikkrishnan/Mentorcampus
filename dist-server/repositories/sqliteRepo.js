import { closeDb, getDb, getSiteSettings, resetContentToDefaults } from '../db.js';
function mapMentorRow(m) {
    let topics = [];
    try {
        topics = JSON.parse(String(m.topics_json ?? '[]'));
    }
    catch {
        topics = [];
    }
    return {
        id: String(m.id),
        name: String(m.name),
        role: String(m.role),
        company: String(m.company ?? ''),
        track: String(m.track),
        trackLabel: String(m.track_label),
        initials: String(m.initials ?? ''),
        highlight: String(m.highlight ?? ''),
        bio: String(m.bio ?? ''),
        topics,
        sessionsTaken: Number(m.sessions_taken ?? 0),
        color: String(m.color ?? 'bg-[#1961e6]'),
        image: String(m.image ?? ''),
        phone: String(m.phone ?? ''),
        email: String(m.email ?? ''),
        address: String(m.address ?? ''),
    };
}
export class SqliteRepository {
    provider = 'sqlite';
    async init() {
        getDb();
    }
    async close() {
        closeDb();
    }
    async getPublicBootstrap() {
        const db = getDb();
        const mentorRows = db
            .prepare(`SELECT id, name, role, track, track_label, initials, highlight, bio,
                topics_json, sessions_taken, color, image
         FROM mentors ORDER BY sort_order ASC, created_at DESC`)
            .all();
        const mentors = mentorRows.map((m) => {
            let topics = [];
            try {
                topics = JSON.parse(String(m.topics_json ?? '[]'));
            }
            catch {
                topics = [];
            }
            return {
                id: String(m.id),
                name: String(m.name),
                role: String(m.role),
                track: String(m.track),
                trackLabel: String(m.track_label),
                initials: String(m.initials ?? ''),
                highlight: String(m.highlight ?? ''),
                bio: String(m.bio ?? ''),
                topics,
                sessionsTaken: Number(m.sessions_taken ?? 0),
                color: String(m.color ?? 'bg-[#1961e6]'),
                image: String(m.image ?? ''),
            };
        });
        const formatRows = db
            .prepare(`SELECT id, label, eyebrow, title, description, duration, format, attendee_cap, outcome, cta_label
         FROM session_formats ORDER BY sort_order ASC, id ASC`)
            .all();
        const testimonialRows = db
            .prepare(`SELECT id, quote, author, role, highlight FROM testimonials ORDER BY sort_order ASC, id ASC`)
            .all();
        return {
            mentors,
            sessionFormats: formatRows.map((f) => ({
                id: String(f.id),
                label: String(f.label),
                eyebrow: String(f.eyebrow),
                title: String(f.title),
                description: String(f.description),
                duration: String(f.duration),
                format: String(f.format),
                attendeeCap: String(f.attendee_cap),
                outcome: String(f.outcome),
                ctaLabel: String(f.cta_label),
            })),
            testimonials: testimonialRows.map((t) => ({
                id: String(t.id),
                quote: String(t.quote),
                author: String(t.author),
                role: String(t.role),
                highlight: Boolean(t.highlight),
            })),
            siteSettings: getSiteSettings(),
        };
    }
    async createApplication(input) {
        const db = getDb();
        const record = {
            id: `app-${Date.now()}`,
            ...input,
            status: 'Pending',
            submittedAt: new Date().toISOString().slice(0, 10),
            notes: 'Submitted directly via the MentorCampus landing page form.',
        };
        db.prepare(`INSERT INTO applications (
        id, name, institution, email, phone, role, preferred_track, status, submitted_at, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(record.id, record.name, record.institution, record.email, record.phone, record.role, record.preferredTrack, record.status, record.submittedAt, record.notes);
        return record;
    }
    async getAdminDashboard() {
        const db = getDb();
        const mentors = db.prepare('SELECT * FROM mentors ORDER BY sort_order ASC, created_at DESC').all().map(mapMentorRow);
        const applications = db.prepare('SELECT * FROM applications ORDER BY submitted_at DESC, id DESC').all().map((a) => ({
            id: String(a.id),
            name: String(a.name),
            institution: String(a.institution),
            email: String(a.email),
            phone: String(a.phone ?? ''),
            role: String(a.role),
            preferredTrack: String(a.preferred_track),
            status: String(a.status),
            submittedAt: String(a.submitted_at),
            notes: String(a.notes ?? ''),
        }));
        const sessions = db.prepare('SELECT * FROM sessions ORDER BY date ASC, id DESC').all().map((s) => ({
            id: String(s.id),
            title: String(s.title),
            mentorName: String(s.mentor_name),
            track: String(s.track),
            format: String(s.format),
            institution: String(s.institution),
            date: String(s.date),
            time: String(s.time),
            status: String(s.status),
        }));
        const sessionFormats = db.prepare('SELECT * FROM session_formats ORDER BY sort_order ASC, id ASC').all().map((f) => ({
            id: String(f.id),
            label: String(f.label),
            eyebrow: String(f.eyebrow),
            title: String(f.title),
            description: String(f.description),
            duration: String(f.duration),
            format: String(f.format),
            attendeeCap: String(f.attendee_cap),
            outcome: String(f.outcome),
            ctaLabel: String(f.cta_label),
        }));
        const testimonials = db.prepare('SELECT * FROM testimonials ORDER BY sort_order ASC, id ASC').all().map((t) => ({
            id: String(t.id),
            quote: String(t.quote),
            author: String(t.author),
            role: String(t.role),
            highlight: Boolean(t.highlight),
        }));
        const admins = db.prepare('SELECT id, name, email, role, added_at FROM admins ORDER BY added_at ASC, id ASC').all().map((a) => ({
            id: String(a.id),
            name: String(a.name),
            email: String(a.email),
            role: String(a.role),
            addedAt: String(a.added_at),
        }));
        return {
            mentors,
            applications,
            sessions,
            sessionFormats,
            testimonials,
            siteSettings: getSiteSettings(),
            admins,
        };
    }
    async createMentor(input) {
        const db = getDb();
        const id = `m-custom-${Date.now()}`;
        const minRow = db.prepare('SELECT MIN(sort_order) as m FROM mentors').get();
        const nextOrder = (minRow.m ?? 0) - 1;
        db.prepare(`INSERT INTO mentors (
        id, name, role, company, track, track_label, initials, highlight, bio,
        topics_json, sessions_taken, color, image, phone, email, address, sort_order, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'bg-[#1961e6]', ?, ?, ?, ?, ?, ?)`).run(id, input.name, input.role, input.company, input.track, input.trackLabel, input.initials, input.highlight, input.bio, JSON.stringify(input.topics), input.sessionsTaken, input.image, input.phone, input.email, input.address, nextOrder, new Date().toISOString());
        const row = db.prepare('SELECT * FROM mentors WHERE id = ?').get(id);
        return mapMentorRow(row);
    }
    async updateMentor(id, patch) {
        const db = getDb();
        const existingRow = db.prepare('SELECT * FROM mentors WHERE id = ?').get(id);
        if (!existingRow)
            return null;
        const cur = mapMentorRow(existingRow);
        const merged = {
            ...cur,
            ...patch,
            id,
            topics: patch.topics ?? cur.topics,
        };
        db.prepare(`UPDATE mentors SET
        name = ?, role = ?, company = ?, track = ?, track_label = ?, initials = ?,
        highlight = ?, bio = ?, topics_json = ?, sessions_taken = ?, image = ?,
        phone = ?, email = ?, address = ?
       WHERE id = ?`).run(merged.name, merged.role, merged.company, merged.track, merged.trackLabel, merged.initials, merged.highlight, merged.bio, JSON.stringify(merged.topics), merged.sessionsTaken, merged.image, merged.phone, merged.email, merged.address, id);
        return merged;
    }
    async deleteMentor(id) {
        return getDb().prepare('DELETE FROM mentors WHERE id = ?').run(id).changes > 0;
    }
    async updateApplication(id, patch) {
        const db = getDb();
        const existing = db.prepare('SELECT * FROM applications WHERE id = ?').get(id);
        if (!existing)
            return null;
        const status = patch.status ?? String(existing.status);
        const notes = patch.notes ?? String(existing.notes ?? '');
        db.prepare('UPDATE applications SET status = ?, notes = ? WHERE id = ?').run(status, notes, id);
        return {
            id: String(existing.id),
            name: String(existing.name),
            institution: String(existing.institution),
            email: String(existing.email),
            phone: String(existing.phone ?? ''),
            role: String(existing.role),
            preferredTrack: String(existing.preferred_track),
            status,
            submittedAt: String(existing.submitted_at),
            notes,
        };
    }
    async deleteApplication(id) {
        return getDb().prepare('DELETE FROM applications WHERE id = ?').run(id).changes > 0;
    }
    async createSession(input) {
        const record = { id: `ses-${Date.now()}`, ...input };
        getDb()
            .prepare(`INSERT INTO sessions (id, title, mentor_name, track, format, institution, date, time, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)
            .run(record.id, record.title, record.mentorName, record.track, record.format, record.institution, record.date, record.time, record.status);
        return record;
    }
    async updateSession(id, patch) {
        const db = getDb();
        const existing = db.prepare('SELECT * FROM sessions WHERE id = ?').get(id);
        if (!existing)
            return null;
        const merged = {
            id,
            title: patch.title ?? String(existing.title),
            mentorName: patch.mentorName ?? String(existing.mentor_name),
            track: patch.track ?? String(existing.track),
            format: patch.format ?? String(existing.format),
            institution: patch.institution ?? String(existing.institution),
            date: patch.date ?? String(existing.date),
            time: patch.time ?? String(existing.time),
            status: patch.status ?? String(existing.status),
        };
        db.prepare(`UPDATE sessions SET title = ?, mentor_name = ?, track = ?, format = ?, institution = ?, date = ?, time = ?, status = ?
       WHERE id = ?`).run(merged.title, merged.mentorName, merged.track, merged.format, merged.institution, merged.date, merged.time, merged.status, id);
        return merged;
    }
    async deleteSession(id) {
        return getDb().prepare('DELETE FROM sessions WHERE id = ?').run(id).changes > 0;
    }
    async createFormat(input) {
        const db = getDb();
        const maxOrder = db.prepare('SELECT MAX(sort_order) as m FROM session_formats').get().m ?? 0;
        const record = { id: `fmt-${Date.now()}`, ...input };
        db.prepare(`INSERT INTO session_formats (id, label, eyebrow, title, description, duration, format, attendee_cap, outcome, cta_label, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(record.id, record.label, record.eyebrow, record.title, record.description, record.duration, record.format, record.attendeeCap, record.outcome, record.ctaLabel, maxOrder + 1);
        return record;
    }
    async updateFormat(id, patch) {
        const db = getDb();
        const existing = db.prepare('SELECT * FROM session_formats WHERE id = ?').get(id);
        if (!existing)
            return null;
        const merged = {
            id,
            label: patch.label ?? String(existing.label),
            eyebrow: patch.eyebrow ?? String(existing.eyebrow),
            title: patch.title ?? String(existing.title),
            description: patch.description ?? String(existing.description),
            duration: patch.duration ?? String(existing.duration),
            format: patch.format ?? String(existing.format),
            attendeeCap: patch.attendeeCap ?? String(existing.attendee_cap),
            outcome: patch.outcome ?? String(existing.outcome),
            ctaLabel: patch.ctaLabel ?? String(existing.cta_label),
        };
        db.prepare(`UPDATE session_formats SET label = ?, eyebrow = ?, title = ?, description = ?, duration = ?, format = ?, attendee_cap = ?, outcome = ?, cta_label = ?
       WHERE id = ?`).run(merged.label, merged.eyebrow, merged.title, merged.description, merged.duration, merged.format, merged.attendeeCap, merged.outcome, merged.ctaLabel, id);
        return merged;
    }
    async deleteFormat(id) {
        const db = getDb();
        const count = db.prepare('SELECT COUNT(*) as c FROM session_formats').get().c;
        if (count <= 1)
            return { ok: false, reason: 'last_remaining' };
        const result = db.prepare('DELETE FROM session_formats WHERE id = ?').run(id);
        return result.changes > 0 ? { ok: true } : { ok: false, reason: 'not_found' };
    }
    async createTestimonial(input) {
        const db = getDb();
        const maxOrder = db.prepare('SELECT MAX(sort_order) as m FROM testimonials').get().m ?? 0;
        const record = { id: `test-${Date.now()}`, ...input };
        db.prepare(`INSERT INTO testimonials (id, quote, author, role, highlight, sort_order) VALUES (?, ?, ?, ?, ?, ?)`).run(record.id, record.quote, record.author, record.role, record.highlight ? 1 : 0, maxOrder + 1);
        return record;
    }
    async updateTestimonial(id, patch) {
        const db = getDb();
        const existing = db.prepare('SELECT * FROM testimonials WHERE id = ?').get(id);
        if (!existing)
            return null;
        const merged = {
            id,
            quote: patch.quote ?? String(existing.quote),
            author: patch.author ?? String(existing.author),
            role: patch.role ?? String(existing.role),
            highlight: patch.highlight ?? Boolean(existing.highlight),
        };
        db.prepare('UPDATE testimonials SET quote = ?, author = ?, role = ?, highlight = ? WHERE id = ?').run(merged.quote, merged.author, merged.role, merged.highlight ? 1 : 0, id);
        return merged;
    }
    async deleteTestimonial(id) {
        return getDb().prepare('DELETE FROM testimonials WHERE id = ?').run(id).changes > 0;
    }
    async saveSettings(patch) {
        const db = getDb();
        const upsert = db.prepare(`INSERT INTO site_settings (key, value) VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`);
        if (patch.eyebrow !== undefined)
            upsert.run('eyebrow', patch.eyebrow);
        if (patch.heroCta !== undefined)
            upsert.run('heroCta', patch.heroCta);
        if (patch.bannerEnabled !== undefined)
            upsert.run('bannerEnabled', JSON.stringify(Boolean(patch.bannerEnabled)));
        if (patch.bannerText !== undefined)
            upsert.run('bannerText', patch.bannerText);
        return getSiteSettings();
    }
    async findAdminByEmail(email) {
        const row = getDb()
            .prepare('SELECT id, name, email, password_hash, role, added_at FROM admins WHERE LOWER(email) = ?')
            .get(email.trim().toLowerCase());
        if (!row)
            return null;
        return {
            id: String(row.id),
            name: String(row.name),
            email: String(row.email),
            passwordHash: String(row.password_hash),
            role: String(row.role),
            addedAt: String(row.added_at),
        };
    }
    async findAdminById(id) {
        const row = getDb()
            .prepare('SELECT id, name, email, role, added_at FROM admins WHERE id = ?')
            .get(id);
        if (!row)
            return null;
        return {
            id: String(row.id),
            name: String(row.name),
            email: String(row.email),
            role: String(row.role),
            addedAt: String(row.added_at),
        };
    }
    async createAdmin(input) {
        const id = `adm-${Date.now()}`;
        const addedAt = new Date().toISOString().slice(0, 10);
        getDb()
            .prepare('INSERT INTO admins (id, name, email, password_hash, role, added_at) VALUES (?, ?, ?, ?, ?, ?)')
            .run(id, input.name, input.email, input.passwordHash, input.role, addedAt);
        return { id, name: input.name, email: input.email, role: input.role, addedAt };
    }
    async updateAdmin(id, patch) {
        const db = getDb();
        const existing = await this.findAdminById(id);
        if (!existing)
            return null;
        const name = patch.name ?? existing.name;
        const email = patch.email ?? existing.email;
        const role = existing.id === 'adm-owner' ? 'Owner' : (patch.role ?? existing.role);
        if (patch.passwordHash) {
            db.prepare('UPDATE admins SET name = ?, email = ?, role = ?, password_hash = ? WHERE id = ?').run(name, email, role, patch.passwordHash, id);
        }
        else {
            db.prepare('UPDATE admins SET name = ?, email = ?, role = ? WHERE id = ?').run(name, email, role, id);
        }
        return { id, name, email, role, addedAt: existing.addedAt };
    }
    async deleteAdmin(id) {
        await this.deleteSessionsForAdmin(id);
        return getDb().prepare('DELETE FROM admins WHERE id = ?').run(id).changes > 0;
    }
    async createSessionRecord(tokenHash, adminId, expiresAt) {
        const db = getDb();
        const nowIso = new Date().toISOString();
        db.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').run(nowIso);
        db.prepare('INSERT INTO admin_sessions (token_hash, admin_id, expires_at, created_at) VALUES (?, ?, ?, ?)').run(tokenHash, adminId, expiresAt, nowIso);
    }
    async findAdminBySessionHash(tokenHash) {
        const row = getDb()
            .prepare(`SELECT a.id, a.name, a.email, a.role, a.added_at, s.expires_at
         FROM admin_sessions s
         JOIN admins a ON a.id = s.admin_id
         WHERE s.token_hash = ?`)
            .get(tokenHash);
        if (!row)
            return null;
        return {
            expiresAt: String(row.expires_at),
            admin: {
                id: String(row.id),
                name: String(row.name),
                email: String(row.email),
                role: String(row.role),
                addedAt: String(row.added_at),
            },
        };
    }
    async deleteSessionRecord(tokenHash) {
        getDb().prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(tokenHash);
    }
    async deleteSessionsForAdmin(adminId) {
        getDb().prepare('DELETE FROM admin_sessions WHERE admin_id = ?').run(adminId);
    }
    async resetContentToDefaults() {
        resetContentToDefaults();
        return this.getAdminDashboard();
    }
}
