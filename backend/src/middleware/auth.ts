import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { ApiError, ErrorCodes } from '../types/error';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    next(new ApiError(ErrorCodes.UNAUTHORIZED, 'Access token required', 401));
    return;
  }

  jwt.verify(token, process.env.JWT_SECRET || '', (err, decoded) => {
    if (err) {
      next(new ApiError(ErrorCodes.UNAUTHORIZED, 'Invalid or expired token', 401));
      return;
    }
    req.user = decoded as { id: string; email: string; role: string };
    next();
  });
};

export const requireRole = (roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new ApiError(ErrorCodes.UNAUTHORIZED, 'Authentication required', 401));
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(new ApiError(ErrorCodes.FORBIDDEN, 'Insufficient permissions', 403));
      return;
    }
    next();
  };
};