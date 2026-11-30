import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.routes.js';
import configRoutes from './routes/config.routes.js';
import adminRoutes from './routes/admin.routes.js';
import healthRoutes from './routes/health.routes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security Middlewares
app.use(helmet({
  crossOriginResourcePolicy: false // Allows WebView and Cloudflare Pages to fetch assets and APIs
}));

app.use(cors({
  origin: '*', // Allows access from Android WebView and Cloudflare Pages
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-secret']
}));

app.use(express.json({ limit: '2mb' }));
app.use(morgan('dev'));

// Mount API routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/config', configRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1', healthRoutes);

// Root Welcome Endpoint
app.get('/', (req, res) => {
  res.json({
    app: 'Server-Controlled Mobile Backend API',
    status: 'online',
    version: '1.0.0',
    documentation: {
      healthCheck: '/api/v1/health',
      homeScreenConfig: '/api/v1/config/screen/home',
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

app.listen(PORT, () => {
  console.log(`🚀 SDUI Server listening on http://localhost:${PORT}`);
  console.log(`📱 Home Layout API: http://localhost:${PORT}/api/v1/config/screen/home`);
  console.log(`💓 Health check: http://localhost:${PORT}/api/v1/health`);
});
