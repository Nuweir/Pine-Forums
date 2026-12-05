import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { APPLE_POPOVER_VARIANTS, APPLE_SPRINGS } from '../utils/appleMotion';
import type { ScopeOption, SortOption, ViewMode } from '../types';
import { PostCard } from '../components/feed/PostCard';
import {
  CheckIcon,
  ChevronDownIcon,
  CompactViewIcon,
  CommunityAvatar,
  GlobeIcon,
  LockIcon,
  PlusIcon,
  ViewModeIcon,
} from '../components/icons/PineIcons';

interface FeedPageProps {
  mode: 'home' | 'popular' | 'news' | 'explore' | 'all' | 'custom';
}

const EXPLORE_CATEGORIES = [
  'All',
  'Most Visited',
  'Technology',
  'Q&As & Stories',
  'Games',
  'Animals & Pets',
  'Sciences',
  'News & Politics',
  'Art & Design',
];

export const FeedPage: React.FC<FeedPageProps> = ({ mode }) => {
  const { slug } = useParams<{ slug?: string }>();
  const {
    isBootstrapping,
    posts,
    hasMorePosts,
    isLoadingMorePosts,
    loadMorePosts,
    communities,
    joinedCommunities,
    toggleJoinCommunity,
    hiddenPostIds,
    customFeeds,
    toggleCommunityInCustomFeed,
  } = useApp();

  const [sort, setSort] = useState<SortOption>(mode === 'popular' ? 'top' : 'best');
  const [scope, setScope] = useState<ScopeOption>('everywhere');
  const [viewMode, setViewMode] = useState<ViewMode>('card');
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [homeTab, setHomeTab] = useState<'for-you' | 'following'>('for-you');
  const [exploreCategory, setExploreCategory] = useState('All');
  const [showAllExplore, setShowAllExplore] = useState(false);
  const [newsTopic, setNewsTopic] = useState('All');

  const activeCustomFeed = useMemo(
    () => (mode === 'custom' ? customFeeds.find((f) => f.slug === slug) : undefined),
    [mode, customFeeds, slug]
  );

  const filteredAndSorted = useMemo(() => {
    let list = posts.filter((p) => !hiddenPostIds.includes(p.id));

    if (mode === 'custom' && activeCustomFeed) {
      list = list.filter((p) => activeCustomFeed.communityNames.includes(p.communityName));
    } else if (mode === 'news') {
      list = list.filter(
        (p) =>
          p.postType === 'link' ||
          ['technology', 'news', 'science', 'programming'].includes(p.communityName)
      );
      if (newsTopic !== 'All') {
        list = list.filter(
          (p) =>
            p.communityName.toLowerCase() === newsTopic.toLowerCase() ||
            (p.flair || '').toLowerCase().includes(newsTopic.toLowerCase())
        );
      }
    } else if (mode === 'home' && (scope === 'joined' || homeTab === 'following')) {
      list = list.filter((p) => joinedCommunities.includes(p.communityName));
    }

    if (sort === 'new') {
      list.sort((a, b) => b.createdAtMs - a.createdAtMs);
    } else if (sort === 'top') {
      list.sort((a, b) => b.score - a.score);
    } else if (sort === 'hot') {
      list.sort((a, b) => b.commentCount - a.commentCount);
    } else if (sort === 'rising') {
      list.sort((a, b) => (b.repostCount ?? 0) + b.commentCount - ((a.repostCount ?? 0) + a.commentCount));
    }
    return list;
  }, [posts, hiddenPostIds, mode, activeCustomFeed, newsTopic, scope, homeTab, sort, joinedCommunities]);

  const exploreFilteredCommunities = useMemo(() => {
    if (exploreCategory === 'All') return communities;
    if (exploreCategory === 'Most Visited') {
      return [...communities].sort((a, b) => b.memberCount - a.memberCount);
    }
    return communities.filter(
      (c) => (c.category || '').toLowerCase() === exploreCategory.toLowerCase()
    );
  }, [communities, exploreCategory]);

  const visiblePosts = filteredAndSorted;

  return (
    <div className="w-full max-w-[732px] mx-auto pt-2 md:pt-4 pb-24 md:pb-12">
      {/* Custom Feed Header */}
      {mode === 'custom' && activeCustomFeed && (
        <section
          className="mx-4 mb-4 rounded-2xl border p-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider mb-0.5" style={{ color: 'var(--ai-secondary)' }}>
                Custom Feed • Created by u/{activeCustomFeed.creatorUsername}
              </div>
              <h1 className="font-serif-display text-2xl font-bold">{activeCustomFeed.name}</h1>
              {activeCustomFeed.description && (
                <p className="text-[12px] mt-1" style={{ color: 'var(--text-secondary)' }}>
                  {activeCustomFeed.description}
                </p>
              )}
            </div>
            <span
              className="px-2.5 py-1 rounded-full text-[11px] font-semibold border inline-flex items-center gap-1.5"
              style={{
                backgroundColor: 'var(--bg-pill)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              {activeCustomFeed.isPrivate ? (
                <>
                  <LockIcon size={12} />
                  <span>Private</span>
                </>
              ) : (
                <>
                  <GlobeIcon size={12} />
                  <span>Public</span>
                </>
              )}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
            <span className="text-[11px] font-semibold mr-1" style={{ color: 'var(--text-secondary)' }}>
              Communities ({activeCustomFeed.communityNames.length}):
            </span>
            {communities.map((c) => {
              const inFeed = activeCustomFeed.communityNames.includes(c.name);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggleCommunityInCustomFeed(activeCustomFeed.id, c.name)}
                  className="px-2.5 py-1 rounded-full text-[11px] font-medium border inline-flex items-center gap-1 cursor-pointer"
                  style={
                    inFeed
                      ? {
                          backgroundColor: 'var(--accent-tint)',
                          borderColor: 'var(--accent-primary)',
                          color: 'var(--accent-primary)',
                        }
                      : {
                          backgroundColor: 'var(--bg-pill)',
                          borderColor: 'var(--border-hairline)',
                          color: 'var(--text-secondary)',
                        }
                  }
                >
                  {inFeed ? <CheckIcon size={11} /> : <PlusIcon size={11} />}
                  <span>p/{c.name}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* News Feed Topic Header */}
      {mode === 'news' && (
        <section className="px-4 mb-3">
          <div className="flex items-center justify-between mb-2.5">
            <h1 className="font-serif-display text-2xl font-bold">News</h1>
            <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              Verified links & technology dispatches
            </span>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {['All', 'technology', 'news', 'science', 'programming', 'Hardware'].map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => setNewsTopic(topic)}
                className="px-3 py-1 rounded-full text-[11px] font-semibold border shrink-0 cursor-pointer capitalize"
                style={
                  newsTopic === topic
                    ? {
                        backgroundColor: 'var(--accent-tint)',
                        borderColor: 'var(--accent-primary)',
                        color: 'var(--accent-primary)',
                      }
                    : {
                        backgroundColor: 'var(--bg-pill)',
                        borderColor: 'var(--border-hairline)',
                        color: 'var(--text-secondary)',
                      }
                }
              >
                {topic === 'All' ? 'All News' : topic}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Explore Community Discovery Grid */}
      {mode === 'explore' && (
        <section className="px-4 mb-5">
          <div className="flex items-center justify-between mb-3">
            <h1 className="font-serif-display text-2xl font-bold">Explore Communities</h1>
            <span className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
              {communities.length} communities
            </span>
          </div>

          {/* Horizontal Category Pills (All, Most Visited, Games, Technology, etc.) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-3 mb-3 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
            {EXPLORE_CATEGORIES.map((cat) => {
              const isSel = exploreCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setExploreCategory(cat)}
                  className="px-3.5 py-1.5 rounded-xl text-[12px] font-semibold border shrink-0 cursor-pointer transition-colors"
                  style={
                    isSel
                      ? {
                          backgroundColor: 'var(--accent-tint)',
                          borderColor: 'var(--accent-primary)',
                          color: 'var(--accent-primary)',
                        }
                      : {
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-hairline)',
                          color: 'var(--text-primary)',
                        }
                  }
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <h2 className="text-[15px] font-bold mb-3">
            {exploreCategory === 'All' ? 'Recommended for you' : exploreCategory}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(showAllExplore ? exploreFilteredCommunities : exploreFilteredCommunities.slice(0, 6)).map(
              (comm) => {
                const isJoined = joinedCommunities.includes(comm.name);
                return (
                  <div
                    key={comm.id}
                    className="rounded-2xl border p-3.5 flex flex-col justify-between gap-2.5"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-hairline)',
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <Link to={`/p/${comm.name}`} className="flex items-center gap-2.5 min-w-0">
                        <CommunityAvatar community={comm} size="md" />
                        <div className="min-w-0">
                          <div className="text-[13px] font-semibold truncate hover:underline">
                            {comm.displayName}
                          </div>
                          <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                            {comm.weeklyVisitorsLabel
                              ? `${comm.weeklyVisitorsLabel} weekly visitors`
                              : comm.memberCountLabel}
                          </div>
                        </div>
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleJoinCommunity(comm.name)}
                        className="h-7 px-3 rounded-full text-[11px] font-semibold border shrink-0 cursor-pointer"
                        style={
                          isJoined
                            ? {
                                backgroundColor: 'var(--accent-tint)',
                                borderColor: 'var(--ai-secondary)',
                                color: 'var(--ai-secondary)',
                              }
                            : {
                                backgroundColor: 'var(--accent-primary)',
                                borderColor: 'var(--accent-primary)',
                                color: '#FFFFFF',
                              }
                        }
                      >
                        {isJoined ? 'Joined' : 'Join'}
                      </button>
                    </div>
                    <p className="text-[12px] line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                      {comm.description}
                    </p>
                  </div>
                );
              }
            )}
          </div>

          {exploreFilteredCommunities.length > 6 && (
            <div className="mt-3 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAllExplore((s) => !s)}
                className="h-8 px-5 rounded-full border text-[12px] font-semibold cursor-pointer hover:opacity-85"
                style={{
                  backgroundColor: 'var(--bg-pill)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                {showAllExplore ? 'Show less' : 'Show more'}
              </button>
            </div>
          )}
        </section>
      )}

      {/* Sort, For You / Following & View Controls Bar (38px) */}
      <div
        className="px-[18px] h-[38px] flex items-center justify-between gap-4 border-b text-[12px]"
        style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
      >
        <div className="flex items-center gap-5">
          {/* Sort Selector */}
          <div className="relative inline-flex items-center">
            <select
              aria-label="Sort posts"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              className="appearance-none bg-transparent pr-4 py-1 font-medium cursor-pointer outline-none capitalize"
              style={{ color: 'var(--text-secondary)' }}
            >
              <option value="best">Best</option>
              <option value="hot">Hot</option>
              <option value="new">New</option>
              <option value="top">Top</option>
              <option value="rising">Rising</option>
            </select>
            <ChevronDownIcon size={11} className="pointer-events-none -ml-3" />
          </div>

          {/* Scope Selector */}
          <div className="relative inline-flex items-center">
            <select
              aria-label="Feed scope"
              value={scope}
              onChange={(e) => setScope(e.target.value as ScopeOption)}
              className="appearance-none bg-transparent pr-4 py-1 font-medium cursor-pointer outline-none"
              style={{ color: 'var(--text-secondary)' }}
            >
              <option value="everywhere">Everywhere</option>
              <option value="joined">Joined</option>
            </select>
            <ChevronDownIcon size={11} className="pointer-events-none -ml-3" />
          </div>

          {/* View Mode Dropdown / Toggle */}
          <div className="relative inline-flex items-center">
            <button
              type="button"
              onClick={() => setViewMode((v) => (v === 'card' ? 'compact' : 'card'))}
              onContextMenu={(e) => {
                e.preventDefault();
                setViewMenuOpen((o) => !o);
              }}
              title={`View: ${viewMode === 'card' ? 'Card' : 'Compact'}`}
              className="inline-flex items-center gap-1.5 py-1 px-1.5 rounded-lg hover:opacity-80 cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              {viewMode === 'card' ? <ViewModeIcon size={12} /> : <CompactViewIcon size={12} />}
              <ChevronDownIcon size={10} />
            </button>

            <AnimatePresence>
              {viewMenuOpen && (
                <motion.div
                  key="view-mode-popover"
                  variants={APPLE_POPOVER_VARIANTS}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  style={{ transformOrigin: 'top left', color: 'var(--text-primary)' }}
                  className="aqua-popover absolute left-0 top-8 w-36 rounded-xl py-1.5 z-30"
                >
                  <div className="px-3 py-1 text-[10px] font-bold uppercase" style={{ color: 'var(--text-secondary)' }}>
                    View
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode('card');
                      setViewMenuOpen(false);
                    }}
                    className="w-full px-3 py-1.5 flex items-center gap-2 text-[12px] hover:opacity-80 cursor-pointer"
                    style={{
                      backgroundColor: viewMode === 'card' ? 'var(--accent-tint)' : 'transparent',
                    }}
                  >
                    <ViewModeIcon size={13} />
                    <span>Card</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode('compact');
                      setViewMenuOpen(false);
                    }}
                    className="w-full px-3 py-1.5 flex items-center gap-2 text-[12px] hover:opacity-80 cursor-pointer"
                    style={{
                      backgroundColor: viewMode === 'compact' ? 'var(--accent-tint)' : 'transparent',
                    }}
                  >
                    <CompactViewIcon size={13} />
                    <span>Compact</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Home Feed For You / Following Liquid Glass Segmented Control */}
        {mode === 'home' && (
          <div className="hidden sm:inline-flex aqua-segmented">
            {(
              [
                { key: 'for-you' as const, label: 'For You' },
                { key: 'following' as const, label: 'Following' },
              ]
            ).map((t) => {
              const isActive = homeTab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setHomeTab(t.key)}
                  className="relative aqua-segmented-item px-3 py-1 text-[11px]"
                  style={isActive ? { color: 'var(--aqua-ink)', fontWeight: 600 } : undefined}
                >
                  {isActive && (
                    <motion.span
                      layoutId="home-seg-lens"
                      transition={APPLE_SPRINGS.snappy}
                      style={{ borderRadius: 7.5 }}
                      className="absolute inset-0 liquid-glass-lens pointer-events-none"
                    />
                  )}
                  <span className="relative z-10">{t.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Feed Stream */}
      {isBootstrapping && visiblePosts.length === 0 ? (
        <div className="px-4 py-4 space-y-3">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="rounded-2xl border p-4 space-y-3 animate-pulse"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full" style={{ backgroundColor: 'var(--border-hairline)' }} />
                <div className="h-3 w-32 rounded" style={{ backgroundColor: 'var(--border-hairline)' }} />
              </div>
              <div className="h-4 w-3/4 rounded" style={{ backgroundColor: 'var(--border-hairline)' }} />
              <div className="h-3 w-full rounded" style={{ backgroundColor: 'var(--border-hairline)' }} />
              <div className="h-3 w-2/3 rounded" style={{ backgroundColor: 'var(--border-hairline)' }} />
            </div>
          ))}
        </div>
      ) : visiblePosts.length === 0 ? (
        <div className="px-4 py-12 text-center">
          <p className="font-serif-display text-lg font-bold mb-1">No posts here yet</p>
          <p className="text-[13px] mb-4" style={{ color: 'var(--text-secondary)' }}>
            Try switching the scope to Everywhere or joining more communities.
          </p>
          <Link
            to="/submit"
            className="h-9 px-5 rounded-full text-[12px] font-semibold text-white inline-flex items-center gap-1.5"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <PlusIcon size={13} />
            <span>Create a Post</span>
          </Link>
        </div>
      ) : (
        <div>
          {visiblePosts.map((post) => (
            <PostCard key={post.id} post={post} compact={viewMode === 'compact'} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {hasMorePosts && (
        <div className="px-4 pt-6 flex justify-center">
          <button
            type="button"
            disabled={isLoadingMorePosts}
            onClick={() => void loadMorePosts()}
            className="h-9 px-6 rounded-full border text-[13px] font-semibold hover:opacity-85 cursor-pointer disabled:opacity-60"
            style={{
              backgroundColor: 'var(--bg-pill)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          >
            {isLoadingMorePosts ? 'Loading...' : 'Load more posts'}
          </button>
        </div>
      )}
    </div>
  );
};
