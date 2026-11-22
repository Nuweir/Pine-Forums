import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { useApp } from '../../context/AppContext';
import type { PostType } from '../../types';
import { CloseIcon, ExternalLinkIcon } from '../icons/PineIcons';

gsap.registerPlugin(useGSAP);

export const CreatePostModal: React.FC = () => {
  const {
    createPostModalOpen,
    setCreatePostModalOpen,
    createPostDefaultCommunity,
    communities,
    createPost,
    saveDraft,
    drafts,
  } = useApp();
  const navigate = useNavigate();
  const dialogRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!createPostModalOpen || !dialogRef.current) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.from(dialogRef.current, {
        scale: 0.96,
        y: 8,
        opacity: 0,
        duration: 0.2,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    },
    { dependencies: [createPostModalOpen] }
  );

  const [selectedCommunityOverride, setSelectedCommunityOverride] = useState<string | null>(null);
  const communityName =
    selectedCommunityOverride || createPostDefaultCommunity || communities[0]?.name || 'general';
  const [postType, setPostType] = useState<PostType>('text');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [flair, setFlair] = useState('');
  const [isNsfw, setIsNsfw] = useState(false);
  const [isSpoiler, setIsSpoiler] = useState(false);
  const [isOc, setIsOc] = useState(false);

  if (!createPostModalOpen) return null;

  const selectedCommunity = communities.find((c) => c.name === communityName);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const post = await createPost({
      communityName,
      postType,
      title,
      body,
      imageUrl: postType === 'image' ? imageUrl : undefined,
      linkUrl: postType === 'link' ? linkUrl : undefined,
      flair: flair || undefined,
      isNsfw,
      isSpoiler,
      isOc,
    });
    if (post) {
      setTitle('');
      setBody('');
      setImageUrl('');
      setLinkUrl('');
      setFlair('');
      setIsNsfw(false);
      setIsSpoiler(false);
      setIsOc(false);
      setSelectedCommunityOverride(null);
      setCreatePostModalOpen(false);
      navigate(`/p/${post.communityName}/comments/${post.id}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={() => setCreatePostModalOpen(false)}
      />
      <div
        ref={dialogRef}
        className="relative w-full max-w-xl rounded-2xl border p-6 shadow-xl z-10 max-h-[90vh] overflow-y-auto"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <h2 className="font-serif-display text-xl font-bold">Create post</h2>
            <button
              type="button"
              onClick={() => {
                setCreatePostModalOpen(false);
                navigate(`/submit?community=${communityName}`);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer hover:opacity-80"
              style={{
                backgroundColor: 'var(--bg-pill)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-secondary)',
              }}
            >
              <span>Full Editor</span>
              <ExternalLinkIcon size={11} />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setCreatePostModalOpen(false);
                navigate('/drafts');
              }}
              className="px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-pill)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-secondary)',
              }}
            >
              Drafts ({drafts.length})
            </button>
            <button
              type="button"
              onClick={() => setCreatePostModalOpen(false)}
              aria-label="Close modal"
              className="w-8 h-8 rounded-full flex items-center justify-center hover:opacity-70 cursor-pointer"
              style={{ backgroundColor: 'var(--bg-pill)' }}
            >
              <CloseIcon size={14} />
            </button>
          </div>
        </div>

        {/* Post Type Tabs */}
        <div
          className="flex items-center gap-1 border-b mb-4"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          {(
            [
              { id: 'text', label: 'Text' },
              { id: 'image', label: 'Images & Video' },
              { id: 'link', label: 'Link' },
              { id: 'poll', label: 'Poll' },
            ] as const
          ).map((tab) => {
            const active = postType === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (tab.id === 'poll') {
                    setCreatePostModalOpen(false);
                    navigate(`/submit?community=${communityName}&type=poll`);
                    return;
                  }
                  setPostType(tab.id);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 text-[12px] font-semibold border-b-2 transition-colors cursor-pointer"
                style={{
                  borderColor: active ? 'var(--accent-primary)' : 'transparent',
                  color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                }}
              >
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[12px] font-semibold mb-1">Select a community</label>
            <select
              value={communityName}
              onChange={(e) => {
                setSelectedCommunityOverride(e.target.value);
                setFlair('');
              }}
              className="w-full h-10 px-3 rounded-xl border text-[13px] outline-none"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            >
              {communities.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.displayName} — {c.description.slice(0, 48)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[12px] font-semibold">
                Title <span style={{ color: 'var(--accent-primary)' }}>*</span>
              </label>
              <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                {title.length}/300
              </span>
            </div>
            <input
              type="text"
              required
              maxLength={300}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title"
              className="w-full h-10 px-3.5 rounded-xl border text-[13px] outline-none"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          {/* Tags & Flair */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { key: 'oc', label: '+ OC', active: isOc, toggle: () => setIsOc((v) => !v) },
                {
                  key: 'spoiler',
                  label: '+ Spoiler',
                  active: isSpoiler,
                  toggle: () => setIsSpoiler((v) => !v),
                },
                {
                  key: 'nsfw',
                  label: '+ NSFW (18+)',
                  active: isNsfw,
                  toggle: () => setIsNsfw((v) => !v),
                },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={t.toggle}
                  className="px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer"
                  style={
                    t.active
                      ? {
                          backgroundColor: 'var(--accent-primary)',
                          borderColor: 'var(--accent-primary)',
                          color: '#FFFFFF',
                        }
                      : {
                          backgroundColor: 'var(--bg-pill)',
                          borderColor: 'var(--border-hairline)',
                          color: 'var(--text-secondary)',
                        }
                  }
                >
                  {t.label}
                </button>
              ))}
            </div>

            {selectedCommunity && selectedCommunity.flairs.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {selectedCommunity.flairs.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFlair((prev) => (prev === f ? '' : f))}
                    className="px-3 py-1 rounded-full text-[11px] font-medium border cursor-pointer"
                    style={
                      flair === f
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
                    {f}
                  </button>
                ))}
              </div>
            )}
          </div>

          {postType === 'image' && (
            <div>
              <label className="block text-[12px] font-semibold mb-1">Image URL</label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/image.png"
                className="w-full h-10 px-3.5 rounded-xl border text-[13px] outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          )}

          {postType === 'link' && (
            <div>
              <label className="block text-[12px] font-semibold mb-1">Link URL *</label>
              <input
                type="url"
                required
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://example.com/article"
                className="w-full h-10 px-3.5 rounded-xl border text-[13px] outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          )}

          <div>
            <label className="block text-[12px] font-semibold mb-1">Body text (optional)</label>
            <textarea
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Body text (optional)"
              className="w-full p-3.5 rounded-xl border text-[13px] outline-none"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={!title.trim() && !body.trim()}
              onClick={() => {
                saveDraft({
                  communityName,
                  kind: 'post',
                  postType,
                  title: title || 'Untitled draft',
                  body,
                  flair: flair || undefined,
                  imageUrl: imageUrl || undefined,
                  linkUrl: linkUrl || undefined,
                });
              }}
              className="h-9 px-4 rounded-full text-[13px] font-semibold border cursor-pointer disabled:opacity-40"
              style={{
                backgroundColor: 'var(--bg-pill)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            >
              Save Draft
            </button>
            <button
              type="submit"
              disabled={!title.trim()}
              className="h-9 px-5 rounded-full text-[13px] font-semibold text-white cursor-pointer hover:opacity-90 disabled:opacity-40"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              Post
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
