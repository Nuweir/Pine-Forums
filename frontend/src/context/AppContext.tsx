import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_ACHIEVEMENTS,
  INITIAL_CHAT_CONVERSATIONS,
  INITIAL_COMMENTS,
  INITIAL_COMMUNITIES,
  INITIAL_CUSTOM_FEEDS,
  INITIAL_DIRECT_MESSAGES,
  INITIAL_DRAFTS,
  INITIAL_JOINED_COMMUNITIES,
  INITIAL_NOTIFICATIONS,
  INITIAL_POSTS,
  INITIAL_USERS,
} from '../data/mockData';
import type {
  AchievementItem,
  ChatConversation,
  Comment,
  Community,
  CustomFeed,
  DirectMessageItem,
  DraftItem,
  NotificationItem,
  PollOption,
  Post,
  PostType,
  ThemeMode,
  User,
  VoteDirection,
} from '../types';
import { formatMemberCount } from '../utils/format';

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;

  users: User[];
  currentUser: User | null;
  login: (username: string, password: string) => { ok: boolean; error?: string };
  register: (username: string, displayName: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  updateProfile: (displayName: string, bio: string) => void;
  updateAvatarStyle: (avatarColor: string, accessory: User['avatarAccessory'], bannerColor?: string) => void;
  toggleFollowUser: (username: string) => void;

  communities: Community[];
  joinedCommunities: string[];
  toggleJoinCommunity: (communityName: string) => void;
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
  ) => { ok: boolean; error?: string };
  updateCommunityDetails: (
    communityName: string,
    updates: Partial<Pick<Community, 'description' | 'statusTag' | 'guideText' | 'rules' | 'flairs'>>
  ) => void;

  posts: Post[];
  votePost: (postId: string, dir: 1 | -1) => void;
  votePollPost: (postId: string, optionId: string) => void;
  awardPost: (postId: string, awardLabel?: string) => void;
  crosspostPost: (postId: string, targetCommunityName: string, customTitle?: string) => Post | null;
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
  }) => Post | null;
  editPost: (postId: string, title: string, body: string, flair?: string) => void;
  deletePost: (postId: string) => void;
  moderateRemovePost: (postId: string) => void;
  moderateApprovePost: (postId: string) => void;
  togglePinPost: (postId: string) => void;
  toggleLockPost: (postId: string) => void;
  reportPost: (postId: string, reason: string) => void;

  comments: Comment[];
  addComment: (postId: string, body: string, parentId?: string | null) => Comment | null;
  editComment: (commentId: string, body: string) => void;
  deleteComment: (commentId: string) => void;
  moderateRemoveComment: (commentId: string) => void;
  moderateApproveComment: (commentId: string) => void;
  reportComment: (commentId: string, reason: string) => void;
  voteComment: (commentId: string, dir: 1 | -1) => void;
  awardComment: (commentId: string, awardLabel?: string) => void;

  recentPostIds: string[];
  recordRecentPost: (postId: string) => void;
  clearRecentPosts: () => void;

  recentCommunities: string[];
  recordRecentCommunity: (communityName: string) => void;

  savedPostIds: string[];
  toggleSavePost: (postId: string) => void;
  savedCommentIds: string[];
  toggleSaveComment: (commentId: string) => void;
  hiddenPostIds: string[];
  toggleHidePost: (postId: string) => void;

  customFeeds: CustomFeed[];
  createCustomFeed: (input: {
    name: string;
    description: string;
    isPrivate: boolean;
    showOnProfile: boolean;
  }) => CustomFeed | null;
  deleteCustomFeed: (feedId: string) => void;
  toggleCommunityInCustomFeed: (feedId: string, communityName: string) => void;
  toggleFavoriteCustomFeed: (feedId: string) => void;

  drafts: DraftItem[];
  saveDraft: (draft: Omit<DraftItem, 'id' | 'updatedAt'> & { id?: string }) => void;
  deleteDraft: (draftId: string) => void;

  achievements: AchievementItem[];

  lightboxImage: { src: string; title: string; link: string } | null;
  setLightboxImage: (img: { src: string; title: string; link: string } | null) => void;

  notifications: NotificationItem[];
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;

  directMessages: DirectMessageItem[];
  sendDirectMessage: (toUsername: string, subject: string, body: string) => void;
  markDirectMessageRead: (id: string) => void;

  chatOpen: boolean;
  setChatOpen: (v: boolean) => void;
  chatMinimized: boolean;
  setChatMinimized: (v: boolean) => void;
  activeChatId: string | null;
  setActiveChatId: (id: string | null) => void;
  chatConversations: ChatConversation[];
  sendChatMessage: (conversationId: string, text: string) => void;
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
  setReportTarget: (t: { kind: 'post' | 'comment'; id: string; communityName?: string } | null) => void;
  crosspostTarget: Post | null;
  setCrosspostTarget: (p: Post | null) => void;

  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const STORAGE_KEY = 'pine_forums_state_v3';

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY}_${key}`);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(() => loadStored<ThemeMode>('theme', 'light'));
  const [users, setUsers] = useState<User[]>(() => loadStored<User[]>('users', INITIAL_USERS));
  const [currentUserId, setCurrentUserId] = useState<string | null>(() =>
    loadStored<string | null>('currentUserId', 'u-demo')
  );
  const [communities, setCommunities] = useState<Community[]>(() =>
    loadStored<Community[]>('communities', INITIAL_COMMUNITIES)
  );
  const [joinedCommunities, setJoinedCommunities] = useState<string[]>(() =>
    loadStored<string[]>('joinedCommunities', INITIAL_JOINED_COMMUNITIES)
  );
  const [posts, setPosts] = useState<Post[]>(() => loadStored<Post[]>('posts', INITIAL_POSTS));
  const [comments, setComments] = useState<Comment[]>(() =>
    loadStored<Comment[]>('comments', INITIAL_COMMENTS)
  );
  const [recentPostIds, setRecentPostIds] = useState<string[]>(() =>
    loadStored<string[]>('recentPostIds', ['post-1', 'post-2', 'post-3'])
  );
  const [recentCommunities, setRecentCommunities] = useState<string[]>(() =>
    loadStored<string[]>('recentCommunities', ['general', 'technology', 'design'])
  );
  const [savedPostIds, setSavedPostIds] = useState<string[]>(() =>
    loadStored<string[]>('savedPostIds', ['post-1'])
  );
  const [savedCommentIds, setSavedCommentIds] = useState<string[]>(() =>
    loadStored<string[]>('savedCommentIds', [])
  );
  const [hiddenPostIds, setHiddenPostIds] = useState<string[]>(() =>
    loadStored<string[]>('hiddenPostIds', [])
  );
  const [customFeeds, setCustomFeeds] = useState<CustomFeed[]>(() =>
    loadStored<CustomFeed[]>('customFeeds', INITIAL_CUSTOM_FEEDS)
  );
  const [drafts, setDrafts] = useState<DraftItem[]>(() =>
    loadStored<DraftItem[]>('drafts', INITIAL_DRAFTS)
  );
  const [achievements] = useState<AchievementItem[]>(INITIAL_ACHIEVEMENTS);
  const [lightboxImage, setLightboxImage] = useState<{
    src: string;
    title: string;
    link: string;
  } | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    loadStored<NotificationItem[]>('notifications', INITIAL_NOTIFICATIONS)
  );
  const [directMessages, setDirectMessages] = useState<DirectMessageItem[]>(() =>
    loadStored<DirectMessageItem[]>('directMessages', INITIAL_DIRECT_MESSAGES)
  );
  const [chatConversations, setChatConversations] = useState<ChatConversation[]>(() =>
    loadStored<ChatConversation[]>('chatConversations', INITIAL_CHAT_CONVERSATIONS)
  );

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

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(`${STORAGE_KEY}_theme`, JSON.stringify(theme));
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_users`, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_currentUserId`, JSON.stringify(currentUserId));
  }, [currentUserId]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_communities`, JSON.stringify(communities));
  }, [communities]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_joinedCommunities`, JSON.stringify(joinedCommunities));
  }, [joinedCommunities]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_posts`, JSON.stringify(posts));
  }, [posts]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_comments`, JSON.stringify(comments));
  }, [comments]);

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
    localStorage.setItem(`${STORAGE_KEY}_customFeeds`, JSON.stringify(customFeeds));
  }, [customFeeds]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_drafts`, JSON.stringify(drafts));
  }, [drafts]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_notifications`, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_directMessages`, JSON.stringify(directMessages));
  }, [directMessages]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_chatConversations`, JSON.stringify(chatConversations));
  }, [chatConversations]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) ?? null,
    [users, currentUserId]
  );

  const toggleTheme = () => setThemeState((t) => (t === 'light' ? 'dark' : 'light'));
  const setTheme = (mode: ThemeMode) => setThemeState(mode);

  const login = (username: string, _password: string) => {
    const clean = username.trim().replace(/^u\//i, '').toLowerCase();
    const found = users.find((u) => u.username.toLowerCase() === clean);
    if (!found) {
      return { ok: false, error: 'User not found. Try "demo_user" or register a new account.' };
    }
    setCurrentUserId(found.id);
    showToast(`Signed in as u/${found.username}`);
    return { ok: true };
  };

  const register = (username: string, displayName: string, _password: string) => {
    const clean = username.trim().replace(/^u\//i, '').replace(/\s+/g, '_');
    if (clean.length < 3) {
      return { ok: false, error: 'Username must be at least 3 characters.' };
    }
    if (users.some((u) => u.username.toLowerCase() === clean.toLowerCase())) {
      return { ok: false, error: 'Username is already taken.' };
    }
    const newUser: User = {
      id: `u-${Date.now()}`,
      username: clean,
      displayName: displayName.trim() || clean,
      initial: (displayName.trim() || clean)[0].toUpperCase(),
      bio: 'New member of Pine Forums.',
      karma: 1,
      postKarma: 1,
      commentKarma: 0,
      cakeDay: 'Nov 18, 2026',
      isOnline: true,
      avatarColor: '#F59E0B',
      bannerColor: '#C2410C',
      followersCount: 0,
      goldEarned: 0,
    };
    setUsers((prev) => [...prev, newUser]);
    setCurrentUserId(newUser.id);
    showToast(`Welcome to Pine Forums, u/${newUser.username}!`);
    return { ok: true };
  };

  const logout = () => {
    setCurrentUserId(null);
    showToast('Signed out');
  };

  const updateProfile = (displayName: string, bio: string) => {
    if (!currentUser) return;
    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              displayName: displayName.trim() || u.displayName,
              initial: (displayName.trim() || u.username)[0].toUpperCase(),
              bio: bio.trim(),
            }
          : u
      )
    );
    showToast('Profile updated');
  };

  const updateAvatarStyle = (
    avatarColor: string,
    accessory: User['avatarAccessory'],
    bannerColor?: string
  ) => {
    if (!currentUser) return;
    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              avatarColor,
              avatarAccessory: accessory,
              bannerColor: bannerColor || u.bannerColor,
            }
          : u
      )
    );
    showToast('Avatar style saved');
  };

  const toggleFollowUser = (username: string) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    setUsers((prev) =>
      prev.map((u) => {
        if (u.username.toLowerCase() !== username.toLowerCase()) return u;
        const nextFollowed = !u.isFollowed;
        const count = Math.max(0, (u.followersCount ?? 0) + (nextFollowed ? 1 : -1));
        showToast(nextFollowed ? `Following u/${u.username}` : `Unfollowed u/${u.username}`);
        return { ...u, isFollowed: nextFollowed, followersCount: count };
      })
    );
  };

  const toggleJoinCommunity = (communityName: string) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    const isJoined = joinedCommunities.includes(communityName);
    setJoinedCommunities((prev) =>
      isJoined ? prev.filter((c) => c !== communityName) : [...prev, communityName]
    );
    setCommunities((prev) =>
      prev.map((c) => {
        if (c.name !== communityName) return c;
        const nextCount = Math.max(1, c.memberCount + (isJoined ? -1 : 1));
        return {
          ...c,
          memberCount: nextCount,
          memberCountLabel: formatMemberCount(nextCount),
        };
      })
    );
    showToast(isJoined ? `Left p/${communityName}` : `Joined p/${communityName}`);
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

  const createCommunity = (
    name: string,
    description: string,
    flairs: string[],
    category = 'General'
  ) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return { ok: false, error: 'Please sign in first.' };
    }
    const clean = name.trim().replace(/^p\//i, '').replace(/[^a-zA-Z0-9_]/g, '');
    if (clean.length < 3) {
      return { ok: false, error: 'Community name must be at least 3 alphanumeric characters.' };
    }
    if (communities.some((c) => c.name.toLowerCase() === clean.toLowerCase())) {
      return { ok: false, error: `p/${clean} already exists.` };
    }
    const newCommunity: Community = {
      id: `c-${Date.now()}`,
      name: clean,
      displayName: `p/${clean}`,
      description: description.trim() || `Welcome to p/${clean}!`,
      memberCount: 1,
      memberCountLabel: '1 member',
      onlineCount: 1,
      weeklyVisitorsLabel: '1',
      weeklyContributionsLabel: '1',
      createdDate: 'Nov 18, 2026',
      category,
      statusTag: 'New community',
      iconBg: '#C2410C',
      iconType: 'default',
      flairs: flairs.length > 0 ? flairs : ['Discussion', 'Question', 'Showcase'],
      creatorId: currentUser.id,
      moderators: [currentUser.username],
      rules: ['Be respectful and follow Pine Forums community guidelines.'],
      guideText: `Welcome to p/${clean}! Read our community rules and introduce yourself in your first post.`,
    };
    setCommunities((prev) => [newCommunity, ...prev]);
    setJoinedCommunities((prev) => [...prev, clean]);
    showToast(`Created p/${clean}`);
    return { ok: true };
  };

  const updateCommunityDetails = (
    communityName: string,
    updates: Partial<Pick<Community, 'description' | 'statusTag' | 'guideText' | 'rules' | 'flairs'>>
  ) => {
    setCommunities((prev) =>
      prev.map((c) => (c.name === communityName ? { ...c, ...updates } : c))
    );
    showToast(`Updated p/${communityName} settings`);
  };

  const votePost = (postId: string, dir: 1 | -1) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const nextVote: VoteDirection = p.userVote === dir ? 0 : dir;
        const delta = nextVote - p.userVote;
        return {
          ...p,
          userVote: nextVote,
          score: p.score + delta,
        };
      })
    );
  };

  const votePollPost = (postId: string, optionId: string) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId || !p.pollOptions) return p;
        const prevVoteId = p.userPollVoteId;
        if (prevVoteId === optionId) return p;
        const updatedOptions: PollOption[] = p.pollOptions.map((opt) => {
          if (opt.id === optionId) return { ...opt, votes: opt.votes + 1 };
          if (opt.id === prevVoteId) return { ...opt, votes: Math.max(0, opt.votes - 1) };
          return opt;
        });
        return {
          ...p,
          pollOptions: updatedOptions,
          userPollVoteId: optionId,
        };
      })
    );
    showToast('Poll vote recorded');
  };

  const awardPost = (postId: string, awardLabel = 'Golden Pine Award') => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, awardsCount: (p.awardsCount ?? 0) + 1 } : p))
    );
    showToast(`Gave "${awardLabel}" to post!`);
  };

  const crosspostPost = (postId: string, targetCommunityName: string, customTitle?: string) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return null;
    }
    const source = posts.find((p) => p.id === postId);
    if (!source) return null;
    const crossposted: Post = {
      ...source,
      id: `post-${Date.now()}`,
      communityName: targetCommunityName,
      authorId: currentUser.id,
      authorUsername: currentUser.username,
      title: customTitle?.trim() || source.title,
      score: 1,
      userVote: 1,
      commentCount: 0,
      repostCount: 0,
      awardsCount: 0,
      isPinned: false,
      createdAt: 'Just now',
      createdAtMs: Date.now(),
      crosspostFrom: {
        postId: source.id,
        communityName: source.communityName,
        authorUsername: source.authorUsername,
        title: source.title,
      },
    };
    setPosts((prev) => [
      crossposted,
      ...prev.map((p) =>
        p.id === postId ? { ...p, repostCount: (p.repostCount ?? 0) + 1 } : p
      ),
    ]);
    showToast(`Crossposted to p/${targetCommunityName}`);
    return crossposted;
  };

  const createPost = (input: {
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
    let linkDomain: string | undefined;
    if (input.linkUrl) {
      try {
        linkDomain = new URL(input.linkUrl).hostname.replace(/^www\./, '');
      } catch {
        linkDomain = input.linkUrl.split('/')[0];
      }
    }
    const pollOptions: PollOption[] | undefined =
      input.postType === 'poll' && input.pollOptions && input.pollOptions.length >= 2
        ? input.pollOptions.map((text, idx) => ({
            id: `poll-${Date.now()}-${idx}`,
            text,
            votes: idx === 0 ? 1 : 0,
          }))
        : undefined;

    const newPost: Post = {
      id: `post-${Date.now()}`,
      communityName: input.communityName,
      authorId: currentUser.id,
      authorUsername: currentUser.username,
      postType: input.postType || (input.imageUrl ? 'image' : input.linkUrl ? 'link' : 'text'),
      title: input.title.trim(),
      body: input.body?.trim() || undefined,
      imageUrl: input.imageUrl?.trim() || undefined,
      linkUrl: input.linkUrl?.trim() || undefined,
      linkDomain,
      pollOptions,
      userPollVoteId: pollOptions?.[0]?.id,
      flair: input.flair || undefined,
      isSpoiler: input.isSpoiler,
      isNsfw: input.isNsfw,
      isOc: input.isOc,
      score: 1,
      userVote: 1,
      commentCount: 0,
      repostCount: 0,
      awardsCount: 0,
      createdAt: 'Just now',
      createdAtMs: Date.now(),
      aiSummary: {
        tldr: `Summary for "${input.title.trim()}" in p/${input.communityName}: ${
          input.body?.trim().slice(0, 140) || 'A newly shared post awaiting community discussion.'
        }`,
        keyPoints: [
          `Posted by u/${currentUser.username} in p/${input.communityName}.`,
          input.flair ? `Tagged under "${input.flair}".` : 'Open for community feedback and replies.',
        ],
        sentiment: 'Fresh discussion',
      },
    };
    setPosts((prev) => [newPost, ...prev]);
    setRecentPostIds((prev) => [newPost.id, ...prev.filter((id) => id !== newPost.id)].slice(0, 5));
    showToast(`Posted to p/${input.communityName}`);
    return newPost;
  };

  const editPost = (postId: string, title: string, body: string, flair?: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, title: title.trim(), body: body.trim(), flair, isEdited: true } : p
      )
    );
    showToast('Post updated');
  };

  const deletePost = (postId: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    setRecentPostIds((prev) => prev.filter((id) => id !== postId));
    showToast('Post deleted');
  };

  const moderateRemovePost = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, isRemovedByMod: true, reportedReason: undefined } : p))
    );
    showToast('Post removed by moderator');
  };

  const moderateApprovePost = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, isRemovedByMod: false, isApprovedByMod: true, reportedReason: undefined }
          : p
      )
    );
    showToast('Post approved by moderator');
  };

  const togglePinPost = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const nextPin = !p.isPinned;
        showToast(nextPin ? 'Pinned to Community Highlights' : 'Unpinned from Community Highlights');
        return { ...p, isPinned: nextPin };
      })
    );
  };

  const toggleLockPost = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const nextLock = !p.isLocked;
        showToast(nextLock ? 'Comments locked on post' : 'Comments unlocked on post');
        return { ...p, isLocked: nextLock };
      })
    );
  };

  const reportPost = (postId: string, reason: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, reportedReason: reason } : p))
    );
    showToast('Report submitted to community moderators');
  };

  const addComment = (postId: string, body: string, parentId: string | null = null) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return null;
    }
    const targetPost = posts.find((p) => p.id === postId);
    if (targetPost?.isLocked) {
      showToast('Comments are locked on this post');
      return null;
    }
    const newComment: Comment = {
      id: `cm-${Date.now()}`,
      postId,
      parentId,
      authorId: currentUser.id,
      authorUsername: currentUser.username,
      body: body.trim(),
      score: 1,
      userVote: 1,
      createdAt: 'Just now',
      createdAtMs: Date.now(),
    };
    setComments((prev) => [...prev, newComment]);
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, commentCount: p.commentCount + 1 } : p))
    );
    showToast('Comment posted');
    return newComment;
  };

  const editComment = (commentId: string, body: string) => {
    setComments((prev) =>
      prev.map((c) => (c.id === commentId ? { ...c, body: body.trim(), isEdited: true } : c))
    );
    showToast('Comment updated');
  };

  const deleteComment = (commentId: string) => {
    const target = comments.find((c) => c.id === commentId);
    setComments((prev) => prev.filter((c) => c.id !== commentId));
    if (target) {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === target.postId ? { ...p, commentCount: Math.max(0, p.commentCount - 1) } : p
        )
      );
    }
    showToast('Comment deleted');
  };

  const moderateRemoveComment = (commentId: string) => {
    setComments((prev) =>
      prev.map((c) =>
        c.id === commentId
          ? {
              ...c,
              isRemovedByMod: true,
              reportedReason: undefined,
              body: '[Removed by community moderator]',
            }
          : c
      )
    );
    showToast('Comment removed by moderator');
  };

  const moderateApproveComment = (commentId: string) => {
    setComments((prev) =>
      prev.map((c) =>
        c.id === commentId
          ? { ...c, isRemovedByMod: false, isApprovedByMod: true, reportedReason: undefined }
          : c
      )
    );
    showToast('Comment approved');
  };

  const reportComment = (commentId: string, reason: string) => {
    setComments((prev) =>
      prev.map((c) => (c.id === commentId ? { ...c, reportedReason: reason } : c))
    );
    showToast('Comment reported to moderators');
  };

  const voteComment = (commentId: string, dir: 1 | -1) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    setComments((prev) =>
      prev.map((c) => {
        if (c.id !== commentId) return c;
        const nextVote: VoteDirection = c.userVote === dir ? 0 : dir;
        const delta = nextVote - c.userVote;
        return { ...c, userVote: nextVote, score: c.score + delta };
      })
    );
  };

  const awardComment = (commentId: string, awardLabel = 'Helpful Award') => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    setComments((prev) =>
      prev.map((c) =>
        c.id === commentId ? { ...c, awardsCount: (c.awardsCount ?? 0) + 1 } : c
      )
    );
    showToast(`Gave "${awardLabel}" to comment!`);
  };

  const recordRecentPost = (postId: string) => {
    setRecentPostIds((prev) => [postId, ...prev.filter((id) => id !== postId)].slice(0, 6));
  };

  const clearRecentPosts = () => {
    setRecentPostIds([]);
    showToast('Recent posts cleared');
  };

  const recordRecentCommunity = (communityName: string) => {
    setRecentCommunities((prev) =>
      [communityName, ...prev.filter((c) => c !== communityName)].slice(0, 5)
    );
  };

  const toggleSavePost = (postId: string) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    const isSaved = savedPostIds.includes(postId);
    setSavedPostIds((prev) =>
      isSaved ? prev.filter((id) => id !== postId) : [postId, ...prev]
    );
    showToast(isSaved ? 'Removed from saved posts' : 'Post saved');
  };

  const toggleSaveComment = (commentId: string) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    const isSaved = savedCommentIds.includes(commentId);
    setSavedCommentIds((prev) =>
      isSaved ? prev.filter((id) => id !== commentId) : [commentId, ...prev]
    );
    showToast(isSaved ? 'Comment unsaved' : 'Comment saved');
  };

  const toggleHidePost = (postId: string) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    const isHidden = hiddenPostIds.includes(postId);
    setHiddenPostIds((prev) =>
      isHidden ? prev.filter((id) => id !== postId) : [postId, ...prev]
    );
    showToast(isHidden ? 'Post unhidden' : 'Post hidden from feed');
  };

  const createCustomFeed = (input: {
    name: string;
    description: string;
    isPrivate: boolean;
    showOnProfile: boolean;
  }) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return null;
    }
    const slug =
      input.name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || `feed-${Date.now()}`;
    const feed: CustomFeed = {
      id: `cf-${Date.now()}`,
      slug,
      name: input.name.trim(),
      description: input.description.trim(),
      creatorUsername: currentUser.username,
      isPrivate: input.isPrivate,
      showOnProfile: input.showOnProfile,
      communityNames: ['general', 'technology'],
      isFavorite: false,
    };
    setCustomFeeds((prev) => [feed, ...prev]);
    showToast(`Created custom feed "${feed.name}"`);
    return feed;
  };

  const deleteCustomFeed = (feedId: string) => {
    setCustomFeeds((prev) => prev.filter((f) => f.id !== feedId));
    showToast('Custom feed deleted');
  };

  const toggleCommunityInCustomFeed = (feedId: string, communityName: string) => {
    setCustomFeeds((prev) =>
      prev.map((f) => {
        if (f.id !== feedId) return f;
        const exists = f.communityNames.includes(communityName);
        const next = exists
          ? f.communityNames.filter((n) => n !== communityName)
          : [...f.communityNames, communityName];
        showToast(
          exists
            ? `Removed p/${communityName} from ${f.name}`
            : `Added p/${communityName} to ${f.name}`
        );
        return { ...f, communityNames: next };
      })
    );
  };

  const toggleFavoriteCustomFeed = (feedId: string) => {
    setCustomFeeds((prev) =>
      prev.map((f) => (f.id === feedId ? { ...f, isFavorite: !f.isFavorite } : f))
    );
  };

  const saveDraft = (draft: Omit<DraftItem, 'id' | 'updatedAt'> & { id?: string }) => {
    const item: DraftItem = {
      id: draft.id || `draft-${Date.now()}`,
      kind: draft.kind,
      communityName: draft.communityName,
      title: draft.title,
      body: draft.body,
      flair: draft.flair,
      postType: draft.postType,
      linkUrl: draft.linkUrl,
      imageUrl: draft.imageUrl,
      updatedAt: 'Saved just now',
    };
    setDrafts((prev) => [item, ...prev.filter((d) => d.id !== item.id)]);
    showToast('Draft saved');
  };

  const deleteDraft = (draftId: string) => {
    setDrafts((prev) => prev.filter((d) => d.id !== draftId));
    showToast('Draft deleted');
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const sendDirectMessage = (toUsername: string, subject: string, body: string) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    const clean = toUsername.trim().replace(/^u\//i, '');
    const msg: DirectMessageItem = {
      id: `dm-${Date.now()}`,
      fromUsername: currentUser.username,
      toUsername: clean,
      subject: subject.trim() || 'Message',
      body: body.trim(),
      timeAgo: 'Just now',
      read: true,
    };
    setDirectMessages((prev) => [msg, ...prev]);
    showToast(`Message sent to u/${clean}`);
  };

  const markDirectMessageRead = (id: string) => {
    setDirectMessages((prev) => prev.map((m) => (m.id === id ? { ...m, read: true } : m)));
  };

  const sendChatMessage = (conversationId: string, text: string) => {
    if (!currentUser || !text.trim()) return;
    setChatConversations((prev) =>
      prev.map((c) => {
        if (c.id !== conversationId) return c;
        const msg = {
          id: `m-${Date.now()}`,
          senderUsername: currentUser.username,
          text: text.trim(),
          timestamp: 'Just now',
        };
        return {
          ...c,
          lastMessage: text.trim(),
          lastTime: 'now',
          unreadCount: 0,
          messages: [...c.messages, msg],
        };
      })
    );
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
