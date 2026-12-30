import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import type { Response, CookieOptions } from 'express';
import { env } from '../config/env.js';
import type { UserRole } from '../models/User.js';

export interface SessionTokenPayload {
  sub: string;
  role: UserRole;
  tv: number; // tokenVersion for instant revocation
  iat?: number;
  exp?: number;
}

export function signSessionToken(userId: string, role: UserRole, tokenVersion: number): string {
  return jwt.sign(
    { sub: userId, role, tv: tokenVersion } satisfies SessionTokenPayload,
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'] }
  );
}

export function verifySessionToken(token: string): SessionTokenPayload | null {
  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    if (
      typeof decoded === 'object' &&
      decoded !== null &&
      typeof decoded.sub === 'string' &&
      (decoded.role === 'user' || decoded.role === 'admin') &&
      typeof decoded.tv === 'number'
    ) {
      return { sub: decoded.sub, role: decoded.role, tv: decoded.tv };
    }
    return null;
  } catch {
    return null;
  }
}

export function getSessionCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  };
}

export function setSessionCookie(res: Response, token: string): void {
  res.cookie(env.cookieName, token, getSessionCookieOptions());
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(env.cookieName, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/',
  });
}

export function generateResetToken(): { rawToken: string; tokenHash: string } {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  return { rawToken, tokenHash };
}

export function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}
