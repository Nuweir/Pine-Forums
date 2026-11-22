import type { User } from '../types';
import { get, post } from './http';

export const authApi = {
  me: () => get<User | null>('/auth/me'),
  login: (username: string, password: string) => post<User>('/auth/login', { username, password }),
  register: (username: string, displayName: string, password: string) => post<User>('/auth/register', { username, displayName, password }),
  logout: () => post<null>('/auth/logout'),
};
