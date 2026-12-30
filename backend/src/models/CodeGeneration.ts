import mongoose, { Schema, type Document, type Types } from 'mongoose';
import {
  SUPPORTED_LANGUAGES,
  PROGRAM_CATEGORIES,
  type SupportedLanguage,
  type ProgramCategory,
} from '../config/languages.js';

export interface ICodeGeneration extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId | null;
  prompt: string;
  language: SupportedLanguage;
  title: string;
  category: ProgramCategory;
  code: string;
  explanation: string;
  sampleInput: string;
  sampleOutput: string;
  provider: string;
  createdAt: Date;
  updatedAt: Date;
}

const codeGenerationSchema = new Schema<ICodeGeneration>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    prompt: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    language: {
      type: String,
      required: true,
      enum: SUPPORTED_LANGUAGES,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    category: {
      type: String,
      enum: PROGRAM_CATEGORIES,
      default: 'Other',
      index: true,
    },
    code: {
      type: String,
      required: true,
      maxlength: 50000,
    },
    explanation: {
      type: String,
      default: '',
      maxlength: 4000,
    },
    sampleInput: {
      type: String,
      default: '',
      maxlength: 2000,
    },
    sampleOutput: {
      type: String,
      default: '',
      maxlength: 2000,
    },
    provider: {
      type: String,
      default: 'unknown',
      maxlength: 60,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const obj = ret as unknown as Record<string, unknown>;
        delete obj.__v;
        obj.id = String(obj._id);
        delete obj._id;
        return obj;
      },
    },
  }
);

codeGenerationSchema.index({ userId: 1, createdAt: -1 });
codeGenerationSchema.index({ createdAt: -1 });

export const CodeGeneration =
  mongoose.models.CodeGeneration ||
  mongoose.model<ICodeGeneration>('CodeGeneration', codeGenerationSchema);
