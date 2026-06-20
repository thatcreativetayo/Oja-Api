import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { errorHandler } from './middleware/errorHandler';

const app: Application = express();

// 1. Security headers
app.use(helmet());

// 2. Global rate limit — 100 requests per 15 min per IP
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Too many requests, slow down.' },
});
app.use(globalLimiter);

// 3. CORS
app.use(cors());

// 4. Logging
app.use(morgan('dev'));

// 5. Raw body for webhooks (MUST be before express.json())
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));

// 6. JSON body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Strict OTP rate limit — 5 attempts per 15 min per IP
const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { success: false, message: 'Too many OTP requests. Try again later.' },
});
app.use('/api/auth/send-otp', otpLimiter);

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'Oja API is running',
    timestamp: new Date().toISOString(),
  });
});

// Import routes
import uploadRoutes from './routes/upload';
import searchRoutes from './routes/search';
import earningsRoutes from './routes/earnings';
import ratingsRoutes from './routes/ratings';
import vendorsRoutes from './routes/vendors';
import profileRoutes from './routes/profile';
import { authMiddleware } from './middleware/auth';

// 7. Mount all routers
app.use('/api/upload', authMiddleware, uploadRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/earnings', authMiddleware, earningsRoutes);
app.use('/api/ratings', authMiddleware, ratingsRoutes);
app.use('/api/vendors', authMiddleware, vendorsRoutes);
app.use('/api/profile', authMiddleware, profileRoutes);

// Additional routes will be mounted here:
// app.use('/api/auth', authRoutes);
// app.use('/api/products', productRoutes);
// app.use('/api/orders', orderRoutes);
// app.use('/api/payments', paymentRoutes);
// app.use('/api/kyc', kycRoutes);
// app.use('/api/riders', riderRoutes);

// 8. 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// 9. Global error handler (MUST be last)
app.use(errorHandler);

export default app;
