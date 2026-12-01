import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.routes.js';
import configRoutes from './routes/config.routes.js';
import adminRoutes from './routes/admin.routes.js';
import healthRoutes from './routes/health.routes.js';
import { createRateLimiter } from './middlewares/rateLimit.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security Middlewares
app.use(helmet({
  crossOriginResourcePolicy: false // Allows Android WebView and Vercel frontends to fetch assets and APIs
}));

app.use(cors({
  origin: '*', // Allows access from Android WebView and Vercel domains
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-secret']
}));

app.use(express.json({ limit: '2mb' }));
app.use(morgan('dev'));

// Rate Limiting
const apiLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 120 });
const authLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 20, message: 'Too many authentication attempts. Try again shortly.' });

app.use('/api/v1/auth', authLimiter, authRoutes);
app.use('/api/v1/config', apiLimiter, configRoutes);
app.use('/api/v1/admin', apiLimiter, adminRoutes);
app.use('/api/v1', apiLimiter, healthRoutes);

// Root Welcome Endpoint
app.get('/', (req, res) => {
  res.json({
    app: 'Server-Controlled Mobile Backend API',
    status: 'online',
    version: '1.0.0',
    platform: process.env.VERCEL ? 'vercel-serverless' : 'node-server',
    documentation: {
      healthCheck: '/api/v1/health',
      homeScreenConfig: '/api/v1/config/screen/home',
      navigationConfig: '/api/v1/config/navigation',
      bannersConfig: '/api/v1/config/banners',
      appSettings: '/api/v1/config/app-settings',
      adminPublish: 'PUT /api/v1/admin/screen/home'
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'API Route Not Found' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({ success: false, message: 'Internal server error occurred.' });
});

// Start local/container HTTP listener only when not running on Vercel Serverless
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`SDUI Server listening on http://localhost:${PORT}`);
  });
}

export default app;
