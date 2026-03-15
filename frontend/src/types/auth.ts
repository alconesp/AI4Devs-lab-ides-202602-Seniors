export type UserRole = 'admin' | 'recruiter' | 'candidate';

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  displayName: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface LoginResponse {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  user: AuthUser;
}
