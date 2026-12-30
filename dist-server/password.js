import crypto from 'node:crypto';
export function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${hash}`;
}
export function verifyPassword(password, stored) {
    const parts = stored.split(':');
    if (parts.length !== 2)
        return false;
    const [salt, keyHex] = parts;
    if (!salt || !keyHex)
        return false;
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derivedBuf = crypto.scryptSync(password, salt, keyBuf.length);
    if (keyBuf.length !== derivedBuf.length)
        return false;
    return crypto.timingSafeEqual(keyBuf, derivedBuf);
}
