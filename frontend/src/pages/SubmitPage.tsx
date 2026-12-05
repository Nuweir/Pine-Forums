import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import type { PostType } from '../types';
import { classifyImageUrl } from '../utils/nsfwDetector';
import { SensitiveImage } from '../components/ui/SensitiveImage';
import { CloseIcon, CommunityAvatar, DraftsIcon, LinkIcon, PlusIcon, TagIcon } from '../components/icons/PineIcons';

export const SubmitPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialComm = searchParams.get('community');

  const {
    communities,
    currentUser,
    createPost,
    drafts,
    saveDraft,
    setAuthModalOpen,
  } = useApp();

  const navigate = useNavigate();

  const [communityName, setCommunityName] = useState(
    initialComm || communities[0]?.name || 'general'
  );
  const [postType, setPostType] = useState<PostType>('text');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [pollOpts, setPollOpts] = useState<string[]>(['Option 1', 'Option 2']);
  const [flair, setFlair] = useState('');
  const [tagsOpen, setTagsOpen] = useState(false);
  const [isOc, setIsOc] = useState(false);
  const [isSpoiler, setIsSpoiler] = useState(false);
  const [isNsfw, setIsNsfw] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [mlScanStatus, setMlScanStatus] = useState<'idle' | 'scanning' | 'flagged' | 'safe'>('idle');
  const [mlScanDetail, setMlScanDetail] = useState<string>('');

  useEffect(() => {
    const trimmed = imageUrl.trim();
    if (postType !== 'image' || !trimmed) {
      setMlScanStatus('idle');
      setMlScanDetail('');
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(() => {
      setMlScanStatus('scanning');
      setMlScanDetail('');
      void classifyImageUrl(trimmed).then((res) => {
        if (cancelled) return;
        if (res?.isExplicit) {
          setIsNsfw(true);
          setMlScanStatus('flagged');
          setMlScanDetail(`${res.topClass} ${Math.round(res.confidence * 100)}%`);
        } else if (res) {
          setMlScanStatus('safe');
          setMlScanDetail(`${res.topClass} ${Math.round(res.confidence * 100)}%`);
        } else {
          setMlScanStatus('idle');
        }
      });
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [imageUrl, postType]);

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const selectedCommunity = communities.find(
    (c) => c.name.toLowerCase() === communityName.toLowerCase()
  );

  const insertFormat = (prefix: string, suffix = prefix) => {
    setBody((prev) => `${prev}${prev ? ' ' : ''}${prefix}text${suffix}`);
  };

  const handleSaveDraft = () => {
    if (!title.trim() && !body.trim()) return;
    saveDraft({
      kind: 'post',
      communityName,
      title: title.trim() || 'Untitled draft',
      body,
      flair: flair || undefined,
      postType,
      linkUrl: linkUrl || undefined,
      imageUrl: imageUrl || undefined,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    if (!title.trim()) return;
    const created = await createPost({
      communityName,
      title,
      body,
      imageUrl: postType === 'image' || postType === 'video' ? imageUrl : undefined,
      linkUrl: postType === 'link' ? linkUrl : undefined,
      postType,
      pollOptions: postType === 'poll' ? pollOpts.filter((o) => o.trim()) : undefined,
      flair: flair || undefined,
      isOc,
      isSpoiler,
      isNsfw,
    });
    if (created) {
      navigate(`/p/${created.communityName}/comments/${created.id}`);
    }
  };

  return (
    <div className="w-full max-w-[732px] mx-auto pt-5 pb-24 md:pb-12 px-4">
      {/* Header Row: Create post + Drafts button */}
      <div className="flex items-center justify-between mb-4">
        <h1 className="font-serif-display text-2xl font-bold">Create post</h1>
        <Link
          to="/drafts"
          className="h-9 px-4 rounded-full border text-[12px] font-semibold inline-flex items-center gap-2 hover:opacity-85"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
            color: 'var(--text-primary)',
          }}
        >
          <DraftsIcon size={14} />
          <span>Drafts</span>
          {drafts.length > 0 && (
            <span
              className="px-1.5 py-0.2 rounded-full text-[10px] font-bold"
              style={{
                backgroundColor: 'var(--accent-tint)',
                color: 'var(--accent-primary)',
              }}
            >
              {drafts.length}
            </span>
          )}
        </Link>
      </div>

      {/* Select Community Pill Selector */}
      <div className="mb-4 flex items-center gap-3">
        <div
          className="inline-flex items-center gap-2.5 h-10 pl-2.5 pr-4 rounded-full border"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <CommunityAvatar community={selectedCommunity} size="sm" />
          <select
            aria-label="Select Community"
            value={communityName}
            onChange={(e) => {
              setCommunityName(e.target.value);
              setFlair('');
            }}
            className="bg-transparent text-[13px] font-semibold outline-none cursor-pointer"
            style={{ color: 'var(--text-primary)' }}
          >
            {communities.map((c) => (
              <option key={c.id} value={c.name} style={{ backgroundColor: 'var(--bg-surface)' }}>
                {c.displayName} ({c.memberCountLabel})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Post Type Tabs (Text, Images & Video, Link, Poll) */}
      <div
        className="flex items-center gap-1 border-b mb-4 overflow-x-auto"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        {(
          [
            { key: 'text' as const, label: 'Text' },
            { key: 'image' as const, label: 'Images & Video' },
            { key: 'link' as const, label: 'Link' },
            { key: 'poll' as const, label: 'Poll' },
          ]
        ).map((tab) => {
          const isSel = postType === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setPostType(tab.key)}
              className="px-4 py-2.5 text-[13px] font-semibold border-b-2 transition-colors cursor-pointer shrink-0"
              style={{
                borderColor: isSel ? 'var(--accent-primary)' : 'transparent',
                color: isSel ? 'var(--accent-primary)' : 'var(--text-secondary)',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title Field with 300-char counter */}
        <div>
          <div className="relative">
            <input
              type="text"
              required
              maxLength={300}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title*"
              aria-label="Title"
              className="w-full h-12 px-4 rounded-2xl border text-[15px] font-medium outline-none"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
          <div className="text-right text-[11px] mt-1 pr-1" style={{ color: 'var(--text-secondary)' }}>
            {title.length}/300
          </div>
        </div>

        {/* Add tags / Flair Trigger Button */}
        <div>
          <button
            type="button"
            onClick={() => setTagsOpen((o) => !o)}
            className="h-8 px-3.5 rounded-full border text-[12px] font-semibold inline-flex items-center gap-1.5 hover:opacity-85 cursor-pointer"
            style={{
              backgroundColor: flair || isOc || isSpoiler || isNsfw ? 'var(--accent-tint)' : 'var(--bg-pill)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          >
            <TagIcon size={13} />
            <span>{flair ? `Flair: ${flair}` : 'Add tags & flair'}</span>
          </button>

          {tagsOpen && (
            <div
              className="mt-2 p-4 rounded-2xl border space-y-3"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              {selectedCommunity && selectedCommunity.flairs.length > 0 && (
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    {selectedCommunity.displayName} Flairs
                  </div>
                  <div className="flex flex-wrap gap-1.5">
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
                </div>
              )}

              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Content Tags
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: '+ OC (Original Content)', active: isOc, toggle: () => setIsOc((v) => !v) },
                    { label: '+ Spoiler', active: isSpoiler, toggle: () => setIsSpoiler((v) => !v) },
                    { label: '+ NSFW (18+)', active: isNsfw, toggle: () => setIsNsfw((v) => !v) },
                  ].map((tag) => (
                    <button
                      key={tag.label}
                      type="button"
                      onClick={tag.toggle}
                      className="px-3 py-1 rounded-full text-[11px] font-semibold border cursor-pointer"
                      style={
                        tag.active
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
                      {tag.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Conditional Fields by Post Type */}
        {postType === 'image' && (
          <div
            className="rounded-2xl border p-5 space-y-3"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <label className="block text-[12px] font-semibold">Image or Media URL</label>
              <label
                className="px-3 py-1 rounded-full text-[11px] font-semibold border cursor-pointer hover:opacity-85"
                style={{
                  backgroundColor: 'var(--bg-pill)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              >
                <span>Upload Image</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageFile}
                  className="hidden"
                />
              </label>
            </div>
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/image.png or upload a local file"
              className="w-full h-10 px-3.5 rounded-xl border text-[13px] outline-none"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            />
            {mlScanStatus !== 'idle' && (
              <div
                className="text-[11px] font-medium px-3 py-1.5 rounded-lg"
                style={
                  mlScanStatus === 'flagged'
                    ? {
                        backgroundColor: 'var(--aqua-red-tint)',
                        color: 'var(--aqua-danger)',
                      }
                    : {
                        backgroundColor: 'var(--bg-pill)',
                        color: 'var(--text-secondary)',
                      }
                }
              >
                {mlScanStatus === 'scanning' && 'Scanning image with on-device ML...'}
                {mlScanStatus === 'flagged' && `Sensitive content detected (${mlScanDetail}) — NSFW (18+) tag enabled automatically.`}
                {mlScanStatus === 'safe' && `On-device ML check passed (${mlScanDetail}).`}
              </div>
            )}
            {imageUrl && (
              <SensitiveImage
                src={imageUrl}
                alt="Preview"
                isNsfw={isNsfw}
                className="w-full max-h-56 object-cover block"
                containerClassName="relative w-full overflow-hidden rounded-xl border mt-2"
              />
            )}
          </div>
        )}

        {postType === 'link' && (
          <div>
            <input
              type="url"
              required
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="Link URL* (https://...)"
              className="w-full h-11 px-4 rounded-2xl border text-[13px] outline-none"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
        )}

        {postType === 'poll' && (
          <div
            className="rounded-2xl border p-4 space-y-2.5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <div className="text-[12px] font-semibold">Poll Options</div>
            {pollOpts.map((opt, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={opt}
                  onChange={(e) =>
                    setPollOpts((prev) => prev.map((item, i) => (i === idx ? e.target.value : item)))
                  }
                  placeholder={`Option ${idx + 1}`}
                  className="flex-1 h-9 px-3 rounded-xl border text-[13px] outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-primary)',
                  }}
                />
                {pollOpts.length > 2 && (
                  <button
                    type="button"
                    onClick={() => setPollOpts((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label={`Remove option ${idx + 1}`}
                    className="w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    <CloseIcon size={12} />
                  </button>
                )}
              </div>
            ))}
            {pollOpts.length < 6 && (
              <button
                type="button"
                onClick={() => setPollOpts((prev) => [...prev, `Option ${prev.length + 1}`])}
                className="h-8 px-3.5 rounded-full border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-pill)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <PlusIcon size={12} />
                <span>Add Option</span>
              </button>
            )}
          </div>
        )}

        {/* Body Text Field + Formatting Toolbar */}
        <div
          className="rounded-2xl border overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          {previewMode ? (
            <div className="p-4 min-h-[140px] space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--ai-secondary)' }}>
                Live Post Preview
              </div>
              <h3 className="font-serif-display text-lg font-bold">{title || 'Untitled Post'}</h3>
              <p className="text-[13px] whitespace-pre-wrap" style={{ color: 'var(--text-secondary)' }}>
                {body || 'No body text entered.'}
              </p>
            </div>
          ) : (
            <textarea
              rows={6}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Body text (optional)"
              aria-label="Post body text field"
              className="w-full p-4 bg-transparent text-[13px] outline-none resize-y"
              style={{ color: 'var(--text-primary)' }}
            />
          )}

          {/* Formatting Toolbar */}
          <div
            role="toolbar"
            aria-label="text formatting toolbar"
            className="px-3 py-2 border-t flex flex-wrap items-center justify-between gap-2 text-[12px]"
            style={{
              backgroundColor: 'var(--bg-header)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-secondary)',
            }}
          >
            <div className="flex flex-wrap items-center gap-1">
              {[
                { label: 'B', title: 'Bold', fn: () => insertFormat('**') },
                { label: 'i', title: 'Italic', fn: () => insertFormat('*') },
                { label: 'S̶', title: 'Strikethrough', fn: () => insertFormat('~~') },
                { label: 'X²', title: 'Superscript', fn: () => insertFormat('^(' , ')') },
                { label: 'TT', title: 'Heading', fn: () => insertFormat('\n## ', '') },
                { label: <LinkIcon size={13} />, title: 'Link', fn: () => insertFormat('[', '](https://)') },
                { label: '•≡', title: 'Bullet List', fn: () => insertFormat('\n- ', '') },
                { label: '1≡', title: 'Number List', fn: () => insertFormat('\n1. ', '') },
                { label: '<!>', title: 'Spoiler', fn: () => insertFormat('>!', '!<') },
                { label: '""', title: 'Quote Block', fn: () => insertFormat('\n> ', '') },
                { label: '</>', title: 'Code', fn: () => insertFormat('`') },
              ].map((btn) => (
                <button
                  key={btn.title}
                  type="button"
                  title={btn.title}
                  onClick={btn.fn}
                  className="w-7 h-7 rounded-lg flex items-center justify-center font-semibold hover:opacity-80 cursor-pointer"
                >
                  {btn.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setPreviewMode((p) => !p)}
              className="px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer"
              style={{
                backgroundColor: previewMode ? 'var(--accent-tint)' : 'var(--bg-pill)',
                borderColor: 'var(--border-hairline)',
                color: previewMode ? 'var(--accent-primary)' : 'var(--text-primary)',
              }}
            >
              {previewMode ? 'Edit' : 'Preview'}
            </button>
          </div>
        </div>

        {/* Save Draft & Post Buttons */}
        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            disabled={!title.trim() && !body.trim()}
            onClick={handleSaveDraft}
            className="h-10 px-5 rounded-full border text-[13px] font-semibold cursor-pointer disabled:opacity-40"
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
            className="h-10 px-6 rounded-full text-[13px] font-semibold text-white cursor-pointer disabled:opacity-40 hover:opacity-90"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            Post
          </button>
        </div>
      </form>
    </div>
  );
};
