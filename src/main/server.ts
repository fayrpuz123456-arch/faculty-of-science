/**
 * ================================================================
 * 🚀 الخادم الرئيسي (Server)
 * ================================================================
 * هذا الملف هو نقطة الدخول الرئيسية للتطبيق
 * يقوم بتهيئة جميع المكونات وتشغيل الخادم
 */

import express, { Express } from 'express';
import { json, urlencoded } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { connectDatabase } from '../core/database/connection';
import { logger, morganStream } from '../core/logger';
import config from '../core/config';
import { middlewares, errorHandler, notFoundHandler } from '../core/middlewares';

// Import Routes
import authRoutes from '../modules/auth/presentation/routes/auth.routes';
import userRoutes from '../modules/users/presentation/routes/user.routes';
import studentRoutes from '../modules/students/presentation/routes/student.routes';
import professorRoutes from '../modules/professors/presentation/routes/professor.routes'; // ✅ إضافة Professor Routes
import courseRoutes from '../modules/courses/presentation/routes/course.routes';
import scheduleRoutes from '../modules/schedule/presentation/routes/schedule.routes';
import attendanceRoutes from '../modules/attendance/presentation/routes/attendance.routes';
import lectureRoutes from '../modules/lectures/presentation/routes/lecture.routes';
import reportRoutes from '../modules/reports/presentation/routes/report.routes';
import notificationRoutes from '../modules/notifications/presentation/routes/notification.routes';
import auditRoutes from '../modules/audit/presentation/routes/audit.routes';

/**
 * إنشاء تطبيق Express
 */
const app: Express = express();

/**
 * ================================================================
 * 📌 تهيئة الـ Middlewares
 * ================================================================
 */

/**
 * Security Middlewares
 */
app.use(helmet());

/**
 * CORS
 */
app.use(cors({
  origin: config.cors.origin,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  credentials: true,
  maxAge: 86400,
}));

/**
 * Compression
 */
app.use(compression());

/**
 * Rate Limiting
 */
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: {
    status: 429,
    error: {
      code: 'RATE_LIMIT',
      message: 'Too many requests, please try again later.',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', limiter);

/**
 * Logging (Morgan)
 */
app.use(morgan('combined', { stream: morganStream }));

/**
 * Request ID
 */
app.use(middlewares.requestId);

/**
 * Response Time
 */
app.use(middlewares.responseTime);

/**
 * Body Parsers
 */
app.use(json({ limit: '10mb' }));
app.use(urlencoded({ extended: true, limit: '10mb' }));

/**
 * ================================================================
 * 📌 Health Check
 * ================================================================
 */
// ✅ إصلاح: استخدام _req بدلاً من req
app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.nodeEnv,
    service: config.app.name,
  });
});

// ✅ إصلاح: استخدام _req بدلاً من req
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.nodeEnv,
    service: config.app.name,
  });
});

/**
 * ================================================================
 * 📌 API Routes
 * ================================================================
 */

// Auth Routes
app.use('/api/auth', authRoutes);

// Users Routes
app.use('/api/users', userRoutes);

// Students Routes
app.use('/api/students', studentRoutes);

// ✅ Professors Routes (NEW)
app.use('/api/professors', professorRoutes);

// Courses Routes
app.use('/api/courses', courseRoutes);

// Schedule Routes
app.use('/api/schedule', scheduleRoutes);

// Attendance Routes
app.use('/api/attendance', attendanceRoutes);

// Lectures Routes
app.use('/api/lectures', lectureRoutes);

// Reports Routes
app.use('/api/reports', reportRoutes);

// Notifications Routes
app.use('/api/notifications', notificationRoutes);

// Audit Routes
app.use('/api/audit', auditRoutes);

// ✅ إصلاح: استخدام _req بدلاً من req
app.get('/', (_req, res) => {
  res.json({
    message: `Welcome to ${config.app.name} API`,
    version: '1.0.0',
    documentation: '/api/docs',
    health: '/health',
  });
});

/**
 * ================================================================
 * 📌 Error Handling
 * ================================================================
 */

// 404 Not Found
app.use(notFoundHandler);

// Global Error Handler
app.use(errorHandler);

/**
 * ================================================================
 * 🚀 تشغيل الخادم
 * ================================================================
 */

/**
 * تهيئة الخادم
 */
async function startServer(): Promise<void> {
  try {
    // الاتصال بقاعدة البيانات
    await connectDatabase();
    logger.info('✅ Database connected successfully');

    // تشغيل الخادم
    const port = config.port;
    app.listen(port, () => {
      logger.info(`🚀 Server running on port ${port}`);
      logger.info(`📡 URL: http://localhost:${port}`);
      logger.info(`🌍 Environment: ${config.nodeEnv}`);
      logger.info(`📊 Health Check: http://localhost:${port}/health`);
      logger.info(`🔐 Auth API: http://localhost:${port}/api/auth`);
      logger.info(`👤 Users API: http://localhost:${port}/api/users`);
      logger.info(`🎓 Students API: http://localhost:${port}/api/students`);
      logger.info(`👨‍🏫 Professors API: http://localhost:${port}/api/professors`); // ✅ إضافة
      logger.info(`📚 Courses API: http://localhost:${port}/api/courses`);
      logger.info(`📅 Schedule API: http://localhost:${port}/api/schedule`);
      logger.info(`✅ Attendance API: http://localhost:${port}/api/attendance`);
      logger.info(`📖 Lectures API: http://localhost:${port}/api/lectures`);
      logger.info(`📊 Reports API: http://localhost:${port}/api/reports`);
      logger.info(`🔔 Notifications API: http://localhost:${port}/api/notifications`);
      logger.info(`🔒 Audit API: http://localhost:${port}/api/audit`);
    });
  } catch (error) {
    logger.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

/**
 * ================================================================
 * 📌 Graceful Shutdown
 * ================================================================
 */

process.on('SIGINT', async () => {
  logger.info('🛑 Shutting down gracefully...');
  // TODO: Close database connection
  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('🛑 Shutting down gracefully...');
  // TODO: Close database connection
  process.exit(0);
});

/**
 * ================================================================
 * 🚀 Start the server
 * ================================================================
 */

startServer();

export default app;