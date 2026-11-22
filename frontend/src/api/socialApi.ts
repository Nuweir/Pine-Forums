import { post } from './http';

export type SocialList = 'savedPosts' | 'savedComments' | 'hiddenPosts' | 'recentPostIds' | 'recentCommunities';

export const socialApi = {
  toggle: (list: SocialList, itemId: string) => post<string[]>(`/social/${list}/${encodeURIComponent(itemId)}`),
  toggleSavedPost: (postId: string) => post<string[]>(`/social/savedPosts/${encodeURIComponent(postId)}`),
  toggleSavedComment: (commentId: string) => post<string[]>(`/social/savedComments/${encodeURIComponent(commentId)}`),
  toggleHiddenPost: (postId: string) => post<string[]>(`/social/hiddenPosts/${encodeURIComponent(postId)}`),
  recordPost: (postId: string) => post<string[]>(`/social/recentPostIds/${encodeURIComponent(postId)}`),
  recordCommunity: (name: string) => post<string[]>(`/social/recentCommunities/${encodeURIComponent(name)}`),
};
