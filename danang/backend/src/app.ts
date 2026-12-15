import cors from 'cors';
import express, { Application, NextFunction, Request, Response } from 'express';
import { pools } from './config/postgresql';
import alertRoutes from './routes/alertRoutes';
import authRoutes from './routes/authRoutes';
import dashboardRoutes from './routes/dashboardRoutes';
import inventoryRoutes from './routes/inventoryRoutes';
import internalRoutes from './routes/internalRoutes';
import masterDataRoutes from './routes/masterDataRoutes';
import slottingRoutes from './routes/slottingRoutes';

const app: Application = express();
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3002')
  .split(',')
  .map((origin) => origin.trim());

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/inventory', inventoryRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/master-data', masterDataRoutes);
app.use('/api/v1/alerts', alertRoutes);
app.use('/api/v1/slotting', slottingRoutes);
app.use('/api/v1/internal', internalRoutes);

app.get('/health', async (_req: Request, res: Response) => {
  try {
    await pools.DN.query('SELECT 1');
    res.json({ status: 'OK', node: 'DN01', database: 'DN' });
  } catch (error) {
    console.error('DN PostgreSQL health check failed:', error);
    res.status(503).json({ status: 'ERROR', node: 'DN01', database: 'DN' });
  }
});

app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Route [${req.method}] ${req.originalUrl} does not exist.`,
  });
});

app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('DN backend request failed:', error);
  res.status(502).json({ success: false, message: 'DN backend request failed.' });
});

export function startServer(port = Number(process.env.PORT || 5002)) {
  return app.listen(port, () => {
    console.log(`DN01 API listening on port ${port}`);
  });
}

if (require.main === module) {
  startServer();
}

export default app;
