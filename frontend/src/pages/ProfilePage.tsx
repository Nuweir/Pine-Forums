import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import type { SortOption } from '../types';
import { PostCard } from '../components/feed/PostCard';
import { CameraIcon, ChatIcon, CommunityAvatar, EyeIcon, PlusIcon, UserSearchIcon } from '../components/icons/PineIcons';

type ProfileTab =
  | 'overview'
  | 'posts'
  | 'comments'
  | 'saved'
  | 'history'
  | 'hidden'
  | 'upvoted'
  | 'downvoted'
  | 'communities';

export const ProfilePage: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const {
    users,
    currentUser,
    posts,
    comments,
    communities,
    joinedCommunities,
    savedPostIds,
    recentPostIds,
    hiddenPostIds,
    toggleHidePost,
    updateProfile,
    toggleFollowUser,
    startChatWithUser,
    openCreatePostModal,
    setStyleAvatarModalOpen,
  } = useApp();

  const [tab, setTab] = useState<ProfileTab>('posts');
  const [sort, setSort] = useState<SortOption>('new');
  const [editing, setEditing] = useState(false);

  const profileUser = users.find(
    (u) => u.username.toLowerCase() === (username || '').toLowerCase()
  );

  const [displayName, setDisplayName] = useState(profileUser?.displayName || '');
  const [bio, setBio] = useState(profileUser?.bio || '');

  // Empty profile state when user does not exist
  if (!profileUser) {
    return (
      <div className="w-full max-w-[732px] mx-auto px-4 py-20 text-center">
        <div
          className="w-14 h-14 rounded-full mx-auto mb-4 flex items-center justify-center border"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
            color: 'var(--accent-primary)',
          }}
        >
          <UserSearchIcon size={24} />
        </div>
        <h1 className="font-serif-display text-2xl font-bold mb-2">
          Sorry, nobody on Pine Forums goes by that name.
        </h1>
        <p className="text-[13px] mb-5" style={{ color: 'var(--text-secondary)' }}>
          u/{username} does not exist or may have been removed.
        </p>
        <Link
          to="/explore"
          className="h-9 px-6 rounded-full text-[12px] font-semibold text-white inline-flex items-center"
          style={{ backgroundColor: 'var(--accent-primary)' }}
        >
          Explore Pine Communities
        </Link>
      </div>
    );
  }

  const isOwnProfile = currentUser?.id === profileUser.id;
  const userPosts = posts
    .filter((p) => p.authorId === profileUser.id && !p.isRemovedByMod)
    .sort((a, b) => (sort === 'top' ? b.score - a.score : b.createdAtMs - a.createdAtMs));
  const userComments = comments.filter((c) => c.authorId === profileUser.id && !c.isRemovedByMod);
  const savedPosts = posts.filter((p) => savedPostIds.includes(p.id) && !p.isRemovedByMod);
  const historyPosts = recentPostIds
    .map((id) => posts.find((p) => p.id === id && !p.isRemovedByMod))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  const hiddenPosts = posts.filter((p) => hiddenPostIds.includes(p.id));
  const upvotedPosts = posts.filter((p) => p.userVote === 1 && !p.isRemovedByMod);
  const downvotedPosts = posts.filter((p) => p.userVote === -1 && !p.isRemovedByMod);
  const userCommunities = communities.filter((c) => joinedCommunities.includes(c.name));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(displayName, bio);
    setEditing(false);
  };

  const tabs: { key: ProfileTab; label: string }[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'posts', label: `Posts (${userPosts.length})` },
    { key: 'comments', label: `Comments (${userComments.length})` },
    ...(isOwnProfile
      ? [
          { key: 'saved' as const, label: `Saved (${savedPosts.length})` },
          { key: 'history' as const, label: `History (${historyPosts.length})` },
          { key: 'hidden' as const, label: `Hidden (${hiddenPosts.length})` },
          { key: 'upvoted' as const, label: `Upvoted (${upvotedPosts.length})` },
          { key: 'downvoted' as const, label: `Downvoted (${downvotedPosts.length})` },
          { key: 'communities' as const, label: `Communities (${userCommunities.length})` },
        ]
      : []),
  ];

  return (
    <div className="w-full max-w-[732px] mx-auto pt-4 pb-24 md:pb-12">
      {/* Profile Card */}
      <section
        className="mx-4 rounded-2xl border p-5 mb-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center font-serif-display text-2xl font-bold"
                style={{
                  backgroundColor: profileUser.avatarColor || 'var(--avatar-bg)',
                  color: 'var(--avatar-ink)',
                }}
              >
                {profileUser.initial}
              </div>
              {isOwnProfile ? (
                <button
                  type="button"
                  onClick={() => setStyleAvatarModalOpen(true)}
                  aria-label="Edit profile avatar"
                  title="Edit profile avatar"
                  className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full border flex items-center justify-center shadow cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <CameraIcon size={12} />
                </button>
              ) : (
                profileUser.isOnline && (
                  <span
                    className="absolute bottom-0 right-0 w-4 h-4 rounded-full border-2"
                    style={{
                      backgroundColor: 'var(--online-indicator)',
                      borderColor: 'var(--bg-surface)',
                    }}
                  />
                )
              )}
            </div>
            <div>
              <h1 className="font-serif-display text-2xl font-bold">{profileUser.displayName}</h1>
              <p className="text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                u/{profileUser.username} • {profileUser.karma.toLocaleString()} karma • Joined{' '}
                {profileUser.cakeDay}
              </p>
            </div>
          </div>

          {isOwnProfile && !editing ? (
            <div className="flex items-center gap-2">
              <Link
                to="/settings"
                className="h-8 px-4 rounded-full border text-[12px] font-semibold inline-flex items-center"
                style={{
                  backgroundColor: 'var(--bg-pill)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                Settings
              </Link>
              <button
                type="button"
                onClick={() => {
                  setDisplayName(profileUser.displayName);
                  setBio(profileUser.bio);
                  setEditing(true);
                }}
                className="h-8 px-4 rounded-full border text-[12px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-pill)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                Edit Profile
              </button>
            </div>
          ) : !isOwnProfile ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleFollowUser(profileUser.username)}
                className="h-8 px-4 rounded-full text-[12px] font-semibold border cursor-pointer"
                style={
                  profileUser.isFollowed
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
                {profileUser.isFollowed ? 'Following' : 'Follow'}
              </button>
              <button
                type="button"
                onClick={() => startChatWithUser(profileUser.username)}
                className="h-8 px-3.5 rounded-full border text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-pill)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <ChatIcon size={13} />
                <span>Chat</span>
              </button>
            </div>
          ) : null}
        </div>

        {editing ? (
          <form onSubmit={handleSave} className="mt-4 space-y-3">
            <div>
              <label className="block text-[12px] font-semibold mb-1">Display Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full h-9 px-3 rounded-xl border text-[13px] outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold mb-1">Bio</label>
              <textarea
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full p-3 rounded-xl border text-[13px] outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="h-8 px-4 rounded-full text-[12px] font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                Save Changes
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="h-8 px-4 rounded-full border text-[12px] font-medium cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-pill)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <p className="mt-3 text-[13px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {profileUser.bio}
          </p>
        )}
      </section>

      {/* Profile Tabs Bar */}
      <div
        className="px-4 pb-2 border-b flex items-center gap-1.5 overflow-x-auto text-[12px]"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        {tabs.map((item) => (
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

      {/* Profile Action Bar */}
      {isOwnProfile && (
        <div className="px-4 pt-3 pb-2 space-y-2.5 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
          <Link
            to="/settings?tab=profile"
            className="w-full px-4 py-2.5 rounded-xl border flex items-center justify-between text-[12px] font-medium hover:opacity-85"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <span className="flex items-center gap-2">
              <EyeIcon size={15} />
              <span>Showing all content</span>
            </span>
            <span style={{ color: 'var(--text-secondary)' }}>›</span>
          </Link>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => openCreatePostModal()}
              className="h-8 px-3.5 rounded-full border text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:opacity-85"
              style={{
                backgroundColor: 'var(--bg-pill)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <PlusIcon size={13} />
              <span>Create Post</span>
            </button>

            <div className="flex items-center gap-1.5 text-[11px]">
              {(['new', 'top', 'hot'] as SortOption[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSort(s)}
                  className="px-2.5 py-1 rounded-full capitalize font-medium cursor-pointer"
                  style={
                    sort === s
                      ? {
                          backgroundColor: 'var(--accent-tint)',
                          color: 'var(--accent-primary)',
                        }
                      : { color: 'var(--text-secondary)' }
                  }
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab Content */}
      {tab === 'overview' && (
        <div>
          {userPosts.map((p) => (
            <PostCard key={`ov-p-${p.id}`} post={p} showFlair />
          ))}
          <div className="divide-y px-4" style={{ borderColor: 'var(--border-hairline)' }}>
            {userComments.map((c) => {
              const parentPost = posts.find((p) => p.id === c.postId);
              return (
                <Link
                  key={`ov-c-${c.id}`}
                  to={parentPost ? `/p/${parentPost.communityName}/comments/${parentPost.id}` : '/'}
                  className="block py-3.5 hover:opacity-85"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  <div className="text-[11px] mb-1" style={{ color: 'var(--text-secondary)' }}>
                    Commented on{' '}
                    <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {parentPost?.title || 'a post'}
                    </span>{' '}
                    • {c.createdAt}
                  </div>
                  <p className="text-[13px]">{c.body}</p>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'posts' && (
        <div>
          {userPosts.length === 0 ? (
            <div className="py-12 text-center px-4">
              <p className="font-serif-display text-lg font-bold mb-1">
                u/{profileUser.username} hasn&apos;t posted yet
              </p>
              <p className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                Once they post to a community, it will show up here.
              </p>
            </div>
          ) : (
            userPosts.map((p) => <PostCard key={p.id} post={p} showFlair />)
          )}
        </div>
      )}

      {tab === 'comments' && (
        <div className="divide-y px-4" style={{ borderColor: 'var(--border-hairline)' }}>
          {userComments.length === 0 ? (
            <p className="py-10 text-center text-[13px]" style={{ color: 'var(--text-secondary)' }}>
              No comments yet.
            </p>
          ) : (
            userComments.map((c) => {
              const parentPost = posts.find((p) => p.id === c.postId);
              return (
                <Link
                  key={c.id}
                  to={parentPost ? `/p/${parentPost.communityName}/comments/${parentPost.id}` : '/'}
                  className="block py-3.5 hover:opacity-85"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  <div className="text-[11px] mb-1" style={{ color: 'var(--text-secondary)' }}>
                    Commented on{' '}
                    <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {parentPost?.title || 'a post'}
                    </span>{' '}
                    • {c.createdAt}
                  </div>
                  <p className="text-[13px]">{c.body}</p>
                </Link>
              );
            })
          )}
        </div>
      )}

      {tab === 'saved' && (
        <div>
          {savedPosts.length === 0 ? (
            <p className="py-10 text-center text-[13px]" style={{ color: 'var(--text-secondary)' }}>
              No saved posts yet. Use the ••• menu on any post to save it.
            </p>
          ) : (
            savedPosts.map((p) => <PostCard key={p.id} post={p} showFlair />)
          )}
        </div>
      )}

      {tab === 'history' && (
        <div>
          {historyPosts.length === 0 ? (
            <p className="py-10 text-center text-[13px]" style={{ color: 'var(--text-secondary)' }}>
              Your recently viewed posts history is empty.
            </p>
          ) : (
            historyPosts.map((p) => <PostCard key={p.id} post={p} showFlair />)
          )}
        </div>
      )}

      {tab === 'hidden' && (
        <div>
          {hiddenPosts.length === 0 ? (
            <p className="py-10 text-center text-[13px]" style={{ color: 'var(--text-secondary)' }}>
              You haven&apos;t hidden any posts.
            </p>
          ) : (
            hiddenPosts.map((p) => (
              <div key={p.id}>
                <div className="px-4 pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => toggleHidePost(p.id)}
                    className="text-[11px] font-semibold hover:underline cursor-pointer"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    Unhide post
                  </button>
                </div>
                <PostCard post={p} showFlair />
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'upvoted' && (
        <div>
          {upvotedPosts.length === 0 ? (
            <p className="py-10 text-center text-[13px]" style={{ color: 'var(--text-secondary)' }}>
              No upvoted posts yet.
            </p>
          ) : (
            upvotedPosts.map((p) => <PostCard key={p.id} post={p} showFlair />)
          )}
        </div>
      )}

      {tab === 'downvoted' && (
        <div>
          {downvotedPosts.length === 0 ? (
            <p className="py-10 text-center text-[13px]" style={{ color: 'var(--text-secondary)' }}>
              No downvoted posts yet.
            </p>
          ) : (
            downvotedPosts.map((p) => <PostCard key={p.id} post={p} showFlair />)
          )}
        </div>
      )}

      {tab === 'communities' && (
        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {userCommunities.map((c) => (
            <Link
              key={c.id}
              to={`/p/${c.name}`}
              className="rounded-2xl border p-3.5 flex items-center gap-3 hover:opacity-85"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <CommunityAvatar community={c} size="md" />
              <div className="min-w-0">
                <div className="text-[13px] font-semibold truncate">{c.displayName}</div>
                <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  {c.memberCountLabel}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
