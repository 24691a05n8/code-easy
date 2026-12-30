import bcrypt from 'bcryptjs';
import type { Response, NextFunction } from 'express';
import { User } from '../models/User.js';
import { CodeGeneration } from '../models/CodeGeneration.js';
import type { AuthRequest } from '../middleware/auth.js';
import { AppError, isValidObjectId, escapeRegex } from '../utils/errors.js';
import {
  updateProfileSchema,
  changePasswordSchema,
  deleteAccountSchema,
} from '../utils/validation.js';
import { signSessionToken, setSessionCookie, clearSessionCookie } from '../utils/tokens.js';
import { normalizeLanguage } from '../config/languages.js';

const BCRYPT_ROUNDS = 12;

export async function getProfile(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = req.user!;
    const actualCount = await CodeGeneration.countDocuments({ userId: user._id });

    if (user.totalGenerations !== actualCount) {
      user.totalGenerations = actualCount;
      await user.save();
    }

    const languageBreakdown = await CodeGeneration.aggregate([
      { $match: { userId: user._id } },
      { $group: { _id: '$language', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $project: { _id: 0, language: '$_id', count: 1 } },
    ]);

    res.json({
      user: user.toJSON(),
      stats: {
        totalGenerations: actualCount,
        topLanguages: languageBreakdown,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = updateProfileSchema.parse(req.body);
    const user = req.user!;
    user.fullName = parsed.fullName;
    await user.save();

    res.json({
      message: 'Profile updated successfully.',
      user: user.toJSON(),
    });
  } catch (err) {
    next(err);
  }
}

export async function changePassword(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = changePasswordSchema.parse(req.body);
    const user = await User.findById(req.user!._id).select('+passwordHash');
    if (!user) {
      throw new AppError(404, 'User account not found.', 'NOT_FOUND');
    }

    const matches = await bcrypt.compare(parsed.currentPassword, user.passwordHash);
    if (!matches) {
      throw new AppError(400, 'Current password is incorrect.', 'INVALID_PASSWORD');
    }

    const sameAsOld = await bcrypt.compare(parsed.newPassword, user.passwordHash);
    if (sameAsOld) {
      throw new AppError(
        400,
        'New password must be different from your current password.',
        'PASSWORD_UNCHANGED'
      );
    }

    user.passwordHash = await bcrypt.hash(parsed.newPassword, BCRYPT_ROUNDS);
    user.tokenVersion += 1;
    await user.save();

    // Issue a fresh session cookie so the current device stays logged in
    const token = signSessionToken(String(user._id), user.role, user.tokenVersion);
    setSessionCookie(res, token);

    res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    next(err);
  }
}

export async function deleteAccount(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = deleteAccountSchema.parse(req.body);
    const user = await User.findById(req.user!._id).select('+passwordHash');
    if (!user) {
      throw new AppError(404, 'User account not found.', 'NOT_FOUND');
    }

    const matches = await bcrypt.compare(parsed.password, user.passwordHash);
    if (!matches) {
      throw new AppError(400, 'Incorrect password. Account was not deleted.', 'INVALID_PASSWORD');
    }

    await CodeGeneration.deleteMany({ userId: user._id });
    await User.deleteOne({ _id: user._id });
    clearSessionCookie(res);

    res.json({ message: 'Your account and saved generation history have been permanently deleted.' });
  } catch (err) {
    next(err);
  }
}

export async function getHistory(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = req.user!;
    const page = Math.max(1, Number.parseInt(String(req.query.page ?? '1'), 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(String(req.query.limit ?? '12'), 10) || 12));
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const langParam = typeof req.query.language === 'string' ? req.query.language.trim() : '';

    const filter: Record<string, unknown> = { userId: user._id };

    if (langParam && langParam.toLowerCase() !== 'all') {
      const normalized = normalizeLanguage(langParam);
      if (normalized) {
        filter.language = normalized;
      }
    }

    if (search) {
      const safe = escapeRegex(search);
      filter.$or = [
        { title: { $regex: safe, $options: 'i' } },
        { prompt: { $regex: safe, $options: 'i' } },
        { category: { $regex: safe, $options: 'i' } },
      ];
    }

    const [items, total] = await Promise.all([
      CodeGeneration.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      CodeGeneration.countDocuments(filter),
    ]);

    res.json({
      items: items.map((item) => item.toJSON()),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getHistoryItem(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = req.params.id;
    if (!isValidObjectId(id)) {
      throw new AppError(400, 'Invalid history record ID.', 'INVALID_ID');
    }

    const item = await CodeGeneration.findById(id);
    if (!item) {
      throw new AppError(404, 'Generation history record not found.', 'NOT_FOUND');
    }

    if (!item.userId || String(item.userId) !== String(req.user!._id)) {
      throw new AppError(403, 'You do not have permission to access this record.', 'FORBIDDEN');
    }

    res.json({ item: item.toJSON() });
  } catch (err) {
    next(err);
  }
}

export async function deleteHistoryItem(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = req.params.id;
    if (!isValidObjectId(id)) {
      throw new AppError(400, 'Invalid history record ID.', 'INVALID_ID');
    }

    const item = await CodeGeneration.findById(id);
    if (!item) {
      throw new AppError(404, 'Generation history record not found.', 'NOT_FOUND');
    }

    if (!item.userId || String(item.userId) !== String(req.user!._id)) {
      throw new AppError(403, 'You do not have permission to delete this record.', 'FORBIDDEN');
    }

    await CodeGeneration.deleteOne({ _id: item._id });
    const count = await CodeGeneration.countDocuments({ userId: req.user!._id });
    await User.updateOne({ _id: req.user!._id }, { $set: { totalGenerations: count } });

    res.json({ message: 'History record deleted.' });
  } catch (err) {
    next(err);
  }
}

export async function clearHistory(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await CodeGeneration.deleteMany({ userId: req.user!._id });
    await User.updateOne({ _id: req.user!._id }, { $set: { totalGenerations: 0 } });

    res.json({
      message: 'Generation history cleared.',
      deletedCount: result.deletedCount ?? 0,
    });
  } catch (err) {
    next(err);
  }
}
