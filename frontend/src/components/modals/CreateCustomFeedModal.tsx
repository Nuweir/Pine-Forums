import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { APPLE_BACKDROP_TRANSITION, APPLE_SHEET_VARIANTS } from '../../utils/appleMotion';
import { CloseIcon } from '../icons/PineIcons';

export const CreateCustomFeedModal: React.FC = () => {
  const { createCustomFeedModalOpen, setCreateCustomFeedModalOpen, createCustomFeed } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [showOnProfile, setShowOnProfile] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const feed = await createCustomFeed({
      name,
      description,
      isPrivate,
      showOnProfile,
    });
    if (feed) {
      setName('');
      setDescription('');
      setCreateCustomFeedModalOpen(false);
      navigate(`/feeds/${feed.slug}`);
    }
  };

  return (
    <AnimatePresence>
      {createCustomFeedModalOpen && (
        <motion.div
          key="custom-feed-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={APPLE_BACKDROP_TRANSITION}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setCreateCustomFeedModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[3px]"
        >
          <motion.div
            key="custom-feed-dialog"
            role="dialog"
            aria-label="Create custom feed"
            variants={APPLE_SHEET_VARIANTS}
            initial="initial"
            animate="animate"
            exit="exit"
            className="aqua-dialog relative w-full max-w-md rounded-2xl p-6 z-10"
          >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif-display text-xl font-bold">Create custom feed</h2>
          <button
            type="button"
            onClick={() => setCreateCustomFeedModalOpen(false)}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full flex items-center justify-center hover:opacity-70 cursor-pointer"
            style={{ backgroundColor: 'var(--bg-pill)' }}
          >
            <CloseIcon size={14} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="text"
              required
              maxLength={50}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Name*"
              className="w-full h-11 px-4 rounded-xl border text-[13px] outline-none"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            />
            <div className="text-right text-[11px] mt-1" style={{ color: 'var(--text-secondary)' }}>
              {name.length}/50
            </div>
          </div>

          <div>
            <textarea
              rows={3}
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description"
              className="w-full p-3.5 rounded-xl border text-[13px] outline-none"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            />
            <div className="text-right text-[11px] mt-1" style={{ color: 'var(--text-secondary)' }}>
              {description.length}/500
            </div>
          </div>

          {/* Make private toggle */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-[13px] font-semibold">Make private</div>
              <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                Only viewable by you
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isPrivate}
              onClick={() => setIsPrivate((v) => !v)}
              className="w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer flex items-center"
              style={{
                backgroundColor: isPrivate ? 'var(--accent-primary)' : 'var(--border-action-pill)',
              }}
            >
              <span
                className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  isPrivate ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Show on profile toggle */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-[13px] font-semibold">Show on profile</div>
              <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                Display this feed on your profile so others can find it
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={showOnProfile}
              onClick={() => setShowOnProfile((v) => !v)}
              className="w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer flex items-center"
              style={{
                backgroundColor: showOnProfile
                  ? 'var(--accent-primary)'
                  : 'var(--border-action-pill)',
              }}
            >
              <span
                className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  showOnProfile ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateCustomFeedModalOpen(false)}
              className="h-9 px-4 rounded-full text-[12px] font-semibold border cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-pill)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-9 px-5 rounded-full text-[12px] font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              Submit
            </button>
          </div>
        </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
