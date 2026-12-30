import mongoose, { Schema, type Document, type Types } from 'mongoose';

export type UserRole = 'user' | 'admin';
export type AccountStatus = 'active' | 'disabled';

export interface IUser extends Document {
  _id: Types.ObjectId;
  fullName: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  status: AccountStatus;
  totalGenerations: number;
  lastLoginAt: Date | null;
  tokenVersion: number;
  passwordResetTokenHash: string | null;
  passwordResetExpiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 160,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
      index: true,
    },
    status: {
      type: String,
      enum: ['active', 'disabled'],
      default: 'active',
      index: true,
    },
    totalGenerations: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
    tokenVersion: {
      type: Number,
      default: 0,
    },
    passwordResetTokenHash: {
      type: String,
      default: null,
      select: false,
    },
    passwordResetExpiresAt: {
      type: Date,
      default: null,
      select: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const obj = ret as unknown as Record<string, unknown>;
        delete obj.passwordHash;
        delete obj.passwordResetTokenHash;
        delete obj.passwordResetExpiresAt;
        delete obj.__v;
        obj.id = String(obj._id);
        delete obj._id;
        return obj;
      },
    },
  }
);

userSchema.index({ createdAt: -1 });
userSchema.index({ fullName: 'text', email: 'text' });

export const User = mongoose.models.User || mongoose.model<IUser>('User', userSchema);
