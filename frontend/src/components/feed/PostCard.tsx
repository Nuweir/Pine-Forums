import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { useApp } from '../../context/AppContext';

gsap.registerPlugin(useGSAP);
import type { Post } from '../../types';
import { formatCount } from '../../utils/format';
import {
  AwardIcon,
  BookmarkIcon,
  CommentIcon,
  CommunityAvatar,
  DownvoteIcon,
  ExternalLinkIcon,
  EyeHideIcon,
  FlagReportIcon,
  LockIcon,
  MaximizeIcon,
  OverflowHorizontalIcon,
  PauseIcon,
  PinIcon,
  PlayIcon,
  RepostIcon,
  ShareIcon,
  ShieldModIcon,
  SparkleAIIcon,
  UpvoteIcon,
  VolumeOffIcon,
  VolumeOnIcon,
} from '../icons/PineIcons';
import { AISummaryPanel } from './AISummaryPanel';

interface PostCardProps {
  post: Post;
  showFlair?: boolean;
  compact?: boolean;
  hideJoinButton?: boolean;
  isDetailView?: boolean;
}

export const PostCard: React.FC<PostCardProps> = ({
  post,
  showFlair = false,
  compact = false,
  hideJoinButton = false,
  isDetailView = false,
}) => {
  const {
    communities,
    joinedCommunities,
    toggleJoinCommunity,
    votePost,
    votePollPost,
    currentUser,
    editPost,
    deletePost,
    moderateRemovePost,
    moderateApprovePost,
    togglePinPost,
    toggleLockPost,
    recordRecentPost,
    savedPostIds,
    toggleSavePost,
    hiddenPostIds,
    toggleHidePost,
    setAwardTarget,
    setReportTarget,
    setCrosspostTarget,
    setLightboxImage,
    showToast,
  } = useApp();

  const [aiOpen, setAiOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(post.title);
  const [editBody, setEditBody] = useState(post.body || '');
  const [spoilerRevealed, setSpoilerRevealed] = useState(!post.isSpoiler);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);
  const [videoCaptions, setVideoCaptions] = useState(false);
  const [videoSeconds, setVideoSeconds] = useState(4);
  const [hoverComm, setHoverComm] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);
  const votePillRef = useRef<HTMLDivElement>(null);
  const { contextSafe } = useGSAP({ scope: votePillRef });

  const handleVote = contextSafe((dir: 1 | -1) => {
    votePost(post.id, dir);
    if (
      votePillRef.current &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      gsap.fromTo(
        votePillRef.current,
        { scale: 1 },
        { scale: 1.08, duration: 0.11, yoyo: true, repeat: 1, ease: 'power2.out' }
      );
    }
  });

  const community = communities.find((c) => c.name === post.communityName);
  const isJoined = joinedCommunities.includes(post.communityName);
  const isAuthor = currentUser?.id === post.authorId;
  const isModerator =
    community &&
    (currentUser?.id === community.creatorId ||
      community.moderators?.includes(currentUser?.username || ''));

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    if (!videoPlaying) return;
    const id = window.setInterval(() => {
      setVideoSeconds((s) => (s >= 74 ? 0 : s + 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [videoPlaying]);

  if (post.isRemovedByMod) {
    return (
      <article
        className="px-4 py-4 border-b text-[13px] italic flex items-center justify-between"
        style={{
          borderColor: 'var(--border-hairline)',
          color: 'var(--text-secondary)',
        }}
      >
        <span>[Post removed by p/{post.communityName} moderator]</span>
        {isModerator && (
          <button
            type="button"
            onClick={() => moderateApprovePost(post.id)}
            className="text-[11px] not-italic font-semibold px-2.5 py-1 rounded-full border cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-pill)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          >
            Restore Post
          </button>
        )}
      </article>
    );
  }

  const handleShare = () => {
    const url = `${window.location.origin}/p/${post.communityName}/comments/${post.id}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    showToast('Post link copied to clipboard');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTitle.trim()) return;
    editPost(post.id, editTitle, editBody, post.flair);
    setEditing(false);
  };

  const votePillStyle = () => {
    if (post.userVote === 1) {
      return {
        backgroundColor: 'var(--upvote-bg)',
        borderColor: 'var(--upvote-border)',
        color: 'var(--upvote-text)',
      };
    }
    if (post.userVote === -1) {
      return {
        backgroundColor: 'var(--downvote-bg)',
        borderColor: 'var(--downvote-border)',
        color: 'var(--downvote-text)',
      };
    }
    return {
      backgroundColor: 'var(--bg-action-pill)',
      borderColor: 'var(--border-action-pill)',
      color: 'var(--text-secondary)',
    };
  };

  const postUrl = `/p/${post.communityName}/comments/${post.id}`;
  const isSaved = savedPostIds.includes(post.id);
  const isHidden = hiddenPostIds.includes(post.id);
  const totalPollVotes =
    post.pollOptions?.reduce((sum, opt) => sum + opt.votes, 0) || 0;

  return (
    <article
      className="post-card-item px-4 py-4 border-b transition-colors"
      style={{ borderColor: 'var(--border-hairline)' }}
    >
      {/* Pinned Indicator */}
      {post.isPinned && showFlair && (
        <div
          className="flex items-center gap-1.5 text-[11px] font-semibold mb-1.5"
          style={{ color: 'var(--ai-secondary)' }}
        >
          <PinIcon size={12} />
          <span>Pinned by moderators</span>
        </div>
      )}

      {/* Post Header */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <div
            className="relative inline-flex items-center"
            onMouseEnter={() => setHoverComm(true)}
            onMouseLeave={() => setHoverComm(false)}
          >
            <Link
              to={`/p/${post.communityName}`}
              className="flex items-center gap-2 text-[11px] font-bold hover:underline shrink-0"
              style={{ color: 'var(--text-primary)' }}
            >
              <CommunityAvatar community={community} name={post.communityName} size="sm" />
              <span>p/{post.communityName}</span>
            </Link>

            {/* Community Hovercard */}
            {hoverComm && community && (
              <div
                className="hidden md:block absolute left-0 top-6 pt-1 z-40 w-72"
              >
                <div
                  className="rounded-2xl border p-4 shadow-xl space-y-2.5"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <CommunityAvatar community={community} size="md" />
                      <div className="min-w-0">
                        <div className="text-[13px] font-bold truncate">{community.displayName}</div>
                        <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                          {community.memberCountLabel} • {community.onlineCount.toLocaleString()} online
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        toggleJoinCommunity(community.name);
                      }}
                      className="h-7 px-3 rounded-full text-[11px] font-semibold border cursor-pointer shrink-0"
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
                  <p className="text-[11px] line-clamp-3" style={{ color: 'var(--text-secondary)' }}>
                    {community.description}
                  </p>
                </div>
              </div>
            )}
          </div>

          <span className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>•</span>
          <span className="truncate text-[10px]" style={{ color: 'var(--text-secondary)' }}>
            {post.createdAt}
            {post.isEdited ? ' (edited)' : ''}
          </span>

          {(isDetailView || showFlair) && (
            <>
              <span className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>•</span>
              <Link
                to={`/u/${post.authorUsername}`}
                className="text-[10px] font-medium hover:underline"
                style={{ color: 'var(--text-secondary)' }}
              >
                u/{post.authorUsername}
              </Link>
            </>
          )}

          {post.isOc && (
            <span
              className="px-1.5 py-0.2 rounded text-[9px] font-bold uppercase"
              style={{
                backgroundColor: 'var(--accent-tint)',
                color: 'var(--accent-primary)',
              }}
            >
              OC
            </span>
          )}
          {post.isSpoiler && (
            <span
              className="px-1.5 py-0.2 rounded text-[9px] font-bold uppercase border"
              style={{
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-secondary)',
              }}
            >
              Spoiler
            </span>
          )}
          {post.isNsfw && (
            <span
              className="px-1.5 py-0.2 rounded text-[9px] font-bold uppercase text-white"
              style={{ backgroundColor: '#E11D48' }}
            >
              NSFW
            </span>
          )}
          {post.isLocked && (
            <span
              className="inline-flex items-center gap-0.5 text-[10px] font-semibold"
              style={{ color: 'var(--ai-secondary)' }}
              title="Comments are locked"
            >
              <LockIcon size={11} />
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!hideJoinButton && !isJoined && (
            <button
              type="button"
              onClick={() => toggleJoinCommunity(post.communityName)}
              className="h-6 px-3 rounded-full text-[11px] font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              Join
            </button>
          )}

          {/* Post Overflow Menu */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Post options"
              className="w-7 h-7 rounded-full flex items-center justify-center hover:opacity-75 cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <OverflowHorizontalIcon size={16} />
            </button>

            {menuOpen && (
              <div
                className="absolute right-0 mt-1 w-52 rounded-xl border shadow-xl py-1.5 z-30 text-[12px]"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    toggleSavePost(post.id);
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 text-left px-3.5 py-2 hover:opacity-80 cursor-pointer"
                >
                  <BookmarkIcon size={14} filled={isSaved} />
                  <span>{isSaved ? 'Unsave post' : 'Save post'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    toggleHidePost(post.id);
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 text-left px-3.5 py-2 hover:opacity-80 cursor-pointer"
                >
                  <EyeHideIcon size={14} />
                  <span>{isHidden ? 'Unhide post' : 'Hide post'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCrosspostTarget(post);
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 text-left px-3.5 py-2 hover:opacity-80 cursor-pointer"
                >
                  <RepostIcon size={14} />
                  <span>Crosspost to community</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleShare();
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 text-left px-3.5 py-2 hover:opacity-80 cursor-pointer"
                >
                  <ShareIcon size={13} />
                  <span>Copy link</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setReportTarget({
                      kind: 'post',
                      id: post.id,
                      communityName: post.communityName,
                    });
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 text-left px-3.5 py-2 hover:opacity-80 cursor-pointer"
                >
                  <FlagReportIcon size={14} />
                  <span>Report</span>
                </button>

                <Link
                  to={`/u/${post.authorUsername}`}
                  onClick={() => setMenuOpen(false)}
                  className="block px-3.5 py-2 hover:opacity-80 border-t mt-1 pt-2"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  View u/{post.authorUsername}
                </Link>

                {isAuthor && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(true);
                        setMenuOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2 hover:opacity-80 cursor-pointer"
                    >
                      Edit post
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deletePost(post.id);
                        setMenuOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2 hover:opacity-80 cursor-pointer"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      Delete post
                    </button>
                  </>
                )}

                {isModerator && (
                  <div className="border-t mt-1 pt-1" style={{ borderColor: 'var(--border-hairline)' }}>
                    <button
                      type="button"
                      onClick={() => {
                        togglePinPost(post.id);
                        setMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 text-left px-3.5 py-1.5 hover:opacity-80 cursor-pointer"
                    >
                      <PinIcon size={13} />
                      <span>{post.isPinned ? 'Mod: Unpin post' : 'Mod: Pin to Highlights'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        toggleLockPost(post.id);
                        setMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 text-left px-3.5 py-1.5 hover:opacity-80 cursor-pointer"
                    >
                      <LockIcon size={13} />
                      <span>{post.isLocked ? 'Mod: Unlock comments' : 'Mod: Lock comments'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        moderateRemovePost(post.id);
                        setMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 text-left px-3.5 py-1.5 hover:opacity-80 cursor-pointer"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      <ShieldModIcon size={13} />
                      <span>Mod: Remove post</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      {editing ? (
        <form onSubmit={handleSaveEdit} className="space-y-2.5 my-2">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border text-[14px] font-semibold outline-none"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          />
          <textarea
            value={editBody}
            onChange={(e) => setEditBody(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 rounded-xl border text-[13px] outline-none"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          />
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="h-8 px-4 rounded-full text-[12px] font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="h-8 px-4 rounded-full text-[12px] font-medium border cursor-pointer"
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
        <div
          className={
            compact || (post.postType === 'link' && post.thumbnailUrl && !post.imageUrl)
              ? 'flex items-start justify-between gap-4'
              : ''
          }
        >
          <div className="min-w-0 flex-1">
            {showFlair && post.flair && (
              <span
                className="inline-block mb-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border"
                style={{
                  backgroundColor: 'var(--bg-pill)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--ai-secondary)',
                }}
              >
                {post.flair}
              </span>
            )}

            <Link
              to={postUrl}
              onClick={() => recordRecentPost(post.id)}
              className="block group"
            >
              <h2
                className={`font-serif-display font-normal group-hover:underline ${
                  compact
                    ? 'text-[16px] leading-[21px] mb-1'
                    : 'text-[18px] md:text-[22px] leading-[25px] mb-1.5'
                }`}
                style={{ color: 'var(--text-primary)' }}
              >
                {post.title}
              </h2>
            </Link>

            {/* External Link URL Row */}
            {post.linkUrl && (
              <a
                href={post.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[12px] font-medium hover:underline mb-2 max-w-full truncate"
                style={{ color: 'var(--accent-primary)' }}
              >
                <span className="truncate">{post.linkUrl}</span>
                <ExternalLinkIcon size={12} className="shrink-0" />
              </a>
            )}

            {/* Crosspost Source Frame */}
            {post.crosspostFrom && (
              <Link
                to={`/p/${post.crosspostFrom.communityName}/comments/${post.crosspostFrom.postId}`}
                className="block rounded-xl border p-3 mb-3 hover:opacity-90"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <div className="text-[10px] mb-1" style={{ color: 'var(--text-secondary)' }}>
                  Crossposted from <strong>p/{post.crosspostFrom.communityName}</strong> • u/
                  {post.crosspostFrom.authorUsername}
                </div>
                <div className="text-[13px] font-semibold">{post.crosspostFrom.title}</div>
              </Link>
            )}

            {/* Body text with optional Spoiler reveal */}
            {post.body && !compact && (
              <div className="mb-3">
                {post.isSpoiler && !spoilerRevealed ? (
                  <button
                    type="button"
                    onClick={() => setSpoilerRevealed(true)}
                    className="w-full py-4 px-4 rounded-xl border text-[12px] font-semibold text-center cursor-pointer"
                    style={{
                      backgroundColor: 'var(--bg-pill)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    Click to reveal spoiler content
                  </button>
                ) : (
                  <p
                    className={`text-[12px] leading-[16px] ${
                      isDetailView ? '' : 'line-clamp-3'
                    }`}
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {post.body}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Right-side thumbnail for Compact mode OR Link posts */}
          {((post.imageUrl && compact) ||
            (post.postType === 'link' && post.thumbnailUrl && !post.imageUrl)) && (
            <Link
              to={postUrl}
              onClick={() => recordRecentPost(post.id)}
              className="relative shrink-0 mb-2"
            >
              <img
                src={post.imageUrl || post.thumbnailUrl}
                alt={post.title}
                className="w-28 h-20 rounded-xl object-cover border"
                style={{ borderColor: 'var(--border-hairline)' }}
              />
              {post.postType === 'link' && (
                <span
                  className="absolute bottom-1.5 left-1.5 w-5 h-5 rounded-md bg-black/75 text-white flex items-center justify-center"
                >
                  <ExternalLinkIcon size={11} />
                </span>
              )}
            </Link>
          )}
        </div>
      )}

      {/* Interactive Poll Presentation */}
      {post.pollOptions && post.pollOptions.length > 0 && !compact && !editing && (
        <div
          className="mb-3 rounded-2xl border p-4 space-y-2.5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div className="flex items-center justify-between text-[11px]" style={{ color: 'var(--text-secondary)' }}>
            <span className="font-semibold uppercase tracking-wider">Community Poll</span>
            <span>{totalPollVotes.toLocaleString()} votes • 3 days left</span>
          </div>
          <div className="space-y-2">
            {post.pollOptions.map((opt) => {
              const pct = totalPollVotes > 0 ? Math.round((opt.votes / totalPollVotes) * 100) : 0;
              const isSelected = post.userPollVoteId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => votePollPost(post.id, opt.id)}
                  className="relative w-full text-left rounded-xl border p-2.5 overflow-hidden transition-colors cursor-pointer"
                  style={{
                    borderColor: isSelected ? 'var(--accent-primary)' : 'var(--border-hairline)',
                    backgroundColor: 'var(--bg-canvas)',
                  }}
                >
                  {post.userPollVoteId && (
                    <span
                      className="absolute inset-y-0 left-0 transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: isSelected ? 'var(--accent-tint)' : 'var(--bg-pill)',
                      }}
                    />
                  )}
                  <div className="relative flex items-center justify-between gap-3 text-[12px]">
                    <span className="font-medium flex items-center gap-2">
                      <span
                        className="w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0"
                        style={{
                          borderColor: isSelected ? 'var(--accent-primary)' : 'var(--text-secondary)',
                        }}
                      >
                        {isSelected && (
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: 'var(--accent-primary)' }}
                          />
                        )}
                      </span>
                      <span>{opt.text}</span>
                    </span>
                    {post.userPollVoteId && (
                      <span className="font-bold tabular-nums shrink-0">
                        {pct}% ({opt.votes})
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Video Player Controls */}
      {post.postType === 'video' && post.imageUrl && !compact && !editing && (
        <div
          className="relative w-full mb-3 overflow-hidden rounded-[14px] sm:rounded-[16px] border bg-black"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <img
            src={post.imageUrl}
            alt={post.title}
            onClick={() => setVideoPlaying((p) => !p)}
            className={`w-full h-[220px] sm:h-[260px] object-cover block cursor-pointer transition-opacity ${
              videoPlaying ? 'opacity-95' : 'opacity-80'
            }`}
          />

          {/* Center Play Overlay when paused */}
          {!videoPlaying && (
            <button
              type="button"
              onClick={() => setVideoPlaying(true)}
              aria-label="Toggle playback"
              className="absolute inset-0 flex items-center justify-center cursor-pointer"
            >
              <span className="w-14 h-14 rounded-full bg-black/70 text-white flex items-center justify-center text-xl shadow-lg border border-white/25 hover:scale-105 transition-transform">
                ▶
              </span>
            </button>
          )}

          {videoCaptions && (
            <div className="absolute bottom-12 left-1/2 -translate-x-1/2 px-3 py-1 rounded bg-black/80 text-white text-[11px]">
              [Wind rustling through autumn leaves • 60fps shader walkthrough]
            </div>
          )}

          {/* Bottom Video Controls Bar */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent px-3.5 py-2 flex items-center justify-between gap-3 text-white text-[11px]">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setVideoPlaying((p) => !p)}
                aria-label="Toggle playback"
                className="font-bold cursor-pointer hover:opacity-80"
              >
                {videoPlaying ? <PauseIcon size={13} /> : <PlayIcon size={13} />}
              </button>
              <span className="tabular-nums">
                0:{videoSeconds.toString().padStart(2, '0')} / {post.videoDuration || '1:14'}
              </span>
            </div>

            <div className="flex-1 h-1 rounded-full bg-white/30 overflow-hidden">
              <div
                className="h-full transition-all"
                style={{
                  width: `${Math.min(100, (videoSeconds / 74) * 100)}%`,
                  backgroundColor: 'var(--accent-primary)',
                }}
              />
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setVideoCaptions((c) => !c)}
                aria-label="Toggle captions"
                className={`px-1.5 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                  videoCaptions ? 'bg-white text-black' : 'bg-white/20 text-white'
                }`}
              >
                CC
              </button>
              <button
                type="button"
                onClick={() => setVideoMuted((m) => !m)}
                aria-label="Toggle volume"
                className="cursor-pointer hover:opacity-80"
              >
                {videoMuted ? <VolumeOffIcon size={14} /> : <VolumeOnIcon size={14} />}
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxImage({
                    src: post.imageUrl!,
                    title: post.title,
                    link: postUrl,
                  })
                }
                aria-label="Toggle fullscreen"
                className="cursor-pointer hover:opacity-80"
              >
                <MaximizeIcon size={13} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full-width bottom media in Card mode (for image posts) */}
      {post.imageUrl && post.postType !== 'video' && !compact && !editing && (
        <button
          type="button"
          onClick={() => {
            recordRecentPost(post.id);
            setLightboxImage({
              src: post.imageUrl!,
              title: post.title,
              link: postUrl,
            });
          }}
          className="block w-full mb-3 overflow-hidden rounded-[14px] sm:rounded-[16px] border cursor-zoom-in text-left"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <img
            src={post.imageUrl}
            alt={post.title}
            className="w-full h-[210px] sm:h-[260px] object-cover block"
          />
        </button>
      )}

      {/* Action Bar */}
      <div className="flex flex-wrap items-center gap-2 pt-0.5">
        {/* Vote Pill (min-w-[96px] h-[32px]) */}
        <div
          ref={votePillRef}
          className="inline-flex items-center justify-between min-w-[96px] h-8 px-2.5 rounded-full border text-[11px] font-bold select-none"
          style={votePillStyle()}
        >
          <button
            type="button"
            onClick={() => handleVote(1)}
            aria-label="Upvote"
            className="h-full pr-1.5 flex items-center justify-center hover:opacity-75 transition-transform duration-150 active:scale-90 cursor-pointer"
          >
            <UpvoteIcon size={12} filled={post.userVote === 1} />
          </button>
          <span className="px-1 tabular-nums">{formatCount(post.score)}</span>
          <button
            type="button"
            onClick={() => handleVote(-1)}
            aria-label="Downvote"
            className="h-full pl-1.5 flex items-center justify-center hover:opacity-75 transition-transform duration-150 active:scale-90 cursor-pointer"
          >
            <DownvoteIcon size={12} filled={post.userVote === -1} />
          </button>
        </div>

        {/* Comments Pill (min-w-[76px] h-[32px]) */}
        <Link
          to={postUrl}
          onClick={() => recordRecentPost(post.id)}
          className="inline-flex items-center justify-center gap-2 min-w-[76px] h-8 px-3 rounded-full border text-[10px] font-normal transition-all duration-150 hover:opacity-80 active:scale-[0.98]"
          style={{
            backgroundColor: 'var(--bg-action-pill)',
            borderColor: 'var(--border-action-pill)',
            color: 'var(--text-secondary)',
          }}
        >
          <CommentIcon size={14} />
          <span className="tabular-nums">{formatCount(post.commentCount)}</span>
        </Link>

        {/* Award Pill */}
        <button
          type="button"
          onClick={() =>
            setAwardTarget({ kind: 'post', id: post.id, title: post.title })
          }
          title="Give Award"
          aria-label="Give Award"
          className="hidden sm:inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-full border text-[10px] font-normal transition-all duration-150 hover:opacity-80 active:scale-[0.98] cursor-pointer"
          style={{
            backgroundColor: 'var(--bg-action-pill)',
            borderColor: 'var(--border-action-pill)',
            color: 'var(--text-secondary)',
          }}
        >
          <AwardIcon size={13} />
          {(post.awardsCount ?? 0) > 0 && (
            <span className="tabular-nums">{post.awardsCount}</span>
          )}
        </button>

        {/* Repost / Crosspost Pill */}
        <button
          type="button"
          onClick={() => setCrosspostTarget(post)}
          title="Repost to community"
          aria-label="Repost"
          className="hidden sm:inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-full border text-[10px] font-normal transition-all duration-150 hover:opacity-80 active:scale-[0.98] cursor-pointer"
          style={{
            backgroundColor: 'var(--bg-action-pill)',
            borderColor: 'var(--border-action-pill)',
            color: 'var(--text-secondary)',
          }}
        >
          <RepostIcon size={13} />
          {(post.repostCount ?? 0) > 0 && (
            <span className="tabular-nums">{post.repostCount}</span>
          )}
        </button>

        {/* Share Pill (min-w-[72px] h-[32px]) */}
        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center justify-center gap-1.5 min-w-[72px] h-8 px-3 rounded-full border text-[10px] font-normal transition-all duration-150 hover:opacity-80 active:scale-[0.98] cursor-pointer"
          style={{
            backgroundColor: 'var(--bg-action-pill)',
            borderColor: 'var(--border-action-pill)',
            color: 'var(--text-secondary)',
          }}
        >
          <ShareIcon size={12} />
          <span>Share</span>
        </button>

        {/* AI Summary Pill (min-w-[104px] h-[32px]) */}
        <button
          type="button"
          onClick={() => setAiOpen((o) => !o)}
          className="inline-flex items-center justify-center gap-1.5 sm:min-w-[104px] h-8 px-3 rounded-full border text-[11px] font-medium transition-all duration-150 hover:opacity-85 active:scale-[0.98] cursor-pointer"
          style={{
            backgroundColor: aiOpen ? 'var(--accent-tint)' : 'var(--ai-bg)',
            borderColor: aiOpen ? 'var(--ai-secondary)' : 'var(--ai-border)',
            color: 'var(--ai-secondary)',
          }}
        >
          <SparkleAIIcon size={12} />
          <span className="hidden sm:inline">AI Summary</span>
          <span className="sm:hidden">AI</span>
        </button>
      </div>

      {/* Expandable AI Summary Panel */}
      {aiOpen && <AISummaryPanel post={post} onClose={() => setAiOpen(false)} />}
    </article>
  );
};
