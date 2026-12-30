import type { Request, Response, NextFunction } from 'express';
import { env } from '../config/env.js';
import { User, type IUser } from '../models/User.js';
import { verifySessionToken } from '../utils/tokens.js';
import { AppError } from '../utils/errors.js';

export interface AuthRequest extends Request {
  user?: IUser;
}

function extractToken(req: Request): string | null {
  const cookieToken = req.cookies?.[env.cookieName];
  if (typeof cookieToken === 'string' && cookieToken.length > 0) {
    return cookieToken;
  }
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim() || null;
  }
  return null;
}

export async function optionalAuth(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = extractToken(req);
    if (!token) {
      next();
      return;
    }
    const payload = verifySessionToken(token);
    if (!payload) {
      next();
      return;
    }
    const user = await User.findById(payload.sub);
    if (user && user.status === 'active' && user.tokenVersion === payload.tv) {
      req.user = user;
    }
    next();
  } catch (err) {
    next(err);
  }
}

export async function requireAuth(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = extractToken(req);
    if (!token) {
      throw new AppError(401, 'Authentication required. Please log in.', 'UNAUTHORIZED');
    }
    const payload = verifySessionToken(token);
    if (!payload) {
      throw new AppError(401, 'Session expired or invalid. Please log in again.', 'INVALID_SESSION');
    }
    const user = await User.findById(payload.sub);
    if (!user) {
      throw new AppError(401, 'Account not found. Please log in again.', 'UNAUTHORIZED');
    }
    if (user.status === 'disabled') {
      throw new AppError(
        403,
        'Your account has been disabled. Please contact support.',
        'ACCOUNT_DISABLED'
      );
    }
    if (user.tokenVersion !== payload.tv) {
      throw new AppError(401, 'Session invalidated. Please log in again.', 'SESSION_REVOKED');
    }
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

export function requireAdmin(req: AuthRequest, _res: Response, next: NextFunction): void {
  if (!req.user) {
    next(new AppError(401, 'Authentication required.', 'UNAUTHORIZED'));
    return;
  }
  if (req.user.role !== 'admin') {
    next(new AppError(403, 'Administrator access required.', 'FORBIDDEN'));
    return;
  }
  next();
}
