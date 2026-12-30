import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import mongoose from 'mongoose';
import { env } from './env.js';

let memoryServer: { getUri: () => string; stop: () => Promise<boolean> } | null = null;

async function startEmbeddedMongoForDev(): Promise<string> {
  const baseDir = path.join(process.env.LOCALAPPDATA || os.tmpdir(), 'codeeasy-dev-mongo');
  const dbPath = path.join(baseDir, 'data');
  const downloadDir = path.join(baseDir, 'bin');
  fs.mkdirSync(dbPath, { recursive: true });
  fs.mkdirSync(downloadDir, { recursive: true });

  const { MongoMemoryServer } = await import('mongodb-memory-server');
  const instance = await MongoMemoryServer.create({
    binary: {
      version: '7.0.14',
      downloadDir,
    },
    instance: {
      dbName: 'codeeasy',
      dbPath,
      storageEngine: 'wiredTiger',
    },
  });
  memoryServer = instance;
  return instance.getUri('codeeasy');
}

export async function connectDatabase(uri?: string): Promise<void> {
  if (mongoose.connection.readyState === 1) return;

  mongoose.set('strictQuery', true);
  mongoose.set('sanitizeFilter', true);

  const targetUri = uri ?? env.mongodbUri;

  try {
    await mongoose.connect(targetUri, {
      autoIndex: !env.isProduction,
      serverSelectionTimeoutMS: env.hasExplicitMongoUri || env.isProduction ? 10000 : 2500,
    });
    console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
    return;
  } catch (err) {
    if (env.isProduction || env.isTest || env.hasExplicitMongoUri) {
      throw err;
    }

    console.warn(
      'Local MongoDB not detected at 127.0.0.1:27017. Starting embedded local MongoDB server for development...'
    );
    const embeddedUri = await startEmbeddedMongoForDev();
    await mongoose.connect(embeddedUri, {
      autoIndex: true,
      serverSelectionTimeoutMS: 15000,
    });
    console.log(
      `Embedded MongoDB connected (persistent dev storage): ${mongoose.connection.name}`
    );
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
