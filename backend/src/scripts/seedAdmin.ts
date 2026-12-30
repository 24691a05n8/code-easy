import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { User } from '../models/User.js';
import { strongPasswordSchema } from '../utils/validation.js';

async function seedAdmin(): Promise<void> {
  const fullName = (process.env.ADMIN_NAME ?? '').trim() || 'CodeEasy Admin';
  const email = (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? '';

  if (!email || !password) {
    throw new Error(
      'ADMIN_EMAIL and ADMIN_PASSWORD must be provided in the environment to create or update the admin account.'
    );
  }

  const validPassword = strongPasswordSchema.safeParse(password);
  if (!validPassword.success) {
    throw new Error(
      `ADMIN_PASSWORD does not meet strength requirements: ${validPassword.error.issues[0]?.message}`
    );
  }

  await connectDatabase();

  const passwordHash = await bcrypt.hash(password, 12);
  const existing = await User.findOne({ email });

  if (existing) {
    existing.fullName = fullName;
    existing.role = 'admin';
    existing.status = 'active';
    existing.passwordHash = passwordHash;
    existing.tokenVersion += 1;
    await existing.save();
    console.log(`Admin account updated: ${email}`);
  } else {
    await User.create({
      fullName,
      email,
      passwordHash,
      role: 'admin',
      status: 'active',
    });
    console.log(`Admin account created: ${email}`);
  }

  await disconnectDatabase();
}

seedAdmin().catch((err) => {
  console.error('Seed admin failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
