import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import type { CommentSortOption } from '../types';
import { CommentNode } from '../components/feed/CommentThread';
import { PostCard } from '../components/feed/PostCard';
import { ArrowLeftIcon, ChevronDownIcon, LockIcon, SearchIcon } from '../components/icons/PineIcons';

export const PostDetailPage: React.FC = () => {
  const { postId } = useParams<{ name: string; postId: string }>();
  const {
    isBootstrapping,
    posts,
    comments,
    communities,
    addComment,
    loadPostById,
    loadPostComments,
    recordRecentPost,
    recordRecentCommunity,
  } = useApp();

  const [commentBody, setCommentBody] = useState('');
  const [commentSearch, setCommentSearch] = useState('');
  const [commentSort, setCommentSort] = useState<CommentSortOption>('best');
  const [loadingPost, setLoadingPost] = useState(false);
  const [loadingComments, setLoadingComments] = useState(false);

  const post = posts.find((p) => p.id === postId);

  useEffect(() => {
    if (!postId) return;
    let cancelled = false;
    if (!post && !isBootstrapping) {
      setLoadingPost(true);
      void loadPostById(postId).finally(() => {
        if (!cancelled) setLoadingPost(false);
      });
    }
    setLoadingComments(true);
    void loadPostComments(postId).finally(() => {
      if (!cancelled) setLoadingComments(false);
    });
    return () => {
      cancelled = true;
    };
  }, [postId, post, isBootstrapping, loadPostById, loadPostComments]);

  useEffect(() => {
    if (post) {
      recordRecentPost(post.id);
      recordRecentCommunity(post.communityName);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [post?.id]);

  const community = communities.find((c) => c.name === post?.communityName);

  const postComments = useMemo(() => {
    if (!post) return [];
    const list = [...comments.filter((c) => c.postId === post.id)];

    if (commentSort === 'new') {
      list.sort((a, b) => b.createdAtMs - a.createdAtMs);
    } else if (commentSort === 'old') {
      list.sort((a, b) => a.createdAtMs - b.createdAtMs);
    } else if (commentSort === 'top' || commentSort === 'best') {
      list.sort((a, b) => b.score - a.score);
    } else if (commentSort === 'controversial') {
      list.sort((a, b) => Math.abs(a.score) - Math.abs(b.score));
    }

    if (!commentSearch.trim()) return list;
    const q = commentSearch.toLowerCase();
    return list.filter(
      (c) =>
        c.body.toLowerCase().includes(q) ||
        c.authorUsername.toLowerCase().includes(q)
    );
  }, [comments, post, commentSearch, commentSort]);

  if ((isBootstrapping || loadingPost) && !post) {
    return (
      <div className="w-full max-w-[732px] mx-auto px-4 pt-4 space-y-4">
        <div
          className="rounded-2xl border p-5 space-y-3 animate-pulse"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
        >
          <div className="h-3 w-36 rounded" style={{ backgroundColor: 'var(--border-hairline)' }} />
          <div className="h-5 w-3/4 rounded" style={{ backgroundColor: 'var(--border-hairline)' }} />
          <div className="h-3 w-full rounded" style={{ backgroundColor: 'var(--border-hairline)' }} />
          <div className="h-3 w-5/6 rounded" style={{ backgroundColor: 'var(--border-hairline)' }} />
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="w-full max-w-[732px] mx-auto px-4 py-16 text-center">
        <h1 className="font-serif-display text-2xl font-bold mb-2">Post not found</h1>
        <Link to="/" className="text-[13px] font-semibold hover:underline" style={{ color: 'var(--accent-primary)' }}>
          ← Back to Home
        </Link>
      </div>
    );
  }

  const rootComments = commentSearch.trim()
    ? postComments
    : postComments.filter((c) => c.parentId === null);

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentBody.trim()) return;
    const added = await addComment(post.id, commentBody, null);
    if (added) setCommentBody('');
  };

  return (
    <div className="w-full max-w-[732px] mx-auto pt-2 pb-24 md:pb-12">
      {/* Back breadcrumb */}
      <div className="px-4 py-2 flex items-center gap-2.5 text-[12px]" style={{ color: 'var(--text-secondary)' }}>
        <Link
          to={`/p/${post.communityName}`}
          aria-label={`Back to p/${post.communityName}`}
          className="w-8 h-8 rounded-full border flex items-center justify-center hover:opacity-80"
          style={{
            backgroundColor: 'var(--bg-pill)',
            borderColor: 'var(--border-hairline)',
            color: 'var(--text-primary)',
          }}
        >
          <ArrowLeftIcon size={15} />
        </Link>
        <Link to={`/p/${post.communityName}`} className="hover:underline font-medium">
          ← Back to p/{post.communityName}
        </Link>
      </div>

      {/* Main Post */}
      <PostCard post={post} showFlair isDetailView />

      {/* Comment Composer & Sort/Search Controls */}
      <div className="px-4 py-4 border-b space-y-3" style={{ borderColor: 'var(--border-hairline)' }}>
        {post.isLocked ? (
          <div
            className="p-3.5 rounded-2xl border flex items-center gap-2 text-[12px] font-medium"
            style={{
              backgroundColor: 'var(--bg-pill)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--ai-secondary)',
            }}
          >
            <LockIcon size={14} />
            <span>Comments are locked on this post by p/{post.communityName} moderators.</span>
          </div>
        ) : (
          <form onSubmit={handleAddComment} className="space-y-2.5">
            <textarea
              rows={3}
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
              placeholder="Join the conversation..."
              className="w-full p-3.5 rounded-2xl border text-[13px] outline-none"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Sort by + Search comments bar */}
              <div className="flex items-center gap-3 flex-1 min-w-[240px]">
                <div className="inline-flex items-center gap-1.5 text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                  <span>Sort by:</span>
                  <div className="relative inline-flex items-center">
                    <select
                      aria-label="Sort comments"
                      value={commentSort}
                      onChange={(e) => setCommentSort(e.target.value as CommentSortOption)}
                      className="appearance-none bg-transparent pr-4 py-1 font-semibold cursor-pointer outline-none capitalize"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      <option value="best">Best</option>
                      <option value="top">Top</option>
                      <option value="new">New</option>
                      <option value="controversial">Controversial</option>
                      <option value="old">Old</option>
                      <option value="qa">Q&amp;A</option>
                    </select>
                    <ChevronDownIcon size={11} className="pointer-events-none -ml-3" />
                  </div>
                </div>

                <div className="relative flex items-center flex-1 max-w-xs">
                  <SearchIcon size={14} className="absolute left-3 pointer-events-none" />
                  <input
                    type="text"
                    value={commentSearch}
                    onChange={(e) => setCommentSearch(e.target.value)}
                    placeholder="Search comments"
                    className="w-full h-8 pl-8 pr-3 rounded-full border text-[12px] outline-none"
                    style={{
                      backgroundColor: 'var(--bg-pill)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="h-8 px-4 rounded-full text-[12px] font-semibold text-white cursor-pointer hover:opacity-90"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                Comment
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Nested Comments */}
      <div className="px-4">
        {loadingComments && rootComments.length === 0 ? (
          <div className="py-4 space-y-3">
            {[0, 1].map((idx) => (
              <div
                key={idx}
                className="rounded-xl border p-3.5 space-y-2 animate-pulse"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <div className="h-3 w-28 rounded" style={{ backgroundColor: 'var(--border-hairline)' }} />
                <div className="h-3 w-full rounded" style={{ backgroundColor: 'var(--border-hairline)' }} />
              </div>
            ))}
          </div>
        ) : rootComments.length === 0 ? (
          <p className="py-10 text-center text-[13px]" style={{ color: 'var(--text-secondary)' }}>
            No comments match your filter yet.
          </p>
        ) : (
          rootComments.map((c) => (
            <CommentNode
              key={c.id}
              comment={c}
              allComments={postComments}
              communityCreatorId={community?.creatorId}
              postAuthorId={post.authorId}
            />
          ))
        )}
      </div>
    </div>
  );
};
