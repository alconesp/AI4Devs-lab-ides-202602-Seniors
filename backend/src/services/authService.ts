import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../index';
import { ApiError, ErrorCodes } from '../types/error';
import { AuthenticatedUser, LoginResponse } from '../types/auth';

const DUMMY_HASH = '$2b$12$abcdefghijklmnopqrstuvuuuuuuuuuuuuuuuuuuuuuuWgNm7i8e';

function buildDisplayName(user: { email: string; display_name: string | null }): string {
  return user.display_name || user.email;
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new ApiError(ErrorCodes.INTERNAL_ERROR, 'Authentication misconfigured', 500);
  }
  return secret;
}

export async function login(
  email: string,
  password: string,
  rememberMe = false
): Promise<LoginResponse> {
  const secret = getJwtSecret();
  const normalizedEmail = email.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

  // Always compare to avoid timing-based user enumeration
  const hashToCompare = user ? user.password_hash : DUMMY_HASH;
  const passwordValid = await bcrypt.compare(password, hashToCompare);

  if (!user || !passwordValid) {
    throw new ApiError(ErrorCodes.INVALID_CREDENTIALS, 'Invalid email or password', 401);
  }

  const expiresIn = rememberMe ? 60 * 60 * 24 * 7 : 60 * 60;
  const accessToken = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    secret,
    { expiresIn }
  );

  const authenticatedUser: AuthenticatedUser = {
    id: user.id,
    email: user.email,
    role: user.role,
    displayName: buildDisplayName(user)
  };

  return { accessToken, tokenType: 'Bearer', expiresIn, user: authenticatedUser };
}

export async function getUserById(id: string): Promise<AuthenticatedUser> {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw new ApiError(ErrorCodes.UNAUTHORIZED, 'User not found', 401);
  }
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    displayName: buildDisplayName(user)
  };
}
