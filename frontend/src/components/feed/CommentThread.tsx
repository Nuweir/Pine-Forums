import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import type { Comment } from '../../types';
import { formatCount } from '../../utils/format';
import {
  AwardIcon,
  BookmarkIcon,
  CommentIcon,
  DownvoteIcon,
  FlagReportIcon,
  MedalIcon,
  ShareIcon,
  UpvoteIcon,
} from '../icons/PineIcons';

interface CommentNodeProps {
  comment: Comment;
  allComments: Comment[];
  communityCreatorId?: string;
  postAuthorId?: string;
  depth?: number;
}

export const CommentNode: React.FC<CommentNodeProps> = ({
  comment,
  allComments,
  communityCreatorId,
  postAuthorId,
  depth = 0,
}) => {
  const {
    currentUser,
    voteComment,
    addComment,
    editComment,
    deleteComment,
    moderateRemoveComment,
    savedCommentIds,
    toggleSaveComment,
    setAwardTarget,
    setReportTarget,
    showToast,
  } = useApp();

  const [collapsed, setCollapsed] = useState(false);
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(comment.body);

  const replies = allComments.filter((c) => c.parentId === comment.id);
  const isAuthor = currentUser?.id === comment.authorId;
  const isModerator = communityCreatorId && currentUser?.id === communityCreatorId;
  const isOp = postAuthorId && comment.authorId === postAuthorId;
  const isCommentMod = communityCreatorId && comment.authorId === communityCreatorId;
  const isSaved = savedCommentIds.includes(comment.id);

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    const added = await addComment(comment.postId, replyText, comment.id);
    if (added) {
      setReplyText('');
      setReplyOpen(false);
    }
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editText.trim()) return;
    editComment(comment.id, editText);
    setEditing(false);
  };

  return (
    <div className={depth > 0 ? 'mt-3' : 'py-3 border-b'} style={{ borderColor: 'var(--border-hairline)' }}>
      <div className="flex gap-2.5">
        {/* Collapse Thread Line */}
        <div className="flex flex-col items-center shrink-0">
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold"
            style={{
              backgroundColor: 'var(--bg-pill)',
              color: 'var(--text-primary)',
            }}
          >
            {comment.authorUsername[0].toUpperCase()}
          </div>
          {!collapsed && replies.length > 0 && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="Collapse thread"
              className="w-3 flex-1 mt-1 flex justify-center group cursor-pointer"
            >
              <span
                className="w-[1.5px] h-full transition-colors group-hover:opacity-100 opacity-60"
                style={{ backgroundColor: 'var(--border-hairline)' }}
              />
            </button>
          )}
        </div>

        <div className="flex-1 min-w-0">
          {/* Meta */}
          <div className="flex items-center gap-1.5 text-[12px] mb-1 flex-wrap">
            <Link
              to={`/u/${comment.authorUsername}`}
              className="font-semibold hover:underline"
              style={{ color: 'var(--text-primary)' }}
            >
              u/{comment.authorUsername}
            </Link>
            {isOp && (
              <span
                className="px-1.5 py-0.2 rounded text-[9px] font-bold uppercase"
                style={{
                  backgroundColor: 'var(--accent-tint)',
                  color: 'var(--accent-primary)',
                }}
              >
                OP
              </span>
            )}
            {isCommentMod && (
              <span
                className="px-1.5 py-0.2 rounded text-[9px] font-bold uppercase"
                style={{
                  backgroundColor: 'var(--bg-pill)',
                  color: 'var(--ai-secondary)',
                }}
              >
                MOD
              </span>
            )}
            <span style={{ color: 'var(--text-secondary)' }}>•</span>
            <span style={{ color: 'var(--text-secondary)' }}>
              {comment.createdAt}
              {comment.isEdited ? ' (edited)' : ''}
            </span>
            {(comment.awardsCount ?? 0) > 0 && (
              <span
                className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-semibold"
                style={{
                  backgroundColor: 'var(--accent-tint)',
                  color: 'var(--ai-secondary)',
                }}
              >
                <MedalIcon size={11} />
                <span>{comment.awardsCount}</span>
              </span>
            )}
            {collapsed && (
              <button
                type="button"
                onClick={() => setCollapsed(false)}
                className="text-[11px] font-semibold hover:underline cursor-pointer"
                style={{ color: 'var(--accent-primary)' }}
              >
                [+ {replies.length + 1} collapsed]
              </button>
            )}
          </div>

          {!collapsed && (
            <>
              {editing ? (
                <form onSubmit={handleEditSubmit} className="space-y-2 my-2">
                  <textarea
                    rows={3}
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="w-full p-2.5 rounded-xl border text-[13px] outline-none"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-primary)',
                    }}
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="h-7 px-3.5 rounded-full text-[11px] font-semibold text-white cursor-pointer"
                      style={{ backgroundColor: 'var(--accent-primary)' }}
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      className="h-7 px-3.5 rounded-full text-[11px] font-medium border cursor-pointer"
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
                <p
                  className={`text-[13px] leading-relaxed mb-2 ${
                    comment.isRemovedByMod ? 'italic' : ''
                  }`}
                  style={{
                    color: comment.isRemovedByMod ? 'var(--text-secondary)' : 'var(--text-primary)',
                  }}
                >
                  {comment.body}
                </p>
              )}

              {/* Comment Actions */}
              {!comment.isRemovedByMod && (
                <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => voteComment(comment.id, 1)}
                      aria-label="Upvote comment"
                      className="p-0.5 hover:opacity-75 cursor-pointer"
                      style={{
                        color: comment.userVote === 1 ? 'var(--accent-primary)' : 'inherit',
                      }}
                    >
                      <UpvoteIcon size={14} filled={comment.userVote === 1} />
                    </button>
                    <span className="tabular-nums font-semibold">{formatCount(comment.score)}</span>
                    <button
                      type="button"
                      onClick={() => voteComment(comment.id, -1)}
                      aria-label="Downvote comment"
                      className="p-0.5 hover:opacity-75 cursor-pointer"
                      style={{
                        color: comment.userVote === -1 ? 'var(--downvote-ink)' : 'inherit',
                      }}
                    >
                      <DownvoteIcon size={14} filled={comment.userVote === -1} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setReplyOpen((r) => !r)}
                    className="inline-flex items-center gap-1 hover:opacity-80 cursor-pointer"
                  >
                    <CommentIcon size={13} />
                    <span>Reply</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setAwardTarget({
                        kind: 'comment',
                        id: comment.id,
                        title: `Comment by u/${comment.authorUsername}`,
                      })
                    }
                    className="inline-flex items-center gap-1 hover:opacity-80 cursor-pointer"
                  >
                    <AwardIcon size={13} />
                    <span>Award</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(window.location.href).catch(() => {});
                      showToast('Comment permalink copied');
                    }}
                    className="inline-flex items-center gap-1 hover:opacity-80 cursor-pointer"
                  >
                    <ShareIcon size={11} />
                    <span>Share</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSaveComment(comment.id)}
                    className="inline-flex items-center gap-1 hover:opacity-80 cursor-pointer"
                  >
                    <BookmarkIcon size={12} filled={isSaved} />
                    <span>{isSaved ? 'Saved' : 'Save'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setReportTarget({ kind: 'comment', id: comment.id })}
                    className="inline-flex items-center gap-1 hover:opacity-80 cursor-pointer"
                  >
                    <FlagReportIcon size={12} />
                    <span>Report</span>
                  </button>

                  {isAuthor && (
                    <>
                      <button
                        type="button"
                        onClick={() => setEditing(true)}
                        className="hover:opacity-80 cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteComment(comment.id)}
                        className="hover:opacity-80 cursor-pointer"
                        style={{ color: 'var(--accent-primary)' }}
                      >
                        Delete
                      </button>
                    </>
                  )}

                  {isModerator && !isAuthor && (
                    <button
                      type="button"
                      onClick={() => moderateRemoveComment(comment.id)}
                      className="hover:opacity-80 cursor-pointer"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      Mod Remove
                    </button>
                  )}
                </div>
              )}

              {/* Inline Reply Box */}
              {replyOpen && (
                <form onSubmit={handleReplySubmit} className="mt-2.5 space-y-2">
                  <textarea
                    rows={2}
                    autoFocus
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={`Reply to u/${comment.authorUsername}...`}
                    className="w-full p-2.5 rounded-xl border text-[12px] outline-none"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-primary)',
                    }}
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="h-7 px-3.5 rounded-full text-[11px] font-semibold text-white cursor-pointer"
                      style={{ backgroundColor: 'var(--accent-primary)' }}
                    >
                      Reply
                    </button>
                    <button
                      type="button"
                      onClick={() => setReplyOpen(false)}
                      className="h-7 px-3.5 rounded-full text-[11px] font-medium border cursor-pointer"
                      style={{
                        backgroundColor: 'var(--bg-pill)',
                        borderColor: 'var(--border-hairline)',
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {/* Nested Replies */}
              {replies.length > 0 && (
                <div className="mt-2">
                  {replies.map((child) => (
                    <CommentNode
                      key={child.id}
                      comment={child}
                      allComments={allComments}
                      communityCreatorId={communityCreatorId}
                      postAuthorId={postAuthorId}
                      depth={depth + 1}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
