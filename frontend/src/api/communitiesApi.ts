import type { Community } from '../types';
import { get, patch, post, query } from './http';

export const communitiesApi = {
  list: (category?: string) => get<Community[]>(`/communities${query({ category })}`),
  get: (name: string) => get<Community>(`/communities/${encodeURIComponent(name)}`),
  joined: () => get<string[]>('/communities/joined'),
  create: (input: Pick<Community, 'name' | 'description' | 'flairs'> & Partial<Community>) => post<Community>('/communities', input),
  update: (name: string, updates: Partial<Community>) => patch<Community>(`/communities/${encodeURIComponent(name)}`, updates),
  toggleJoin: (name: string) => post<{ joined: boolean; community: Community }>(`/communities/${encodeURIComponent(name)}/join`),
};
