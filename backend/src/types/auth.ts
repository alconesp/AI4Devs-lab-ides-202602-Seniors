import Joi from 'joi';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: string;
  displayName: string;
}

export interface LoginResponse {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  user: AuthenticatedUser;
}

export const loginSchema = Joi.object({
  email: Joi.string().email().max(254).trim().required(),
  password: Joi.string().max(128).required(),
  rememberMe: Joi.boolean().optional()
});
