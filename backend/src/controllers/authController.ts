import bcrypt from 'bcryptjs';
import type { Request, Response, NextFunction } from 'express';
import { User } from '../models/User.js';
import type { AuthRequest } from '../middleware/auth.js';
import { AppError, isMongoDuplicateError } from '../utils/errors.js';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '../utils/validation.js';
import {
  signSessionToken,
  setSessionCookie,
  clearSessionCookie,
  generateResetToken,
  hashToken,
} from '../utils/tokens.js';
import { sendPasswordResetEmail } from '../services/emailService.js';

const BCRYPT_ROUNDS = 12;
const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = registerSchema.parse(req.body);

    const existing = await User.findOne({ email: parsed.email });
    if (existing) {
      throw new AppError(409, 'An account with this email already exists.', 'EMAIL_EXISTS');
    }

    const passwordHash = await bcrypt.hash(parsed.password, BCRYPT_ROUNDS);

    const user = await User.create({
      fullName: parsed.fullName,
      email: parsed.email,
      passwordHash,
      role: 'user', // Never allow public admin registration
      status: 'active',
      lastLoginAt: new Date(),
    });

    const token = signSessionToken(String(user._id), user.role, user.tokenVersion);
    setSessionCookie(res, token);

    res.status(201).json({
      message: 'Account created successfully.',
      user: user.toJSON(),
    });
  } catch (err) {
    if (isMongoDuplicateError(err)) {
      next(new AppError(409, 'An account with this email already exists.', 'EMAIL_EXISTS'));
      return;
    }
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = loginSchema.parse(req.body);

    const user = await User.findOne({ email: parsed.email }).select('+passwordHash');
    if (!user) {
      throw new AppError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
    }

    const passwordMatches = await bcrypt.compare(parsed.password, user.passwordHash);
    if (!passwordMatches) {
      throw new AppError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
    }

    if (user.status === 'disabled') {
      throw new AppError(
        403,
        'Your account has been disabled. Please contact an administrator.',
        'ACCOUNT_DISABLED'
      );
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = signSessionToken(String(user._id), user.role, user.tokenVersion);
    setSessionCookie(res, token);

    res.json({
      message: 'Logged in successfully.',
      user: user.toJSON(),
    });
  } catch (err) {
    next(err);
  }
}

export async function logout(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (req.user) {
      req.user.tokenVersion += 1;
      await req.user.save();
    }
    clearSessionCookie(res);
    res.json({ message: 'Logged out successfully.' });
  } catch (err) {
    next(err);
  }
}

export async function me(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.', code: 'UNAUTHORIZED' });
    return;
  }
  res.json({ user: req.user.toJSON() });
}

export async function forgotPassword(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = forgotPasswordSchema.parse(req.body);

    const user = await User.findOne({ email: parsed.email });
    if (user && user.status === 'active') {
      const { rawToken, tokenHash } = generateResetToken();
      user.passwordResetTokenHash = tokenHash;
      user.passwordResetExpiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);
      await user.save();

      await sendPasswordResetEmail(user.email, user.fullName, rawToken);
    }

    // Always return identical message to prevent email enumeration
    res.json({
      message:
        'If an active account exists for that email address, a password reset link has been sent.',
    });
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = resetPasswordSchema.parse(req.body);
    const tokenHash = hashToken(parsed.token);

    const user = await User.findOne({
      passwordResetTokenHash: tokenHash,
      passwordResetExpiresAt: { $gt: new Date() },
    }).select('+passwordResetTokenHash +passwordResetExpiresAt');

    if (!user) {
      throw new AppError(
        400,
        'This password reset link is invalid or has expired.',
        'INVALID_RESET_TOKEN'
      );
    }

    if (user.status === 'disabled') {
      throw new AppError(403, 'This account is disabled.', 'ACCOUNT_DISABLED');
    }

    user.passwordHash = await bcrypt.hash(parsed.password, BCRYPT_ROUNDS);
    user.passwordResetTokenHash = null;
    user.passwordResetExpiresAt = null;
    user.tokenVersion += 1; // Revoke all old sessions
    await user.save();

    clearSessionCookie(res);

    res.json({
      message: 'Your password has been reset. Please log in with your new password.',
    });
  } catch (err) {
    next(err);
  }
}
