import crypto from 'node:crypto';
import { getRepo } from './repository.js';
export { hashPassword, verifyPassword } from './password.js';
export const SESSION_COOKIE_NAME = 'mc_admin_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export function hashSessionToken(token) {
    return crypto.createHash('sha256').update(token).digest('hex');
}
export async function createSession(adminId) {
    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashSessionToken(token);
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
    await getRepo().createSessionRecord(tokenHash, adminId, expiresAt);
    return { token, expiresAt };
}
export async function deleteSession(tokenHash) {
    await getRepo().deleteSessionRecord(tokenHash);
}
export async function deleteAdminSessions(adminId) {
    await getRepo().deleteSessionsForAdmin(adminId);
}
export function setSessionCookie(res, token) {
    res.cookie(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.COOKIE_SECURE === 'true',
        maxAge: SESSION_TTL_MS,
        path: '/',
    });
}
export function clearSessionCookie(res) {
    res.clearCookie(SESSION_COOKIE_NAME, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
    });
}
export async function resolveAdminFromRequest(req) {
    const rawToken = req.cookies?.[SESSION_COOKIE_NAME];
    if (!rawToken || typeof rawToken !== 'string')
        return null;
    const tokenHash = hashSessionToken(rawToken);
    const found = await getRepo().findAdminBySessionHash(tokenHash);
    if (!found)
        return null;
    if (found.expiresAt <= new Date().toISOString()) {
        await deleteSession(tokenHash);
        return null;
    }
    return { admin: found.admin, tokenHash };
}
export async function requireAuth(req, res, next) {
    try {
        const resolved = await resolveAdminFromRequest(req);
        if (!resolved) {
            res.status(401).json({ error: 'Authentication required.' });
            return;
        }
        req.admin = resolved.admin;
        req.sessionTokenHash = resolved.tokenHash;
        next();
    }
    catch (err) {
        next(err);
    }
}
export function requireAdminManager(req, res, next) {
    if (!req.admin || (req.admin.role !== 'Owner' && req.admin.role !== 'Co-Admin')) {
        res.status(403).json({ error: 'Owner or Co-Admin role required for this action.' });
        return;
    }
    next();
}
