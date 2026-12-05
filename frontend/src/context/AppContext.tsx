import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  authApi,
  commentsApi,
  communitiesApi,
  postsApi,
  socialApi,
  usersApi,
  workspaceApi,
} from '../api';
import { ChatSocketClient, type ChatServerEvent } from '../api/chatSocket';
import type {
  AchievementItem,
  ChatConversation,
  Comment,
  Community,
  CustomFeed,
  DirectMessageItem,
  DraftItem,
  NotificationItem,
  Post,
  PostType,
  SortOption,
  ThemeMode,
  User,
} from '../types';

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;

  isBootstrapping: boolean;

  users: User[];
  currentUser: User | null;
  login: (username: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (
    username: string,
    displayName: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (displayName: string, bio: string) => Promise<void>;
  updateAvatarStyle: (
    avatarColor: string,
    accessory: User['avatarAccessory'],
    bannerColor?: string,
    avatarConfig?: User['avatarConfig']
  ) => Promise<void>;
  toggleFollowUser: (username: string) => Promise<void>;

  communities: Community[];
  joinedCommunities: string[];
  toggleJoinCommunity: (communityName: string) => Promise<void>;
  toggleFavoriteCommunity: (communityName: string) => void;
  toggleMuteCommunity: (communityName: string) => void;
  setCommunityNotificationLevel: (
    communityName: string,
    level: 'all' | 'frequent' | 'low' | 'off'
  ) => void;
  createCommunity: (
    name: string,
    description: string,
    flairs: string[],
    category?: string,
    privacyType?: 'public' | 'restricted' | 'private'
  ) => Promise<{ ok: boolean; error?: string }>;
  updateCommunityDetails: (
    communityName: string,
    updates: Partial<Pick<Community, 'description' | 'statusTag' | 'guideText' | 'rules' | 'flairs'>>
  ) => Promise<void>;

  posts: Post[];
  hasMorePosts: boolean;
  isLoadingMorePosts: boolean;
  loadMorePosts: () => Promise<void>;
  loadCommunityPosts: (
    communityName: string,
    page?: number,
    sort?: SortOption
  ) => Promise<boolean>;
  loadPostById: (postId: string) => Promise<Post | null>;
  loadPostComments: (postId: string) => Promise<void>;
  votePost: (postId: string, dir: 1 | -1) => Promise<void>;
  votePollPost: (postId: string, optionId: string) => Promise<void>;
  awardPost: (postId: string, awardLabel?: string) => Promise<void>;
  crosspostPost: (
    postId: string,
    targetCommunityName: string,
    customTitle?: string
  ) => Promise<Post | null>;
  createPost: (input: {
    communityName: string;
    title: string;
    body?: string;
    imageUrl?: string;
    linkUrl?: string;
    postType?: PostType;
    pollOptions?: string[];
    flair?: string;
    isSpoiler?: boolean;
    isNsfw?: boolean;
    isOc?: boolean;
  }) => Promise<Post | null>;
  editPost: (postId: string, title: string, body: string, flair?: string) => Promise<void>;
  deletePost: (postId: string) => Promise<void>;
  moderateRemovePost: (postId: string) => Promise<void>;
  moderateApprovePost: (postId: string) => Promise<void>;
  togglePinPost: (postId: string) => Promise<void>;
  toggleLockPost: (postId: string) => Promise<void>;
  reportPost: (postId: string, reason: string) => void;

  comments: Comment[];
  addComment: (
    postId: string,
    body: string,
    parentId?: string | null
  ) => Promise<Comment | null>;
  editComment: (commentId: string, body: string) => Promise<void>;
  deleteComment: (commentId: string) => Promise<void>;
  moderateRemoveComment: (commentId: string) => Promise<void>;
  moderateApproveComment: (commentId: string) => Promise<void>;
  reportComment: (commentId: string, reason: string) => void;
  voteComment: (commentId: string, dir: 1 | -1) => Promise<void>;
  awardComment: (commentId: string, awardLabel?: string) => Promise<void>;

  recentPostIds: string[];
  recordRecentPost: (postId: string) => void;
  clearRecentPosts: () => void;

  recentCommunities: string[];
  recordRecentCommunity: (communityName: string) => void;

  savedPostIds: string[];
  toggleSavePost: (postId: string) => Promise<void>;
  savedCommentIds: string[];
  toggleSaveComment: (commentId: string) => Promise<void>;
  hiddenPostIds: string[];
  toggleHidePost: (postId: string) => Promise<void>;

  customFeeds: CustomFeed[];
  createCustomFeed: (input: {
    name: string;
    description: string;
    isPrivate: boolean;
    showOnProfile: boolean;
  }) => Promise<CustomFeed | null>;
  deleteCustomFeed: (feedId: string) => Promise<void>;
  toggleCommunityInCustomFeed: (feedId: string, communityName: string) => Promise<void>;
  toggleFavoriteCustomFeed: (feedId: string) => Promise<void>;

  drafts: DraftItem[];
  saveDraft: (draft: Omit<DraftItem, 'id' | 'updatedAt'> & { id?: string }) => Promise<void>;
  deleteDraft: (draftId: string) => Promise<void>;

  achievements: AchievementItem[];

  lightboxImage: { src: string; title: string; link: string } | null;
  setLightboxImage: (img: { src: string; title: string; link: string } | null) => void;

  notifications: NotificationItem[];
  markAllNotificationsRead: () => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;

  directMessages: DirectMessageItem[];
  sendDirectMessage: (toUsername: string, subject: string, body: string) => Promise<void>;
  markDirectMessageRead: (id: string) => void;

  chatOpen: boolean;
  setChatOpen: (v: boolean) => void;
  chatMinimized: boolean;
  setChatMinimized: (v: boolean) => void;
  activeChatId: string | null;
  setActiveChatId: (id: string | null) => void;
  chatConversations: ChatConversation[];
  sendChatMessage: (conversationId: string, text: string) => Promise<void>;
  startChatWithUser: (username: string) => void;
  markAllChatsRead: () => void;

  isSidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;
  isMobileDrawerOpen: boolean;
  setMobileDrawerOpen: (v: boolean) => void;

  authModalOpen: boolean;
  setAuthModalOpen: (v: boolean) => void;
  createPostModalOpen: boolean;
  setCreatePostModalOpen: (v: boolean) => void;
  createPostDefaultCommunity: string | null;
  openCreatePostModal: (communityName?: string) => void;
  createCommunityModalOpen: boolean;
  setCreateCommunityModalOpen: (v: boolean) => void;
  createCustomFeedModalOpen: boolean;
  setCreateCustomFeedModalOpen: (v: boolean) => void;
  styleAvatarModalOpen: boolean;
  setStyleAvatarModalOpen: (v: boolean) => void;

  awardTarget: { kind: 'post' | 'comment'; id: string; title?: string } | null;
  setAwardTarget: (t: { kind: 'post' | 'comment'; id: string; title?: string } | null) => void;
  reportTarget: { kind: 'post' | 'comment'; id: string; communityName?: string } | null;
  setReportTarget: (
    t: { kind: 'post' | 'comment'; id: string; communityName?: string } | null
  ) => void;
  crosspostTarget: Post | null;
  setCrosspostTarget: (p: Post | null) => void;

  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const STORAGE_KEY = 'pine_forums_state_v3';
const POSTS_PAGE_SIZE = 6;

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY}_${key}`);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function getErrorMessage(err: unknown, fallback: string): string {
  return err instanceof Error && err.message ? err.message : fallback;
}

function mergeById<T extends { id: string }>(existing: T[], incoming: T[]): T[] {
  const map = new Map<string, T>();
  for (const item of existing) map.set(item.id, item);
  for (const item of incoming) map.set(item.id, item);
  return Array.from(map.values());
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(() => loadStored<ThemeMode>('theme', 'light'));
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [communities, setCommunities] = useState<Community[]>([]);
  const [joinedCommunities, setJoinedCommunities] = useState<string[]>([]);

  const [posts, setPosts] = useState<Post[]>([]);
  const [postsPage, setPostsPage] = useState(1);
  const [hasMorePosts, setHasMorePosts] = useState(false);
  const [isLoadingMorePosts, setIsLoadingMorePosts] = useState(false);

  const [comments, setComments] = useState<Comment[]>([]);

  const [recentPostIds, setRecentPostIds] = useState<string[]>(() =>
    loadStored<string[]>('recentPostIds', [])
  );
  const [recentCommunities, setRecentCommunities] = useState<string[]>(() =>
    loadStored<string[]>('recentCommunities', [])
  );
  const [savedPostIds, setSavedPostIds] = useState<string[]>(() =>
    loadStored<string[]>('savedPostIds', [])
  );
  const [savedCommentIds, setSavedCommentIds] = useState<string[]>(() =>
    loadStored<string[]>('savedCommentIds', [])
  );
  const [hiddenPostIds, setHiddenPostIds] = useState<string[]>(() =>
    loadStored<string[]>('hiddenPostIds', [])
  );

  const [customFeeds, setCustomFeeds] = useState<CustomFeed[]>([]);
  const [drafts, setDrafts] = useState<DraftItem[]>([]);
  const [achievements, setAchievements] = useState<AchievementItem[]>([]);
  const [lightboxImage, setLightboxImage] = useState<{
    src: string;
    title: string;
    link: string;
  } | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [directMessages, setDirectMessages] = useState<DirectMessageItem[]>([]);
  const [chatConversations, setChatConversations] = useState<ChatConversation[]>([]);

  const [chatOpen, setChatOpen] = useState(false);
  const [chatMinimized, setChatMinimized] = useState(false);
  const [activeChatId, setActiveChatId] = useState<string | null>('chat-1');

  const [isSidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [createPostModalOpen, setCreatePostModalOpen] = useState(false);
  const [createPostDefaultCommunity, setCreatePostDefaultCommunity] = useState<string | null>(null);
  const [createCommunityModalOpen, setCreateCommunityModalOpen] = useState(false);
  const [createCustomFeedModalOpen, setCreateCustomFeedModalOpen] = useState(false);
  const [styleAvatarModalOpen, setStyleAvatarModalOpen] = useState(false);

  const [awardTarget, setAwardTarget] = useState<{
    kind: 'post' | 'comment';
    id: string;
    title?: string;
  } | null>(null);
  const [reportTarget, setReportTarget] = useState<{
    kind: 'post' | 'comment';
    id: string;
    communityName?: string;
  } | null>(null);
  const [crosspostTarget, setCrosspostTarget] = useState<Post | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(`${STORAGE_KEY}_theme`, JSON.stringify(theme));
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_recentPostIds`, JSON.stringify(recentPostIds));
  }, [recentPostIds]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_recentCommunities`, JSON.stringify(recentCommunities));
  }, [recentCommunities]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_savedPostIds`, JSON.stringify(savedPostIds));
  }, [savedPostIds]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_savedCommentIds`, JSON.stringify(savedCommentIds));
  }, [savedCommentIds]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_hiddenPostIds`, JSON.stringify(hiddenPostIds));
  }, [hiddenPostIds]);

  useEffect(() => {
    let cancelled = false;
    async function bootstrap() {
      setIsBootstrapping(true);
      try {
        const [
          me,
          userList,
          communityList,
          joinedList,
          postPage,
          feedList,
          draftList,
          notifList,
          dmList,
          chatList,
          achievementList,
        ] = await Promise.all([
          authApi.me(),
          usersApi.list(),
          communitiesApi.list(),
          communitiesApi.joined(),
          postsApi.list({ page: 1, limit: POSTS_PAGE_SIZE }),
          workspaceApi.customFeeds(),
          workspaceApi.drafts(),
          workspaceApi.notifications(),
          workspaceApi.directMessages(),
          workspaceApi.chats(),
          workspaceApi.list<AchievementItem>('achievements'),
        ]);
        if (cancelled) return;
        setCurrentUser(me);
        setUsers(userList);
        setCommunities(communityList);
        setJoinedCommunities(joinedList);
        setPosts(postPage.items);
        setPostsPage(postPage.page);
        setHasMorePosts(postPage.hasMore);
        setCustomFeeds(feedList);
        setDrafts(draftList);
        setNotifications(notifList);
        setDirectMessages(dmList);
        setChatConversations(chatList);
        setAchievements(achievementList);
        if (chatList.length > 0) {
          setActiveChatId((prev) => prev ?? chatList[0].id);
        }
      } catch (err) {
        if (!cancelled) {
          showToast(getErrorMessage(err, 'Failed to load Pine Forums data'));
        }
      } finally {
        if (!cancelled) {
          setIsBootstrapping(false);
        }
      }
    }
    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, [showToast]);

  const toggleTheme = () => setThemeState((t) => (t === 'light' ? 'dark' : 'light'));
  const setTheme = (mode: ThemeMode) => setThemeState(mode);

  const login = async (username: string, password: string) => {
    try {
      const user = await authApi.login(username, password);
      setCurrentUser(user);
      setUsers((prev) => mergeById(prev, [user]));
      const [joinedList, postPage] = await Promise.all([
        communitiesApi.joined(),
        postsApi.list({ page: 1, limit: POSTS_PAGE_SIZE }),
      ]);
      setJoinedCommunities(joinedList);
      setPosts(postPage.items);
      setPostsPage(postPage.page);
      setHasMorePosts(postPage.hasMore);
      showToast(`Signed in as u/${user.username}`);
      return { ok: true };
    } catch (err) {
      const message = getErrorMessage(err, 'Failed to sign in');
      showToast(message);
      return { ok: false, error: message };
    }
  };

  const register = async (username: string, displayName: string, password: string) => {
    try {
      const user = await authApi.register(username, displayName, password);
      setCurrentUser(user);
      setUsers((prev) => mergeById(prev, [user]));
      setJoinedCommunities([]);
      showToast(`Welcome to Pine Forums, u/${user.username}!`);
      return { ok: true };
    } catch (err) {
      const message = getErrorMessage(err, 'Failed to create account');
      showToast(message);
      return { ok: false, error: message };
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
      setCurrentUser(null);
      setJoinedCommunities([]);
      const postPage = await postsApi.list({ page: 1, limit: POSTS_PAGE_SIZE });
      setPosts(postPage.items);
      setPostsPage(postPage.page);
      setHasMorePosts(postPage.hasMore);
      showToast('Signed out');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to sign out'));
    }
  };

  const updateProfile = async (displayName: string, bio: string) => {
    if (!currentUser) return;
    try {
      const updated = await usersApi.updateMe({
        displayName: displayName.trim() || currentUser.displayName,
        bio: bio.trim(),
      });
      setCurrentUser(updated);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      showToast('Profile updated');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update profile'));
    }
  };

  const updateAvatarStyle = async (
    avatarColor: string,
    accessory: User['avatarAccessory'],
    bannerColor?: string,
    avatarConfig?: User['avatarConfig']
  ) => {
    if (!currentUser) return;
    try {
      const updated = await usersApi.updateMe({
        avatarColor,
        avatarAccessory: accessory,
        bannerColor: bannerColor || currentUser.bannerColor,
        avatarConfig: avatarConfig ?? currentUser.avatarConfig,
      });
      setCurrentUser(updated);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      showToast('Avatar style saved');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to save avatar style'));
    }
  };

  const toggleFollowUser = async (username: string) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    try {
      const updated = await usersApi.toggleFollow(username);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      showToast(updated.isFollowed ? `Following u/${updated.username}` : `Unfollowed u/${updated.username}`);
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update follow status'));
    }
  };

  const toggleJoinCommunity = async (communityName: string) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    try {
      const res = await communitiesApi.toggleJoin(communityName);
      setJoinedCommunities((prev) =>
        res.joined
          ? prev.includes(communityName)
            ? prev
            : [...prev, communityName]
          : prev.filter((c) => c !== communityName)
      );
      setCommunities((prev) =>
        prev.map((c) => (c.name === res.community.name ? res.community : c))
      );
      showToast(res.joined ? `Joined p/${communityName}` : `Left p/${communityName}`);
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update community membership'));
    }
  };

  const toggleFavoriteCommunity = (communityName: string) => {
    setCommunities((prev) =>
      prev.map((c) => {
        if (c.name !== communityName) return c;
        const nextFav = !c.isFavorite;
        showToast(
          nextFav
            ? `Added p/${communityName} to favorites`
            : `Removed p/${communityName} from favorites`
        );
        return { ...c, isFavorite: nextFav };
      })
    );
  };

  const toggleMuteCommunity = (communityName: string) => {
    setCommunities((prev) =>
      prev.map((c) => {
        if (c.name !== communityName) return c;
        const nextMuted = !c.isMuted;
        showToast(nextMuted ? `Muted p/${communityName}` : `Unmuted p/${communityName}`);
        return { ...c, isMuted: nextMuted };
      })
    );
  };

  const setCommunityNotificationLevel = (
    communityName: string,
    level: 'all' | 'frequent' | 'low' | 'off'
  ) => {
    setCommunities((prev) =>
      prev.map((c) => (c.name === communityName ? { ...c, notificationLevel: level } : c))
    );
    showToast(`Community alerts set to ${level} for p/${communityName}`);
  };

  const createCommunity = async (
    name: string,
    description: string,
    flairs: string[],
    category = 'General',
    _privacyType: 'public' | 'restricted' | 'private' = 'public'
  ) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return { ok: false, error: 'Please sign in first.' };
    }
    try {
      const created = await communitiesApi.create({
        name,
        description: description.trim() || `Welcome to p/${name}!`,
        flairs: flairs.length > 0 ? flairs : ['Discussion', 'Question', 'Showcase'],
        category,
        statusTag: 'New community',
      });
      setCommunities((prev) => [created, ...prev]);
      setJoinedCommunities((prev) => (prev.includes(created.name) ? prev : [...prev, created.name]));
      showToast(`Created p/${created.name}`);
      return { ok: true };
    } catch (err) {
      const message = getErrorMessage(err, 'Could not create community');
      showToast(message);
      return { ok: false, error: message };
    }
  };

  const updateCommunityDetails = async (
    communityName: string,
    updates: Partial<Pick<Community, 'description' | 'statusTag' | 'guideText' | 'rules' | 'flairs'>>
  ) => {
    try {
      const updated = await communitiesApi.update(communityName, updates);
      setCommunities((prev) =>
        prev.map((c) => (c.name === communityName ? updated : c))
      );
      showToast(`Updated p/${communityName} settings`);
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update community settings'));
    }
  };

  const loadMorePosts = useCallback(async () => {
    if (isLoadingMorePosts || !hasMorePosts) return;
    setIsLoadingMorePosts(true);
    try {
      const nextPage = postsPage + 1;
      const pageData = await postsApi.list({ page: nextPage, limit: POSTS_PAGE_SIZE });
      setPosts((prev) => mergeById(prev, pageData.items));
      setPostsPage(pageData.page);
      setHasMorePosts(pageData.hasMore);
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load more posts'));
    } finally {
      setIsLoadingMorePosts(false);
    }
  }, [hasMorePosts, isLoadingMorePosts, postsPage, showToast]);

  const loadCommunityPosts = useCallback(
    async (communityName: string, page = 1, sort: SortOption = 'best') => {
      try {
        const pageData = await postsApi.list({
          community: communityName,
          page,
          limit: POSTS_PAGE_SIZE,
          sort,
        });
        setPosts((prev) => mergeById(prev, pageData.items));
        return pageData.hasMore;
      } catch (err) {
        showToast(getErrorMessage(err, `Failed to load posts for p/${communityName}`));
        return false;
      }
    },
    [showToast]
  );

  const loadPostById = useCallback(
    async (postId: string) => {
      try {
        const post = await postsApi.get(postId);
        setPosts((prev) => mergeById(prev, [post]));
        return post;
      } catch {
        return null;
      }
    },
    []
  );

  const loadPostComments = useCallback(
    async (postId: string) => {
      try {
        const list = await commentsApi.list(postId);
        setComments((prev) => mergeById(prev, list));
      } catch (err) {
        showToast(getErrorMessage(err, 'Failed to load comments'));
      }
    },
    [showToast]
  );

  const votePost = async (postId: string, dir: 1 | -1) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    try {
      const updated = await postsApi.vote(postId, dir);
      setPosts((prev) => prev.map((p) => (p.id === postId ? updated : p)));
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to vote on post'));
    }
  };

  const votePollPost = async (postId: string, optionId: string) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    try {
      const updated = await postsApi.votePoll(postId, optionId);
      setPosts((prev) => prev.map((p) => (p.id === postId ? updated : p)));
      showToast('Poll vote recorded');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to record poll vote'));
    }
  };

  const awardPost = async (postId: string, awardLabel = 'Golden Pine Award') => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    try {
      const updated = await postsApi.award(postId);
      setPosts((prev) => prev.map((p) => (p.id === postId ? updated : p)));
      showToast(`Gave "${awardLabel}" to post!`);
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to award post'));
    }
  };

  const crosspostPost = async (
    postId: string,
    targetCommunityName: string,
    customTitle?: string
  ) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return null;
    }
    try {
      const created = await postsApi.crosspost(postId, targetCommunityName, customTitle);
      setPosts((prev) => [
        created,
        ...prev.map((p) =>
          p.id === postId ? { ...p, repostCount: (p.repostCount ?? 0) + 1 } : p
        ),
      ]);
      showToast(`Crossposted to p/${targetCommunityName}`);
      return created;
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to crosspost'));
      return null;
    }
  };

  const createPost = async (input: {
    communityName: string;
    title: string;
    body?: string;
    imageUrl?: string;
    linkUrl?: string;
    postType?: PostType;
    pollOptions?: string[];
    flair?: string;
    isSpoiler?: boolean;
    isNsfw?: boolean;
    isOc?: boolean;
  }) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return null;
    }
    try {
      const pollOptions =
        input.postType === 'poll' && input.pollOptions && input.pollOptions.length >= 2
          ? input.pollOptions.map((text, idx) => ({
              id: `poll-${Date.now()}-${idx}`,
              text,
              votes: idx === 0 ? 1 : 0,
            }))
          : undefined;
      const created = await postsApi.create({
        communityName: input.communityName,
        title: input.title,
        body: input.body,
        imageUrl: input.imageUrl,
        linkUrl: input.linkUrl,
        postType: input.postType,
        pollOptions,
        flair: input.flair,
        isSpoiler: input.isSpoiler,
        isNsfw: input.isNsfw,
        isOc: input.isOc,
      });
      setPosts((prev) => [created, ...prev]);
      setRecentPostIds((prev) => [created.id, ...prev.filter((id) => id !== created.id)].slice(0, 6));
      showToast(`Posted to p/${input.communityName}`);
      return created;
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to create post'));
      return null;
    }
  };

  const editPost = async (postId: string, title: string, body: string, flair?: string) => {
    try {
      const updated = await postsApi.update(postId, {
        title: title.trim(),
        body: body.trim(),
        flair,
      });
      setPosts((prev) => prev.map((p) => (p.id === postId ? updated : p)));
      showToast('Post updated');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update post'));
    }
  };

  const deletePost = async (postId: string) => {
    try {
      await postsApi.remove(postId);
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      setRecentPostIds((prev) => prev.filter((id) => id !== postId));
      showToast('Post deleted');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to delete post'));
    }
  };

  const moderateRemovePost = async (postId: string) => {
    try {
      const updated = await postsApi.moderate(postId, 'remove');
      setPosts((prev) => prev.map((p) => (p.id === postId ? updated : p)));
      showToast('Post removed by moderator');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to remove post'));
    }
  };

  const moderateApprovePost = async (postId: string) => {
    try {
      const updated = await postsApi.moderate(postId, 'approve');
      setPosts((prev) => prev.map((p) => (p.id === postId ? updated : p)));
      showToast('Post approved by moderator');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to approve post'));
    }
  };

  const togglePinPost = async (postId: string) => {
    try {
      const updated = await postsApi.moderate(postId, 'pin');
      setPosts((prev) => prev.map((p) => (p.id === postId ? updated : p)));
      showToast(
        updated.isPinned
          ? 'Pinned to Community Highlights'
          : 'Unpinned from Community Highlights'
      );
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update pin status'));
    }
  };

  const toggleLockPost = async (postId: string) => {
    try {
      const updated = await postsApi.moderate(postId, 'lock');
      setPosts((prev) => prev.map((p) => (p.id === postId ? updated : p)));
      showToast(updated.isLocked ? 'Comments locked on post' : 'Comments unlocked on post');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update lock status'));
    }
  };

  const reportPost = (postId: string, reason: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, reportedReason: reason } : p))
    );
    showToast('Report submitted to community moderators');
  };

  const addComment = async (postId: string, body: string, parentId: string | null = null) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return null;
    }
    try {
      const created = await commentsApi.create(postId, body, parentId);
      setComments((prev) => [...prev, created]);
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, commentCount: p.commentCount + 1 } : p))
      );
      showToast('Comment posted');
      return created;
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to post comment'));
      return null;
    }
  };

  const editComment = async (commentId: string, body: string) => {
    try {
      const updated = await commentsApi.update(commentId, body);
      setComments((prev) => prev.map((c) => (c.id === commentId ? updated : c)));
      showToast('Comment updated');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update comment'));
    }
  };

  const deleteComment = async (commentId: string) => {
    const target = comments.find((c) => c.id === commentId);
    try {
      await commentsApi.remove(commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      if (target) {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === target.postId ? { ...p, commentCount: Math.max(0, p.commentCount - 1) } : p
          )
        );
      }
      showToast('Comment deleted');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to delete comment'));
    }
  };

  const moderateRemoveComment = async (commentId: string) => {
    try {
      const updated = await commentsApi.moderate(commentId, 'remove');
      setComments((prev) => prev.map((c) => (c.id === commentId ? updated : c)));
      showToast('Comment removed by moderator');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to remove comment'));
    }
  };

  const moderateApproveComment = async (commentId: string) => {
    try {
      const updated = await commentsApi.moderate(commentId, 'approve');
      setComments((prev) => prev.map((c) => (c.id === commentId ? updated : c)));
      showToast('Comment approved');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to approve comment'));
    }
  };

  const reportComment = (commentId: string, reason: string) => {
    setComments((prev) =>
      prev.map((c) => (c.id === commentId ? { ...c, reportedReason: reason } : c))
    );
    showToast('Comment reported to moderators');
  };

  const voteComment = async (commentId: string, dir: 1 | -1) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    try {
      const updated = await commentsApi.vote(commentId, dir);
      setComments((prev) => prev.map((c) => (c.id === commentId ? updated : c)));
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to vote on comment'));
    }
  };

  const awardComment = async (commentId: string, awardLabel = 'Helpful Award') => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    try {
      const updated = await commentsApi.award(commentId);
      setComments((prev) => prev.map((c) => (c.id === commentId ? updated : c)));
      showToast(`Gave "${awardLabel}" to comment!`);
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to award comment'));
    }
  };

  const recordRecentPost = useCallback(
    (postId: string) => {
      setRecentPostIds((prev) => [postId, ...prev.filter((id) => id !== postId)].slice(0, 6));
      if (currentUser) {
        void socialApi.recordPost(postId).catch(() => {});
      }
    },
    [currentUser]
  );

  const clearRecentPosts = () => {
    setRecentPostIds([]);
    showToast('Recent posts cleared');
  };

  const recordRecentCommunity = useCallback(
    (communityName: string) => {
      setRecentCommunities((prev) =>
        [communityName, ...prev.filter((c) => c !== communityName)].slice(0, 5)
      );
      if (currentUser) {
        void socialApi.recordCommunity(communityName).catch(() => {});
      }
    },
    [currentUser]
  );

  const toggleSavePost = async (postId: string) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    try {
      const next = await socialApi.toggleSavedPost(postId);
      setSavedPostIds(next);
      showToast(next.includes(postId) ? 'Post saved' : 'Removed from saved posts');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update saved posts'));
    }
  };

  const toggleSaveComment = async (commentId: string) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    try {
      const next = await socialApi.toggleSavedComment(commentId);
      setSavedCommentIds(next);
      showToast(next.includes(commentId) ? 'Comment saved' : 'Comment unsaved');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update saved comments'));
    }
  };

  const toggleHidePost = async (postId: string) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    try {
      const next = await socialApi.toggleHiddenPost(postId);
      setHiddenPostIds(next);
      showToast(next.includes(postId) ? 'Post hidden from feed' : 'Post unhidden');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update hidden posts'));
    }
  };

  const createCustomFeed = async (input: {
    name: string;
    description: string;
    isPrivate: boolean;
    showOnProfile: boolean;
  }) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return null;
    }
    try {
      const feed = await workspaceApi.saveCustomFeed({
        name: input.name.trim(),
        description: input.description.trim(),
        isPrivate: input.isPrivate,
        showOnProfile: input.showOnProfile,
        communityNames: ['general', 'technology'],
        isFavorite: false,
      });
      setCustomFeeds((prev) => [feed, ...prev]);
      showToast(`Created custom feed "${feed.name}"`);
      return feed;
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to create custom feed'));
      return null;
    }
  };

  const deleteCustomFeed = async (feedId: string) => {
    try {
      await workspaceApi.deleteCustomFeed(feedId);
      setCustomFeeds((prev) => prev.filter((f) => f.id !== feedId));
      showToast('Custom feed deleted');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to delete custom feed'));
    }
  };

  const toggleCommunityInCustomFeed = async (feedId: string, communityName: string) => {
    const feed = customFeeds.find((f) => f.id === feedId);
    if (!feed) return;
    const exists = feed.communityNames.includes(communityName);
    const nextCommunities = exists
      ? feed.communityNames.filter((n) => n !== communityName)
      : [...feed.communityNames, communityName];
    try {
      const updated = await workspaceApi.saveCustomFeed({
        ...feed,
        communityNames: nextCommunities,
      });
      setCustomFeeds((prev) => prev.map((f) => (f.id === feedId ? updated : f)));
      showToast(
        exists
          ? `Removed p/${communityName} from ${feed.name}`
          : `Added p/${communityName} to ${feed.name}`
      );
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update custom feed'));
    }
  };

  const toggleFavoriteCustomFeed = async (feedId: string) => {
    const feed = customFeeds.find((f) => f.id === feedId);
    if (!feed) return;
    try {
      const updated = await workspaceApi.saveCustomFeed({
        ...feed,
        isFavorite: !feed.isFavorite,
      });
      setCustomFeeds((prev) => prev.map((f) => (f.id === feedId ? updated : f)));
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update favorite status'));
    }
  };

  const saveDraft = async (draft: Omit<DraftItem, 'id' | 'updatedAt'> & { id?: string }) => {
    try {
      const saved = await workspaceApi.saveDraft(draft);
      setDrafts((prev) => [saved, ...prev.filter((d) => d.id !== saved.id)]);
      showToast('Draft saved');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to save draft'));
    }
  };

  const deleteDraft = async (draftId: string) => {
    try {
      await workspaceApi.deleteDraft(draftId);
      setDrafts((prev) => prev.filter((d) => d.id !== draftId));
      showToast('Draft deleted');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to delete draft'));
    }
  };

  const markAllNotificationsRead = async () => {
    try {
      const updated = await workspaceApi.markNotificationsRead();
      setNotifications(updated);
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to mark notifications read'));
    }
  };

  const markNotificationRead = async (id: string) => {
    try {
      const updated = await workspaceApi.markNotificationsRead(id);
      setNotifications(updated);
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to mark notification read'));
    }
  };

  const sendDirectMessage = async (toUsername: string, subject: string, body: string) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    const clean = toUsername.trim().replace(/^u\//i, '');
    try {
      const msg = await workspaceApi.sendDirectMessage(clean, subject.trim() || 'Message', body.trim());
      setDirectMessages((prev) => [msg, ...prev]);
      showToast(`Message sent to u/${clean}`);
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to send message'));
    }
  };

  const markDirectMessageRead = (id: string) => {
    setDirectMessages((prev) => prev.map((m) => (m.id === id ? { ...m, read: true } : m)));
  };

  const chatSocketRef = useRef<ChatSocketClient | null>(null);
  const activeChatIdRef = useRef<string | null>(activeChatId);
  const chatOpenRef = useRef<boolean>(chatOpen);

  useEffect(() => {
    activeChatIdRef.current = activeChatId;
    chatOpenRef.current = chatOpen;
    if (chatOpen && activeChatId) {
      chatSocketRef.current?.sendRead(activeChatId);
    }
  }, [activeChatId, chatOpen]);

  // Connect live /ws/chat WebSocket when authenticated against the real backend
  useEffect(() => {
    const mocksOn =
      import.meta.env.VITE_USE_MOCKS === 'true' ||
      (import.meta.env.DEV && import.meta.env.VITE_USE_MOCKS !== 'false');

    if (mocksOn || !currentUser) {
      chatSocketRef.current?.disconnect();
      chatSocketRef.current = null;
      return;
    }

    const handleEvent = (event: ChatServerEvent) => {
      if (event.type === 'chat.message') {
        const isViewing =
          chatOpenRef.current && activeChatIdRef.current === event.conversationId;
        setChatConversations((prev) =>
          prev.map((conv) => {
            if (conv.id !== event.conversationId) return conv;
            if (conv.messages.some((m) => m.id === event.message.id)) return conv;
            return {
              ...conv,
              lastMessage: event.message.text,
              lastTime: 'now',
              unreadCount:
                isViewing || event.message.senderUsername === currentUser.username
                  ? conv.unreadCount
                  : conv.unreadCount + 1,
              messages: [...conv.messages, event.message],
            };
          })
        );
      } else if (event.type === 'presence.update') {
        setChatConversations((prev) =>
          prev.map((conv) =>
            !conv.isGroup &&
            conv.participantUsername.toLowerCase() === event.username.toLowerCase()
              ? { ...conv, isOnline: event.isOnline }
              : conv
          )
        );
        setUsers((prev) =>
          prev.map((u) =>
            u.username.toLowerCase() === event.username.toLowerCase()
              ? { ...u, isOnline: event.isOnline }
              : u
          )
        );
      }
    };

    const socket = new ChatSocketClient(handleEvent);
    chatSocketRef.current = socket;
    socket.connect();

    return () => {
      socket.disconnect();
      if (chatSocketRef.current === socket) {
        chatSocketRef.current = null;
      }
    };
  }, [currentUser]);

  const sendChatMessage = async (conversationId: string, text: string) => {
    if (!currentUser || !text.trim()) return;
    const conv = chatConversations.find((c) => c.id === conversationId);
    const recipientUsername = conv && !conv.isGroup ? conv.participantUsername : undefined;
    try {
      const updated = await workspaceApi.sendChatMessage(
        conversationId,
        text.trim(),
        recipientUsername
      );
      setChatConversations((prev) => prev.map((c) => (c.id === conversationId ? updated : c)));
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to send chat message'));
    }
  };

  const startChatWithUser = (username: string) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    const clean = username.trim().replace(/^u\//i, '');
    const existing = chatConversations.find(
      (c) => !c.isGroup && c.participantUsername.toLowerCase() === clean.toLowerCase()
    );
    if (existing) {
      setActiveChatId(existing.id);
      setChatMinimized(false);
      setChatOpen(true);
      return;
    }
    const newConv: ChatConversation = {
      id: `chat-${Date.now()}`,
      name: clean,
      participantUsername: clean,
      participantInitial: clean[0]?.toUpperCase() || 'U',
      isOnline: true,
      unreadCount: 0,
      lastMessage: 'Started a conversation',
      lastTime: 'now',
      messages: [],
    };
    setChatConversations((prev) => [newConv, ...prev]);
    setActiveChatId(newConv.id);
    setChatMinimized(false);
    setChatOpen(true);
  };

  const markAllChatsRead = () => {
    setChatConversations((prev) => prev.map((c) => ({ ...c, unreadCount: 0 })));
    showToast('All chat messages marked as read');
  };

  const openCreatePostModal = (communityName?: string) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    setCreatePostDefaultCommunity(communityName ?? null);
    setCreatePostModalOpen(true);
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        setTheme,
        isBootstrapping,
        users,
        currentUser,
        login,
        register,
        logout,
        updateProfile,
        updateAvatarStyle,
        toggleFollowUser,
        communities,
        joinedCommunities,
        toggleJoinCommunity,
        toggleFavoriteCommunity,
        toggleMuteCommunity,
        setCommunityNotificationLevel,
        createCommunity,
        updateCommunityDetails,
        posts,
        hasMorePosts,
        isLoadingMorePosts,
        loadMorePosts,
        loadCommunityPosts,
        loadPostById,
        loadPostComments,
        votePost,
        votePollPost,
        awardPost,
        crosspostPost,
        createPost,
        editPost,
        deletePost,
        moderateRemovePost,
        moderateApprovePost,
        togglePinPost,
        toggleLockPost,
        reportPost,
        comments,
        addComment,
        editComment,
        deleteComment,
        moderateRemoveComment,
        moderateApproveComment,
        reportComment,
        voteComment,
        awardComment,
        recentPostIds,
        recordRecentPost,
        clearRecentPosts,
        recentCommunities,
        recordRecentCommunity,
        savedPostIds,
        toggleSavePost,
        savedCommentIds,
        toggleSaveComment,
        hiddenPostIds,
        toggleHidePost,
        customFeeds,
        createCustomFeed,
        deleteCustomFeed,
        toggleCommunityInCustomFeed,
        toggleFavoriteCustomFeed,
        drafts,
        saveDraft,
        deleteDraft,
        achievements,
        lightboxImage,
        setLightboxImage,
        notifications,
        markAllNotificationsRead,
        markNotificationRead,
        directMessages,
        sendDirectMessage,
        markDirectMessageRead,
        chatOpen,
        setChatOpen,
        chatMinimized,
        setChatMinimized,
        activeChatId,
        setActiveChatId,
        chatConversations,
        sendChatMessage,
        startChatWithUser,
        markAllChatsRead,
        isSidebarCollapsed,
        setSidebarCollapsed,
        isMobileDrawerOpen,
        setMobileDrawerOpen,
        authModalOpen,
        setAuthModalOpen,
        createPostModalOpen,
        setCreatePostModalOpen,
        createPostDefaultCommunity,
        openCreatePostModal,
        createCommunityModalOpen,
        setCreateCommunityModalOpen,
        createCustomFeedModalOpen,
        setCreateCustomFeedModalOpen,
        styleAvatarModalOpen,
        setStyleAvatarModalOpen,
        awardTarget,
        setAwardTarget,
        reportTarget,
        setReportTarget,
        crosspostTarget,
        setCrosspostTarget,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
