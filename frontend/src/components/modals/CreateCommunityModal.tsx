import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { useApp } from '../../context/AppContext';
import { CloseIcon, TopicIcon } from '../icons/PineIcons';

gsap.registerPlugin(useGSAP);

const COMMUNITY_TOPICS = [
  'Anime & Cosplay',
  'Art',
  'Business & Finance',
  'Collectibles & Hobbies',
  'Education & Career',
  'Food & Drinks',
  'Games',
  'Home & Garden',
  'Internet Culture',
  'Movies & TV',
  'Music',
  'Nature & Outdoors',
  'News & Politics',
  'Q&As & Stories',
  'Reading & Writing',
  'Sciences',
  'Technology',
];

export const CreateCommunityModal: React.FC = () => {
  const { createCommunityModalOpen, setCreateCommunityModalOpen, createCommunity } = useApp();
  const navigate = useNavigate();
  const dialogRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!createCommunityModalOpen || !dialogRef.current) return;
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
    { dependencies: [createCommunityModalOpen] }
  );

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('Technology');
  const [privacyType, setPrivacyType] = useState<'public' | 'restricted' | 'private'>('public');
  const [flairsInput, setFlairsInput] = useState('Discussion, Question, Showcase');
  const [error, setError] = useState<string | null>(null);

  if (!createCommunityModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const flairs = flairsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const cleanCategory = selectedTopic.trim();
    const res = await createCommunity(name, description, flairs, cleanCategory, privacyType);
    if (!res.ok) {
      setError(res.error || 'Could not create community');
      return;
    }
    const cleanName = name.trim().replace(/^p\//i, '').replace(/[^a-zA-Z0-9_]/g, '').toLowerCase();
    setName('');
    setDescription('');
    setCreateCommunityModalOpen(false);
    navigate(`/p/${cleanName}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={() => setCreateCommunityModalOpen(false)}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-label="Start a community"
        className="relative w-full max-w-xl rounded-2xl border p-6 shadow-xl z-10 max-h-[90vh] overflow-y-auto"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-serif-display text-xl font-bold">Start a community</h2>
          <button
            type="button"
            onClick={() => setCreateCommunityModalOpen(false)}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full flex items-center justify-center hover:opacity-70 cursor-pointer"
            style={{ backgroundColor: 'var(--bg-pill)' }}
          >
            <CloseIcon size={14} />
          </button>
        </div>
        <p className="text-[12px] mb-4" style={{ color: 'var(--text-secondary)' }}>
          Build a home for conversations around a topic you care about.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name & Description */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-semibold mb-1">Community Name</label>
              <div className="relative flex items-center">
                <span
                  className="absolute left-3.5 text-[13px] font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  p/
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="community_name"
                  className="w-full h-10 pl-8 pr-3.5 rounded-xl border text-[13px] outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-semibold mb-1">
                Post Flairs (comma-separated)
              </label>
              <input
                type="text"
                value={flairsInput}
                onChange={(e) => setFlairsInput(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border text-[13px] outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold mb-1">Description</label>
            <textarea
              rows={2}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this community about?"
              className="w-full p-3 rounded-xl border text-[13px] outline-none"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          {/* Topic Picker */}
          <div>
            <label className="block text-[12px] font-semibold mb-1.5">
              What will your community be about?
            </label>
            <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-1">
              {COMMUNITY_TOPICS.map((topic) => {
                const isSel = selectedTopic === topic;
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setSelectedTopic(topic)}
                    className="px-2.5 py-1 rounded-full text-[11px] font-medium border inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                    style={
                      isSel
                        ? {
                            backgroundColor: 'var(--accent-tint)',
                            borderColor: 'var(--accent-primary)',
                            color: 'var(--accent-primary)',
                          }
                        : {
                            backgroundColor: 'var(--bg-pill)',
                            borderColor: 'var(--border-hairline)',
                            color: 'var(--text-primary)',
                          }
                    }
                  >
                    <TopicIcon topic={topic} size={12} />
                    <span>{topic}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Community Type */}
          <div>
            <label className="block text-[12px] font-semibold mb-1.5">Community Type</label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { key: 'public', label: 'Public', desc: 'Anyone can view & post' },
                  { key: 'restricted', label: 'Restricted', desc: 'Anyone views, approved post' },
                  { key: 'private', label: 'Private', desc: 'Approved members only' },
                ] as const
              ).map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setPrivacyType(t.key)}
                  className="p-2.5 rounded-xl border text-left cursor-pointer"
                  style={
                    privacyType === t.key
                      ? {
                          backgroundColor: 'var(--accent-tint)',
                          borderColor: 'var(--accent-primary)',
                        }
                      : {
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-hairline)',
                        }
                  }
                >
                  <div className="text-[12px] font-bold">{t.label}</div>
                  <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                    {t.desc}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-[12px] font-medium" style={{ color: 'var(--accent-primary)' }}>
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setCreateCommunityModalOpen(false)}
              className="h-9 px-4 rounded-full text-[13px] font-medium border cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-pill)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-9 px-5 rounded-full text-[13px] font-semibold text-white cursor-pointer hover:opacity-90"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              Create Community
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
