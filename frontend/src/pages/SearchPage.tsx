import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { searchApi, type SearchResults } from '../api';
import { useApp } from '../context/AppContext';
import { PostCard } from '../components/feed/PostCard';
import { ChevronDownIcon, CommunityAvatar } from '../components/icons/PineIcons';

type SearchTab = 'all' | 'posts' | 'communities' | 'media' | 'comments' | 'users';

export const SearchPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const q = (searchParams.get('q') || '').trim();
  const commFilter = searchParams.get('community') || '';
  const authorFilter = searchParams.get('author') || '';

  const { posts, joinedCommunities, toggleJoinCommunity, setLightboxImage, showToast } =
    useApp();

  const [tab, setTab] = useState<SearchTab>('posts');
  const [sortBy, setSortBy] = useState<'relevance' | 'hot' | 'top' | 'new' | 'comments'>('relevance');
  const [timeRange, setTimeRange] = useState<'all' | 'year' | 'month' | 'week' | 'day'>('all');
  const [results, setResults] = useState<SearchResults>({
    posts: [],
    communities: [],
    comments: [],
    users: [],
  });
  const [isSearching, setIsSearching] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setIsSearching(true);
    searchApi
      .search(q, 'all')
      .then((data) => {
        if (!cancelled) {
          setResults(data);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          showToast(err instanceof Error ? err.message : 'Search failed');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsSearching(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [q, showToast]);

  const matchedPosts = useMemo(() => {
    let list = results.posts.filter((p) => {
      if (p.isRemovedByMod) return false;
      if (commFilter && p.communityName.toLowerCase() !== commFilter.toLowerCase()) return false;
      if (authorFilter && p.authorUsername.toLowerCase() !== authorFilter.toLowerCase()) return false;
      return true;
    });

    if (sortBy === 'top') list = [...list].sort((a, b) => b.score - a.score);
    else if (sortBy === 'new') list = [...list].sort((a, b) => b.createdAtMs - a.createdAtMs);
    else if (sortBy === 'comments' || sortBy === 'hot')
      list = [...list].sort((a, b) => b.commentCount - a.commentCount);

    return list;
  }, [results.posts, commFilter, authorFilter, sortBy]);

  const matchedCommunities = results.communities;

  const matchedMediaPosts = useMemo(
    () => matchedPosts.filter((p) => Boolean(p.imageUrl || p.thumbnailUrl)),
    [matchedPosts]
  );

  const matchedComments = useMemo(
    () => results.comments.filter((c) => !c.isRemovedByMod),
    [results.comments]
  );

  const matchedUsers = results.users;

  return (
    <div className="w-full max-w-[732px] mx-auto pt-4 pb-24 md:pb-12">
      <div className="px-4 mb-3">
        <h1 className="font-serif-display text-xl font-bold">
          {q ? `Search results for “${q}”` : 'Search Pine Forums'}
          {commFilter ? ` in p/${commFilter}` : ''}
          {authorFilter ? ` by u/${authorFilter}` : ''}
        </h1>
      </div>

      {/* Search Result Category Tabs */}
      <div
        className="px-4 pb-2.5 border-b flex items-center gap-1.5 overflow-x-auto text-[13px]"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        {(
          [
            { key: 'all' as const, label: 'All' },
            { key: 'posts' as const, label: `Posts (${matchedPosts.length})` },
            { key: 'communities' as const, label: `Communities (${matchedCommunities.length})` },
            { key: 'media' as const, label: `Media (${matchedMediaPosts.length})` },
            { key: 'comments' as const, label: `Comments (${matchedComments.length})` },
            { key: 'users' as const, label: `Users (${matchedUsers.length})` },
          ]
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className="px-3.5 py-1.5 rounded-full font-semibold cursor-pointer shrink-0 transition-colors"
            style={
              tab === item.key
                ? {
                    backgroundColor: 'var(--accent-tint)',
                    color: 'var(--accent-primary)',
                  }
                : { color: 'var(--text-secondary)' }
            }
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Sort & Time Filter Controls */}
      {(tab === 'all' || tab === 'posts' || tab === 'media') && (
        <div
          className="px-4 py-2 border-b flex items-center gap-4 text-[12px]"
          style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
        >
          <div className="inline-flex items-center gap-1.5">
            <span>Sort:</span>
            <select
              aria-label="Sort search results"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="appearance-none bg-transparent pr-4 py-0.5 font-semibold cursor-pointer outline-none capitalize"
              style={{ color: 'var(--text-primary)' }}
            >
              <option value="relevance">Relevance</option>
              <option value="hot">Hot</option>
              <option value="top">Top</option>
              <option value="new">New</option>
              <option value="comments">Comment Count</option>
            </select>
            <ChevronDownIcon size={10} className="pointer-events-none -ml-3" />
          </div>

          <div className="inline-flex items-center gap-1.5">
            <span>Time:</span>
            <select
              aria-label="Time filter"
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value as typeof timeRange)}
              className="appearance-none bg-transparent pr-4 py-0.5 font-semibold cursor-pointer outline-none"
              style={{ color: 'var(--text-primary)' }}
            >
              <option value="all">All Time</option>
              <option value="year">Past Year</option>
              <option value="month">Past Month</option>
              <option value="week">Past Week</option>
              <option value="day">Past 24 Hours</option>
            </select>
            <ChevronDownIcon size={10} className="pointer-events-none -ml-3" />
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {isSearching ? (
        <div className="p-4 space-y-3">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="rounded-2xl border p-4 space-y-2.5 animate-pulse"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <div className="h-3 w-28 rounded" style={{ backgroundColor: 'var(--border-hairline)' }} />
              <div className="h-4 w-3/4 rounded" style={{ backgroundColor: 'var(--border-hairline)' }} />
              <div className="h-3 w-1/2 rounded" style={{ backgroundColor: 'var(--border-hairline)' }} />
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* ALL Tab */}
          {tab === 'all' && (
        <div className="space-y-5 pt-3">
          {matchedCommunities.length > 0 && (
            <section className="px-4">
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="text-[15px] font-bold">Communities</h2>
                <button
                  type="button"
                  onClick={() => setTab('communities')}
                  className="text-[12px] font-semibold hover:underline cursor-pointer"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  See more ›
                </button>
              </div>
              <div className="space-y-2.5">
                {matchedCommunities.slice(0, 2).map((comm) => {
                  const isJoined = joinedCommunities.includes(comm.name);
                  return (
                    <div
                      key={comm.id}
                      className="rounded-2xl border p-3.5 flex items-center justify-between gap-3"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-hairline)',
                      }}
                    >
                      <Link to={`/p/${comm.name}`} className="flex items-center gap-3 min-w-0">
                        <CommunityAvatar community={comm} size="md" />
                        <div className="min-w-0">
                          <div className="text-[13px] font-semibold truncate hover:underline">
                            {comm.displayName}
                          </div>
                          <div className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>
                            {comm.memberCountLabel} • {comm.description}
                          </div>
                        </div>
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleJoinCommunity(comm.name)}
                        className="h-8 px-4 rounded-full text-[11px] font-semibold border shrink-0 cursor-pointer"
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
                  );
                })}
              </div>
            </section>
          )}

          <section>
            <div className="px-4 flex items-center justify-between mb-1">
              <h2 className="text-[15px] font-bold">Posts</h2>
              <button
                type="button"
                onClick={() => setTab('posts')}
                className="text-[12px] font-semibold hover:underline cursor-pointer"
                style={{ color: 'var(--accent-primary)' }}
              >
                See more ›
              </button>
            </div>
            {matchedPosts.length === 0 ? (
              <p className="py-10 text-center text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                No matching posts found.
              </p>
            ) : (
              matchedPosts.map((p) => <PostCard key={p.id} post={p} showFlair />)
            )}
          </section>
        </div>
      )}

      {/* POSTS Tab */}
      {tab === 'posts' && (
        <div>
          {matchedPosts.length === 0 ? (
            <p className="py-12 text-center text-[13px]" style={{ color: 'var(--text-secondary)' }}>
              No matching posts found.
            </p>
          ) : (
            matchedPosts.map((p) => <PostCard key={p.id} post={p} showFlair />)
          )}
        </div>
      )}

      {/* COMMUNITIES Tab */}
      {tab === 'communities' && (
        <div className="p-4 space-y-3">
          {matchedCommunities.length === 0 ? (
            <p className="py-10 text-center text-[13px]" style={{ color: 'var(--text-secondary)' }}>
              No matching communities found.
            </p>
          ) : (
            matchedCommunities.map((comm) => {
              const isJoined = joinedCommunities.includes(comm.name);
              return (
                <div
                  key={comm.id}
                  className="rounded-2xl border p-4 flex items-center justify-between gap-3"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <Link to={`/p/${comm.name}`} className="flex items-center gap-3 min-w-0">
                    <CommunityAvatar community={comm} size="md" />
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold truncate hover:underline">
                        {comm.displayName}
                      </div>
                      <div className="text-[12px] truncate" style={{ color: 'var(--text-secondary)' }}>
                        {comm.memberCountLabel} • {comm.description}
                      </div>
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleJoinCommunity(comm.name)}
                    className="h-8 px-4 rounded-full text-[12px] font-semibold border shrink-0 cursor-pointer"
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
              );
            })
          )}
        </div>
      )}

      {/* MEDIA Tab */}
      {tab === 'media' && (
        <div className="p-4">
          {matchedMediaPosts.length === 0 ? (
            <p className="py-10 text-center text-[13px]" style={{ color: 'var(--text-secondary)' }}>
              No matching media posts found.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {matchedMediaPosts.map((mp) => (
                <div
                  key={mp.id}
                  className="rounded-2xl border overflow-hidden flex flex-col justify-between"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxImage({
                        src: (mp.imageUrl || mp.thumbnailUrl)!,
                        title: mp.title,
                        link: `/p/${mp.communityName}/comments/${mp.id}`,
                      })
                    }
                    className="block w-full h-44 overflow-hidden cursor-zoom-in"
                  >
                    <img
                      src={mp.imageUrl || mp.thumbnailUrl}
                      alt={mp.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform"
                    />
                  </button>
                  <div className="p-3">
                    <div className="text-[10px] mb-0.5" style={{ color: 'var(--text-secondary)' }}>
                      p/{mp.communityName} • u/{mp.authorUsername}
                    </div>
                    <Link
                      to={`/p/${mp.communityName}/comments/${mp.id}`}
                      className="text-[12px] font-bold line-clamp-2 hover:underline"
                    >
                      {mp.title}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* COMMENTS Tab */}
      {tab === 'comments' && (
        <div className="p-4 space-y-3">
          {matchedComments.length === 0 ? (
            <p className="py-10 text-center text-[13px]" style={{ color: 'var(--text-secondary)' }}>
              No matching comments found.
            </p>
          ) : (
            matchedComments.map((c) => {
              const parentPost = posts.find((p) => p.id === c.postId);
              return (
                <Link
                  key={c.id}
                  to={parentPost ? `/p/${parentPost.communityName}/comments/${parentPost.id}` : '/'}
                  className="block rounded-2xl border p-4 hover:opacity-90"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <div className="text-[11px] mb-1" style={{ color: 'var(--text-secondary)' }}>
                    <strong>p/{parentPost?.communityName || 'community'}</strong> •{' '}
                    {parentPost?.title || 'Post'}
                  </div>
                  <div
                    className="pl-3 border-l-2 my-1.5 text-[13px]"
                    style={{ borderColor: 'var(--accent-primary)' }}
                  >
                    <div className="text-[11px] font-semibold mb-0.5">
                      u/{c.authorUsername} • {c.createdAt}
                    </div>
                    <p>{c.body}</p>
                  </div>
                  <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                    {c.score} upvotes
                  </div>
                </Link>
              );
            })
          )}
        </div>
      )}

      {/* PROFILES / USERS Tab */}
      {tab === 'users' && (
        <div className="p-4 space-y-3">
          {matchedUsers.length === 0 ? (
            <p className="py-10 text-center text-[13px]" style={{ color: 'var(--text-secondary)' }}>
              No matching users found.
            </p>
          ) : (
            matchedUsers.map((u) => (
              <Link
                key={u.id}
                to={`/u/${u.username}`}
                className="rounded-2xl border p-4 flex items-center gap-3 hover:opacity-85"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center font-serif-display font-bold"
                  style={{
                    backgroundColor: u.avatarColor || 'var(--avatar-bg)',
                    color: 'var(--avatar-ink)',
                  }}
                >
                  {u.initial}
                </div>
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold">{u.displayName}</div>
                  <div className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                    u/{u.username} • {u.karma.toLocaleString()} karma
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      )}
        </>
      )}
    </div>
  );
};
