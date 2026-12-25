import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { config } from './index';

let memoryServerInstance: { stop: () => Promise<boolean> } | null = null;

export async function connectDatabase(): Promise<void> {
  const forceMemory = config.useMemoryDb === 'true';

  if (!forceMemory && config.mongodbUri) {
    try {
      await mongoose.connect(config.mongodbUri, {
        serverSelectionTimeoutMS: 2500,
      });
      console.log(`Connected to MongoDB at ${config.mongodbUri}`);
      return;
    } catch (err) {
      if (config.useMemoryDb !== 'auto' || config.nodeEnv === 'production') {
        throw err;
      }
      console.warn('Local MongoDB not reachable. Starting embedded MongoDB memory server...');
    }
  }

  const { MongoMemoryServer } = await import('mongodb-memory-server');
  const dbPath = path.join(process.cwd(), '.mongodb-data');
  if (!fs.existsSync(dbPath)) {
    fs.mkdirSync(dbPath, { recursive: true });
  }

  const mongod = await MongoMemoryServer.create({
    instance: {
      dbPath,
      storageEngine: 'wiredTiger',
    },
  });

  memoryServerInstance = mongod;
  const uri = mongod.getUri();
  await mongoose.connect(uri);
  console.log(`Connected to embedded MongoDB instance (${uri})`);
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
  if (memoryServerInstance) {
    await memoryServerInstance.stop();
    memoryServerInstance = null;
  }
}
