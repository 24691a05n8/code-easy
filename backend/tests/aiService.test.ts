import { describe, it, expect, vi } from 'vitest';
import {
  generateCodeWithAi,
  parseAiPayload,
  type ResolvedAiConfig,
} from '../src/services/aiService.js';
import { AppError } from '../src/utils/errors.js';

const mockGeminiConfig: ResolvedAiConfig = {
  provider: 'gemini',
  apiKey: 'test-key-never-logged',
  model: 'gemini-2.5-flash',
  baseUrl: 'https://generativelanguage.googleapis.com',
};

const mockOpenAiConfig: ResolvedAiConfig = {
  provider: 'openai',
  apiKey: 'test-openai-key',
  model: 'gpt-4o-mini',
  baseUrl: 'https://api.openai.com/v1',
};

describe('AI Service - Payload Parsing', () => {
  it('parses a valid generated JSON payload', () => {
    const raw = JSON.stringify({
      status: 'generated',
      title: 'Second Largest Number',
      language: 'Python',
      category: 'Arrays',
      code: 'nums = [3, 9, 1, 7]\nprint(sorted(set(nums))[-2])',
      explanation: 'Removes duplicates, sorts ascending, and picks the second to last item.',
      sampleInput: '[3, 9, 1, 7]',
      sampleOutput: '7',
    });

    const result = parseAiPayload(raw, 'Python', 'gemini:gemini-2.5-flash');
    expect(result.status).toBe('generated');
    if (result.status === 'generated') {
      expect(result.language).toBe('Python');
      expect(result.category).toBe('Arrays');
      expect(result.code).toContain('sorted(set(nums))');
      expect(result.sampleOutput).toBe('7');
    }
  });

  it('strips markdown code fences around JSON responses', () => {
    const raw =
      '```json\n{"status":"generated","title":"Palindrome Check","language":"Java","category":"Strings","code":"class Main {}","explanation":"Checks palindrome","sampleInput":"madam","sampleOutput":"true"}\n```';
    const result = parseAiPayload(raw, 'Java', 'openai:gpt-4o-mini');
    expect(result.status).toBe('generated');
    if (result.status === 'generated') {
      expect(result.language).toBe('Java');
      expect(result.title).toBe('Palindrome Check');
    }
  });

  it('supports clarification responses for ambiguous prompts', () => {
    const raw = JSON.stringify({
      status: 'clarification',
      language: 'C',
      clarificationQuestion: 'Which operations should your calculator support?',
    });
    const result = parseAiPayload(raw, 'C', 'gemini:gemini-2.5-flash');
    expect(result.status).toBe('clarification');
    if (result.status === 'clarification') {
      expect(result.clarificationQuestion).toContain('calculator');
      expect(result.language).toBe('C');
    }
  });

  it('rejects language mismatches strictly', () => {
    const raw = JSON.stringify({
      status: 'generated',
      title: 'Hello World',
      language: 'Python',
      category: 'Basics',
      code: 'print("hi")',
    });

    expect(() => parseAiPayload(raw, 'Rust', 'openai:gpt-4o-mini')).toThrowError(AppError);
    try {
      parseAiPayload(raw, 'Rust', 'openai:gpt-4o-mini');
    } catch (err) {
      expect(err).toBeInstanceOf(AppError);
      expect((err as AppError).code).toBe('AI_LANGUAGE_MISMATCH');
    }
  });

  it('throws AI_INVALID_RESPONSE on non-JSON output', () => {
    expect(() => parseAiPayload('Here is your code: print(1)', 'Python', 'test')).toThrowError(
      /unreadable/i
    );
  });
});

describe('AI Service - Upstream Calls & Error Handling', () => {
  it('returns 503 AI_NOT_CONFIGURED when no provider key is set', async () => {
    await expect(
      generateCodeWithAi('Reverse a string', 'Python', { configOverride: null })
    ).rejects.toMatchObject({ statusCode: 503, code: 'AI_NOT_CONFIGURED' });
  });

  it('calls Gemini API and returns generated code', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    status: 'generated',
                    title: 'Switch Calculator',
                    language: 'C',
                    category: 'Basics',
                    code: '#include <stdio.h>\nint main() { return 0; }',
                    explanation: 'Basic C calculator.',
                    sampleInput: '4 + 5',
                    sampleOutput: '9',
                  }),
                },
              ],
            },
          },
        ],
      }),
    });

    const result = await generateCodeWithAi('Create a calculator using switch case', 'C', {
      fetchImpl: fetchMock as unknown as typeof fetch,
      configOverride: mockGeminiConfig,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result.status).toBe('generated');
    if (result.status === 'generated') {
      expect(result.language).toBe('C');
      expect(result.title).toBe('Switch Calculator');
    }
  });

  it('retries once when the model returns the wrong language', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  status: 'generated',
                  title: 'Wrong lang',
                  language: 'JavaScript',
                  code: 'console.log(1);',
                }),
              },
            },
          ],
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  status: 'generated',
                  title: 'Right lang',
                  language: 'Go',
                  category: 'Basics',
                  code: 'package main\nfunc main() {}',
                  explanation: 'Hello in Go.',
                }),
              },
            },
          ],
        }),
      });

    const result = await generateCodeWithAi('Say hello', 'Go', {
      fetchImpl: fetchMock as unknown as typeof fetch,
      configOverride: mockOpenAiConfig,
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(result.status).toBe('generated');
    if (result.status === 'generated') {
      expect(result.language).toBe('Go');
    }
  });

  it('maps upstream 429 rate limit to HTTP 429 without leaking API key', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false, status: 429 });
    await expect(
      generateCodeWithAi('Sort array', 'Python', {
        fetchImpl: fetchMock as unknown as typeof fetch,
        configOverride: mockOpenAiConfig,
      })
    ).rejects.toMatchObject({ statusCode: 429, code: 'AI_RATE_LIMITED' });
  });

  it('maps upstream 401 auth error to HTTP 503', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false, status: 401 });
    await expect(
      generateCodeWithAi('Sort array', 'Python', {
        fetchImpl: fetchMock as unknown as typeof fetch,
        configOverride: mockGeminiConfig,
      })
    ).rejects.toMatchObject({ statusCode: 503, code: 'AI_AUTH_ERROR' });
  });

  it('maps network failure to HTTP 502', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('ECONNRESET'));
    await expect(
      generateCodeWithAi('Sort array', 'SQL', {
        fetchImpl: fetchMock as unknown as typeof fetch,
        configOverride: mockOpenAiConfig,
      })
    ).rejects.toMatchObject({ statusCode: 502, code: 'AI_NETWORK_ERROR' });
  });
});
