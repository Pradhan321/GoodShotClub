import type { AccountStatus, UserRole } from '../constants/auth.constants.js';

export interface OwnerProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: AccountStatus;
}

export interface AuthenticatedUser {
  userId: string;
  sessionId: string;
  role: UserRole;
}

export interface LoginResponse {
  owner: OwnerProfile;
}
