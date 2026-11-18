import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { CommunityAvatar, SearchIcon, StarIcon } from '../components/icons/PineIcons';

export const ManageCommunitiesPage: React.FC = () => {
  const {
    communities,
    joinedCommunities,
    toggleJoinCommunity,
    toggleFavoriteCommunity,
    toggleMuteCommunity,
  } = useApp();

  const [filterText, setFilterText] = useState('');
  const [tab, setTab] = useState<'joined' | 'favorites' | 'muted' | 'all'>('joined');

  const list = communities.filter((c) => {
    const matchesQuery =
      !filterText.trim() ||
      c.name.toLowerCase().includes(filterText.toLowerCase()) ||
      c.description.toLowerCase().includes(filterText.toLowerCase());
    if (!matchesQuery) return false;
    if (tab === 'joined') return joinedCommunities.includes(c.name);
    if (tab === 'favorites') return Boolean(c.isFavorite);
    if (tab === 'muted') return Boolean(c.isMuted);
    return true;
  });

  return (
    <div className="w-full max-w-[732px] mx-auto pt-5 pb-24 md:pb-12 px-4">
      <h1 className="font-serif-display text-2xl font-bold mb-1">Manage Communities</h1>
      <p className="text-[12px] mb-4" style={{ color: 'var(--text-secondary)' }}>
        Filter, favorite, mute, or leave communities you follow on Pine Forums.
      </p>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="relative flex items-center flex-1">
          <SearchIcon size={15} className="absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter communities..."
            className="w-full h-9 pl-9 pr-4 rounded-full border text-[12px] outline-none"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          />
        </div>

        <div className="flex items-center gap-1.5 text-[12px]">
          {(
            [
              { key: 'joined' as const, label: `Joined (${joinedCommunities.length})` },
              { key: 'favorites' as const, label: 'Favorites' },
              { key: 'muted' as const, label: 'Muted' },
              { key: 'all' as const, label: 'All' },
            ]
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className="px-3 py-1.5 rounded-full font-semibold cursor-pointer"
              style={
                tab === t.key
                  ? {
                      backgroundColor: 'var(--accent-tint)',
                      color: 'var(--accent-primary)',
                    }
                  : { color: 'var(--text-secondary)' }
              }
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div
        className="rounded-2xl border divide-y overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        {list.length === 0 ? (
          <p className="py-12 text-center text-[13px]" style={{ color: 'var(--text-secondary)' }}>
            No communities match this filter.
          </p>
        ) : (
          list.map((comm) => {
            const isJoined = joinedCommunities.includes(comm.name);
            return (
              <div
                key={comm.id}
                className="p-4 flex items-center justify-between gap-3"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                <Link to={`/p/${comm.name}`} className="flex items-center gap-3 min-w-0 flex-1">
                  <CommunityAvatar community={comm} size="md" />
                  <div className="min-w-0">
                    <div className="text-[13px] font-bold truncate hover:underline">
                      {comm.displayName}
                    </div>
                    <div className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>
                      {comm.memberCountLabel} • {comm.description}
                    </div>
                  </div>
                </Link>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleFavoriteCommunity(comm.name)}
                    aria-label={`Favorite ${comm.displayName}`}
                    className="w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer"
                    style={{
                      backgroundColor: 'var(--bg-pill)',
                      borderColor: 'var(--border-hairline)',
                      color: comm.isFavorite ? 'var(--ai-secondary)' : 'var(--text-secondary)',
                    }}
                  >
                    <StarIcon size={14} filled={Boolean(comm.isFavorite)} />
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleMuteCommunity(comm.name)}
                    className="h-8 px-3 rounded-full border text-[11px] font-medium cursor-pointer"
                    style={{
                      backgroundColor: 'var(--bg-pill)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {comm.isMuted ? 'Unmute' : 'Mute'}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleJoinCommunity(comm.name)}
                    className="h-8 px-4 rounded-full text-[11px] font-semibold border cursor-pointer"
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
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
