import { z } from 'zod';
import { env } from '../config/env.js';
import {
  PROGRAM_CATEGORIES,
  normalizeLanguage,
  type SupportedLanguage,
  type ProgramCategory,
} from '../config/languages.js';
import { AppError } from '../utils/errors.js';

export type AiProviderKind = 'gemini' | 'openai' | 'openai_compatible' | 'anthropic';

export interface ResolvedAiConfig {
  provider: AiProviderKind;
  apiKey: string;
  model: string;
  baseUrl: string;
}

export interface GeneratedCodeResult {
  status: 'generated';
  title: string;
  language: SupportedLanguage;
  category: ProgramCategory;
  code: string;
  explanation: string;
  sampleInput: string;
  sampleOutput: string;
  provider: string;
}

export interface ClarificationResult {
  status: 'clarification';
  language: SupportedLanguage;
  clarificationQuestion: string;
  provider: string;
}

export type AiGenerationResult = GeneratedCodeResult | ClarificationResult;

const AI_SYSTEM_PROMPT = `You are an expert programming tutor.

Understand any programming problem entered by the user.

Generate a correct, simple, short, clean and beginner-friendly program in exactly the programming language selected by the user.

Avoid unnecessary complexity.

Use meaningful variable names.

Prefer straightforward logic.

Include helpful comments only when necessary.

Provide a brief explanation and sample input/output where appropriate.

If the request is ambiguous, ask for clarification.

Never return a different programming language from the selected language.

RESPONSE FORMAT:
Respond with ONLY a single valid JSON object (no markdown fences, no extra prose outside JSON) using one of these two shapes:

1) When the problem is clear:
{
  "status": "generated",
  "title": "Short program title",
  "language": "<exact requested language>",
  "category": "<one of: ${PROGRAM_CATEGORIES.join(' | ')}>",
  "code": "<complete runnable code string with newlines escaped properly>",
  "explanation": "<brief 2-4 sentence beginner-friendly explanation>",
  "sampleInput": "<example input or empty string>",
  "sampleOutput": "<expected output>"
}

2) When the request is ambiguous or missing essential details:
{
  "status": "clarification",
  "language": "<exact requested language>",
  "clarificationQuestion": "<concise question asking the user to clarify>"
}`;

const aiResponseSchema = z.discriminatedUnion('status', [
  z.object({
    status: z.literal('generated'),
    title: z.string().trim().min(1).max(140),
    language: z.string().trim().min(1),
    category: z.string().trim().optional().default('Other'),
    code: z.string().min(1).max(50000),
    explanation: z.string().trim().max(4000).optional().default(''),
    sampleInput: z.string().max(2000).optional().default(''),
    sampleOutput: z.string().max(2000).optional().default(''),
  }),
  z.object({
    status: z.literal('clarification'),
    language: z.string().trim().optional().default(''),
    clarificationQuestion: z.string().trim().min(5).max(1000),
  }),
]);

export function resolveProviderConfig(): ResolvedAiConfig | null {
  const explicit = env.aiProvider;
  const genericKey = env.aiApiKey.trim();

  if (explicit === 'gemini') {
    const key = genericKey || env.geminiApiKey.trim();
    if (!key) return null;
    return {
      provider: 'gemini',
      apiKey: key,
      model: env.aiModel.trim() || 'gemini-3.1-flash-lite',
      baseUrl: env.aiBaseUrl.trim() || 'https://generativelanguage.googleapis.com',
    };
  }

  if (explicit === 'openai') {
    const key = genericKey || env.openaiApiKey.trim();
    if (!key) return null;
    return {
      provider: 'openai',
      apiKey: key,
      model: env.aiModel.trim() || 'gpt-4o-mini',
      baseUrl: env.aiBaseUrl.trim() || 'https://api.openai.com/v1',
    };
  }

  if (explicit === 'openai_compatible') {
    const key = genericKey || env.openaiApiKey.trim();
    const baseUrl = env.aiBaseUrl.trim();
    if (!key || !baseUrl) return null;
    return {
      provider: 'openai_compatible',
      apiKey: key,
      model: env.aiModel.trim() || 'gpt-4o-mini',
      baseUrl,
    };
  }

  if (explicit === 'anthropic') {
    const key = genericKey || env.anthropicApiKey.trim();
    if (!key) return null;
    return {
      provider: 'anthropic',
      apiKey: key,
      model: env.aiModel.trim() || 'claude-3-5-sonnet-latest',
      baseUrl: env.aiBaseUrl.trim() || 'https://api.anthropic.com',
    };
  }

  // auto-detect configured provider
  if (env.geminiApiKey.trim()) {
    return {
      provider: 'gemini',
      apiKey: env.geminiApiKey.trim(),
      model: env.aiModel.trim() || 'gemini-3.1-flash-lite',
      baseUrl: env.aiBaseUrl.trim() || 'https://generativelanguage.googleapis.com',
    };
  }
  if (env.openaiApiKey.trim()) {
    return {
      provider: 'openai',
      apiKey: env.openaiApiKey.trim(),
      model: env.aiModel.trim() || 'gpt-4o-mini',
      baseUrl: env.aiBaseUrl.trim() || 'https://api.openai.com/v1',
    };
  }
  if (env.anthropicApiKey.trim()) {
    return {
      provider: 'anthropic',
      apiKey: env.anthropicApiKey.trim(),
      model: env.aiModel.trim() || 'claude-3-5-sonnet-latest',
      baseUrl: env.aiBaseUrl.trim() || 'https://api.anthropic.com',
    };
  }
  if (genericKey && env.aiBaseUrl.trim()) {
    return {
      provider: 'openai_compatible',
      apiKey: genericKey,
      model: env.aiModel.trim() || 'gpt-4o-mini',
      baseUrl: env.aiBaseUrl.trim(),
    };
  }
  if (genericKey) {
    return {
      provider: 'gemini',
      apiKey: genericKey,
      model: env.aiModel.trim() || 'gemini-3.1-flash-lite',
      baseUrl: 'https://generativelanguage.googleapis.com',
    };
  }

  return null;
}

export function isAiConfigured(): boolean {
  return resolveProviderConfig() !== null;
}

function stripJsonFences(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith('```')) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '')
      .trim();
  }
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

function normalizeCategory(raw: string): ProgramCategory {
  const match = PROGRAM_CATEGORIES.find((c) => c.toLowerCase() === raw.trim().toLowerCase());
  return match ?? 'Other';
}

export function parseAiPayload(
  rawText: string,
  requestedLanguage: SupportedLanguage,
  providerLabel: string
): AiGenerationResult {
  const cleaned = stripJsonFences(rawText);
  let jsonValue: unknown;
  try {
    jsonValue = JSON.parse(cleaned);
  } catch {
    throw new AppError(
      502,
      'The AI returned an unreadable response. Please try generating again.',
      'AI_INVALID_RESPONSE'
    );
  }

  const parsed = aiResponseSchema.safeParse(jsonValue);
  if (!parsed.success) {
    throw new AppError(
      502,
      'The AI response did not match the expected format. Please try again.',
      'AI_INVALID_SCHEMA'
    );
  }

  const data = parsed.data;
  if (data.status === 'clarification') {
    return {
      status: 'clarification',
      language: requestedLanguage,
      clarificationQuestion: data.clarificationQuestion,
      provider: providerLabel,
    };
  }

  const returnedLang = normalizeLanguage(data.language);
  if (!returnedLang || returnedLang !== requestedLanguage) {
    throw new AppError(
      502,
      `AI language mismatch detected (requested ${requestedLanguage}, received ${data.language}).`,
      'AI_LANGUAGE_MISMATCH'
    );
  }

  return {
    status: 'generated',
    title: data.title,
    language: requestedLanguage,
    category: normalizeCategory(data.category),
    code: data.code.replace(/\r\n/g, '\n'),
    explanation: data.explanation,
    sampleInput: data.sampleInput,
    sampleOutput: data.sampleOutput,
    provider: providerLabel,
  };
}

function buildUserPrompt(prompt: string, language: SupportedLanguage, strictRetry = false): string {
  const extra = strictRetry
    ? `\nCRITICAL: Your previous attempt did not strictly match "${language}". You MUST write the code ONLY in ${language} and set "language": "${language}".`
    : '';
  return `Selected programming language: ${language}
User problem / requirement:
"""
${prompt}
"""${extra}

Generate the JSON response strictly following the required format.`;
}

async function callProvider(
  config: ResolvedAiConfig,
  userPrompt: string,
  fetchImpl: typeof fetch
): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), env.aiTimeoutMs);

  try {
    if (config.provider === 'gemini') {
      const endpoint = `${config.baseUrl.replace(/\/$/, '')}/v1beta/models/${encodeURIComponent(
        config.model
      )}:generateContent?key=${encodeURIComponent(config.apiKey)}`;

      const res = await fetchImpl(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: AI_SYSTEM_PROMPT }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: 'application/json',
          },
        }),
      });

      if (!res.ok) {
        handleUpstreamStatus(res.status, 'Gemini');
      }
      const data = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) {
        throw new AppError(502, 'AI returned an empty response. Please try again.', 'AI_EMPTY');
      }
      return text;
    }

    if (config.provider === 'anthropic') {
      const endpoint = `${config.baseUrl.replace(/\/$/, '')}/v1/messages`;
      const res = await fetchImpl(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': config.apiKey,
          'anthropic-version': '2023-06-01',
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: config.model,
          max_tokens: 2048,
          temperature: 0.2,
          system: AI_SYSTEM_PROMPT,
          messages: [{ role: 'user', content: userPrompt }],
        }),
      });

      if (!res.ok) {
        handleUpstreamStatus(res.status, 'Anthropic');
      }
      const data = (await res.json()) as {
        content?: Array<{ type?: string; text?: string }>;
      };
      const text = data.content?.find((block) => block.type === 'text')?.text;
      if (!text) {
        throw new AppError(502, 'AI returned an empty response. Please try again.', 'AI_EMPTY');
      }
      return text;
    }

    // openai / openai_compatible
    const endpoint = `${config.baseUrl.replace(/\/$/, '')}/chat/completions`;
    const body: Record<string, unknown> = {
      model: config.model,
      temperature: 0.2,
      messages: [
        { role: 'system', content: AI_SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
    };
    if (config.provider === 'openai') {
      body.response_format = { type: 'json_object' };
    }

    const res = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      handleUpstreamStatus(res.status, config.provider === 'openai' ? 'OpenAI' : 'AI Provider');
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const text = data.choices?.[0]?.message?.content;
    if (!text) {
      throw new AppError(502, 'AI returned an empty response. Please try again.', 'AI_EMPTY');
    }
    return text;
  } catch (err) {
    if (err instanceof AppError) throw err;
    if (err instanceof Error && err.name === 'AbortError') {
      throw new AppError(
        504,
        'AI code generation timed out. Please try again.',
        'AI_TIMEOUT'
      );
    }
    throw new AppError(
      502,
      'Unable to reach the AI service right now. Please try again shortly.',
      'AI_NETWORK_ERROR'
    );
  } finally {
    clearTimeout(timeout);
  }
}

function handleUpstreamStatus(status: number, label: string): never {
  if (status === 429) {
    throw new AppError(
      429,
      `${label} rate limit reached. Please wait a moment and try again.`,
      'AI_RATE_LIMITED'
    );
  }
  if (status === 401 || status === 403) {
    throw new AppError(
      503,
      `${label} authentication failed. Please verify the server AI API key configuration.`,
      'AI_AUTH_ERROR'
    );
  }
  throw new AppError(
    502,
    `${label} returned an error (HTTP ${status}). Please try again.`,
    'AI_UPSTREAM_ERROR'
  );
}

export async function generateCodeWithAi(
  prompt: string,
  language: SupportedLanguage,
  options?: { fetchImpl?: typeof fetch; configOverride?: ResolvedAiConfig | null }
): Promise<AiGenerationResult> {
  const config =
    options?.configOverride !== undefined ? options.configOverride : resolveProviderConfig();

  if (!config) {
    throw new AppError(
      503,
      'AI code generation is not configured on this server yet. Please set GEMINI_API_KEY, OPENAI_API_KEY, or ANTHROPIC_API_KEY in backend/.env.',
      'AI_NOT_CONFIGURED'
    );
  }

  const fetchImpl = options?.fetchImpl ?? fetch;
  const providerLabel = `${config.provider}:${config.model}`;

  const firstRaw = await callProvider(config, buildUserPrompt(prompt, language, false), fetchImpl);
  try {
    return parseAiPayload(firstRaw, language, providerLabel);
  } catch (err) {
    if (err instanceof AppError && err.code === 'AI_LANGUAGE_MISMATCH') {
      const retryRaw = await callProvider(
        config,
        buildUserPrompt(prompt, language, true),
        fetchImpl
      );
      return parseAiPayload(retryRaw, language, providerLabel);
    }
    throw err;
  }
}
