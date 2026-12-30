import { Router } from 'express';
import { hashPassword, requireAdminManager, requireAuth } from '../auth.js';
import { getRepo } from '../repository.js';
const router = Router();
router.use(requireAuth);
const TRACK_LABELS_MAP = {
    ai: 'Artificial Intelligence',
    hr: 'Human Resources',
    entrepreneur: 'Founders & Startups',
    gov: 'Gov & Angel Investors',
    cyber: 'IoT & Cybersecurity',
};
function getInitials(name) {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0)
        return 'MC';
    if (parts.length === 1)
        return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
router.get('/dashboard', async (_req, res, next) => {
    try {
        res.json(await getRepo().getAdminDashboard());
    }
    catch (err) {
        next(err);
    }
});
// ---------- MENTORS ----------
router.post('/mentors', async (req, res, next) => {
    try {
        const b = req.body ?? {};
        const name = String(b.name ?? '').trim();
        const role = String(b.role ?? '').trim();
        const track = TRACK_LABELS_MAP[b.track] ? String(b.track) : 'ai';
        if (!name || !role) {
            res.status(400).json({ error: 'Mentor name and role are required.' });
            return;
        }
        const topics = Array.isArray(b.topics) ? b.topics.map(String).filter(Boolean) : ['Industry Mentorship'];
        const created = await getRepo().createMentor({
            name: name.slice(0, 140),
            role: role.slice(0, 160),
            company: String(b.company ?? '').trim().slice(0, 160),
            track,
            trackLabel: TRACK_LABELS_MAP[track],
            initials: String(b.initials ?? '').trim() || getInitials(name),
            highlight: String(b.highlight ?? '').trim() || TRACK_LABELS_MAP[track],
            bio: String(b.bio ?? '').trim(),
            topics,
            sessionsTaken: Math.max(0, Number(b.sessionsTaken) || 0),
            image: String(b.image ?? '').trim(),
            phone: String(b.phone ?? '').trim().slice(0, 60),
            email: String(b.email ?? '').trim().slice(0, 160),
            address: String(b.address ?? '').trim().slice(0, 400),
        });
        res.status(201).json(created);
    }
    catch (err) {
        next(err);
    }
});
router.put('/mentors/:id', async (req, res, next) => {
    try {
        const id = String(req.params.id);
        const b = req.body ?? {};
        const patch = {};
        if (b.name !== undefined)
            patch.name = String(b.name).trim().slice(0, 140);
        if (b.role !== undefined)
            patch.role = String(b.role).trim().slice(0, 160);
        if (b.company !== undefined)
            patch.company = String(b.company).trim().slice(0, 160);
        if (b.track !== undefined && TRACK_LABELS_MAP[b.track]) {
            patch.track = String(b.track);
            patch.trackLabel = TRACK_LABELS_MAP[b.track];
        }
        if (b.initials !== undefined)
            patch.initials = String(b.initials).trim();
        if (b.highlight !== undefined)
            patch.highlight = String(b.highlight).trim();
        if (b.bio !== undefined)
            patch.bio = String(b.bio).trim();
        if (Array.isArray(b.topics))
            patch.topics = b.topics.map(String).filter(Boolean);
        if (b.sessionsTaken !== undefined)
            patch.sessionsTaken = Math.max(0, Number(b.sessionsTaken) || 0);
        if (b.image !== undefined)
            patch.image = String(b.image).trim();
        if (b.phone !== undefined)
            patch.phone = String(b.phone).trim().slice(0, 60);
        if (b.email !== undefined)
            patch.email = String(b.email).trim().slice(0, 160);
        if (b.address !== undefined)
            patch.address = String(b.address).trim().slice(0, 400);
        const updated = await getRepo().updateMentor(id, patch);
        if (!updated) {
            res.status(404).json({ error: 'Mentor not found.' });
            return;
        }
        res.json(updated);
    }
    catch (err) {
        next(err);
    }
});
router.delete('/mentors/:id', async (req, res, next) => {
    try {
        const ok = await getRepo().deleteMentor(String(req.params.id));
        if (!ok) {
            res.status(404).json({ error: 'Mentor not found.' });
            return;
        }
        res.json({ ok: true });
    }
    catch (err) {
        next(err);
    }
});
// ---------- APPLICATIONS ----------
router.patch('/applications/:id', async (req, res, next) => {
    try {
        const id = String(req.params.id);
        const allowedStatuses = new Set(['Pending', 'In Review', 'Approved', 'Archived']);
        const patch = {};
        if (req.body?.status && allowedStatuses.has(req.body.status))
            patch.status = String(req.body.status);
        if (req.body?.notes !== undefined)
            patch.notes = String(req.body.notes).slice(0, 2000);
        const updated = await getRepo().updateApplication(id, patch);
        if (!updated) {
            res.status(404).json({ error: 'Application not found.' });
            return;
        }
        res.json(updated);
    }
    catch (err) {
        next(err);
    }
});
router.delete('/applications/:id', async (req, res, next) => {
    try {
        const ok = await getRepo().deleteApplication(String(req.params.id));
        if (!ok) {
            res.status(404).json({ error: 'Application not found.' });
            return;
        }
        res.json({ ok: true });
    }
    catch (err) {
        next(err);
    }
});
// ---------- SESSIONS ----------
router.post('/sessions', async (req, res, next) => {
    try {
        const b = req.body ?? {};
        const title = String(b.title ?? '').trim();
        const mentorName = String(b.mentorName ?? '').trim();
        const institution = String(b.institution ?? '').trim();
        const date = String(b.date ?? '').trim();
        if (!title || !mentorName || !institution || !date) {
            res.status(400).json({ error: 'Title, mentor, institution, and date are required.' });
            return;
        }
        const created = await getRepo().createSession({
            title: title.slice(0, 200),
            mentorName: mentorName.slice(0, 140),
            track: String(b.track ?? 'Artificial Intelligence').slice(0, 100),
            format: String(b.format ?? 'Expert Talk').slice(0, 80),
            institution: institution.slice(0, 200),
            date: date.slice(0, 40),
            time: String(b.time ?? '10:30 AM IST').slice(0, 40),
            status: String(b.status ?? 'Scheduled').slice(0, 40),
        });
        res.status(201).json(created);
    }
    catch (err) {
        next(err);
    }
});
router.put('/sessions/:id', async (req, res, next) => {
    try {
        const b = req.body ?? {};
        const updated = await getRepo().updateSession(String(req.params.id), {
            title: b.title !== undefined ? String(b.title).trim() : undefined,
            mentorName: b.mentorName !== undefined ? String(b.mentorName).trim() : undefined,
            track: b.track !== undefined ? String(b.track).trim() : undefined,
            format: b.format !== undefined ? String(b.format).trim() : undefined,
            institution: b.institution !== undefined ? String(b.institution).trim() : undefined,
            date: b.date !== undefined ? String(b.date).trim() : undefined,
            time: b.time !== undefined ? String(b.time).trim() : undefined,
            status: b.status !== undefined ? String(b.status).trim() : undefined,
        });
        if (!updated) {
            res.status(404).json({ error: 'Session not found.' });
            return;
        }
        res.json(updated);
    }
    catch (err) {
        next(err);
    }
});
router.delete('/sessions/:id', async (req, res, next) => {
    try {
        const ok = await getRepo().deleteSession(String(req.params.id));
        if (!ok) {
            res.status(404).json({ error: 'Session not found.' });
            return;
        }
        res.json({ ok: true });
    }
    catch (err) {
        next(err);
    }
});
// ---------- SESSION FORMATS ----------
router.post('/formats', async (req, res, next) => {
    try {
        const b = req.body ?? {};
        const label = String(b.label ?? '').trim();
        const title = String(b.title ?? '').trim();
        const description = String(b.description ?? '').trim();
        if (!label || !title || !description) {
            res.status(400).json({ error: 'Tab label, heading title, and description are required.' });
            return;
        }
        const created = await getRepo().createFormat({
            label,
            eyebrow: String(b.eyebrow ?? 'Interactive Experience').trim(),
            title,
            description,
            duration: String(b.duration ?? '45 - 90 Minutes').trim(),
            format: String(b.format ?? 'Interactive Q&A + Live Teardown').trim(),
            attendeeCap: String(b.attendeeCap ?? 'Strictly Capped for Quality').trim(),
            outcome: String(b.outcome ?? 'Direct Takeaways & Action Plan').trim(),
            ctaLabel: String(b.ctaLabel ?? 'Request this format for your college').trim(),
        });
        res.status(201).json(created);
    }
    catch (err) {
        next(err);
    }
});
router.put('/formats/:id', async (req, res, next) => {
    try {
        const b = req.body ?? {};
        const updated = await getRepo().updateFormat(String(req.params.id), {
            label: b.label !== undefined ? String(b.label).trim() : undefined,
            eyebrow: b.eyebrow !== undefined ? String(b.eyebrow).trim() : undefined,
            title: b.title !== undefined ? String(b.title).trim() : undefined,
            description: b.description !== undefined ? String(b.description).trim() : undefined,
            duration: b.duration !== undefined ? String(b.duration).trim() : undefined,
            format: b.format !== undefined ? String(b.format).trim() : undefined,
            attendeeCap: b.attendeeCap !== undefined ? String(b.attendeeCap).trim() : undefined,
            outcome: b.outcome !== undefined ? String(b.outcome).trim() : undefined,
            ctaLabel: b.ctaLabel !== undefined ? String(b.ctaLabel).trim() : undefined,
        });
        if (!updated) {
            res.status(404).json({ error: 'Format not found.' });
            return;
        }
        res.json(updated);
    }
    catch (err) {
        next(err);
    }
});
router.delete('/formats/:id', async (req, res, next) => {
    try {
        const result = await getRepo().deleteFormat(String(req.params.id));
        if (!result.ok) {
            if (result.reason === 'last_remaining') {
                res.status(400).json({ error: 'At least one session format must remain.' });
                return;
            }
            res.status(404).json({ error: 'Format not found.' });
            return;
        }
        res.json({ ok: true });
    }
    catch (err) {
        next(err);
    }
});
// ---------- TESTIMONIALS ----------
router.post('/testimonials', async (req, res, next) => {
    try {
        const b = req.body ?? {};
        const quote = String(b.quote ?? '').trim();
        const author = String(b.author ?? '').trim();
        const role = String(b.role ?? '').trim();
        if (!quote || !author || !role) {
            res.status(400).json({ error: 'Quote, author, and role are required.' });
            return;
        }
        const created = await getRepo().createTestimonial({ quote, author, role, highlight: Boolean(b.highlight) });
        res.status(201).json(created);
    }
    catch (err) {
        next(err);
    }
});
router.put('/testimonials/:id', async (req, res, next) => {
    try {
        const b = req.body ?? {};
        const updated = await getRepo().updateTestimonial(String(req.params.id), {
            quote: b.quote !== undefined ? String(b.quote).trim() : undefined,
            author: b.author !== undefined ? String(b.author).trim() : undefined,
            role: b.role !== undefined ? String(b.role).trim() : undefined,
            highlight: b.highlight !== undefined ? Boolean(b.highlight) : undefined,
        });
        if (!updated) {
            res.status(404).json({ error: 'Testimonial not found.' });
            return;
        }
        res.json(updated);
    }
    catch (err) {
        next(err);
    }
});
router.delete('/testimonials/:id', async (req, res, next) => {
    try {
        const ok = await getRepo().deleteTestimonial(String(req.params.id));
        if (!ok) {
            res.status(404).json({ error: 'Testimonial not found.' });
            return;
        }
        res.json({ ok: true });
    }
    catch (err) {
        next(err);
    }
});
// ---------- SETTINGS ----------
router.put('/settings', async (req, res, next) => {
    try {
        const b = req.body ?? {};
        const saved = await getRepo().saveSettings({
            eyebrow: b.eyebrow !== undefined ? String(b.eyebrow).trim().slice(0, 80) : undefined,
            heroCta: b.heroCta !== undefined ? String(b.heroCta).trim().slice(0, 80) : undefined,
            bannerEnabled: b.bannerEnabled !== undefined ? Boolean(b.bannerEnabled) : undefined,
            bannerText: b.bannerText !== undefined ? String(b.bannerText).trim().slice(0, 300) : undefined,
        });
        res.json(saved);
    }
    catch (err) {
        next(err);
    }
});
// ---------- ADMIN USERS ----------
router.post('/admins', requireAdminManager, async (req, res, next) => {
    try {
        const b = req.body ?? {};
        const name = String(b.name ?? '').trim();
        const email = String(b.email ?? '').trim().toLowerCase();
        const password = String(b.password ?? '');
        const allowedRoles = new Set(['Owner', 'Co-Admin', 'Moderator']);
        const role = (allowedRoles.has(b.role) ? String(b.role) : 'Co-Admin');
        if (!name || !email || !email.includes('@')) {
            res.status(400).json({ error: 'Full name and a valid email are required.' });
            return;
        }
        if (password.length < 6) {
            res.status(400).json({ error: 'Password must be at least 6 characters.' });
            return;
        }
        if (await getRepo().findAdminByEmail(email)) {
            res.status(409).json({ error: 'An admin account with this email already exists.' });
            return;
        }
        const created = await getRepo().createAdmin({
            name: name.slice(0, 120),
            email: email.slice(0, 160),
            passwordHash: hashPassword(password),
            role,
        });
        res.status(201).json(created);
    }
    catch (err) {
        next(err);
    }
});
router.put('/admins/:id', requireAdminManager, async (req, res, next) => {
    try {
        const id = String(req.params.id);
        const existing = await getRepo().findAdminById(id);
        if (!existing) {
            res.status(404).json({ error: 'Admin account not found.' });
            return;
        }
        const b = req.body ?? {};
        const email = String(b.email ?? existing.email).trim().toLowerCase();
        const conflict = await getRepo().findAdminByEmail(email);
        if (conflict && conflict.id !== id) {
            res.status(409).json({ error: 'Another admin account already uses this email.' });
            return;
        }
        const newPassword = String(b.password ?? '');
        if (newPassword.length > 0 && newPassword.length < 6) {
            res.status(400).json({ error: 'New password must be at least 6 characters.' });
            return;
        }
        const allowedRoles = new Set(['Owner', 'Co-Admin', 'Moderator']);
        const updated = await getRepo().updateAdmin(id, {
            name: String(b.name ?? existing.name).trim(),
            email,
            role: allowedRoles.has(b.role) ? String(b.role) : undefined,
            passwordHash: newPassword.length >= 6 ? hashPassword(newPassword) : undefined,
        });
        res.json(updated);
    }
    catch (err) {
        next(err);
    }
});
router.delete('/admins/:id', requireAdminManager, async (req, res, next) => {
    try {
        const id = String(req.params.id);
        if (id === 'adm-owner') {
            res.status(400).json({ error: 'Primary Owner account cannot be removed.' });
            return;
        }
        if (req.admin && req.admin.id === id) {
            res.status(400).json({ error: 'You cannot remove your own active session.' });
            return;
        }
        const ok = await getRepo().deleteAdmin(id);
        if (!ok) {
            res.status(404).json({ error: 'Admin account not found.' });
            return;
        }
        res.json({ ok: true });
    }
    catch (err) {
        next(err);
    }
});
// ---------- EXPORT & RESET ----------
router.get('/export', async (_req, res, next) => {
    try {
        res.json({
            exportedAt: new Date().toISOString(),
            databaseProvider: getRepo().provider,
            ...(await getRepo().getAdminDashboard()),
        });
    }
    catch (err) {
        next(err);
    }
});
router.post('/reset', requireAdminManager, async (_req, res, next) => {
    try {
        res.json(await getRepo().resetContentToDefaults());
    }
    catch (err) {
        next(err);
    }
});
export default router;
