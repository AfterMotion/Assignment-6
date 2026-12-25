import app from './app';
import { config } from './app/config';
import { connectDatabase, disconnectDatabase } from './app/config/database';
import { seedInitialData } from './app/seed/seedData';

async function bootstrap() {
  try {
    await connectDatabase();
    await seedInitialData();

    const server = app.listen(config.port, () => {
      console.log(`VoltGrid API server listening on http://localhost:${config.port}`);
    });

    const shutdown = async () => {
      server.close(async () => {
        await disconnectDatabase();
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    console.error('Failed to start VoltGrid API server:', error);
    process.exit(1);
  }
}

bootstrap();
