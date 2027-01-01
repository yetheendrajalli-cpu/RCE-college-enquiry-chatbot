import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { db } from './db.ts';

const SESSION_DURATION_MS = 12 * 60 * 60 * 1000;

export interface AuthenticatedRequest extends Request {
  adminUsername?: string;
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  try {
    const parts = storedHash.split(':');
    if (parts.length !== 3 || parts[0] !== 'scrypt') {
      return false;
    }
    const salt = parts[1];
    const expectedHex = parts[2];
    if (!/^[0-9a-f]+$/i.test(expectedHex) || expectedHex.length !== 128) {
      return false;
    }
    const derived = crypto.scryptSync(password, salt, 64);
    const expectedBuf = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expectedBuf.length) {
      return false;
    }
    return crypto.timingSafeEqual(derived, expectedBuf);
  } catch {
    return false;
  }
}

export function isEnvPasscodeConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
}

export function hasClaimedAdmin(): boolean {
  const row = db.prepare('SELECT COUNT(*) AS count FROM admins').get();
  return Number(row?.count ?? 0) > 0;
}

export function isSetupRequired(): boolean {
  return !isEnvPasscodeConfigured() && !hasClaimedAdmin();
}

export function createAdminAccount(username: string, password: string): boolean {
  if (isEnvPasscodeConfigured()) {
    return false;
  }
  const cleanUser = username.trim().toLowerCase();
  const passwordHash = hashPassword(password);
  db.exec('BEGIN IMMEDIATE');
  try {
    const countRow = db.prepare('SELECT COUNT(*) AS count FROM admins').get();
    if (Number(countRow?.count ?? 0) > 0) {
      db.exec('ROLLBACK');
      return false;
    }
    db.prepare('INSERT INTO admins (username, password_hash) VALUES (?, ?)').run(
      cleanUser,
      passwordHash
    );
    db.exec('COMMIT');
    return true;
  } catch {
    try {
      db.exec('ROLLBACK');
    } catch {
      // Ignore rollback error if transaction already closed
    }
    return false;
  }
}

export function verifyAdminCredentials(username: string, password: string): string | null {
  const cleanUser = username.trim().toLowerCase();

  // Configured environment passcode always takes precedence over any claimed DB account
  if (isEnvPasscodeConfigured()) {
    const envUser = (process.env.ADMIN_USERNAME || 'admin').trim().toLowerCase();
    const envPass = process.env.ADMIN_PASSCODE!.trim();
    if (safeEqualStrings(cleanUser, envUser) && safeEqualStrings(password, envPass)) {
      return envUser;
    }
    return null;
  }

  const row = db
    .prepare('SELECT username, password_hash FROM admins WHERE username = ?')
    .get(cleanUser);
  if (!row) {
    return null;
  }
  const ok = verifyPassword(password, String(row.password_hash));
  return ok ? String(row.username) : null;
}

function purgeExpiredSessions(): void {
  db.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').run(Date.now());
}

export function issueSessionToken(username: string): string {
  purgeExpiredSessions();
  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(token);
  const expiresAt = Date.now() + SESSION_DURATION_MS;
  db.prepare(
    'INSERT INTO admin_sessions (token_hash, username, expires_at) VALUES (?, ?, ?)'
  ).run(tokenHash, username, expiresAt);
  return token;
}

export function revokeSessionToken(token: string): void {
  const tokenHash = hashToken(token);
  db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(tokenHash);
}

export function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return null;
  }
  const token = header.slice('Bearer '.length).trim();
  return token.length >= 32 ? token : null;
}

export function getSessionUsername(token: string | null): string | null {
  if (!token) return null;
  purgeExpiredSessions();
  const tokenHash = hashToken(token);
  const row = db
    .prepare('SELECT username, expires_at FROM admin_sessions WHERE token_hash = ?')
    .get(tokenHash);
  if (!row) return null;
  if (Number(row.expires_at) <= Date.now()) {
    db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(tokenHash);
    return null;
  }
  return String(row.username);
}

export function requireAdminAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const token = extractBearerToken(req);
  const username = getSessionUsername(token);
  if (!username) {
    res.status(401).json({ error: 'Authentication required. Please sign in to the admin portal.' });
    return;
  }
  req.adminUsername = username;
  next();
}
