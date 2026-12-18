import { createHash, randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { z } from 'zod';
import { db } from './db.js';

export const auth = Router();
const cookieName = 'rootlab_session';
// HttpOnly prevents JavaScript from reading the session cookie.
const cookieOptions = { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/' };
const sessionLength = 7 * 24 * 60 * 60 * 1000;
const userFields = { id: true, name: true, email: true, role: true };
const emailField = z.string().trim().toLowerCase().email().max(254);
const passwordField = z.string().min(8).refine(password => Buffer.byteLength(password) <= 72, 'Password must be at most 72 bytes.');

// Hash session tokens with SHA-256 before storing or searching.
function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

// Read the cookie and check its session in the database.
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

// Create a random token for a seven-day session.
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
  // Store the original token in the browser cookie.
  res.cookie(cookieName, token, { ...cookieOptions, maxAge: sessionLength });
}

// Middleware checks authentication before protected routes.
export async function requireUser(req, res, next) {
  req.user = await getUser(req);
  if (!req.user) return res.status(401).json({ error: 'Sign in to continue.' });
  next();
}

// Only users with the ADMIN role can access admin routes.
export function requireAdmin(req, res, next) {
  if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'This page is for admins.' });
  next();
}

auth.post('/register', async (req, res) => {
  const { name, email, password } = z.object({
    name: z.string().trim().min(2).max(80), email: emailField, password: passwordField,
  }).parse(req.body);

  // Hash the password with bcrypt (cost 12) before saving.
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
  // Compare the submitted password with the stored hash.
  if (!record || !await bcrypt.compare(password, record.passwordHash)) {
    return res.status(401).json({ error: 'Check your email and password.' });
  }
  const { id, name, role } = record;
  await openSession(req, res, id);
  res.json({ user: { id, name, email, role } });
});

// Remove the session from the database and clear the cookie.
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
