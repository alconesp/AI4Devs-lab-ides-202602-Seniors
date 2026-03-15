import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { ApiError, ErrorCodes } from '../types/error';

export const validateRequest = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.body, { abortEarly: false });

    if (error) {
      const details = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));

      throw new ApiError(
        ErrorCodes.VALIDATION_ERROR,
        'Validation failed',
        400,
        details
      );
    }

    next();
  };
};