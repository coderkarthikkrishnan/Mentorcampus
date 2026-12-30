import fs from 'node:fs';
import { applicationDefault, cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { hashPassword } from '../password.js';
import { DEFAULT_SITE_SETTINGS, SEED_APPLICATIONS, SEED_MENTORS, SEED_SESSIONS, SEED_SESSION_FORMATS, SEED_TESTIMONIALS, } from '../seedData.js';
const COLLECTIONS = {
    mentors: 'mentors',
    applications: 'applications',
    sessions: 'sessions',
    formats: 'sessionFormats',
    testimonials: 'testimonials',
    settings: 'siteSettings',
    admins: 'admins',
    adminSessions: 'adminSessions',
};
function initFirebaseApp() {
    if (getApps().length > 0)
        return getApps()[0];
    const jsonEnv = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
    if (jsonEnv) {
        return initializeApp({ credential: cert(JSON.parse(jsonEnv)) });
    }
    const keyPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH?.trim();
    if (keyPath && fs.existsSync(keyPath)) {
        const raw = JSON.parse(fs.readFileSync(keyPath, 'utf8'));
        return initializeApp({ credential: cert(raw) });
    }
    return initializeApp({
        credential: applicationDefault(),
        projectId: process.env.FIREBASE_PROJECT_ID || undefined,
    });
}
export class FirestoreRepository {
    provider = 'firestore';
    db;
    async init() {
        const app = initFirebaseApp();
        this.db = getFirestore(app);
        this.db.settings({ ignoreUndefinedProperties: true });
        await this.seedIfEmpty();
    }
    async close() {
        // Firestore Admin SDK manages connections automatically
    }
    async seedOwnerIfEmpty() {
        const snap = await this.db.collection(COLLECTIONS.admins).limit(1).get();
        if (!snap.empty)
            return;
        const email = (process.env.SEED_ADMIN_EMAIL || 'admin@mentorcampus.in').trim().toLowerCase();
        const password = process.env.SEED_ADMIN_PASSWORD || 'admin123';
        const name = (process.env.SEED_ADMIN_NAME || 'Primary Administrator').trim();
        await this.db.collection(COLLECTIONS.admins).doc('adm-owner').set({
            id: 'adm-owner',
            name,
            email,
            passwordHash: hashPassword(password),
            role: 'Owner',
            addedAt: new Date().toISOString().slice(0, 10),
        });
    }
    async seedContent(force = false) {
        const mentorsSnap = await this.db.collection(COLLECTIONS.mentors).limit(1).get();
        if (force || mentorsSnap.empty) {
            if (force)
                await this.deleteCollection(COLLECTIONS.mentors);
            const batch = this.db.batch();
            const now = new Date().toISOString();
            SEED_MENTORS.forEach((m, idx) => {
                batch.set(this.db.collection(COLLECTIONS.mentors).doc(m.id), { ...m, sortOrder: idx, createdAt: now });
            });
            await batch.commit();
        }
        const appsSnap = await this.db.collection(COLLECTIONS.applications).limit(1).get();
        if (force || appsSnap.empty) {
            if (force)
                await this.deleteCollection(COLLECTIONS.applications);
            const batch = this.db.batch();
            SEED_APPLICATIONS.forEach((a) => {
                batch.set(this.db.collection(COLLECTIONS.applications).doc(a.id), a);
            });
            await batch.commit();
        }
        const sesSnap = await this.db.collection(COLLECTIONS.sessions).limit(1).get();
        if (force || sesSnap.empty) {
            if (force)
                await this.deleteCollection(COLLECTIONS.sessions);
            const batch = this.db.batch();
            SEED_SESSIONS.forEach((s) => {
                batch.set(this.db.collection(COLLECTIONS.sessions).doc(s.id), s);
            });
            await batch.commit();
        }
        const fmtSnap = await this.db.collection(COLLECTIONS.formats).limit(1).get();
        if (force || fmtSnap.empty) {
            if (force)
                await this.deleteCollection(COLLECTIONS.formats);
            const batch = this.db.batch();
            SEED_SESSION_FORMATS.forEach((f, idx) => {
                batch.set(this.db.collection(COLLECTIONS.formats).doc(f.id), { ...f, sortOrder: idx });
            });
            await batch.commit();
        }
        const testSnap = await this.db.collection(COLLECTIONS.testimonials).limit(1).get();
        if (force || testSnap.empty) {
            if (force)
                await this.deleteCollection(COLLECTIONS.testimonials);
            const batch = this.db.batch();
            SEED_TESTIMONIALS.forEach((t, idx) => {
                batch.set(this.db.collection(COLLECTIONS.testimonials).doc(t.id), { ...t, sortOrder: idx });
            });
            await batch.commit();
        }
        const settingsRef = this.db.collection(COLLECTIONS.settings).doc('main');
        const settingsDoc = await settingsRef.get();
        if (force || !settingsDoc.exists) {
            await settingsRef.set(DEFAULT_SITE_SETTINGS);
        }
    }
    async seedIfEmpty() {
        await this.seedOwnerIfEmpty();
        await this.seedContent(false);
    }
    async deleteCollection(name) {
        const snap = await this.db.collection(name).get();
        if (snap.empty)
            return;
        const batch = this.db.batch();
        snap.docs.forEach((d) => batch.delete(d.ref));
        await batch.commit();
    }
    async getSettingsDoc() {
        const doc = await this.db.collection(COLLECTIONS.settings).doc('main').get();
        const d = doc.data();
        return {
            eyebrow: d?.eyebrow ?? DEFAULT_SITE_SETTINGS.eyebrow,
            heroCta: d?.heroCta ?? DEFAULT_SITE_SETTINGS.heroCta,
            bannerEnabled: Boolean(d?.bannerEnabled ?? DEFAULT_SITE_SETTINGS.bannerEnabled),
            bannerText: d?.bannerText ?? DEFAULT_SITE_SETTINGS.bannerText,
        };
    }
    async getPublicBootstrap() {
        const [mentorSnap, fmtSnap, testSnap, siteSettings] = await Promise.all([
            this.db.collection(COLLECTIONS.mentors).orderBy('sortOrder', 'asc').get(),
            this.db.collection(COLLECTIONS.formats).orderBy('sortOrder', 'asc').get(),
            this.db.collection(COLLECTIONS.testimonials).orderBy('sortOrder', 'asc').get(),
            this.getSettingsDoc(),
        ]);
        // Strict public projection — NEVER returns company, phone, email, or address!
        const mentors = mentorSnap.docs.map((doc) => {
            const m = doc.data();
            return {
                id: doc.id,
                name: String(m.name ?? ''),
                role: String(m.role ?? ''),
                track: String(m.track ?? 'ai'),
                trackLabel: String(m.trackLabel ?? ''),
                initials: String(m.initials ?? ''),
                highlight: String(m.highlight ?? ''),
                bio: String(m.bio ?? ''),
                topics: Array.isArray(m.topics) ? m.topics.map(String) : [],
                sessionsTaken: Number(m.sessionsTaken ?? 0),
                color: String(m.color ?? 'bg-[#1961e6]'),
                image: String(m.image ?? ''),
            };
        });
        const sessionFormats = fmtSnap.docs.map((doc) => {
            const f = doc.data();
            return {
                id: doc.id,
                label: String(f.label ?? ''),
                eyebrow: String(f.eyebrow ?? ''),
                title: String(f.title ?? ''),
                description: String(f.description ?? ''),
                duration: String(f.duration ?? ''),
                format: String(f.format ?? ''),
                attendeeCap: String(f.attendeeCap ?? ''),
                outcome: String(f.outcome ?? ''),
                ctaLabel: String(f.ctaLabel ?? ''),
            };
        });
        const testimonials = testSnap.docs.map((doc) => {
            const t = doc.data();
            return {
                id: doc.id,
                quote: String(t.quote ?? ''),
                author: String(t.author ?? ''),
                role: String(t.role ?? ''),
                highlight: Boolean(t.highlight),
            };
        });
        return { mentors, sessionFormats, testimonials, siteSettings };
    }
    async createApplication(input) {
        const record = {
            id: `app-${Date.now()}`,
            ...input,
            status: 'Pending',
            submittedAt: new Date().toISOString().slice(0, 10),
            notes: 'Submitted directly via the MentorCampus landing page form.',
        };
        await this.db.collection(COLLECTIONS.applications).doc(record.id).set(record);
        return record;
    }
    async getAdminDashboard() {
        const [mentorSnap, appSnap, sesSnap, fmtSnap, testSnap, adminSnap, siteSettings] = await Promise.all([
            this.db.collection(COLLECTIONS.mentors).orderBy('sortOrder', 'asc').get(),
            this.db.collection(COLLECTIONS.applications).orderBy('submittedAt', 'desc').get(),
            this.db.collection(COLLECTIONS.sessions).orderBy('date', 'asc').get(),
            this.db.collection(COLLECTIONS.formats).orderBy('sortOrder', 'asc').get(),
            this.db.collection(COLLECTIONS.testimonials).orderBy('sortOrder', 'asc').get(),
            this.db.collection(COLLECTIONS.admins).orderBy('addedAt', 'asc').get(),
            this.getSettingsDoc(),
        ]);
        return {
            mentors: mentorSnap.docs.map((doc) => {
                const m = doc.data();
                return {
                    id: doc.id,
                    name: String(m.name ?? ''),
                    role: String(m.role ?? ''),
                    company: String(m.company ?? ''),
                    track: String(m.track ?? 'ai'),
                    trackLabel: String(m.trackLabel ?? ''),
                    initials: String(m.initials ?? ''),
                    highlight: String(m.highlight ?? ''),
                    bio: String(m.bio ?? ''),
                    topics: Array.isArray(m.topics) ? m.topics.map(String) : [],
                    sessionsTaken: Number(m.sessionsTaken ?? 0),
                    color: String(m.color ?? 'bg-[#1961e6]'),
                    image: String(m.image ?? ''),
                    phone: String(m.phone ?? ''),
                    email: String(m.email ?? ''),
                    address: String(m.address ?? ''),
                };
            }),
            applications: appSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() })),
            sessions: sesSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() })),
            sessionFormats: fmtSnap.docs.map((doc) => {
                const f = doc.data();
                return {
                    id: doc.id,
                    label: String(f.label ?? ''),
                    eyebrow: String(f.eyebrow ?? ''),
                    title: String(f.title ?? ''),
                    description: String(f.description ?? ''),
                    duration: String(f.duration ?? ''),
                    format: String(f.format ?? ''),
                    attendeeCap: String(f.attendeeCap ?? ''),
                    outcome: String(f.outcome ?? ''),
                    ctaLabel: String(f.ctaLabel ?? ''),
                };
            }),
            testimonials: testSnap.docs.map((doc) => {
                const t = doc.data();
                return {
                    id: doc.id,
                    quote: String(t.quote ?? ''),
                    author: String(t.author ?? ''),
                    role: String(t.role ?? ''),
                    highlight: Boolean(t.highlight),
                };
            }),
            siteSettings,
            admins: adminSnap.docs.map((doc) => {
                const a = doc.data();
                return {
                    id: doc.id,
                    name: String(a.name ?? ''),
                    email: String(a.email ?? ''),
                    role: String(a.role ?? 'Moderator'),
                    addedAt: String(a.addedAt ?? ''),
                };
            }),
        };
    }
    async createMentor(input) {
        const id = `m-custom-${Date.now()}`;
        const minSnap = await this.db.collection(COLLECTIONS.mentors).orderBy('sortOrder', 'asc').limit(1).get();
        const minOrder = minSnap.empty ? 0 : Number(minSnap.docs[0].data().sortOrder ?? 0);
        const record = { id, ...input, color: 'bg-[#1961e6]' };
        await this.db.collection(COLLECTIONS.mentors).doc(id).set({
            ...record,
            sortOrder: minOrder - 1,
            createdAt: new Date().toISOString(),
        });
        return record;
    }
    async updateMentor(id, patch) {
        const ref = this.db.collection(COLLECTIONS.mentors).doc(id);
        const snap = await ref.get();
        if (!snap.exists)
            return null;
        await ref.update(patch);
        const updated = (await ref.get()).data();
        return {
            id,
            name: String(updated.name ?? ''),
            role: String(updated.role ?? ''),
            company: String(updated.company ?? ''),
            track: String(updated.track ?? 'ai'),
            trackLabel: String(updated.trackLabel ?? ''),
            initials: String(updated.initials ?? ''),
            highlight: String(updated.highlight ?? ''),
            bio: String(updated.bio ?? ''),
            topics: Array.isArray(updated.topics) ? updated.topics.map(String) : [],
            sessionsTaken: Number(updated.sessionsTaken ?? 0),
            color: String(updated.color ?? 'bg-[#1961e6]'),
            image: String(updated.image ?? ''),
            phone: String(updated.phone ?? ''),
            email: String(updated.email ?? ''),
            address: String(updated.address ?? ''),
        };
    }
    async deleteMentor(id) {
        const ref = this.db.collection(COLLECTIONS.mentors).doc(id);
        if (!(await ref.get()).exists)
            return false;
        await ref.delete();
        return true;
    }
    async updateApplication(id, patch) {
        const ref = this.db.collection(COLLECTIONS.applications).doc(id);
        const snap = await ref.get();
        if (!snap.exists)
            return null;
        await ref.update(patch);
        const updated = (await ref.get()).data();
        return { id, ...updated };
    }
    async deleteApplication(id) {
        const ref = this.db.collection(COLLECTIONS.applications).doc(id);
        if (!(await ref.get()).exists)
            return false;
        await ref.delete();
        return true;
    }
    async createSession(input) {
        const record = { id: `ses-${Date.now()}`, ...input };
        await this.db.collection(COLLECTIONS.sessions).doc(record.id).set(record);
        return record;
    }
    async updateSession(id, patch) {
        const ref = this.db.collection(COLLECTIONS.sessions).doc(id);
        if (!(await ref.get()).exists)
            return null;
        await ref.update(patch);
        return { id, ...(await ref.get()).data() };
    }
    async deleteSession(id) {
        const ref = this.db.collection(COLLECTIONS.sessions).doc(id);
        if (!(await ref.get()).exists)
            return false;
        await ref.delete();
        return true;
    }
    async createFormat(input) {
        const maxSnap = await this.db.collection(COLLECTIONS.formats).orderBy('sortOrder', 'desc').limit(1).get();
        const maxOrder = maxSnap.empty ? 0 : Number(maxSnap.docs[0].data().sortOrder ?? 0);
        const record = { id: `fmt-${Date.now()}`, ...input };
        await this.db.collection(COLLECTIONS.formats).doc(record.id).set({ ...record, sortOrder: maxOrder + 1 });
        return record;
    }
    async updateFormat(id, patch) {
        const ref = this.db.collection(COLLECTIONS.formats).doc(id);
        if (!(await ref.get()).exists)
            return null;
        await ref.update(patch);
        const f = (await ref.get()).data();
        return {
            id,
            label: String(f.label ?? ''),
            eyebrow: String(f.eyebrow ?? ''),
            title: String(f.title ?? ''),
            description: String(f.description ?? ''),
            duration: String(f.duration ?? ''),
            format: String(f.format ?? ''),
            attendeeCap: String(f.attendeeCap ?? ''),
            outcome: String(f.outcome ?? ''),
            ctaLabel: String(f.ctaLabel ?? ''),
        };
    }
    async deleteFormat(id) {
        const snap = await this.db.collection(COLLECTIONS.formats).get();
        if (snap.size <= 1)
            return { ok: false, reason: 'last_remaining' };
        const ref = this.db.collection(COLLECTIONS.formats).doc(id);
        if (!(await ref.get()).exists)
            return { ok: false, reason: 'not_found' };
        await ref.delete();
        return { ok: true };
    }
    async createTestimonial(input) {
        const maxSnap = await this.db.collection(COLLECTIONS.testimonials).orderBy('sortOrder', 'desc').limit(1).get();
        const maxOrder = maxSnap.empty ? 0 : Number(maxSnap.docs[0].data().sortOrder ?? 0);
        const record = { id: `test-${Date.now()}`, ...input };
        await this.db.collection(COLLECTIONS.testimonials).doc(record.id).set({ ...record, sortOrder: maxOrder + 1 });
        return record;
    }
    async updateTestimonial(id, patch) {
        const ref = this.db.collection(COLLECTIONS.testimonials).doc(id);
        if (!(await ref.get()).exists)
            return null;
        await ref.update(patch);
        const t = (await ref.get()).data();
        return { id, quote: String(t.quote ?? ''), author: String(t.author ?? ''), role: String(t.role ?? ''), highlight: Boolean(t.highlight) };
    }
    async deleteTestimonial(id) {
        const ref = this.db.collection(COLLECTIONS.testimonials).doc(id);
        if (!(await ref.get()).exists)
            return false;
        await ref.delete();
        return true;
    }
    async saveSettings(patch) {
        const ref = this.db.collection(COLLECTIONS.settings).doc('main');
        await ref.set(patch, { merge: true });
        return this.getSettingsDoc();
    }
    async findAdminByEmail(email) {
        const snap = await this.db
            .collection(COLLECTIONS.admins)
            .where('email', '==', email.trim().toLowerCase())
            .limit(1)
            .get();
        if (snap.empty)
            return null;
        const doc = snap.docs[0];
        const a = doc.data();
        return {
            id: doc.id,
            name: String(a.name ?? ''),
            email: String(a.email ?? ''),
            passwordHash: String(a.passwordHash ?? ''),
            role: String(a.role ?? 'Moderator'),
            addedAt: String(a.addedAt ?? ''),
        };
    }
    async findAdminById(id) {
        const snap = await this.db.collection(COLLECTIONS.admins).doc(id).get();
        if (!snap.exists)
            return null;
        const a = snap.data();
        return {
            id: snap.id,
            name: String(a.name ?? ''),
            email: String(a.email ?? ''),
            role: String(a.role ?? 'Moderator'),
            addedAt: String(a.addedAt ?? ''),
        };
    }
    async createAdmin(input) {
        const id = `adm-${Date.now()}`;
        const addedAt = new Date().toISOString().slice(0, 10);
        await this.db.collection(COLLECTIONS.admins).doc(id).set({
            id,
            name: input.name,
            email: input.email.toLowerCase(),
            passwordHash: input.passwordHash,
            role: input.role,
            addedAt,
        });
        return { id, name: input.name, email: input.email.toLowerCase(), role: input.role, addedAt };
    }
    async updateAdmin(id, patch) {
        const ref = this.db.collection(COLLECTIONS.admins).doc(id);
        const snap = await ref.get();
        if (!snap.exists)
            return null;
        const cur = snap.data();
        const role = id === 'adm-owner' ? 'Owner' : (patch.role ?? cur.role);
        const updateObj = { role };
        if (patch.name !== undefined)
            updateObj.name = patch.name;
        if (patch.email !== undefined)
            updateObj.email = patch.email.toLowerCase();
        if (patch.passwordHash)
            updateObj.passwordHash = patch.passwordHash;
        await ref.update(updateObj);
        const fresh = (await ref.get()).data();
        return {
            id,
            name: String(fresh.name ?? ''),
            email: String(fresh.email ?? ''),
            role: String(fresh.role ?? 'Moderator'),
            addedAt: String(fresh.addedAt ?? ''),
        };
    }
    async deleteAdmin(id) {
        await this.deleteSessionsForAdmin(id);
        const ref = this.db.collection(COLLECTIONS.admins).doc(id);
        if (!(await ref.get()).exists)
            return false;
        await ref.delete();
        return true;
    }
    async createSessionRecord(tokenHash, adminId, expiresAt) {
        await this.db.collection(COLLECTIONS.adminSessions).doc(tokenHash).set({
            adminId,
            expiresAt,
            createdAt: new Date().toISOString(),
        });
    }
    async findAdminBySessionHash(tokenHash) {
        const snap = await this.db.collection(COLLECTIONS.adminSessions).doc(tokenHash).get();
        if (!snap.exists)
            return null;
        const s = snap.data();
        const admin = await this.findAdminById(String(s.adminId));
        if (!admin)
            return null;
        return { admin, expiresAt: String(s.expiresAt) };
    }
    async deleteSessionRecord(tokenHash) {
        await this.db.collection(COLLECTIONS.adminSessions).doc(tokenHash).delete();
    }
    async deleteSessionsForAdmin(adminId) {
        const snap = await this.db.collection(COLLECTIONS.adminSessions).where('adminId', '==', adminId).get();
        if (snap.empty)
            return;
        const batch = this.db.batch();
        snap.docs.forEach((d) => batch.delete(d.ref));
        await batch.commit();
    }
    async resetContentToDefaults() {
        await this.seedContent(true);
        return this.getAdminDashboard();
    }
}
