import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Skip reading local .env secrets during automated test runs so tests stay isolated
if (process.env.NODE_ENV !== 'test' && !process.env.VITEST) {
  dotenv.config({ path: path.resolve(__dirname, '../../.env') });
  dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
}

function parseBoolean(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined || value === '') return fallback;
  return value.toLowerCase() === 'true' || value === '1';
}

function parseIntOrDefault(value: string | undefined, fallback: number): number {
  const parsed = Number.parseInt(value ?? '', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

const nodeEnv = process.env.NODE_ENV ?? 'development';
const isProduction = nodeEnv === 'production';

const rawJwtSecret = process.env.JWT_SECRET ?? '';
if (isProduction && rawJwtSecret.length < 32) {
  throw new Error(
    'FATAL: JWT_SECRET must be set to a strong secret of at least 32 characters in production.'
  );
}

const jwtSecret =
  rawJwtSecret.length >= 16
    ? rawJwtSecret
    : 'dev-only-insecure-secret-change-before-production-32chars';

const corsOrigins = (process.env.CORS_ORIGIN ?? 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const sameSiteRaw = (process.env.COOKIE_SAMESITE ?? (isProduction ? 'none' : 'lax')).toLowerCase();
const cookieSameSite: 'lax' | 'strict' | 'none' =
  sameSiteRaw === 'none' || sameSiteRaw === 'strict' ? sameSiteRaw : 'lax';

export const env = {
  nodeEnv,
  isProduction,
  isTest: nodeEnv === 'test',
  port: parseIntOrDefault(process.env.PORT, 5000),
  trustProxy: parseIntOrDefault(process.env.TRUST_PROXY, 1),
  corsOrigins,
  mongodbUri: process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/codeeasy',
  hasExplicitMongoUri: Boolean((process.env.MONGODB_URI ?? '').trim()),
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  cookieName: process.env.COOKIE_NAME ?? 'codeeasy_session',
  cookieSecure: parseBoolean(process.env.COOKIE_SECURE, isProduction),
  cookieSameSite,
  aiProvider: (process.env.AI_PROVIDER ?? 'auto').toLowerCase(),
  aiApiKey: process.env.AI_API_KEY ?? '',
  geminiApiKey: process.env.GEMINI_API_KEY ?? '',
  openaiApiKey: process.env.OPENAI_API_KEY ?? '',
  anthropicApiKey: process.env.ANTHROPIC_API_KEY ?? '',
  aiModel: process.env.AI_MODEL ?? '',
  aiBaseUrl: process.env.AI_BASE_URL ?? '',
  aiTimeoutMs: parseIntOrDefault(process.env.AI_TIMEOUT_MS, 30000),
  smtpHost: process.env.SMTP_HOST ?? '',
  smtpPort: parseIntOrDefault(process.env.SMTP_PORT, 587),
  smtpSecure: parseBoolean(process.env.SMTP_SECURE, false),
  smtpUser: process.env.SMTP_USER ?? '',
  smtpPass: process.env.SMTP_PASS ?? '',
  smtpFrom: process.env.SMTP_FROM ?? 'CodeEasy <no-reply@codeeasy.example>',
  appUrl: process.env.APP_URL ?? 'http://localhost:5173',
  rateLimitWindowMs: parseIntOrDefault(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  rateLimitMaxRequests: parseIntOrDefault(process.env.RATE_LIMIT_MAX_REQUESTS, 150),
  authRateLimitMax: parseIntOrDefault(process.env.AUTH_RATE_LIMIT_MAX, 20),
  generateRateLimitMax: parseIntOrDefault(process.env.GENERATE_RATE_LIMIT_MAX, 30),
} as const;
