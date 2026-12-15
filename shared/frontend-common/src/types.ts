import type { UserPayload } from '../../backend-common/src';

export type AuthUser = UserPayload & {
  username?: string;
};

export interface LoginResponse {
  message: string;
  token: string;
  user: UserPayload;
}

export interface ApiResponse<T = unknown> {
  success?: boolean;
  message?: string;
  data?: T;
}
