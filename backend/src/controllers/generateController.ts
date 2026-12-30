import type { Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { CodeGeneration } from '../models/CodeGeneration.js';
import { User } from '../models/User.js';
import type { AuthRequest } from '../middleware/auth.js';
import { generateCodeSchema } from '../utils/validation.js';
import { generateCodeWithAi, isAiConfigured } from '../services/aiService.js';
import { LANGUAGE_EXTENSIONS, SUPPORTED_LANGUAGES, slugifyFilename } from '../config/languages.js';

export async function generateCode(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = generateCodeSchema.parse(req.body);
    const result = await generateCodeWithAi(parsed.prompt, parsed.language);

    if (result.status === 'clarification') {
      res.json({
        status: 'clarification',
        language: result.language,
        clarificationQuestion: result.clarificationQuestion,
      });
      return;
    }

    let savedId: string | null = null;
    let createdAt = new Date().toISOString();

    if (mongoose.connection.readyState === 1) {
      const record = await CodeGeneration.create({
        userId: req.user?._id ?? null,
        prompt: parsed.prompt,
        language: result.language,
        title: result.title,
        category: result.category,
        code: result.code,
        explanation: result.explanation,
        sampleInput: result.sampleInput,
        sampleOutput: result.sampleOutput,
        provider: result.provider,
      });

      savedId = String(record._id);
      createdAt = record.createdAt.toISOString();

      if (req.user) {
        await User.updateOne({ _id: req.user._id }, { $inc: { totalGenerations: 1 } });
      }
    }

    res.json({
      status: 'generated',
      generation: {
        id: savedId,
        prompt: parsed.prompt,
        title: result.title,
        language: result.language,
        fileExtension: LANGUAGE_EXTENSIONS[result.language],
        filename: slugifyFilename(result.title, result.language),
        category: result.category,
        code: result.code,
        explanation: result.explanation,
        sampleInput: result.sampleInput,
        sampleOutput: result.sampleOutput,
        savedToHistory: Boolean(req.user && savedId),
        createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

export function getMeta(_req: AuthRequest, res: Response): void {
  res.json({
    aiConfigured: isAiConfigured(),
    languages: SUPPORTED_LANGUAGES.map((name) => ({
      name,
      extension: LANGUAGE_EXTENSIONS[name],
    })),
  });
}
