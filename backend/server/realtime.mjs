import { EventEmitter } from 'node:events';

const events = new EventEmitter();
events.setMaxListeners(1000);

export function emitRealtime(event, payload) {
  events.emit(event, payload);
}

export function streamRealtime(req, res, event, keepAliveMs = 25000) {
  res.status(200).set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  res.flushHeaders?.();
  res.write(`event: ready\ndata: ${JSON.stringify({ ok: true })}\n\n`);
  const listener = payload => res.write(`event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`);
  const heartbeat = setInterval(() => res.write(': keep-alive\n\n'), keepAliveMs);
  events.on(event, listener);
  const close = () => {
    clearInterval(heartbeat);
    events.off(event, listener);
  };
  req.on('close', close);
  return close;
}
