import { createHash, randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { z } from 'zod';
import { db } from './db.js';

export const auth = Router();
const cookieName = 'rootlab_session';
const cookieOptions = { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/' };
const sessionLength = 7 * 24 * 60 * 60 * 1000;
const userFields = { id: true, name: true, email: true, role: true };
const emailField = z.string().trim().toLowerCase().email().max(254);
const passwordField = z.string().min(8).refine(password => Buffer.byteLength(password) <= 72, 'Password must be at most 72 bytes.');

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

async function getUser(req) {
  const token = req.cookies[cookieName];
  if (typeof token !== 'string' || token.length !== 43) return null;
  const session = await db.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: { select: userFields } },
  });
  if (!session || session.expiresAt < new Date()) return null;
  return session.user;
}

async function openSession(req, res, userId) {
  const token = randomBytes(32).toString('base64url');
  const previousToken = req.cookies[cookieName];
  await db.$transaction([
    db.session.deleteMany({
      where: { OR: [
        { userId, expiresAt: { lt: new Date() } },
        { tokenHash: typeof previousToken === 'string' ? hashToken(previousToken) : '' },
      ] },
    }),
    db.session.create({
      data: { userId, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + sessionLength) },
    }),
  ]);
  res.cookie(cookieName, token, { ...cookieOptions, maxAge: sessionLength });
}

export async function requireUser(req, res, next) {
  req.user = await getUser(req);
  if (!req.user) return res.status(401).json({ error: 'Sign in to continue.' });
  next();
}

export function requireAdmin(req, res, next) {
  if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'This page is for admins.' });
  next();
}

auth.post('/register', async (req, res) => {
  const { name, email, password } = z.object({
    name: z.string().trim().min(2).max(80), email: emailField, password: passwordField,
  }).parse(req.body);

  const user = await db.user.create({
    data: { name, email, passwordHash: await bcrypt.hash(password, 12) },
    select: userFields,
  });
  await openSession(req, res, user.id);
  res.status(201).json({ user });
});

auth.post('/login', async (req, res) => {
  const { email, password } = z.object({ email: emailField, password: passwordField }).parse(req.body);
  const record = await db.user.findUnique({ where: { email } });
  if (!record || !await bcrypt.compare(password, record.passwordHash)) {
    return res.status(401).json({ error: 'Check your email and password.' });
  }
  const { id, name, role } = record;
  await openSession(req, res, id);
  res.json({ user: { id, name, email, role } });
});

auth.post('/logout', async (req, res) => {
  const token = req.cookies[cookieName];
  if (typeof token === 'string') {
    await db.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
  res.clearCookie(cookieName, cookieOptions).status(204).end();
});

auth.get('/me', async (req, res) => {
  res.json({ user: await getUser(req) });
});
