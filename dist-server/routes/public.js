import { Router } from 'express';
import { broadcastRealtime, registerRealtimeClient } from '../realtime.js';
import { getRepo } from '../repository.js';
const router = Router();
// Server-Sent Events (SSE) stream for live realtime updates
router.get('/events', (req, res) => {
    registerRealtimeClient(req, res);
});
// Strictly public bootstrap: omits mentor company, phone, email, and address
router.get('/bootstrap', async (_req, res, next) => {
    try {
        res.json(await getRepo().getPublicBootstrap());
    }
    catch (err) {
        next(err);
    }
});
// Simple in-memory IP rate limiter for public application intake (10 requests / 10 min)
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 10;
const submissionHits = new Map();
function isRateLimited(ip) {
    const now = Date.now();
    const recent = (submissionHits.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
    if (recent.length >= RATE_MAX) {
        submissionHits.set(ip, recent);
        return true;
    }
    recent.push(now);
    submissionHits.set(ip, recent);
    return false;
}
// Public chapter / mentorship application intake
router.post('/applications', async (req, res, next) => {
    try {
        const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
        if (isRateLimited(clientIp)) {
            res.status(429).json({ error: 'Too many submissions. Please wait a few minutes and try again.' });
            return;
        }
        const { name, institution, email, phone, role, preferredTrack, website } = req.body ?? {};
        // Honeypot field: silently accept bots without storing junk
        if (typeof website === 'string' && website.trim().length > 0) {
            res.status(201).json({ ok: true, id: 'ignored', message: 'Application received. Our team will reach out within 48 hours.' });
            return;
        }
        const cleanName = String(name ?? '').trim();
        const cleanInstitution = String(institution ?? '').trim();
        const cleanEmail = String(email ?? '').trim().toLowerCase();
        const cleanPhone = String(phone ?? '').trim();
        const allowedRoles = new Set(['college', 'student', 'mentor']);
        const cleanRole = allowedRoles.has(role) ? String(role) : 'college';
        const cleanTrack = String(preferredTrack ?? 'Technology & AI').trim() || 'Technology & AI';
        if (!cleanName || !cleanInstitution || !cleanEmail || !cleanEmail.includes('@')) {
            res.status(400).json({ error: 'Name, institution, and a valid email are required.' });
            return;
        }
        const created = await getRepo().createApplication({
            name: cleanName.slice(0, 160),
            institution: cleanInstitution.slice(0, 200),
            email: cleanEmail.slice(0, 160),
            phone: cleanPhone.slice(0, 40) || 'Not provided',
            role: cleanRole,
            preferredTrack: cleanTrack.slice(0, 400),
        });
        broadcastRealtime('admin', 'application.created');
        res.status(201).json({
            ok: true,
            id: created.id,
            message: 'Application received. Our team will reach out within 48 hours.',
        });
    }
    catch (err) {
        next(err);
    }
});
export default router;
