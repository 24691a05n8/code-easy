import type { Response, NextFunction } from 'express';
import { User } from '../models/User.js';
import { CodeGeneration } from '../models/CodeGeneration.js';
import type { AuthRequest } from '../middleware/auth.js';
import { AppError, isValidObjectId, escapeRegex } from '../utils/errors.js';
import { adminUpdateStatusSchema } from '../utils/validation.js';

function getLastNDaysLabels(days: number): string[] {
  const labels: string[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setUTCDate(now.getUTCDate() - i);
    labels.push(d.toISOString().slice(0, 10));
  }
  return labels;
}

export async function getAdminStats(
  _req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const now = Date.now();
    const sevenDaysAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);
    const fourteenDaysAgo = new Date(now - 14 * 24 * 60 * 60 * 1000);

    const [
      totalUsers,
      activeUsers,
      newRegistrations,
      disabledUsers,
      totalGenerations,
      popularLanguages,
      popularCategories,
      registrationsByDayRaw,
      generationsByDayRaw,
    ] = await Promise.all([
      User.countDocuments({}),
      User.countDocuments({ status: 'active', lastLoginAt: { $gte: thirtyDaysAgo } }),
      User.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
      User.countDocuments({ status: 'disabled' }),
      CodeGeneration.countDocuments({}),
      CodeGeneration.aggregate([
        { $group: { _id: '$language', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
        { $project: { _id: 0, language: '$_id', count: 1 } },
      ]),
      CodeGeneration.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
        { $project: { _id: 0, category: '$_id', count: 1 } },
      ]),
      User.aggregate([
        { $match: { createdAt: { $gte: fourteenDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      CodeGeneration.aggregate([
        { $match: { createdAt: { $gte: fourteenDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const regMap = new Map<string, number>(
      registrationsByDayRaw.map((entry: { _id: string; count: number }) => [entry._id, entry.count])
    );
    const genMap = new Map<string, number>(
      generationsByDayRaw.map((entry: { _id: string; count: number }) => [entry._id, entry.count])
    );

    const dayLabels = getLastNDaysLabels(14);
    const dailyTrends = dayLabels.map((date) => ({
      date,
      label: date.slice(5), // MM-DD
      registrations: regMap.get(date) ?? 0,
      generations: genMap.get(date) ?? 0,
    }));

    res.json({
      overview: {
        totalUsers,
        activeUsers,
        newRegistrations,
        disabledUsers,
        totalGenerations,
      },
      popularLanguages,
      popularCategories,
      dailyTrends,
    });
  } catch (err) {
    next(err);
  }
}

export async function listUsers(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const page = Math.max(1, Number.parseInt(String(req.query.page ?? '1'), 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(String(req.query.limit ?? '15'), 10) || 15));
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const statusParam = typeof req.query.status === 'string' ? req.query.status.trim() : '';
    const roleParam = typeof req.query.role === 'string' ? req.query.role.trim() : '';

    const filter: Record<string, unknown> = {};
    if (statusParam === 'active' || statusParam === 'disabled') {
      filter.status = statusParam;
    }
    if (roleParam === 'user' || roleParam === 'admin') {
      filter.role = roleParam;
    }
    if (search) {
      const safe = escapeRegex(search);
      filter.$or = [
        { fullName: { $regex: safe, $options: 'i' } },
        { email: { $regex: safe, $options: 'i' } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('fullName email role status totalGenerations lastLoginAt createdAt updatedAt')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      User.countDocuments(filter),
    ]);

    res.json({
      users: users.map((u) => u.toJSON()),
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

export async function getUserDetails(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = req.params.id;
    if (!isValidObjectId(id)) {
      throw new AppError(400, 'Invalid user ID.', 'INVALID_ID');
    }

    const user = await User.findById(id).select(
      'fullName email role status totalGenerations lastLoginAt createdAt updatedAt'
    );
    if (!user) {
      throw new AppError(404, 'User not found.', 'NOT_FOUND');
    }

    const [actualGenerations, languageBreakdown, recentActivity] = await Promise.all([
      CodeGeneration.countDocuments({ userId: user._id }),
      CodeGeneration.aggregate([
        { $match: { userId: user._id } },
        { $group: { _id: '$language', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
        { $project: { _id: 0, language: '$_id', count: 1 } },
      ]),
      CodeGeneration.find({ userId: user._id })
        .select('title language category createdAt')
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    res.json({
      user: {
        ...user.toJSON(),
        totalGenerations: actualGenerations,
      },
      languageBreakdown,
      recentActivity: recentActivity.map((entry) => entry.toJSON()),
    });
  } catch (err) {
    next(err);
  }
}

export async function updateUserStatus(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = req.params.id;
    if (!isValidObjectId(id)) {
      throw new AppError(400, 'Invalid user ID.', 'INVALID_ID');
    }

    const parsed = adminUpdateStatusSchema.parse(req.body);

    if (String(req.user!._id) === id && parsed.status === 'disabled') {
      throw new AppError(
        400,
        'You cannot disable your own administrator account.',
        'SELF_DISABLE_FORBIDDEN'
      );
    }

    const user = await User.findById(id);
    if (!user) {
      throw new AppError(404, 'User not found.', 'NOT_FOUND');
    }

    user.status = parsed.status;
    if (parsed.status === 'disabled') {
      user.tokenVersion += 1; // Immediately revoke active sessions
    }
    await user.save();

    res.json({
      message: `User account ${parsed.status === 'disabled' ? 'disabled' : 'enabled'} successfully.`,
      user: user.toJSON(),
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteUserByAdmin(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = req.params.id;
    if (!isValidObjectId(id)) {
      throw new AppError(400, 'Invalid user ID.', 'INVALID_ID');
    }

    if (String(req.user!._id) === id) {
      throw new AppError(
        400,
        'You cannot delete your own administrator account from the admin dashboard.',
        'SELF_DELETE_FORBIDDEN'
      );
    }

    const user = await User.findById(id);
    if (!user) {
      throw new AppError(404, 'User not found.', 'NOT_FOUND');
    }

    await CodeGeneration.deleteMany({ userId: user._id });
    await User.deleteOne({ _id: user._id });

    res.json({ message: 'User account and associated history deleted successfully.' });
  } catch (err) {
    next(err);
  }
}
