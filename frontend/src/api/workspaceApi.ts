import type { ChatConversation, CustomFeed, DirectMessageItem, DraftItem, NotificationItem } from '../types';
import { del, get, post, put } from './http';

type WorkspaceResource = 'customFeeds' | 'drafts' | 'notifications' | 'directMessages' | 'chats' | 'achievements';

export const workspaceApi = {
  list: <T>(resource: WorkspaceResource) => get<T[]>(`/workspace/${resource}`),
  customFeeds: () => get<CustomFeed[]>('/workspace/customFeeds'),
  saveCustomFeed: (feed: Partial<CustomFeed>) => put<CustomFeed>(`/workspace/customFeeds/${feed.id ?? ''}`, feed),
  deleteCustomFeed: (id: string) => del<null>(`/workspace/customFeeds/${encodeURIComponent(id)}`),
  drafts: () => get<DraftItem[]>('/workspace/drafts'),
  saveDraft: (draft: Partial<DraftItem>) => put<DraftItem>(`/workspace/drafts/${draft.id ?? ''}`, draft),
  deleteDraft: (id: string) => del<null>(`/workspace/drafts/${encodeURIComponent(id)}`),
  notifications: () => get<NotificationItem[]>('/workspace/notifications'),
  markNotificationsRead: (id?: string) => post<NotificationItem[]>('/workspace/notifications/read', { id }),
  directMessages: () => get<DirectMessageItem[]>('/workspace/directMessages'),
  sendDirectMessage: (toUsername: string, subject: string, body: string) => post<DirectMessageItem>('/workspace/messages', { toUsername, subject, body }),
  chats: () => get<ChatConversation[]>('/workspace/chats'),
  sendChatMessage: (chatId: string, text: string, recipientUsername?: string) =>
    post<ChatConversation>(`/workspace/chats/${encodeURIComponent(chatId)}/messages`, {
      text,
      ...(recipientUsername ? { recipientUsername } : {}),
    }),
};
