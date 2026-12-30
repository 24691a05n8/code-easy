import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import {
  SUPPORTED_LANGUAGES,
  LANGUAGE_EXTENSIONS,
  normalizeLanguage,
  slugifyFilename,
} from '../src/config/languages.js';
import {
  registerSchema,
  loginSchema,
  generateCodeSchema,
  strongPasswordSchema,
} from '../src/utils/validation.js';
import {
  signSessionToken,
  verifySessionToken,
  generateResetToken,
  hashToken,
} from '../src/utils/tokens.js';

process.env.NODE_ENV = 'test';

const app = createApp();

describe('Languages Configuration', () => {
  it('supports all 14 required programming languages with unique extensions', () => {
    expect(SUPPORTED_LANGUAGES).toHaveLength(14);
    const exts = SUPPORTED_LANGUAGES.map((lang) => LANGUAGE_EXTENSIONS[lang]);
    expect(new Set(exts).size).toBe(14);
  });

  it('normalizes language aliases correctly', () => {
    expect(normalizeLanguage('cpp')).toBe('C++');
    expect(normalizeLanguage('golang')).toBe('Go');
    expect(normalizeLanguage('csharp')).toBe('C#');
    expect(normalizeLanguage('py')).toBe('Python');
    expect(normalizeLanguage('unknown_lang')).toBeNull();
  });

  it('generates safe downloadable filenames with exact extension', () => {
    expect(slugifyFilename('Second Largest Number!', 'Python')).toBe('second_largest_number.py');
    expect(slugifyFilename('Switch Calculator', 'C')).toBe('switch_calculator.c');
    expect(slugifyFilename('Palindrome Check', 'Java')).toBe('palindrome_check.java');
    expect(slugifyFilename('Find Top Customers', 'SQL')).toBe('find_top_customers.sql');
  });
});

describe('Validation Schemas', () => {
  it('enforces strong password rules', () => {
    expect(strongPasswordSchema.safeParse('weak').success).toBe(false);
    expect(strongPasswordSchema.safeParse('alllowercase1!').success).toBe(false);
    expect(strongPasswordSchema.safeParse('NoNumberHere!').success).toBe(false);
    expect(strongPasswordSchema.safeParse('NoSpecial123').success).toBe(false);
    expect(strongPasswordSchema.safeParse('StrongPass!123').success).toBe(true);
  });

  it('rejects mismatched confirmPassword during registration', () => {
    const result = registerSchema.safeParse({
      fullName: 'Test User',
      email: 'user@example.com',
      password: 'StrongPass!123',
      confirmPassword: 'DifferentPass!123',
    });
    expect(result.success).toBe(false);
  });

  it('accepts valid login payload and normalizes email', () => {
    const result = loginSchema.safeParse({
      email: '  USER@Example.COM ',
      password: 'Password1!',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe('user@example.com');
    }
  });

  it('rejects unsupported language and too-short prompts', () => {
    expect(generateCodeSchema.safeParse({ prompt: 'hi', language: 'Python' }).success).toBe(false);
    expect(
      generateCodeSchema.safeParse({ prompt: 'Sort numbers', language: 'Brainfuck' }).success
    ).toBe(false);
    expect(
      generateCodeSchema.safeParse({ prompt: 'Find factorial of N', language: 'Rust' }).success
    ).toBe(true);
  });
});

describe('Session & Reset Tokens', () => {
  it('signs and verifies session JWTs and rejects tampered tokens', () => {
    const token = signSessionToken('507f1f77bcf86cd799439011', 'user', 2);
    const payload = verifySessionToken(token);
    expect(payload).toEqual({
      sub: '507f1f77bcf86cd799439011',
      role: 'user',
      tv: 2,
    });

    const tampered = `${token.slice(0, -2)}xx`;
    expect(verifySessionToken(tampered)).toBeNull();
  });

  it('generates SHA-256 hashed reset tokens cleanly', () => {
    const { rawToken, tokenHash } = generateResetToken();
    expect(rawToken).toHaveLength(64);
    expect(tokenHash).toBe(hashToken(rawToken));
    expect(tokenHash).not.toBe(rawToken);
  });
});

describe('API Route Security & Meta Endpoints', () => {
  it('GET /api/generate/meta returns all 14 languages without leaking secrets', async () => {
    const res = await request(app).get('/api/generate/meta');
    expect(res.status).toBe(200);
    expect(res.body.languages).toHaveLength(14);
    expect(JSON.stringify(res.body)).not.toContain('API_KEY');
    expect(JSON.stringify(res.body)).not.toContain('JWT_SECRET');
  });

  it('protects private user routes from unauthenticated access', async () => {
    const profileRes = await request(app).get('/api/users/profile');
    expect(profileRes.status).toBe(401);

    const historyRes = await request(app).get('/api/users/history');
    expect(historyRes.status).toBe(401);

    const meRes = await request(app).get('/api/auth/me');
    expect(meRes.status).toBe(401);
  });

  it('protects admin routes from unauthenticated access', async () => {
    const statsRes = await request(app).get('/api/admin/stats');
    expect(statsRes.status).toBe(401);

    const usersRes = await request(app).get('/api/admin/users');
    expect(usersRes.status).toBe(401);
  });

  it('rejects invalid code generation input with 400', async () => {
    const res = await request(app)
      .post('/api/generate')
      .send({ prompt: 'a', language: 'Python' });
    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });

  it('returns 503 AI_NOT_CONFIGURED when no AI key is configured in test env', async () => {
    const res = await request(app)
      .post('/api/generate')
      .send({ prompt: 'Check if a number is prime', language: 'Python' });
    expect(res.status).toBe(503);
    expect(res.body.code).toBe('AI_NOT_CONFIGURED');
  });

  it('returns 400 for malformed JSON bodies', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": invalid}');
    expect(res.status).toBe(400);
    expect(res.body.code).toBe('INVALID_JSON');
  });

  it('returns 404 for unknown API routes', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NOT_FOUND');
  });

  it('sets security headers via Helmet', async () => {
    const res = await request(app).get('/api/generate/meta');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});
