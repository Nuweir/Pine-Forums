import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import type { AchievementItem } from '../types';
import { AchievementIcon, ArrowLeftIcon } from '../components/icons/PineIcons';

export const AchievementsPage: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const { achievements, currentUser } = useApp();
  const [selectedAch, setSelectedAch] = useState<AchievementItem | null>(null);

  const gettingStarted = achievements.filter((a) => a.category === 'getting-started');
  const streak = achievements.filter((a) => a.category === 'streak');
  const exploration = achievements.filter((a) => a.category === 'exploration');

  const sections = [
    {
      title: 'Getting Started',
      subtitle: `${gettingStarted.filter((a) => a.unlocked).length} of ${gettingStarted.length} unlocked`,
      items: gettingStarted,
    },
    {
      title: 'Pine Streak',
      subtitle: `${streak.filter((a) => a.unlocked).length} of ${streak.length} unlocked`,
      items: streak,
    },
    {
      title: 'Exploration',
      subtitle: `${exploration.filter((a) => a.unlocked).length} of ${exploration.length} unlocked`,
      items: exploration,
    },
  ];

  const targetUser = username || currentUser?.username || 'demo_user';

  return (
    <div className="w-full max-w-[732px] mx-auto pt-5 pb-24 md:pb-12 px-4">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link
            to={`/u/${targetUser}`}
            aria-label="Back to profile"
            className="w-8 h-8 rounded-full border flex items-center justify-center hover:opacity-80"
            style={{
              backgroundColor: 'var(--bg-pill)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <ArrowLeftIcon size={15} />
          </Link>
          <div>
            <h1 className="font-serif-display text-2xl font-bold">Achievements</h1>
            <p className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
              u/{targetUser} • {achievements.filter((a) => a.unlocked).length} of {achievements.length} unlocked
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-8">
        {sections.map((sec) => (
          <section key={sec.title}>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-[15px] font-bold">{sec.title}</h2>
                <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  {sec.subtitle}
                </div>
              </div>
              <span className="text-[12px] font-semibold" style={{ color: 'var(--accent-primary)' }}>
                View all
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {sec.items.map((ach) => (
                <button
                  key={ach.id}
                  type="button"
                  onClick={() => setSelectedAch(ach)}
                  className="rounded-2xl border p-4 flex flex-col items-center text-center transition-transform hover:scale-[1.02] cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: ach.unlocked ? 'var(--ai-secondary)' : 'var(--border-hairline)',
                    opacity: ach.unlocked ? 1 : 0.65,
                  }}
                >
                  <div
                    className="w-16 h-16 rounded-full border-2 flex items-center justify-center mb-2.5 shadow-sm"
                    style={{
                      backgroundColor: ach.unlocked ? 'var(--accent-tint)' : 'var(--bg-pill)',
                      borderColor: ach.unlocked ? 'var(--ai-secondary)' : 'var(--border-hairline)',
                      color: ach.unlocked ? 'var(--accent-primary)' : 'var(--text-secondary)',
                    }}
                  >
                    <AchievementIcon name={ach.icon} size={28} />
                  </div>
                  <div className="text-[12px] font-bold leading-snug mb-0.5">{ach.title}</div>
                  <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                    {ach.unlocked ? ach.unlockedAt : `${ach.progress}/${ach.maxProgress}`}
                  </div>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Achievement Detail Modal */}
      {selectedAch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setSelectedAch(null)}
          />
          <div
            role="dialog"
            aria-label={selectedAch.title}
            className="relative w-full max-w-sm rounded-2xl border p-6 text-center shadow-xl z-10 space-y-3"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <div
              className="w-20 h-20 rounded-full border-2 mx-auto flex items-center justify-center"
              style={{
                backgroundColor: selectedAch.unlocked ? 'var(--accent-tint)' : 'var(--bg-pill)',
                borderColor: selectedAch.unlocked ? 'var(--ai-secondary)' : 'var(--border-hairline)',
                color: selectedAch.unlocked ? 'var(--accent-primary)' : 'var(--text-secondary)',
              }}
            >
              <AchievementIcon name={selectedAch.icon} size={36} />
            </div>
            <h3 className="font-serif-display text-xl font-bold">{selectedAch.title}</h3>
            <p className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
              {selectedAch.description}
            </p>
            <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-pill)' }}>
              <div
                className="h-full"
                style={{
                  width: `${Math.min(100, (selectedAch.progress / selectedAch.maxProgress) * 100)}%`,
                  backgroundColor: 'var(--accent-primary)',
                }}
              />
            </div>
            <div className="text-[11px] font-semibold" style={{ color: 'var(--ai-secondary)' }}>
              {selectedAch.unlocked
                ? `Unlocked on ${selectedAch.unlockedAt}`
                : `Progress: ${selectedAch.progress} / ${selectedAch.maxProgress}`}
            </div>
            <button
              type="button"
              onClick={() => setSelectedAch(null)}
              className="w-full h-9 rounded-full text-[12px] font-semibold text-white cursor-pointer mt-2"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
