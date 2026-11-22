import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { AccessoryIcon, AwardTypeIcon, CheckIcon, CloseIcon } from '../icons/PineIcons';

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

const AVATAR_COLORS = ['#F59E0B', '#C2410C', '#B45309', '#78350F', '#0F766E', '#1D4ED8', '#6D28D9'];
const BANNER_COLORS = [
  'linear-gradient(135deg, #78350F 0%, #C2410C 60%, #F59E0B 100%)',
  'linear-gradient(135deg, #431407 0%, #9A3412 60%, #EA580C 100%)',
  'linear-gradient(135deg, #1C1917 0%, #57534E 60%, #A8A29E 100%)',
  'linear-gradient(135deg, #134E4A 0%, #0F766E 60%, #2DD4BF 100%)',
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
    styleAvatarModalOpen,
    setStyleAvatarModalOpen,
    currentUser,
    updateAvatarStyle,
  } = useApp();

  const navigate = useNavigate();

  const [selectedAward, setSelectedAward] = useState(AWARDS[0]);
  const [selectedReason, setSelectedReason] = useState(REPORT_REASONS[0]);
  const [crosspostComm, setCrosspostComm] = useState(communities[0]?.name || 'general');
  const [crosspostTitle, setCrosspostTitle] = useState('');

  const [avatarColor, setAvatarColor] = useState(currentUser?.avatarColor || '#F59E0B');
  const [accessory, setAccessory] = useState<'none' | 'glasses' | 'crown' | 'headphones' | 'beanie'>(
    currentUser?.avatarAccessory || 'glasses'
  );
  const [bannerColor, setBannerColor] = useState(BANNER_COLORS[0]);

  return (
    <>
      {/* 1. Give Award Modal */}
      {awardTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setAwardTarget(null)}
          />
          <div
            role="dialog"
            aria-label="Give Award"
            className="relative w-full max-w-md rounded-2xl border p-6 shadow-xl z-10"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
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
          </div>
        </div>
      )}

      {/* 2. Report Modal */}
      {reportTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setReportTarget(null)}
          />
          <div
            role="dialog"
            aria-label="Submit a report"
            className="relative w-full max-w-md rounded-2xl border p-6 shadow-xl z-10"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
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
          </div>
        </div>
      )}

      {/* 3. Crosspost Modal */}
      {crosspostTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setCrosspostTarget(null)}
          />
          <div
            role="dialog"
            aria-label="Crosspost to a community"
            className="relative w-full max-w-md rounded-2xl border p-6 shadow-xl z-10"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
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
          </div>
        </div>
      )}

      {/* 4. Style Avatar Modal */}
      {styleAvatarModalOpen && currentUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setStyleAvatarModalOpen(false)}
          />
          <div
            role="dialog"
            aria-label="Edit Avatar"
            className="relative w-full max-w-md rounded-2xl border p-6 shadow-xl z-10 space-y-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-serif-display text-xl font-bold">Style Your Avatar</h2>
              <button
                type="button"
                onClick={() => setStyleAvatarModalOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                style={{ backgroundColor: 'var(--bg-pill)' }}
              >
                <CloseIcon size={14} />
              </button>
            </div>

            {/* Live Preview */}
            <div
              className="rounded-2xl overflow-hidden border"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <div className="h-16 w-full" style={{ background: bannerColor }} />
              <div className="p-4 flex items-center gap-3 -mt-8">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center font-serif-display text-2xl font-bold text-white border-4 relative"
                  style={{
                    backgroundColor: avatarColor,
                    borderColor: 'var(--bg-surface)',
                  }}
                >
                  {currentUser.initial}
                  {accessory !== 'none' && (
                    <span
                      className="absolute -top-2 -right-2 w-6 h-6 rounded-full border flex items-center justify-center shadow-xs"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-hairline)',
                        color: 'var(--accent-primary)',
                      }}
                    >
                      <AccessoryIcon kind={accessory} size={13} />
                    </span>
                  )}
                </div>
                <div className="pt-4">
                  <div className="text-[14px] font-bold">{currentUser.displayName}</div>
                  <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    u/{currentUser.username}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-semibold mb-1.5">Avatar Color</label>
              <div className="flex gap-2">
                {AVATAR_COLORS.map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setAvatarColor(col)}
                    className={`w-8 h-8 rounded-full border-2 cursor-pointer ${
                      avatarColor === col ? 'scale-110' : ''
                    }`}
                    style={{
                      backgroundColor: col,
                      borderColor: avatarColor === col ? 'var(--text-primary)' : 'transparent',
                    }}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-semibold mb-1.5">Accessory</label>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { key: 'none', label: 'None' },
                    { key: 'glasses', label: 'Glasses' },
                    { key: 'crown', label: 'Crown' },
                    { key: 'headphones', label: 'Headphones' },
                    { key: 'beanie', label: 'Beanie' },
                  ] as const
                ).map((acc) => (
                  <button
                    key={acc.key}
                    type="button"
                    onClick={() => setAccessory(acc.key)}
                    className="px-3 py-1.5 rounded-full text-[11px] font-semibold border inline-flex items-center gap-1.5 cursor-pointer"
                    style={
                      accessory === acc.key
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
                    {acc.key !== 'none' && <AccessoryIcon kind={acc.key} size={13} />}
                    <span>{acc.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-semibold mb-1.5">Profile Banner</label>
              <div className="grid grid-cols-2 gap-2">
                {BANNER_COLORS.map((bg, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setBannerColor(bg)}
                    className="h-9 rounded-xl border-2 cursor-pointer"
                    style={{
                      background: bg,
                      borderColor: bannerColor === bg ? 'var(--text-primary)' : 'transparent',
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStyleAvatarModalOpen(false)}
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
                  updateAvatarStyle(avatarColor, accessory, bannerColor);
                  setStyleAvatarModalOpen(false);
                }}
                className="h-9 px-5 rounded-full text-[12px] font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                Save Avatar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
