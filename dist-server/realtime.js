const clients = new Set();
export function registerRealtimeClient(req, res) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();
    res.write(`event: connected\ndata: ${JSON.stringify({ ok: true, ts: Date.now() })}\n\n`);
    clients.add(res);
    const heartbeat = setInterval(() => {
        try {
            res.write(': keep-alive\n\n');
        }
        catch {
            clearInterval(heartbeat);
            clients.delete(res);
        }
    }, 25000);
    req.on('close', () => {
        clearInterval(heartbeat);
        clients.delete(res);
    });
}
export function broadcastRealtime(scope, event) {
    if (clients.size === 0)
        return;
    const payload = { scope, event, ts: Date.now() };
    const frame = `event: update\ndata: ${JSON.stringify(payload)}\n\n`;
    for (const client of clients) {
        try {
            client.write(frame);
        }
        catch {
            clients.delete(client);
        }
    }
}
export function getRealtimeClientCount() {
    return clients.size;
}
