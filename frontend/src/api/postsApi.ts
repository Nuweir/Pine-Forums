import type { Post } from '../types';
import { del, get, patch, post, query } from './http';

export type PostListQuery = { community?: string; author?: string; feed?: string; sort?: 'best' | 'hot' | 'new' | 'top' | 'rising'; page?: number; limit?: number };
export type PostPage = { items: Post[]; page: number; limit: number; total: number; hasMore: boolean };

export const postsApi = {
  list: (filters: PostListQuery = {}) => get<PostPage>(`/posts${query(filters)}`),
  get: (postId: string) => get<Post>(`/posts/${encodeURIComponent(postId)}`),
  create: (input: Partial<Post> & Pick<Post, 'communityName' | 'title'>) => post<Post>('/posts', input),
  update: (postId: string, updates: Partial<Post>) => patch<Post>(`/posts/${encodeURIComponent(postId)}`, updates),
  remove: (postId: string) => del<null>(`/posts/${encodeURIComponent(postId)}`),
  vote: (postId: string, direction: 1 | -1) => post<Post>(`/posts/${encodeURIComponent(postId)}/vote`, { direction }),
  votePoll: (postId: string, optionId: string) => post<Post>(`/posts/${encodeURIComponent(postId)}/poll-vote`, { optionId }),
  award: (postId: string) => post<Post>(`/posts/${encodeURIComponent(postId)}/award`),
  crosspost: (postId: string, communityName: string, title?: string) => post<Post>(`/posts/${encodeURIComponent(postId)}/crosspost`, { communityName, title }),
  moderate: (postId: string, action: 'approve' | 'remove' | 'pin' | 'lock', reason?: string) => post<Post>(`/posts/${encodeURIComponent(postId)}/moderate`, { action, reason }),
  summary: (postId: string) => post<Post['aiSummary']>(`/posts/${encodeURIComponent(postId)}/summary`),
};
