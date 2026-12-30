import { Router } from 'express';
import { clearSessionCookie, createSession, deleteSession, resolveAdminFromRequest, setSessionCookie, verifyPassword, } from '../auth.js';
import { getRepo } from '../repository.js';
const router = Router();
router.get('/me', async (req, res, next) => {
    try {
        const resolved = await resolveAdminFromRequest(req);
        if (!resolved) {
            res.json({ authenticated: false, admin: null });
            return;
        }
        res.json({ authenticated: true, admin: resolved.admin });
    }
    catch (err) {
        next(err);
    }
});
router.post('/login', async (req, res, next) => {
    try {
        const { email, username, password } = req.body ?? {};
        const rawIdentifier = String(username ?? email ?? '').trim().toLowerCase();
        const defaultAdminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@mentorcampus.in').trim().toLowerCase();
        const cleanEmail = rawIdentifier === 'admin' ? defaultAdminEmail : rawIdentifier;
        const cleanPassword = String(password ?? '');
        if (!cleanEmail || !cleanPassword) {
            res.status(400).json({ error: 'Username and password are required.' });
            return;
        }
        const record = await getRepo().findAdminByEmail(cleanEmail);
        if (!record || !verifyPassword(cleanPassword, record.passwordHash)) {
            res.status(401).json({ error: 'Invalid username or password.' });
            return;
        }
        const { token } = await createSession(record.id);
        setSessionCookie(res, token);
        res.json({
            authenticated: true,
            admin: {
                id: record.id,
                name: record.name,
                email: record.email,
                role: record.role,
                addedAt: record.addedAt,
            },
        });
    }
    catch (err) {
        next(err);
    }
});
router.post('/logout', async (req, res, next) => {
    try {
        const resolved = await resolveAdminFromRequest(req);
        if (resolved) {
            await deleteSession(resolved.tokenHash);
        }
        clearSessionCookie(res);
        res.json({ ok: true });
    }
    catch (err) {
        next(err);
    }
});
export default router;
