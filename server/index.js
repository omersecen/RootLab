import express from 'express';
import cookieParser from 'cookie-parser';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { ZodError } from 'zod';
import { auth } from './auth.js';
import { learning } from './learning.js';
import { admin } from './admin.js';

const app = express();
app.disable('x-powered-by');
// Parse JSON request bodies and session cookies.
app.use('/api', express.json({ limit: '64kb' }), cookieParser());
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  const origin = req.get('Origin');
  const safeMethod = ['GET', 'HEAD', 'OPTIONS'].includes(req.method);
  if (!safeMethod && origin && !['http://', 'https://'].some(scheme => origin === scheme + req.get('Host'))) {
    return res.status(403).json({ error: 'Requests must come from RootLab.' });
  }
  next();
});
// Connect API routes to their Express routers.
app.use('/api/auth', auth);
app.use('/api/admin', admin);
app.use('/api', learning);
app.use('/api', (req, res) => res.status(404).json({ error: 'Route not found.' }));

const dist = resolve('dist');
if (existsSync(resolve(dist, 'index.html'))) {
  app.use(express.static(dist));
  app.get('/{*path}', (req, res) => res.sendFile(resolve(dist, 'index.html')));
}

app.use((error, req, res, next) => {
  if (error instanceof ZodError) return res.status(400).json({ error: error.issues[0].message });
  if (error.code === 'P2002') return res.status(409).json({ error: 'That email or identifier is already in use.' });
  if (error.code === 'P2003' || error.code === 'P2025') return res.status(404).json({ error: 'The requested item was not found.' });
  if (error.status >= 400 && error.status < 500) return res.status(error.status).json({ error: 'Invalid request.' });
  console.error(error);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

const port = Number(process.env.PORT ?? 4100);
app.listen(port, process.env.HOST ?? '127.0.0.1', () => console.log(`RootLab API ready on port ${port}`));
