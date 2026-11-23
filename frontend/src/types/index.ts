import type {
  AgentRobotAvatarAction,
  AgentRobotAvatarMotion,
  AgentRobotAvatarWakeOn,
  AvatarAccessory,
} from '@ai-calypse/avatar-studio';

export type ThemeMode = 'light' | 'dark';

export type SortOption = 'best' | 'hot' | 'new' | 'top' | 'rising';

export type CommentSortOption = 'best' | 'top' | 'new' | 'controversial' | 'old' | 'qa';

export type ScopeOption = 'everywhere' | 'joined' | 'popular-global';

export type ViewMode = 'card' | 'compact';

export type VoteDirection = 1 | -1 | 0;

export type PostType = 'text' | 'image' | 'link' | 'video' | 'poll';

export interface PollOption {
  id: string;
  text: string;
  votes: number;
}

export interface AvatarStudioConfig {
  appearance: {
    antenna?: boolean;
    bodyShape?: string;
    shapeSeed?: number;
    body?: string;
    eyes?: string;
    accessoryColor?: string;
    matchEyes?: boolean;
    accessory?: AvatarAccessory;
    eyeSize?: number;
    spacing?: number;
    headRoundness?: number;
  };
  behavior?: {
    antennaFlash?: boolean;
    pointerFollow?: boolean;
    loop?: boolean;
    pressSqueeze?: boolean;
    antennaDrag?: boolean;
    motion?: AgentRobotAvatarMotion;
    wakeOn?: AgentRobotAvatarWakeOn;
    autoSleep?: number;
  };
  action?: AgentRobotAvatarAction;
}

export interface User {
  id: string;
  username: string;
  displayName: string;
  initial: string;
  bio: string;
  karma: number;
  postKarma?: number;
  commentKarma?: number;
  cakeDay: string;
  isOnline: boolean;
  avatarColor?: string;
  avatarAccessory?: AvatarAccessory;
  avatarSvg?: string;
  avatarConfig?: AvatarStudioConfig;
  bannerColor?: string;
  followersCount?: number;
  isFollowed?: boolean;
  goldEarned?: number;
  socialLinks?: { label: string; url: string }[];
}

export interface CommunityRule {
  id: string;
  title: string;
  description: string;
}

export interface Community {
  id: string;
  name: string; // e.g. 'aww', 'MechanicalKeyboards'
  displayName: string; // e.g. 'p/aww'
  description: string;
  memberCount: number;
  memberCountLabel: string;
  onlineCount: number;
  weeklyVisitorsLabel?: string;
  weeklyContributionsLabel?: string;
  createdDate?: string;
  category?: string;
  statusTag?: string;
  iconBg: string;
  bannerBg?: string;
  iconType:
    | 'aww'
    | 'pets'
    | 'cats'
    | 'keyboard'
    | 'tech'
    | 'ask'
    | 'code'
    | 'gaming'
    | 'linux'
    | 'photo'
    | 'science'
    | 'worldnews'
    | 'default';
  flairs: string[];
  creatorId: string;
  moderators?: string[];
  rules: string[];
  detailedRules?: CommunityRule[];
  guideText?: string;
  bookmarks?: { label: string; url: string }[];
  hasNotificationDot?: boolean;
  isFavorite?: boolean;
  isMuted?: boolean;
  notificationLevel?: 'all' | 'frequent' | 'low' | 'off';
}

export interface Comment {
  id: string;
  postId: string;
  parentId: string | null;
  authorId: string;
  authorUsername: string;
  body: string;
  score: number;
  userVote: VoteDirection;
  createdAt: string;
  createdAtMs: number;
  isEdited?: boolean;
  isRemovedByMod?: boolean;
  isApprovedByMod?: boolean;
  reportedReason?: string;
  awardsCount?: number;
}

export interface Post {
  id: string;
  communityName: string;
  authorId: string;
  authorUsername: string;
  postType?: PostType;
  title: string;
  body?: string;
  imageUrl?: string;
  galleryUrls?: string[];
  thumbnailUrl?: string;
  linkUrl?: string;
  linkDomain?: string;
  videoDuration?: string;
  pollOptions?: PollOption[];
  userPollVoteId?: string;
  flair?: string;
  isPinned?: boolean;
  isLocked?: boolean;
  isSpoiler?: boolean;
  isNsfw?: boolean;
  isOc?: boolean;
  isBrandAffiliate?: boolean;
  score: number;
  userVote: VoteDirection;
  commentCount: number;
  repostCount?: number;
  awardsCount?: number;
  createdAt: string;
  createdAtMs: number;
  isEdited?: boolean;
  isRemovedByMod?: boolean;
  isApprovedByMod?: boolean;
  reportedReason?: string;
  crosspostFrom?: {
    postId: string;
    communityName: string;
    authorUsername: string;
    title: string;
  };
  aiSummary: {
    tldr: string;
    keyPoints: string[];
    sentiment: string;
  };
}

export interface NotificationItem {
  id: string;
  type?: 'reply' | 'upvote' | 'mention' | 'mod' | 'achievement' | 'welcome';
  title: string;
  body: string;
  timeAgo: string;
  read: boolean;
  link: string;
}

export interface DirectMessageItem {
  id: string;
  fromUsername: string;
  toUsername: string;
  subject: string;
  body: string;
  timeAgo: string;
  read: boolean;
}

export interface ChatMessage {
  id: string;
  senderUsername: string;
  text: string;
  timestamp: string;
  reactions?: string[];
}

export interface ChatConversation {
  id: string;
  name: string;
  isGroup?: boolean;
  participantUsername: string;
  participantInitial: string;
  isOnline: boolean;
  unreadCount: number;
  lastMessage: string;
  lastTime: string;
  messages: ChatMessage[];
}

export interface CustomFeed {
  id: string;
  slug: string;
  name: string;
  description: string;
  creatorUsername: string;
  isPrivate: boolean;
  showOnProfile: boolean;
  communityNames: string[];
  isFavorite?: boolean;
}

export interface DraftItem {
  id: string;
  kind: 'post' | 'comment';
  communityName: string;
  title: string;
  body: string;
  flair?: string;
  postType?: PostType;
  linkUrl?: string;
  imageUrl?: string;
  updatedAt: string;
}

export interface AchievementItem {
  id: string;
  category: 'getting-started' | 'streak' | 'exploration' | 'community';
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
  progress: number;
  maxProgress: number;
}
