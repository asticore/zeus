import { createServer } from 'node:http';
import { createApp } from './app.js';

const app = createApp();

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  let raw = '';
  for await (const chunk of req) raw += chunk;
  let body = {};
  try {
    body = raw ? JSON.parse(raw) : {};
  } catch {
    res.writeHead(400, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'bad_request', message: 'Body is not JSON' }));
    return;
  }
  const user = req.headers['x-user-id'] ? { id: req.headers['x-user-id'], role: req.headers['x-user-role'] || 'customer' } : null;
  const result = app.handle({ method: req.method, path: url.pathname, query: Object.fromEntries(url.searchParams), body, user });
  res.writeHead(result.status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(result.body));
}).listen(Number(process.env.PORT) || 3000);
