import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { APPLE_BACKDROP_TRANSITION, APPLE_SHEET_VARIANTS } from '../../utils/appleMotion';
import { AwardTypeIcon, CheckIcon, CloseIcon } from '../icons/PineIcons';
import { StyleAvatarModal } from './StyleAvatarModal';

const AWARDS: {
  id: string;
  iconKey: 'pine' | 'brain' | 'coffee' | 'helpful' | 'paw' | 'gem';
  label: string;
  cost: string;
  desc: string;
}[] = [
  { id: 'aw-1', iconKey: 'pine', label: 'Golden Pine', cost: 'Free', desc: 'Celebrates an outstanding community contribution' },
  { id: 'aw-2', iconKey: 'brain', label: 'Mindblown', cost: 'Free', desc: 'When a post or comment completely changes your perspective' },
  { id: 'aw-3', iconKey: 'coffee', label: 'Coffee Boost', cost: '50 pts', desc: 'A warm thank-you for great effort' },
  { id: 'aw-4', iconKey: 'helpful', label: 'Helpful', cost: 'Free', desc: 'Clear, constructive, and genuinely useful' },
  { id: 'aw-5', iconKey: 'paw', label: 'Wholesome Paw', cost: 'Free', desc: 'Warms the whole community' },
  { id: 'aw-6', iconKey: 'gem', label: 'Systems Gem', cost: '100 pts', desc: 'Deep technical insight and rigor' },
];

const REPORT_REASONS = [
  'Breaks community rules',
  'Spam or unwanted commercial content',
  'Harassment or uncivil behavior',
  'Misinformation or manipulated media',
  'Sharing personal or confidential information',
  'Self-promotion without disclosure',
];

export const ActionModals: React.FC = () => {
  const {
    awardTarget,
    setAwardTarget,
    awardPost,
    awardComment,
    reportTarget,
    setReportTarget,
    reportPost,
    reportComment,
    crosspostTarget,
    setCrosspostTarget,
    crosspostPost,
    communities,
  } = useApp();

  const navigate = useNavigate();

  const [selectedAward, setSelectedAward] = useState(AWARDS[0]);
  const [selectedReason, setSelectedReason] = useState(REPORT_REASONS[0]);
  const [crosspostComm, setCrosspostComm] = useState(communities[0]?.name || 'general');
  const [crosspostTitle, setCrosspostTitle] = useState('');

  return (
    <>
      {/* 1. Give Award Modal */}
      <AnimatePresence>
        {awardTarget && (
          <motion.div
            key="award-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={APPLE_BACKDROP_TRANSITION}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setAwardTarget(null);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[3px]"
          >
            <motion.div
              key="award-dialog"
              role="dialog"
              aria-label="Give Award"
              variants={APPLE_SHEET_VARIANTS}
              initial="initial"
              animate="animate"
              exit="exit"
              className="aqua-dialog relative w-full max-w-md rounded-2xl p-6 z-10"
            >
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-serif-display text-xl font-bold">Give an Award</h2>
              <button
                type="button"
                onClick={() => setAwardTarget(null)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                style={{ backgroundColor: 'var(--bg-pill)' }}
              >
                <CloseIcon size={14} />
              </button>
            </div>
            {awardTarget.title && (
              <p className="text-[12px] mb-3 truncate" style={{ color: 'var(--text-secondary)' }}>
                Rewarding: <strong>{awardTarget.title}</strong>
              </p>
            )}
            <div className="grid grid-cols-2 gap-2.5 mb-4">
              {AWARDS.map((aw) => {
                const isSel = selectedAward.id === aw.id;
                return (
                  <button
                    key={aw.id}
                    type="button"
                    onClick={() => setSelectedAward(aw)}
                    className="p-3 rounded-xl border text-left transition-all cursor-pointer"
                    style={{
                      backgroundColor: isSel ? 'var(--accent-tint)' : 'var(--bg-canvas)',
                      borderColor: isSel ? 'var(--accent-primary)' : 'var(--border-hairline)',
                    }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span style={{ color: 'var(--accent-primary)' }}>
                        <AwardTypeIcon kind={aw.iconKey} size={20} />
                      </span>
                      <span className="text-[10px] font-bold" style={{ color: 'var(--ai-secondary)' }}>
                        {aw.cost}
                      </span>
                    </div>
                    <div className="text-[12px] font-bold">{aw.label}</div>
                    <div className="text-[10px] line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                      {aw.desc}
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAwardTarget(null)}
                className="h-9 px-4 rounded-full border text-[12px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-pill)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (awardTarget.kind === 'post') {
                    awardPost(awardTarget.id, selectedAward.label);
                  } else {
                    awardComment(awardTarget.id, selectedAward.label);
                  }
                  setAwardTarget(null);
                }}
                className="h-9 px-5 rounded-full text-[12px] font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                <AwardTypeIcon kind={selectedAward.iconKey} size={14} />
                <span>Give {selectedAward.label}</span>
              </button>
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Report Modal */}
      <AnimatePresence>
        {reportTarget && (
          <motion.div
            key="report-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={APPLE_BACKDROP_TRANSITION}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setReportTarget(null);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[3px]"
          >
            <motion.div
              key="report-dialog"
              role="dialog"
              aria-label="Submit a report"
              variants={APPLE_SHEET_VARIANTS}
              initial="initial"
              animate="animate"
              exit="exit"
              className="aqua-dialog relative w-full max-w-md rounded-2xl p-6 z-10"
            >
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-serif-display text-xl font-bold">Submit a report</h2>
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                style={{ backgroundColor: 'var(--bg-pill)' }}
              >
                <CloseIcon size={14} />
              </button>
            </div>
            <p className="text-[12px] mb-4" style={{ color: 'var(--text-secondary)' }}>
              Thanks for looking out for yourself and your fellow community members by reporting things that break the rules.
            </p>
            <div className="space-y-2 mb-5">
              {REPORT_REASONS.map((reason) => {
                const isSel = selectedReason === reason;
                return (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => setSelectedReason(reason)}
                    className="w-full px-3.5 py-2.5 rounded-xl border text-left text-[12px] font-medium flex items-center justify-between cursor-pointer"
                    style={{
                      backgroundColor: isSel ? 'var(--accent-tint)' : 'var(--bg-canvas)',
                      borderColor: isSel ? 'var(--accent-primary)' : 'var(--border-hairline)',
                    }}
                  >
                    <span>{reason}</span>
                    {isSel && (
                      <span className="inline-flex items-center" style={{ color: 'var(--accent-primary)' }}>
                        <CheckIcon size={14} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                className="h-9 px-4 rounded-full border text-[12px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-pill)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (reportTarget.kind === 'post') {
                    reportPost(reportTarget.id, selectedReason);
                  } else {
                    reportComment(reportTarget.id, selectedReason);
                  }
                  setReportTarget(null);
                }}
                className="h-9 px-5 rounded-full text-[12px] font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                Submit Report
              </button>
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. Crosspost Modal */}
      <AnimatePresence>
        {crosspostTarget && (
          <motion.div
            key="crosspost-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={APPLE_BACKDROP_TRANSITION}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setCrosspostTarget(null);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[3px]"
          >
            <motion.div
              key="crosspost-dialog"
              role="dialog"
              aria-label="Crosspost to a community"
              variants={APPLE_SHEET_VARIANTS}
              initial="initial"
              animate="animate"
              exit="exit"
              className="aqua-dialog relative w-full max-w-md rounded-2xl p-6 z-10"
            >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif-display text-xl font-bold">Crosspost to a community</h2>
              <button
                type="button"
                onClick={() => setCrosspostTarget(null)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                style={{ backgroundColor: 'var(--bg-pill)' }}
              >
                <CloseIcon size={14} />
              </button>
            </div>
            <div className="space-y-3.5">
              <div>
                <label className="block text-[12px] font-semibold mb-1">Choose a destination community</label>
                <select
                  value={crosspostComm}
                  onChange={(e) => setCrosspostComm(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border text-[13px] outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {communities.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.displayName} ({c.memberCountLabel})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-semibold mb-1">Title</label>
                <input
                  type="text"
                  value={crosspostTitle || crosspostTarget.title}
                  onChange={(e) => setCrosspostTitle(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl border text-[13px] outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCrosspostTarget(null)}
                  className="h-9 px-4 rounded-full border text-[12px] font-semibold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-pill)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const created = await crosspostPost(
                      crosspostTarget.id,
                      crosspostComm,
                      crosspostTitle || crosspostTarget.title
                    );
                    setCrosspostTarget(null);
                    setCrosspostTitle('');
                    if (created) {
                      navigate(`/p/${created.communityName}/comments/${created.id}`);
                    }
                  }}
                  className="h-9 px-5 rounded-full text-[12px] font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                >
                  Post Crosspost
                </button>
              </div>
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. Style Avatar Modal */}
      <StyleAvatarModal />
    </>
  );
};
