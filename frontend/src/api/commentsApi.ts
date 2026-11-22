import type { Comment } from '../types';
import { del, get, patch, post } from './http';

export const commentsApi = {
  list: (postId: string) => get<Comment[]>(`/posts/${encodeURIComponent(postId)}/comments`),
  create: (postId: string, body: string, parentId: string | null = null) => post<Comment>(`/posts/${encodeURIComponent(postId)}/comments`, { body, parentId }),
  update: (commentId: string, body: string) => patch<Comment>(`/comments/${encodeURIComponent(commentId)}`, { body }),
  remove: (commentId: string) => del<null>(`/comments/${encodeURIComponent(commentId)}`),
  vote: (commentId: string, direction: 1 | -1) => post<Comment>(`/comments/${encodeURIComponent(commentId)}/vote`, { direction }),
  award: (commentId: string) => post<Comment>(`/comments/${encodeURIComponent(commentId)}/award`),
  moderate: (commentId: string, action: 'approve' | 'remove', reason?: string) => post<Comment>(`/comments/${encodeURIComponent(commentId)}/moderate`, { action, reason }),
};
