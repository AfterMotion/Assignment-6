import cors from 'cors';
import express, { Application, Request, Response } from 'express';
import { config } from './app/config';
import { globalErrorHandler } from './app/errors/globalErrorHandler';
import apiRoutes from './app/routes';

const app: Application = express();

app.use(
  cors({
    origin: [config.clientUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'VoltGrid Inventory API is healthy',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api', apiRoutes);

app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    statusCode: 404,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

app.use(globalErrorHandler);

export default app;
