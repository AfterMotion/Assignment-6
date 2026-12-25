import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env') });

export const config = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/voltgrid-gadgets',
  useMemoryDb: process.env.USE_MEMORY_DB || 'auto',
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'voltgrid_dev_secret_key_change_in_production_2024',
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
};
