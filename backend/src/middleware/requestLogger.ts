import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from './auth';

export const requestLogger = (req: AuthRequest, res: Response, next: NextFunction) => {
  const start = Date.now();
  const timestamp = new Date().toISOString();
  const method = req.method;
  const url = req.url;
  const userId = req.user?.id || 'anonymous';
  const userRole = req.user?.role || 'unknown';

  // Log request
  console.log(`[${timestamp}] ${method} ${url} - User: ${userId} (${userRole})`);

  // Log response when finished
  res.on('finish', () => {
    const duration = Date.now() - start;
    const statusCode = res.statusCode;
    console.log(`[${timestamp}] ${method} ${url} - ${statusCode} - ${duration}ms`);
  });

  next();
};