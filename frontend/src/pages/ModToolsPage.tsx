import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  ArrowLeftIcon,
  CheckIcon,
  CloseIcon,
  CommunityAvatar,
  LockIcon,
  PinIcon,
  PlusIcon,
  ShieldModIcon,
} from '../components/icons/PineIcons';

export const ModToolsPage: React.FC = () => {
  const { name } = useParams<{ name: string }>();
  const {
    isBootstrapping,
    communities,
    posts,
    comments,
    moderateRemovePost,
    moderateApprovePost,
    togglePinPost,
    toggleLockPost,
    moderateRemoveComment,
    moderateApproveComment,
    updateCommunityDetails,
  } = useApp();

  const community =
    communities.find((c) => c.name.toLowerCase() === (name || '').toLowerCase()) ||
    communities[0];

  const [tab, setTab] = useState<'queue' | 'rules' | 'flairs' | 'settings'>('queue');
  const [queueFilter, setQueueFilter] = useState<'all' | 'reported' | 'removed'>('all');
  const [newRuleText, setNewRuleText] = useState('');
  const [newFlairText, setNewFlairText] = useState('');
  const [descInput, setDescInput] = useState(community?.description || '');
  const [statusInput, setStatusInput] = useState(community?.statusTag || '');

  useEffect(() => {
    if (community) {
      setDescInput(community.description);
      setStatusInput(community.statusTag || '');
    }
  }, [community]);

  if (!community) {
    return (
      <div className="w-full max-w-[732px] mx-auto pt-6 pb-24 px-4">
        {isBootstrapping ? (
          <div className="h-40 rounded-2xl animate-pulse" style={{ backgroundColor: 'var(--bg-pill)' }} />
        ) : (
          <div className="rounded-2xl border p-8 text-center" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}>
            <p className="text-[13px] mb-3" style={{ color: 'var(--text-secondary)' }}>Community not found.</p>
            <Link to="/" className="text-[12px] font-semibold hover:underline" style={{ color: 'var(--accent-primary)' }}>← Back to Home</Link>
          </div>
        )}
      </div>
    );
  }

  const commPosts = posts.filter((p) => p.communityName === community.name);
  const commComments = comments.filter((c) =>
    commPosts.some((p) => p.id === c.postId)
  );

  const filteredQueuePosts = commPosts.filter((p) => {
    if (queueFilter === 'reported') return Boolean(p.reportedReason);
    if (queueFilter === 'removed') return Boolean(p.isRemovedByMod);
    return true;
  });

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleText.trim()) return;
    updateCommunityDetails(community.name, {
      rules: [...community.rules, newRuleText.trim()],
    });
    setNewRuleText('');
  };

  const handleAddFlair = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFlairText.trim()) return;
    updateCommunityDetails(community.name, {
      flairs: [...community.flairs, newFlairText.trim()],
    });
    setNewFlairText('');
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateCommunityDetails(community.name, {
      description: descInput,
      statusTag: statusInput,
    });
  };

  return (
    <div className="w-full max-w-[732px] mx-auto pt-4 pb-24 md:pb-12 px-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <Link
            to={`/p/${community.name}`}
            aria-label={`Back to ${community.displayName}`}
            className="w-8 h-8 rounded-full border flex items-center justify-center hover:opacity-80"
            style={{
              backgroundColor: 'var(--bg-pill)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <ArrowLeftIcon size={15} />
          </Link>
          <CommunityAvatar community={community} size="md" />
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="font-serif-display text-xl font-bold">
                {community.displayName} Mod Tools
              </h1>
              <ShieldModIcon size={15} />
            </div>
            <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              Mod Queue, Rules, Post Flairs, and Community Settings
            </p>
          </div>
        </div>
      </div>

      {/* Mod Tabs */}
      <div
        className="flex items-center gap-2 pb-2.5 mb-4 border-b overflow-x-auto text-[13px]"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        {(
          [
            { key: 'queue' as const, label: `Mod Queue (${commPosts.length})` },
            { key: 'rules' as const, label: `Rules (${community.rules.length})` },
            { key: 'flairs' as const, label: `Post Flairs (${community.flairs.length})` },
            { key: 'settings' as const, label: 'Community Settings' },
          ]
        ).map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className="px-4 py-1.5 rounded-full font-semibold cursor-pointer shrink-0"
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

      {/* 1. MOD QUEUE */}
      {tab === 'queue' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-[11px]">
            {(
              [
                { key: 'all' as const, label: 'All Posts' },
                { key: 'reported' as const, label: 'Reported' },
                { key: 'removed' as const, label: 'Removed' },
              ]
            ).map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setQueueFilter(f.key)}
                className="px-3 py-1 rounded-full border font-semibold cursor-pointer"
                style={
                  queueFilter === f.key
                    ? {
                        backgroundColor: 'var(--accent-tint)',
                        borderColor: 'var(--accent-primary)',
                        color: 'var(--accent-primary)',
                      }
                    : {
                        backgroundColor: 'var(--bg-pill)',
                        borderColor: 'var(--border-hairline)',
                      }
                }
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredQueuePosts.map((post) => (
            <div
              key={post.id}
              className="rounded-2xl border p-4 space-y-2.5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <div className="flex items-center justify-between text-[11px]">
                <span style={{ color: 'var(--text-secondary)' }}>
                  Posted by <strong>u/{post.authorUsername}</strong> • {post.createdAt}
                </span>
                <div className="flex items-center gap-1.5">
                  {post.reportedReason && (
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                      style={{
                        backgroundColor: 'var(--upvote-bg)',
                        color: 'var(--upvote-text)',
                      }}
                    >
                      Reported: {post.reportedReason}
                    </span>
                  )}
                  {post.isRemovedByMod && (
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                      style={{
                        backgroundColor: 'var(--bg-pill)',
                        color: 'var(--accent-primary)',
                      }}
                    >
                      Removed
                    </span>
                  )}
                  {post.isApprovedByMod && !post.isRemovedByMod && (
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1"
                      style={{
                        backgroundColor: 'var(--accent-tint)',
                        color: 'var(--online-indicator)',
                      }}
                    >
                      <CheckIcon size={11} />
                      <span>Approved</span>
                    </span>
                  )}
                </div>
              </div>

              <Link
                to={`/p/${post.communityName}/comments/${post.id}`}
                className="block font-serif-display text-base font-bold hover:underline"
              >
                {post.title}
              </Link>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => moderateApprovePost(post.id)}
                  className="h-7 px-3 rounded-full border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-pill)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <CheckIcon size={12} />
                  <span>Approve</span>
                </button>
                <button
                  type="button"
                  onClick={() => moderateRemovePost(post.id)}
                  className="h-7 px-3 rounded-full border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--upvote-bg)',
                    borderColor: 'var(--upvote-border)',
                    color: 'var(--upvote-text)',
                  }}
                >
                  <CloseIcon size={12} />
                  <span>Remove</span>
                </button>
                <button
                  type="button"
                  onClick={() => togglePinPost(post.id)}
                  className="h-7 px-3 rounded-full border text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-pill)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <PinIcon size={11} />
                  <span>{post.isPinned ? 'Unpin' : 'Pin'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleLockPost(post.id)}
                  className="h-7 px-3 rounded-full border text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-pill)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <LockIcon size={11} />
                  <span>{post.isLocked ? 'Unlock' : 'Lock'}</span>
                </button>
              </div>
            </div>
          ))}

          {commComments.length > 0 && (
            <div className="pt-2">
              <h3 className="text-[13px] font-bold mb-2">Recent Comments in {community.displayName}</h3>
              <div className="space-y-2">
                {commComments.slice(0, 4).map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl border p-3 flex items-center justify-between gap-3 text-[12px]"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-hairline)',
                    }}
                  >
                    <div className="min-w-0">
                      <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                        u/{c.authorUsername} • {c.createdAt}
                      </div>
                      <div className="truncate">{c.body}</div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => moderateApproveComment(c.id)}
                        className="h-7 px-2.5 rounded-full border text-[10px] font-semibold cursor-pointer"
                        style={{
                          backgroundColor: 'var(--bg-pill)',
                          borderColor: 'var(--border-hairline)',
                        }}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => moderateRemoveComment(c.id)}
                        className="h-7 px-2.5 rounded-full border text-[10px] font-semibold cursor-pointer"
                        style={{
                          color: 'var(--accent-primary)',
                          borderColor: 'var(--border-hairline)',
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. RULES */}
      {tab === 'rules' && (
        <div
          className="rounded-2xl border p-5 space-y-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <form onSubmit={handleAddRule} className="flex gap-2">
            <input
              type="text"
              value={newRuleText}
              onChange={(e) => setNewRuleText(e.target.value)}
              placeholder="Add a new community rule..."
              className="flex-1 h-9 px-3.5 rounded-xl border text-[12px] outline-none"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
              }}
            />
            <button
              type="submit"
              className="h-9 px-4 rounded-full text-[12px] font-semibold text-white inline-flex items-center gap-1 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              <PlusIcon size={12} />
              <span>Add Rule</span>
            </button>
          </form>

          <div className="divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
            {community.rules.map((r, idx) => (
              <div key={idx} className="py-3 flex items-center justify-between gap-3 text-[13px]">
                <span>
                  <strong>{idx + 1}.</strong> {r}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateCommunityDetails(community.name, {
                      rules: community.rules.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-[11px] font-semibold hover:underline cursor-pointer shrink-0"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. FLAIRS */}
      {tab === 'flairs' && (
        <div
          className="rounded-2xl border p-5 space-y-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <form onSubmit={handleAddFlair} className="flex gap-2">
            <input
              type="text"
              value={newFlairText}
              onChange={(e) => setNewFlairText(e.target.value)}
              placeholder="New post flair tag..."
              className="flex-1 h-9 px-3.5 rounded-xl border text-[12px] outline-none"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
              }}
            />
            <button
              type="submit"
              className="h-9 px-4 rounded-full text-[12px] font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              + Add Flair
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            {community.flairs.map((f) => (
              <span
                key={f}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-[12px] font-medium"
                style={{
                  backgroundColor: 'var(--bg-pill)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <span>{f}</span>
                <button
                  type="button"
                  onClick={() =>
                    updateCommunityDetails(community.name, {
                      flairs: community.flairs.filter((item) => item !== f),
                    })
                  }
                  aria-label={`Remove flair ${f}`}
                  className="hover:opacity-75 cursor-pointer inline-flex items-center"
                >
                  <CloseIcon size={12} />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 4. SETTINGS */}
      {tab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="rounded-2xl border p-5 space-y-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div>
            <label className="block text-[12px] font-semibold mb-1">Community Status Tag</label>
            <input
              type="text"
              value={statusInput}
              onChange={(e) => setStatusInput(e.target.value)}
              placeholder="e.g. Active now"
              className="w-full h-9 px-3.5 rounded-xl border text-[13px] outline-none"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
              }}
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold mb-1">Community Description</label>
            <textarea
              rows={3}
              value={descInput}
              onChange={(e) => setDescInput(e.target.value)}
              className="w-full p-3.5 rounded-xl border text-[13px] outline-none"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
              }}
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="h-9 px-5 rounded-full text-[12px] font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              Save Community Settings
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
