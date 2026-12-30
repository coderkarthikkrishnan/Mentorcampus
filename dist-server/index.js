import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import cookieParser from 'cookie-parser';
import express from 'express';
import { broadcastRealtime, getRealtimeClientCount } from './realtime.js';
import { getRepo, initRepository } from './repository.js';
import adminRoutes from './routes/admin.js';
import authRoutes from './routes/auth.js';
import publicRoutes from './routes/public.js';
const PORT = Number(process.env.PORT) || 4000;
async function start() {
    const repo = await initRepository();
    const app = express();
    app.use((_req, res, next) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('X-Frame-Options', 'DENY');
        res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
        next();
    });
    app.use(express.json({ limit: '5mb' }));
    app.use(cookieParser());
    app.get('/api/health', (_req, res) => {
        res.json({
            status: 'ok',
            service: 'mentorcampus-api',
            database: repo.provider,
            realtimeClients: getRealtimeClientCount(),
        });
    });
    app.use('/api/public', publicRoutes);
    app.use('/api/auth', authRoutes);
    // Automatically broadcast realtime updates on any successful admin mutation
    app.use('/api/admin', (req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'OPTIONS') {
            res.on('finish', () => {
                if (res.statusCode >= 200 && res.statusCode < 400) {
                    broadcastRealtime('all', `admin.${req.method.toLowerCase()}.${req.path}`);
                }
            });
        }
        next();
    });
    app.use('/api/admin', adminRoutes);
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
        app.use(express.static(distDir));
        app.get('/{*splat}', (req, res, next) => {
            if (req.path.startsWith('/api/')) {
                next();
                return;
            }
            res.sendFile(path.join(distDir, 'index.html'));
        });
    }
    app.use((err, _req, res, _next) => {
        console.error('[MentorCampus API Error]', err.message);
        res.status(500).json({ error: 'Internal server error.' });
    });
    const server = app.listen(PORT, () => {
        console.log(`MentorCampus running at http://localhost:${PORT} (database: ${repo.provider})`);
    });
    const shutdown = () => {
        server.close(async () => {
            await getRepo().close();
            process.exit(0);
        });
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
}
start().catch((err) => {
    console.error('[MentorCampus Fatal]', err);
    process.exit(1);
});
