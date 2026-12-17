import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import mongoose from 'mongoose';
import alertRoutes from './routes/alertRoutes';
import auditRoutes from './routes/auditRoutes';
import authRoutes from './routes/authRoutes';
import backupRoutes from './routes/backupRoutes';
import dashboardRoutes from './routes/dashboardRoutes';
import dataMiningRoutes from './routes/dataMiningRoutes';
import masterDataRoutes from './routes/masterDataRoutes';
import monitoringRoutes from './routes/monitoringRoutes';
import transferRoutes from './routes/transferRoutes';
import { backupScheduler } from './services/backupScheduler';

dotenv.config();

export const app = express();

app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',').map((origin) => origin.trim()) || true,
}));
app.use(express.json({ limit: '1mb' }));

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', service: 'central-backend' });
});
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/alerts', alertRoutes);
app.use('/api/v1/audit', auditRoutes);
app.use('/api/v1/backup', backupRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/data-mining', dataMiningRoutes);
app.use('/api/v1/master-data', masterDataRoutes);
app.use('/api/v1/monitoring', monitoringRoutes);
app.use('/api/v1/transfer', transferRoutes);

if (require.main === module) {
  const port = Number(process.env.PORT || 5000);
  const server = app.listen(port, () => {
    console.log(`Central backend listening on port ${port}`);
    backupScheduler.start();
    if (process.env.MONGO_URI) {
      mongoose
        .connect(process.env.MONGO_URI)
        .then(() => console.log('Connected to MongoDB Event Store'))
        .catch((err) => console.error('MongoDB connection error:', err instanceof Error ? err.message : err));
    }
  });

  const shutdown = (): void => {
    backupScheduler.stop();
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}
