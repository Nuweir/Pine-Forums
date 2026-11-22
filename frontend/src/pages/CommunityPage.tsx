import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import type { SortOption, ViewMode } from '../types';
import { PostCard } from '../components/feed/PostCard';
import {
  BellIcon,
  CheckIcon,
  ChevronDownIcon,
  CompactViewIcon,
  CommunityAvatar,
  OverflowHorizontalIcon,
  PinIcon,
  PlusIcon,
  ShieldModIcon,
  StarIcon,
  ViewModeIcon,
} from '../components/icons/PineIcons';

export const CommunityPage: React.FC = () => {
  const { name } = useParams<{ name: string }>();
  const {
    isBootstrapping,
    communities,
    posts,
    loadCommunityPosts,
    joinedCommunities,
    toggleJoinCommunity,
    toggleFavoriteCommunity,
    toggleMuteCommunity,
    setCommunityNotificationLevel,
    customFeeds,
    toggleCommunityInCustomFeed,
    recordRecentCommunity,
    openCreatePostModal,
    currentUser,
  } = useApp();

  const [sort, setSort] = useState<SortOption>('best');
  const [viewMode, setViewMode] = useState<ViewMode>('card');
  const [selectedFlair, setSelectedFlair] = useState<string | null>(null);
  const [highlightsOpen, setHighlightsOpen] = useState(true);
  const [bellMenuOpen, setBellMenuOpen] = useState(false);
  const [commMenuOpen, setCommMenuOpen] = useState(false);
  const [commPage, setCommPage] = useState(1);
  const [commHasMore, setCommHasMore] = useState(false);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const bellRef = useRef<HTMLDivElement>(null);
  const commMenuRef = useRef<HTMLDivElement>(null);

  const community = communities.find(
    (c) => c.name.toLowerCase() === (name || '').toLowerCase()
  );

  useEffect(() => {
    if (community) {
      recordRecentCommunity(community.name);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [community?.name]);

  useEffect(() => {
    if (!community) return;
    let cancelled = false;
    setLoadingPosts(true);
    setCommPage(1);
    void loadCommunityPosts(community.name, 1, sort).then((hasMore) => {
      if (!cancelled) {
        setCommHasMore(hasMore);
        setLoadingPosts(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [community, sort, loadCommunityPosts]);

  const handleLoadMore = async () => {
    if (!community || loadingMore || !commHasMore) return;
    setLoadingMore(true);
    const nextPage = commPage + 1;
    const hasMore = await loadCommunityPosts(community.name, nextPage, sort);
    setCommPage(nextPage);
    setCommHasMore(hasMore);
    setLoadingMore(false);
  };

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) {
        setBellMenuOpen(false);
      }
      if (commMenuRef.current && !commMenuRef.current.contains(e.target as Node)) {
        setCommMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const communityPosts = useMemo(() => {
    if (!community) return [];
    let list = posts.filter((p) => p.communityName === community.name);
    if (selectedFlair) {
      list = list.filter((p) => p.flair === selectedFlair);
    }
    if (sort === 'new') {
      list.sort((a, b) => b.createdAtMs - a.createdAtMs);
    } else if (sort === 'top') {
      list.sort((a, b) => b.score - a.score);
    } else if (sort === 'hot') {
      list.sort((a, b) => b.commentCount - a.commentCount);
    }
    return list;
  }, [community, posts, selectedFlair, sort]);

  const pinnedPosts = useMemo(
    () => communityPosts.filter((p) => p.isPinned && !p.isRemovedByMod),
    [communityPosts]
  );

  if (isBootstrapping && !community) {
    return (
      <div className="w-full max-w-[732px] mx-auto px-4 pt-4 space-y-4">
        <div
          className="rounded-2xl border h-44 animate-pulse"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
        />
        {[0, 1].map((idx) => (
          <div
            key={idx}
            className="rounded-2xl border p-4 h-28 animate-pulse"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
          />
        ))}
      </div>
    );
  }

  if (!community) {
    return (
      <div className="w-full max-w-[732px] mx-auto px-4 py-16 text-center">
        <h1 className="font-serif-display text-2xl font-bold mb-2">Community not found</h1>
        <p className="text-[13px] mb-4" style={{ color: 'var(--text-secondary)' }}>
          p/{name} does not exist yet.
        </p>
        <Link
          to="/explore"
          className="h-9 px-5 rounded-full text-[12px] font-semibold text-white inline-flex items-center"
          style={{ backgroundColor: 'var(--accent-primary)' }}
        >
          Explore Communities
        </Link>
      </div>
    );
  }

  const isJoined = joinedCommunities.includes(community.name);
  const isModerator =
    currentUser?.id === community.creatorId ||
    community.moderators?.includes(currentUser?.username || '');

  return (
    <div className="w-full max-w-[732px] mx-auto pb-24 md:pb-12">
      {/* Community Banner & Header */}
      <div
        className="mx-4 mt-4 rounded-2xl border overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div
          className="h-20 sm:h-24 w-full"
          style={{
            background: community.bannerBg || community.iconBg,
          }}
        />
        <div className="px-5 pb-5">
          <div className="flex flex-wrap items-end justify-between gap-3 -mt-7 mb-3">
            <div className="flex items-end gap-3">
              <div
                className="rounded-full p-1 shadow-sm"
                style={{ backgroundColor: 'var(--bg-surface)' }}
              >
                <CommunityAvatar community={community} size="xl" />
              </div>
              <div className="pt-7">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-serif-display text-xl md:text-2xl font-bold">
                    {community.displayName}
                  </h1>
                  {community.statusTag && (
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-semibold border"
                      style={{
                        backgroundColor: 'var(--bg-pill)',
                        borderColor: 'var(--border-hairline)',
                        color: 'var(--ai-secondary)',
                      }}
                    >
                      {community.statusTag}
                    </span>
                  )}
                  {isModerator && (
                    <Link
                      to={`/p/${community.name}/mod`}
                      className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1 hover:opacity-85"
                      style={{
                        backgroundColor: 'var(--accent-tint)',
                        color: 'var(--accent-primary)',
                      }}
                    >
                      <ShieldModIcon size={11} />
                      <span>Mod</span>
                    </Link>
                  )}
                </div>
                <p className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                  {community.memberCountLabel} • {community.onlineCount.toLocaleString()} online
                </p>
              </div>
            </div>

            {/* Right Action Buttons (+ Create Post, Join, Notification Bell, Overflow •••) */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openCreatePostModal(community.name)}
                className="h-8 px-3.5 rounded-full border text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:opacity-85"
                style={{
                  backgroundColor: 'var(--bg-pill)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              >
                <PlusIcon size={14} />
                <span>Create Post</span>
              </button>

              <button
                type="button"
                onClick={() => toggleJoinCommunity(community.name)}
                className="h-8 px-4 rounded-full text-[12px] font-semibold border cursor-pointer"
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
                {isJoined ? 'Joined' : '+ Join'}
              </button>

              {/* Notification Frequency Bell */}
              {isJoined && (
                <div className="relative" ref={bellRef}>
                  <button
                    type="button"
                    onClick={() => setBellMenuOpen((o) => !o)}
                    aria-label="Community notifications"
                    title="Community notification frequency"
                    className="w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer hover:opacity-80"
                    style={{
                      backgroundColor: 'var(--bg-pill)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <BellIcon size={14} />
                  </button>

                  {bellMenuOpen && (
                    <div
                      className="absolute right-0 mt-1.5 w-44 rounded-xl border shadow-xl py-1.5 z-30 text-[12px]"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-hairline)',
                      }}
                    >
                      <div
                        className="px-3.5 py-1 text-[10px] font-bold uppercase"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        Notifications
                      </div>
                      {(['all', 'frequent', 'low', 'off'] as const).map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => {
                            setCommunityNotificationLevel(community.name, lvl);
                            setBellMenuOpen(false);
                          }}
                          className="w-full px-3.5 py-1.5 flex items-center justify-between capitalize hover:opacity-80 cursor-pointer"
                        >
                          <span>{lvl}</span>
                          {(community.notificationLevel || 'frequent') === lvl && (
                            <span className="inline-flex items-center" style={{ color: 'var(--accent-primary)' }}>
                              <CheckIcon size={13} />
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Community Overflow Menu (•••) */}
              <div className="relative" ref={commMenuRef}>
                <button
                  type="button"
                  onClick={() => setCommMenuOpen((o) => !o)}
                  aria-label="Community options"
                  className="w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer hover:opacity-80"
                  style={{
                    backgroundColor: 'var(--bg-pill)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <OverflowHorizontalIcon size={15} />
                </button>

                {commMenuOpen && (
                  <div
                    className="absolute right-0 mt-1.5 w-56 rounded-xl border shadow-xl py-1.5 z-30 text-[12px]"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-hairline)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        toggleFavoriteCommunity(community.name);
                        setCommMenuOpen(false);
                      }}
                      className="w-full px-3.5 py-2 flex items-center gap-2.5 text-left hover:opacity-80 cursor-pointer"
                    >
                      <StarIcon size={14} filled={Boolean(community.isFavorite)} />
                      <span>
                        {community.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                      </span>
                    </button>

                    {customFeeds.map((cf) => {
                      const inFeed = cf.communityNames.includes(community.name);
                      return (
                        <button
                          key={cf.id}
                          type="button"
                          onClick={() => {
                            toggleCommunityInCustomFeed(cf.id, community.name);
                            setCommMenuOpen(false);
                          }}
                          className="w-full px-3.5 py-2 flex items-center justify-between text-left hover:opacity-80 cursor-pointer"
                        >
                          <span className="truncate">
                            {inFeed ? `Remove from ${cf.name}` : `Add to ${cf.name}`}
                          </span>
                          {inFeed && (
                            <span className="inline-flex items-center" style={{ color: 'var(--accent-primary)' }}>
                              <CheckIcon size={13} />
                            </span>
                          )}
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => {
                        toggleMuteCommunity(community.name);
                        setCommMenuOpen(false);
                      }}
                      className="w-full px-3.5 py-2 text-left hover:opacity-80 cursor-pointer"
                    >
                      {community.isMuted ? `Unmute p/${community.name}` : `Mute p/${community.name}`}
                    </button>

                    {isModerator && (
                      <Link
                        to={`/p/${community.name}/mod`}
                        onClick={() => setCommMenuOpen(false)}
                        className="flex items-center gap-2 px-3.5 py-2 border-t mt-1 pt-2 font-semibold hover:opacity-80"
                        style={{
                          borderColor: 'var(--border-hairline)',
                          color: 'var(--accent-primary)',
                        }}
                      >
                        <ShieldModIcon size={14} />
                        <span>Mod Tools & Queue</span>
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <p className="text-[13px] leading-relaxed mb-3" style={{ color: 'var(--text-secondary)' }}>
            {community.description}
          </p>

          {/* Flair Filter Pills */}
          {community.flairs.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedFlair(null)}
                className="px-2.5 py-1 rounded-full text-[11px] font-medium border cursor-pointer"
                style={
                  selectedFlair === null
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
                All Flairs
              </button>
              {community.flairs.map((flair) => (
                <button
                  key={flair}
                  type="button"
                  onClick={() => setSelectedFlair((prev) => (prev === flair ? null : flair))}
                  className="px-2.5 py-1 rounded-full text-[11px] font-medium border cursor-pointer"
                  style={
                    selectedFlair === flair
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
                  {flair}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Community Highlights (Pinned Posts Section) */}
      {pinnedPosts.length > 0 && (
        <section className="mx-4 mt-3">
          <button
            type="button"
            onClick={() => setHighlightsOpen((o) => !o)}
            className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider mb-2 cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <PinIcon size={12} />
            <span>Community Highlights</span>
            <ChevronDownIcon size={11} className={highlightsOpen ? 'rotate-180' : ''} />
          </button>

          {highlightsOpen && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-2">
              {pinnedPosts.map((pp) => (
                <Link
                  key={`pin-${pp.id}`}
                  to={`/p/${pp.communityName}/comments/${pp.id}`}
                  className="rounded-xl border p-3 hover:opacity-90 transition-opacity flex flex-col justify-between gap-1.5"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold" style={{ color: 'var(--ai-secondary)' }}>
                    <PinIcon size={11} />
                    <span>{pp.flair || 'Announcement'}</span>
                  </div>
                  <div className="text-[13px] font-bold line-clamp-2">{pp.title}</div>
                  <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                    u/{pp.authorUsername} • {pp.commentCount} comments
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Sort & View Bar */}
      <div
        className="px-4 py-2.5 mt-2 border-b flex items-center justify-between gap-2 text-[12px]"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <div className="flex items-center gap-1.5">
          {(['best', 'hot', 'new', 'top'] as SortOption[]).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setSort(opt)}
              className="px-3 py-1 rounded-full capitalize font-medium cursor-pointer"
              style={
                sort === opt
                  ? {
                      backgroundColor: 'var(--accent-tint)',
                      color: 'var(--accent-primary)',
                    }
                  : { color: 'var(--text-secondary)' }
              }
            >
              {opt}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setViewMode((v) => (v === 'card' ? 'compact' : 'card'))}
          title={`View: ${viewMode === 'card' ? 'Card' : 'Compact'}`}
          className="inline-flex items-center gap-1.5 py-1 px-2 rounded-lg hover:opacity-80 cursor-pointer"
          style={{ color: 'var(--text-secondary)' }}
        >
          {viewMode === 'card' ? <ViewModeIcon size={12} /> : <CompactViewIcon size={12} />}
          <span className="capitalize text-[11px]">{viewMode}</span>
        </button>
      </div>

      {/* Posts */}
      {loadingPosts && communityPosts.length === 0 ? (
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
              <div className="h-3 w-32 rounded" style={{ backgroundColor: 'var(--border-hairline)' }} />
              <div className="h-4 w-3/4 rounded" style={{ backgroundColor: 'var(--border-hairline)' }} />
              <div className="h-3 w-full rounded" style={{ backgroundColor: 'var(--border-hairline)' }} />
            </div>
          ))}
        </div>
      ) : communityPosts.length === 0 ? (
        <div className="px-4 py-12 text-center">
          <p className="font-serif-display text-lg font-bold mb-1">
            No posts in {community.displayName} yet
          </p>
          <p className="text-[13px] mb-4" style={{ color: 'var(--text-secondary)' }}>
            Be the first to start a conversation here.
          </p>
          <button
            type="button"
            onClick={() => openCreatePostModal(community.name)}
            className="h-9 px-5 rounded-full text-[13px] font-semibold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            Create Post
          </button>
        </div>
      ) : (
        <>
          {communityPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              showFlair
              hideJoinButton
              compact={viewMode === 'compact'}
            />
          ))}

          {commHasMore && (
            <div className="px-4 pt-6 flex justify-center">
              <button
                type="button"
                disabled={loadingMore}
                onClick={() => void handleLoadMore()}
                className="h-9 px-6 rounded-full border text-[13px] font-semibold hover:opacity-85 cursor-pointer disabled:opacity-60"
                style={{
                  backgroundColor: 'var(--bg-pill)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              >
                {loadingMore ? 'Loading...' : 'Load more posts'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
