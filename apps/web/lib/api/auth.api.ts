import type { AuthResponse, LoginInput, RegisterInput, User } from '@/types';
import { http } from './client';

export const authApi = {
  login: (input: LoginInput) => http.post<AuthResponse>('/auth/login', input, { auth: false }),
  register: (input: RegisterInput) =>
    http.post<AuthResponse>('/auth/register', input, { auth: false }),
  me: () => http.get<User>('/auth/me'),
};