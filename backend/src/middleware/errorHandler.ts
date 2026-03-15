import { Request, Response, NextFunction } from 'express';
import { ApiError, ErrorResponse } from '../types/error';

export const errorHandler = (
  err: Error | ApiError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Log the error
  console.error('Error:', err);

  // Handle ApiError instances
  if (err instanceof ApiError) {
    const errorResponse: ErrorResponse = {
      success: false,
      error: {
        code: err.code,
        message: err.message,
        ...(err.details && { details: err.details })
      }
    };
    res.status(err.statusCode).json(errorResponse);
    return;
  }

  // Handle multer-specific errors.
  if ((err as any).code === 'LIMIT_FILE_SIZE') {
    const errorResponse: ErrorResponse = {
      success: false,
      error: {
        code: 'FILE_TOO_LARGE',
        message: 'File size exceeds 10MB limit'
      }
    };
    res.status(413).json(errorResponse);
    return;
  }

  if (err.message === 'Invalid file type. Only PDF and Word documents are allowed.') {
    const errorResponse: ErrorResponse = {
      success: false,
      error: {
        code: 'INVALID_FILE_TYPE',
        message: err.message
      }
    };
    res.status(400).json(errorResponse);
    return;
  }

  // Handle Joi validation errors (from validation middleware)
  if (err.name === 'ValidationError' && (err as any).isJoi) {
    const errorResponse: ErrorResponse = {
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        details: (err as any).details?.map((detail: any) => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      }
    };
    res.status(400).json(errorResponse);
    return;
  }

  // Handle other errors
  const errorResponse: ErrorResponse = {
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Internal server error'
    }
  };
  res.status(500).json(errorResponse);
};