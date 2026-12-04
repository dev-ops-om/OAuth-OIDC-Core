import express from 'express';
import cookieParser from 'cookie-parser';
import ApiError from './common/utils/ApiError.js';
import authRoutes from './module/auth/auth.routes.js';
import clientRoutes from './module/client/client.routes.js';

const app = express();

app.use(express.json({ limit: '16kb' }));
app.use(express.urlencoded({ extended: true, limit: '16kb' }));
app.use(cookieParser());

app.get('/health', (req, res) => {
  res.json({ success: true, message: 'Server healthy', uptime: process.uptime() });
});

app.use('/api/auth', authRoutes);
app.use('/api/client', clientRoutes);

// 404
app.use((req, res, next) => {
  next(ApiError.notFound(`Route ${req.originalUrl} not found`));
});

// Global error handler
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    success: false,
    statusCode,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

export default app;