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
  User,
  VoteDirection,
} from '../types';

export const DB_KEY = 'pine_forums_db_v1';

type Dictionary<T> = Record<string, T>;
type Entity = { id: string };
type CollectionName =
  | 'users'
  | 'communities'
  | 'posts'
  | 'comments'
  | 'customFeeds'
  | 'drafts'
  | 'notifications'
  | 'directMessages'
  | 'chats'
  | 'achievements';

export interface PineDb {
  version: 1;
  sessionUserId: string | null;
  collections: {
    users: Dictionary<User>;
    communities: Dictionary<Community>;
    posts: Dictionary<Post>;
    comments: Dictionary<Comment>;
    customFeeds: Dictionary<CustomFeed>;
    drafts: Dictionary<DraftItem>;
    notifications: Dictionary<NotificationItem>;
    directMessages: Dictionary<DirectMessageItem>;
    chats: Dictionary<ChatConversation>;
    achievements: Dictionary<AchievementItem>;
  };
  relations: {
    joinedCommunities: Dictionary<string[]>;
    postVotes: Dictionary<Dictionary<VoteDirection>>;
    commentVotes: Dictionary<Dictionary<VoteDirection>>;
    pollVotes: Dictionary<Dictionary<string>>;
    savedPosts: Dictionary<string[]>;
    savedComments: Dictionary<string[]>;
    hiddenPosts: Dictionary<string[]>;
    recentPostIds: Dictionary<string[]>;
    recentCommunities: Dictionary<string[]>;
    follows: Dictionary<string[]>;
  };
}

export interface Page<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

function collection<T extends Entity>(items: T[]): Dictionary<T> {
  return Object.fromEntries(items.map((item) => [item.id, item]));
}

function seed(): PineDb {
  const demoId = 'u-demo';
  const postVotes: Dictionary<Dictionary<VoteDirection>> = { [demoId]: {} };
  const pollVotes: Dictionary<Dictionary<string>> = { [demoId]: {} };
  for (const post of INITIAL_POSTS) {
    if (post.userVote) postVotes[demoId][post.id] = post.userVote;
    if (post.userPollVoteId) pollVotes[demoId][post.id] = post.userPollVoteId;
  }
  const commentVotes: Dictionary<Dictionary<VoteDirection>> = { [demoId]: {} };
  for (const comment of INITIAL_COMMENTS) {
    if (comment.userVote) commentVotes[demoId][comment.id] = comment.userVote;
  }
  return {
    version: 1,
    sessionUserId: demoId,
    collections: {
      users: collection(INITIAL_USERS),
      communities: collection(INITIAL_COMMUNITIES),
      posts: collection(INITIAL_POSTS),
      comments: collection(INITIAL_COMMENTS),
      customFeeds: collection(INITIAL_CUSTOM_FEEDS),
      drafts: collection(INITIAL_DRAFTS),
      notifications: collection(INITIAL_NOTIFICATIONS),
      directMessages: collection(INITIAL_DIRECT_MESSAGES),
      chats: collection(INITIAL_CHAT_CONVERSATIONS),
      achievements: collection(INITIAL_ACHIEVEMENTS),
    },
    relations: {
      joinedCommunities: { [demoId]: INITIAL_JOINED_COMMUNITIES },
      postVotes,
      commentVotes,
      pollVotes,
      savedPosts: { [demoId]: ['post-1'] },
      savedComments: { [demoId]: [] },
      hiddenPosts: { [demoId]: [] },
      recentPostIds: { [demoId]: ['post-1', 'post-2', 'post-3'] },
      recentCommunities: { [demoId]: ['general', 'technology', 'design'] },
      follows: { [demoId]: [] },
    },
  };
}

function clone<T>(value: T): T {
  return structuredClone(value);
}

function read(): PineDb {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw) as PineDb;
  } catch {
    // A malformed local value is replaced by a known-good seed below.
  }
  const value = seed();
  localStorage.setItem(DB_KEY, JSON.stringify(value));
  return value;
}

function write(value: PineDb): void {
  localStorage.setItem(DB_KEY, JSON.stringify(value));
}

function mutate<T>(operation: (db: PineDb) => T): T {
  const value = read();
  const result = operation(value);
  write(value);
  return clone(result);
}

function values<T>(items: Dictionary<T>): T[] {
  return Object.values(items);
}

function id(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function ago(ms: number): string {
  const seconds = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min. ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hr. ago`;
  return `${Math.floor(seconds / 86400)} d. ago`;
}

function userOrThrow(db: PineDb): User {
  const user = db.sessionUserId ? db.collections.users[db.sessionUserId] : undefined;
  if (!user) throw new Error('Authentication required');
  return user;
}

function relation<T>(map: Dictionary<T>, userId: string, fallback: T): T {
  if (!(userId in map)) map[userId] = clone(fallback);
  return map[userId];
}

function withPostVote(db: PineDb, post: Post, userId?: string | null): Post {
  const vote = userId ? db.relations.postVotes[userId]?.[post.id] ?? 0 : 0;
  const pollVote = userId ? db.relations.pollVotes[userId]?.[post.id] : undefined;
  return { ...post, userVote: vote, userPollVoteId: pollVote };
}

function withCommentVote(db: PineDb, comment: Comment, userId?: string | null): Comment {
  return { ...comment, userVote: userId ? db.relations.commentVotes[userId]?.[comment.id] ?? 0 : 0 };
}

function paginate<T>(items: T[], page = 1, limit = 25): Page<T> {
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(100, Math.max(1, limit));
  const start = (safePage - 1) * safeLimit;
  return {
    items: items.slice(start, start + safeLimit),
    page: safePage,
    limit: safeLimit,
    total: items.length,
    hasMore: start + safeLimit < items.length,
  };
}

function postRank(post: Post, sort: string): number {
  const ageHours = Math.max(1, (Date.now() - post.createdAtMs) / 3_600_000);
  const score = post.score + post.commentCount * 0.35 + (post.awardsCount ?? 0) * 2;
  if (sort === 'new') return post.createdAtMs;
  if (sort === 'top') return score;
  if (sort === 'rising') return (score + 2) / Math.pow(ageHours + 2, 0.75);
  if (sort === 'hot') return Math.log10(Math.max(1, Math.abs(score))) + (post.createdAtMs / 45_000_000);
  return (score + 3) / Math.pow(ageHours + 2, 1.15);
}

function sortPosts(posts: Post[], sort = 'best'): Post[] {
  return [...posts].sort((a, b) => postRank(b, sort) - postRank(a, sort));
}

function materializePost(db: PineDb, post: Post): Post {
  return withPostVote(db, post, db.sessionUserId);
}

function createSummary(post: Pick<Post, 'title' | 'body' | 'communityName' | 'authorUsername'>): Post['aiSummary'] {
  const excerpt = post.body?.replace(/\s+/g, ' ').trim().slice(0, 180);
  return {
    tldr: excerpt || `A new discussion in p/${post.communityName}: ${post.title}`,
    keyPoints: [
      `Shared by u/${post.authorUsername} in p/${post.communityName}.`,
      excerpt ? 'The summary is generated from the submitted post text.' : 'The community can now add context in comments.',
    ],
    sentiment: /\b(help|question|how)\b/i.test(post.title) ? 'Curious and constructive' : 'Fresh discussion',
  };
}

export const db = {
  reset(): PineDb {
    const value = seed();
    write(value);
    return clone(value);
  },

  snapshot(): PineDb {
    return clone(read());
  },

  auth: {
    me(): User | null {
      const value = read();
      return value.sessionUserId ? clone(value.collections.users[value.sessionUserId] ?? null) : null;
    },
    login(username: string): User {
      return mutate((value) => {
        const clean = username.trim().replace(/^u\//i, '').toLowerCase();
        const user = values(value.collections.users).find((item) => item.username.toLowerCase() === clean);
        if (!user) throw new Error('User not found');
        value.sessionUserId = user.id;
        return user;
      });
    },
    register(username: string, displayName?: string): User {
      return mutate((value) => {
        const clean = username.trim().replace(/^u\//i, '').replace(/\s+/g, '_');
        if (clean.length < 3) throw new Error('Username must be at least 3 characters');
        if (values(value.collections.users).some((item) => item.username.toLowerCase() === clean.toLowerCase())) {
          throw new Error('Username is already taken');
        }
        const user: User = {
          id: id('u'), username: clean, displayName: displayName?.trim() || clean,
          initial: (displayName?.trim() || clean)[0].toUpperCase(), bio: 'New member of Pine Forums.',
          karma: 1, postKarma: 1, commentKarma: 0, cakeDay: new Date().toLocaleDateString(),
          isOnline: true, avatarColor: '#F59E0B', bannerColor: '#C2410C', followersCount: 0, goldEarned: 0,
        };
        value.collections.users[user.id] = user;
        value.sessionUserId = user.id;
        return user;
      });
    },
    logout(): null {
      return mutate((value) => { value.sessionUserId = null; return null; });
    },
  },

  users: {
    list(): User[] { return clone(values(read().collections.users)); },
    get(usernameOrId: string): User | undefined {
      const value = read();
      const result = value.collections.users[usernameOrId] ?? values(value.collections.users).find((user) => user.username.toLowerCase() === usernameOrId.replace(/^u\//i, '').toLowerCase());
      return result ? clone(result) : undefined;
    },
    update(updates: Partial<User>): User {
      return mutate((value) => {
        const current = userOrThrow(value);
        const next = { ...current, ...updates, id: current.id, username: current.username };
        next.initial = (next.displayName || next.username)[0].toUpperCase();
        value.collections.users[next.id] = next;
        return next;
      });
    },
    toggleFollow(username: string): User {
      return mutate((value) => {
        const current = userOrThrow(value);
        const target = values(value.collections.users).find((user) => user.username.toLowerCase() === username.replace(/^u\//i, '').toLowerCase());
        if (!target) throw new Error('User not found');
        const followed = relation(value.relations.follows, current.id, []);
        const index = followed.indexOf(target.id);
        if (index >= 0) followed.splice(index, 1); else followed.push(target.id);
        target.followersCount = Math.max(0, (target.followersCount ?? 0) + (index >= 0 ? -1 : 1));
        value.collections.users[target.id] = target;
        return { ...target, isFollowed: index < 0 };
      });
    },
  },

  communities: {
    list(): Community[] { return clone(values(read().collections.communities)); },
    get(name: string): Community | undefined { return clone(values(read().collections.communities).find((item) => item.name.toLowerCase() === name.toLowerCase())!); },
    create(input: Pick<Community, 'name' | 'description' | 'flairs'> & Partial<Community>): Community {
      return mutate((value) => {
        const current = userOrThrow(value);
        const name = input.name.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
        if (!name || values(value.collections.communities).some((item) => item.name === name)) throw new Error('Community name is unavailable');
        const community: Community = {
          ...input,
          id: id('c'), name, displayName: `p/${name}`, description: input.description.trim(), memberCount: 1,
          memberCountLabel: '1 member', onlineCount: 1, iconBg: '#D97706', iconType: 'default', flairs: input.flairs ?? [],
          creatorId: current.id, moderators: [current.username], rules: ['Be respectful and stay on topic.'],
        };
        value.collections.communities[community.id] = community;
        relation(value.relations.joinedCommunities, current.id, []).push(name);
        return community;
      });
    },
    update(name: string, updates: Partial<Community>): Community {
      return mutate((value) => {
        const community = values(value.collections.communities).find((item) => item.name === name);
        if (!community) throw new Error('Community not found');
        const current = userOrThrow(value);
        if (community.creatorId !== current.id && !community.moderators?.includes(current.username)) throw new Error('Moderator permission required');
        const next = { ...community, ...updates, id: community.id, name: community.name };
        value.collections.communities[next.id] = next;
        return next;
      });
    },
    toggleJoin(name: string): { joined: boolean; community: Community } {
      return mutate((value) => {
        const current = userOrThrow(value);
        const community = values(value.collections.communities).find((item) => item.name === name);
        if (!community) throw new Error('Community not found');
        const joined = relation(value.relations.joinedCommunities, current.id, []);
        const index = joined.indexOf(name);
        const isJoining = index < 0;
        if (isJoining) joined.push(name); else joined.splice(index, 1);
        community.memberCount = Math.max(0, community.memberCount + (isJoining ? 1 : -1));
        community.memberCountLabel = `${community.memberCount.toLocaleString()} members`;
        value.collections.communities[community.id] = community;
        return { joined: isJoining, community };
      });
    },
    joined(): string[] { const value = read(); return clone(value.sessionUserId ? value.relations.joinedCommunities[value.sessionUserId] ?? [] : []); },
  },

  posts: {
    list(query: { community?: string; sort?: string; page?: number; limit?: number; author?: string; feed?: string } = {}): Page<Post> {
      const value = read();
      let list = values(value.collections.posts).filter((post) => !post.isRemovedByMod);
      if (query.community) list = list.filter((post) => post.communityName.toLowerCase() === query.community!.toLowerCase());
      if (query.author) list = list.filter((post) => post.authorUsername.toLowerCase() === query.author!.replace(/^u\//i, '').toLowerCase());
      if (query.feed) {
        const feed = values(value.collections.customFeeds).find((item) => item.id === query.feed || item.slug === query.feed);
        if (feed) list = list.filter((post) => feed.communityNames.includes(post.communityName));
      }
      const page = paginate(sortPosts(list, query.sort), query.page, query.limit);
      return { ...page, items: page.items.map((post) => materializePost(value, post)) };
    },
    get(postId: string): Post | undefined { const value = read(); const post = value.collections.posts[postId]; return post ? clone(materializePost(value, post)) : undefined; },
    create(input: Partial<Post> & Pick<Post, 'communityName' | 'title'>): Post {
      return mutate((value) => {
        const current = userOrThrow(value);
        if (!values(value.collections.communities).some((community) => community.name === input.communityName)) throw new Error('Community not found');
        const postId = id('post');
        const pollOptions: PollOption[] | undefined = input.postType === 'poll'
          ? (input.pollOptions ?? []).map((option, index) => ({ ...option, id: option.id || `poll-${postId}-${index}`, votes: option.votes ?? 0 }))
          : undefined;
        const post: Post = {
          id: postId, communityName: input.communityName, authorId: current.id, authorUsername: current.username,
          postType: input.postType ?? (input.imageUrl ? 'image' : input.linkUrl ? 'link' : 'text'), title: input.title.trim(),
          body: input.body?.trim(), imageUrl: input.imageUrl, galleryUrls: input.galleryUrls, thumbnailUrl: input.thumbnailUrl,
          linkUrl: input.linkUrl, linkDomain: input.linkUrl ? (() => { try { return new URL(input.linkUrl!).hostname.replace(/^www\./, ''); } catch { return undefined; } })() : undefined,
          videoDuration: input.videoDuration, pollOptions, flair: input.flair, isSpoiler: input.isSpoiler, isNsfw: input.isNsfw,
          isOc: input.isOc, isBrandAffiliate: input.isBrandAffiliate, score: 1, userVote: 1, commentCount: 0,
          repostCount: 0, awardsCount: 0, createdAt: 'Just now', createdAtMs: Date.now(), aiSummary: createSummary({ ...input, authorUsername: current.username }),
        };
        value.collections.posts[postId] = post;
        relation(value.relations.postVotes, current.id, {})[postId] = 1;
        relation(value.relations.recentPostIds, current.id, []).unshift(postId);
        return materializePost(value, post);
      });
    },
    update(postId: string, updates: Partial<Post>): Post {
      return mutate((value) => {
        const post = value.collections.posts[postId]; const current = userOrThrow(value);
        if (!post) throw new Error('Post not found');
        if (post.authorId !== current.id) throw new Error('Only the author can edit this post');
        const next = { ...post, ...updates, id: post.id, authorId: post.authorId, authorUsername: post.authorUsername, isEdited: true };
        if (updates.title || updates.body) next.aiSummary = createSummary(next);
        value.collections.posts[postId] = next;
        return materializePost(value, next);
      });
    },
    remove(postId: string): null { return mutate((value) => { const post = value.collections.posts[postId]; const current = userOrThrow(value); if (!post || post.authorId !== current.id) throw new Error('Post not found or not owned'); delete value.collections.posts[postId]; for (const [commentId, comment] of Object.entries(value.collections.comments)) if (comment.postId === postId) delete value.collections.comments[commentId]; return null; }); },
    vote(postId: string, direction: 1 | -1): Post {
      return mutate((value) => {
        const current = userOrThrow(value); const post = value.collections.posts[postId];
        if (!post) throw new Error('Post not found');
        const votes = relation(value.relations.postVotes, current.id, {}); const previous = votes[postId] ?? 0;
        const next: VoteDirection = previous === direction ? 0 : direction;
        if (next) votes[postId] = next; else delete votes[postId];
        post.score += next - previous;
        return materializePost(value, post);
      });
    },
    votePoll(postId: string, optionId: string): Post {
      return mutate((value) => {
        const current = userOrThrow(value); const post = value.collections.posts[postId];
        if (!post?.pollOptions) throw new Error('Poll not found');
        if (!post.pollOptions.some((option) => option.id === optionId)) throw new Error('Poll option not found');
        const votes = relation(value.relations.pollVotes, current.id, {}); const previous = votes[postId];
        if (previous === optionId) return materializePost(value, post);
        post.pollOptions = post.pollOptions.map((option) => ({ ...option, votes: Math.max(0, option.votes + (option.id === optionId ? 1 : option.id === previous ? -1 : 0)) }));
        votes[postId] = optionId;
        return materializePost(value, post);
      });
    },
    award(postId: string): Post { return mutate((value) => { userOrThrow(value); const post = value.collections.posts[postId]; if (!post) throw new Error('Post not found'); post.awardsCount = (post.awardsCount ?? 0) + 1; return materializePost(value, post); }); },
    crosspost(postId: string, communityName: string, title?: string): Post {
      return mutate((value) => {
        const source = value.collections.posts[postId]; const current = userOrThrow(value);
        if (!source) throw new Error('Post not found');
        const copy: Post = { ...source, id: id('post'), communityName, authorId: current.id, authorUsername: current.username, title: title?.trim() || source.title, score: 1, userVote: 1, commentCount: 0, repostCount: 0, awardsCount: 0, isPinned: false, createdAt: 'Just now', createdAtMs: Date.now(), crosspostFrom: { postId: source.id, communityName: source.communityName, authorUsername: source.authorUsername, title: source.title } };
        value.collections.posts[copy.id] = copy; source.repostCount = (source.repostCount ?? 0) + 1; relation(value.relations.postVotes, current.id, {})[copy.id] = 1;
        return materializePost(value, copy);
      });
    },
    moderate(postId: string, action: 'approve' | 'remove' | 'pin' | 'lock', reason?: string): Post {
      return mutate((value) => { const post = value.collections.posts[postId]; const current = userOrThrow(value); if (!post) throw new Error('Post not found'); const community = values(value.collections.communities).find((item) => item.name === post.communityName); if (!community?.moderators?.includes(current.username) && community?.creatorId !== current.id) throw new Error('Moderator permission required'); if (action === 'approve') { post.isApprovedByMod = true; post.isRemovedByMod = false; } if (action === 'remove') { post.isRemovedByMod = true; post.reportedReason = reason; } if (action === 'pin') post.isPinned = !post.isPinned; if (action === 'lock') post.isLocked = !post.isLocked; return materializePost(value, post); });
    },
    summary(postId: string): Post['aiSummary'] { const post = this.get(postId); if (!post) throw new Error('Post not found'); return post.aiSummary; },
  },

  comments: {
    list(postId: string): Comment[] { const value = read(); return values(value.collections.comments).filter((comment) => comment.postId === postId).sort((a, b) => a.createdAtMs - b.createdAtMs).map((comment) => withCommentVote(value, comment, value.sessionUserId)); },
    create(postId: string, body: string, parentId: string | null = null): Comment {
      return mutate((value) => { const current = userOrThrow(value); const post = value.collections.posts[postId]; if (!post) throw new Error('Post not found'); if (post.isLocked) throw new Error('Comments are locked'); if (parentId && !value.collections.comments[parentId]) throw new Error('Parent comment not found'); const comment: Comment = { id: id('cm'), postId, parentId, authorId: current.id, authorUsername: current.username, body: body.trim(), score: 1, userVote: 1, createdAt: 'Just now', createdAtMs: Date.now() }; value.collections.comments[comment.id] = comment; post.commentCount += 1; relation(value.relations.commentVotes, current.id, {})[comment.id] = 1; return withCommentVote(value, comment, current.id); });
    },
    update(commentId: string, body: string): Comment { return mutate((value) => { const current = userOrThrow(value); const comment = value.collections.comments[commentId]; if (!comment || comment.authorId !== current.id) throw new Error('Comment not found or not owned'); comment.body = body.trim(); comment.isEdited = true; return withCommentVote(value, comment, current.id); }); },
    remove(commentId: string): null { return mutate((value) => { const current = userOrThrow(value); const comment = value.collections.comments[commentId]; if (!comment || comment.authorId !== current.id) throw new Error('Comment not found or not owned'); delete value.collections.comments[commentId]; const post = value.collections.posts[comment.postId]; if (post) post.commentCount = Math.max(0, post.commentCount - 1); return null; }); },
    vote(commentId: string, direction: 1 | -1): Comment { return mutate((value) => { const current = userOrThrow(value); const comment = value.collections.comments[commentId]; if (!comment) throw new Error('Comment not found'); const votes = relation(value.relations.commentVotes, current.id, {}); const previous = votes[commentId] ?? 0; const next: VoteDirection = previous === direction ? 0 : direction; if (next) votes[commentId] = next; else delete votes[commentId]; comment.score += next - previous; return withCommentVote(value, comment, current.id); }); },
    award(commentId: string): Comment { return mutate((value) => { userOrThrow(value); const comment = value.collections.comments[commentId]; if (!comment) throw new Error('Comment not found'); comment.awardsCount = (comment.awardsCount ?? 0) + 1; return withCommentVote(value, comment, value.sessionUserId); }); },
    moderate(commentId: string, action: 'approve' | 'remove', reason?: string): Comment { return mutate((value) => { const comment = value.collections.comments[commentId]; const current = userOrThrow(value); if (!comment) throw new Error('Comment not found'); const post = value.collections.posts[comment.postId]; const community = post && values(value.collections.communities).find((item) => item.name === post.communityName); if (!community?.moderators?.includes(current.username) && community?.creatorId !== current.id) throw new Error('Moderator permission required'); if (action === 'remove') { comment.isRemovedByMod = true; comment.body = '[Removed by community moderator]'; comment.reportedReason = reason; } else { comment.isRemovedByMod = false; comment.isApprovedByMod = true; } return withCommentVote(value, comment, current.id); }); },
  },

  search(query: string, type = 'all'): { posts: Post[]; communities: Community[]; comments: Comment[]; users: User[] } {
    const value = read(); const needle = query.trim().toLowerCase(); const contains = (text: string | undefined) => !needle || text?.toLowerCase().includes(needle) === true;
    return {
      posts: (type === 'all' || type === 'posts' || type === 'media' ? values(value.collections.posts).filter((post) => (contains(post.title) || contains(post.body)) && (type !== 'media' || Boolean(post.imageUrl || post.galleryUrls?.length))).map((post) => materializePost(value, post)) : []),
      communities: type === 'all' || type === 'communities' ? values(value.collections.communities).filter((community) => contains(community.name) || contains(community.description)) : [],
      comments: type === 'all' || type === 'comments' ? values(value.collections.comments).filter((comment) => contains(comment.body)).map((comment) => withCommentVote(value, comment, value.sessionUserId)) : [],
      users: type === 'all' || type === 'users' ? values(value.collections.users).filter((user) => contains(user.username) || contains(user.displayName) || contains(user.bio)) : [],
    };
  },

  workspace: {
    list(name: CollectionName): unknown[] { return clone(values(read().collections[name] as Dictionary<unknown>)); },
    upsert(name: 'customFeeds' | 'drafts', input: Record<string, unknown>): unknown {
      return mutate((value) => { const current = userOrThrow(value); if (name === 'customFeeds') { const existing = input.id ? value.collections.customFeeds[String(input.id)] : undefined; const feed: CustomFeed = { id: existing?.id ?? id('cf'), slug: String(input.slug ?? input.name ?? id('feed')).toLowerCase().replace(/[^a-z0-9]+/g, '-'), name: String(input.name ?? existing?.name ?? 'Untitled feed'), description: String(input.description ?? existing?.description ?? ''), creatorUsername: current.username, isPrivate: Boolean(input.isPrivate ?? existing?.isPrivate), showOnProfile: Boolean(input.showOnProfile ?? existing?.showOnProfile), communityNames: Array.isArray(input.communityNames) ? input.communityNames.map(String) : existing?.communityNames ?? [], isFavorite: Boolean(input.isFavorite ?? existing?.isFavorite) }; value.collections.customFeeds[feed.id] = feed; return feed; } const existing = input.id ? value.collections.drafts[String(input.id)] : undefined; const draft: DraftItem = { id: existing?.id ?? id('draft'), kind: input.kind === 'comment' ? 'comment' : 'post', communityName: String(input.communityName ?? existing?.communityName ?? 'general'), title: String(input.title ?? existing?.title ?? ''), body: String(input.body ?? existing?.body ?? ''), flair: input.flair ? String(input.flair) : existing?.flair, postType: input.postType as PostType | undefined ?? existing?.postType, linkUrl: input.linkUrl ? String(input.linkUrl) : existing?.linkUrl, imageUrl: input.imageUrl ? String(input.imageUrl) : existing?.imageUrl, updatedAt: 'Saved just now' }; value.collections.drafts[draft.id] = draft; return draft; });
    },
    delete(name: 'customFeeds' | 'drafts', itemId: string): null { return mutate((value) => { userOrThrow(value); delete (value.collections[name] as Dictionary<unknown>)[itemId]; return null; }); },
    notifications(markReadId?: string): NotificationItem[] { return mutate((value) => { userOrThrow(value); for (const notification of values(value.collections.notifications)) if (!markReadId || notification.id === markReadId) notification.read = true; return values(value.collections.notifications); }); },
    sendDirectMessage(toUsername: string, subject: string, body: string): DirectMessageItem { return mutate((value) => { const current = userOrThrow(value); const item: DirectMessageItem = { id: id('dm'), fromUsername: current.username, toUsername: toUsername.replace(/^u\//i, ''), subject: subject || 'Message', body, timeAgo: 'Just now', read: true }; value.collections.directMessages[item.id] = item; return item; }); },
    chat(conversationId: string, text: string): ChatConversation { return mutate((value) => { const current = userOrThrow(value); const chat = value.collections.chats[conversationId]; if (!chat) throw new Error('Chat not found'); chat.messages.push({ id: id('msg'), senderUsername: current.username, text: text.trim(), timestamp: 'Just now' }); chat.lastMessage = text.trim(); chat.lastTime = 'now'; chat.unreadCount = 0; return chat; }); },
    toggleList(name: 'savedPosts' | 'savedComments' | 'hiddenPosts' | 'recentPostIds' | 'recentCommunities', itemId: string): string[] { return mutate((value) => { const current = userOrThrow(value); const list = relation(value.relations[name], current.id, []); const index = list.indexOf(itemId); if (name.startsWith('recent')) { if (index >= 0) list.splice(index, 1); list.unshift(itemId); list.splice(6); } else if (index >= 0) list.splice(index, 1); else list.unshift(itemId); return list; }); },
  },
};

export function toPage<T>(items: T[], page?: number, limit?: number): Page<T> {
  return paginate(items, page, limit);
}

export function refreshTimeLabels(): void {
  mutate((value) => { for (const post of values(value.collections.posts)) post.createdAt = ago(post.createdAtMs); for (const comment of values(value.collections.comments)) comment.createdAt = ago(comment.createdAtMs); return null; });
}
