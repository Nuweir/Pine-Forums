import type { Comment, Community, Post, User } from '../types';
import { get, query } from './http';

export type SearchType = 'all' | 'posts' | 'communities' | 'media' | 'comments' | 'users';
export type SearchResults = { posts: Post[]; communities: Community[]; comments: Comment[]; users: User[] };

export const searchApi = {
  search: (q: string, type: SearchType = 'all') => get<SearchResults>(`/search${query({ q, type })}`),
};
