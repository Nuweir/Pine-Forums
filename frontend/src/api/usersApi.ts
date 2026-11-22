import type { User } from '../types';
import { get, patch, post } from './http';

export const usersApi = {
  list: () => get<User[]>('/users'),
  get: (usernameOrId: string) => get<User>(`/users/${encodeURIComponent(usernameOrId)}`),
  updateMe: (updates: Partial<User>) => patch<User>('/users/me', updates),
  toggleFollow: (username: string) => post<User>(`/users/${encodeURIComponent(username)}/follow`),
};
