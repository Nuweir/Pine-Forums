import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { formatCount } from '../../utils/format';
import {
  AchievementIcon,
  BookOpenIcon,
  CakeIcon,
  ChatIcon,
  ChevronDownIcon,
  CloseIcon,
  CommunityAvatar,
  GlobeIcon,
  MailIcon,
  PencilIcon,
  ShareIcon,
  ShieldModIcon,
  StyleAvatarIcon,
} from '../icons/PineIcons';

const POPULAR_COMMUNITY_ORDER = ['general', 'gaming', 'technology', 'news', 'programming'];

export const RightSidebar: React.FC = () => {
  const {
    communities,
    joinedCommunities,
    toggleJoinCommunity,
    posts,
    comments,
    users,
    currentUser,
    recentPostIds,
    clearRecentPosts,
    achievements,
    toggleFollowUser,
    startChatWithUser,
    sendDirectMessage,
    setStyleAvatarModalOpen,
    showToast,
  } = useApp();

  const location = useLocation();
  const navigate = useNavigate();

  const [expandedRuleIdx, setExpandedRuleIdx] = useState<number | null>(0);
  const [guideModalOpen, setGuideModalOpen] = useState(false);
  const [messageModsOpen, setMessageModsOpen] = useState(false);
  const [modSubject, setModSubject] = useState('');
  const [modBody, setModBody] = useState('');
  const [relatedOpen, setRelatedOpen] = useState(false);

  // Detect active community or profile context
  const activeCommunity = React.useMemo(() => {
    const match = location.pathname.match(/^\/p\/([^/]+)/);
    if (!match) return null;
    const name = decodeURIComponent(match[1]);
    return communities.find((c) => c.name.toLowerCase() === name.toLowerCase()) ?? null;
  }, [location.pathname, communities]);

  const activeProfileUser = React.useMemo(() => {
    const match = location.pathname.match(/^\/u\/([^/]+)/);
    if (!match) return null;
    const uname = decodeURIComponent(match[1]);
    return users.find((u) => u.username.toLowerCase() === uname.toLowerCase()) ?? null;
  }, [location.pathname, users]);

  const popularCommunities = POPULAR_COMMUNITY_ORDER.map((name) =>
    communities.find((c) => c.name === name)
  ).filter((c): c is NonNullable<typeof c> => Boolean(c));

  const recentPosts = recentPostIds
    .map((id) => posts.find((p) => p.id === id && !p.isRemovedByMod))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const handleSendModMail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCommunity || !modBody.trim()) return;
    const modTarget = activeCommunity.moderators?.[0] || 'demo_user';
    sendDirectMessage(
      modTarget,
      `[Modmail p/${activeCommunity.name}] ${modSubject.trim() || 'Question for moderators'}`,
      modBody
    );
    setModSubject('');
    setModBody('');
    setMessageModsOpen(false);
  };

  return (
    <aside className="hidden xl:block w-[316px] shrink-0 pt-5 pb-12 space-y-4">
      {/* 1. Community Contextual Sidebar */}
      {activeCommunity && (
        <>
          <section
            className="rounded-[16px] border p-5 space-y-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            {/* Header with Join button */}
            <div className="flex items-center justify-between gap-2">
              <Link
                to={`/p/${activeCommunity.name}`}
                className="flex items-center gap-2.5 min-w-0 hover:opacity-85"
              >
                <CommunityAvatar community={activeCommunity} size="md" />
                <div className="min-w-0">
                  <h2 className="text-[14px] font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                    {activeCommunity.displayName}
                  </h2>
                  {activeCommunity.statusTag && (
                    <span
                      className="inline-block text-[10px] font-medium"
                      style={{ color: 'var(--ai-secondary)' }}
                    >
                      • {activeCommunity.statusTag}
                    </span>
                  )}
                </div>
              </Link>

              <button
                type="button"
                onClick={() => toggleJoinCommunity(activeCommunity.name)}
                className="h-7 px-3.5 rounded-full text-[11px] font-semibold border shrink-0 cursor-pointer"
                style={
                  joinedCommunities.includes(activeCommunity.name)
                    ? {
                        backgroundColor: 'var(--accent-tint)',
                        borderColor: 'var(--ai-secondary)',
                        color: 'var(--ai-secondary)',
                      }
                    : {
                        backgroundColor: 'var(--accent-primary)',
                        borderColor: 'var(--accent-primary)',
                        color: '#FFFFFF',
                      }
                }
              >
                {joinedCommunities.includes(activeCommunity.name) ? 'Joined' : 'Join'}
              </button>
            </div>

            <p className="text-[12px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {activeCommunity.description}
            </p>

            {/* Created & Public Metadata */}
            <div className="space-y-1.5 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              <div className="flex items-center gap-2">
                <CakeIcon size={14} />
                <span>Created {activeCommunity.createdDate || 'Jan 25, 2008'}</span>
              </div>
              <div className="flex items-center gap-2">
                <GlobeIcon size={14} />
                <span>Public</span>
              </div>
            </div>

            {/* Community Guide Button */}
            <button
              type="button"
              onClick={() => setGuideModalOpen(true)}
              className="w-full h-9 rounded-full border text-[12px] font-semibold flex items-center justify-center gap-2 hover:opacity-85 cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-pill)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            >
              <BookOpenIcon size={14} />
              <span>Community Guide</span>
            </button>

            {/* 2-Column Weekly Visitors / Contributions Stats */}
            <div
              className="grid grid-cols-2 gap-3 pt-3 border-t"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <div>
                <div className="text-[14px] font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                  {activeCommunity.weeklyVisitorsLabel || activeCommunity.memberCountLabel.split(' ')[0]}
                </div>
                <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                  Weekly visitors
                </div>
              </div>
              <div>
                <div className="text-[14px] font-bold tabular-nums flex items-center gap-1.5" style={{ color: 'var(--text-primary)' }}>
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: 'var(--online-indicator)' }}
                  />
                  <span>{activeCommunity.onlineCount.toLocaleString()}</span>
                </div>
                <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                  Online now
                </div>
              </div>
            </div>

            {/* Community Bookmarks */}
            <div className="pt-3 border-t space-y-2" style={{ borderColor: 'var(--border-hairline)' }}>
              <h3
                className="text-[10px] font-bold tracking-[0.06em] uppercase"
                style={{ color: 'var(--text-secondary)' }}
              >
                COMMUNITY BOOKMARKS
              </h3>
              <div className="space-y-1.5">
                {(
                  activeCommunity.bookmarks || [
                    { label: 'Wiki', url: '/resources/help' },
                    { label: 'Community Guidelines', url: '/resources/rules' },
                  ]
                ).map((bm, i) => (
                  <Link
                    key={i}
                    to={bm.url}
                    className="w-full h-8 px-3 rounded-full border text-[11px] font-semibold flex items-center justify-center hover:opacity-85"
                    style={{
                      backgroundColor: 'var(--bg-pill)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {bm.label}
                  </Link>
                ))}
                <button
                  type="button"
                  onClick={() => setRelatedOpen((r) => !r)}
                  className="w-full h-8 px-3 rounded-full border text-[11px] font-semibold flex items-center justify-center gap-1.5 hover:opacity-85 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-pill)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <span>Related Communities</span>
                  <ChevronDownIcon size={11} className={relatedOpen ? 'rotate-180' : ''} />
                </button>
                {relatedOpen && (
                  <div className="pt-1 pl-2 space-y-1">
                    {communities
                      .filter((c) => c.name !== activeCommunity.name)
                      .slice(0, 3)
                      .map((rc) => (
                        <Link
                          key={rc.id}
                          to={`/p/${rc.name}`}
                          className="flex items-center gap-2 py-1 text-[11px] font-medium hover:underline"
                        >
                          <CommunityAvatar community={rc} size="xs" />
                          <span>{rc.displayName}</span>
                        </Link>
                      ))}
                  </div>
                )}
              </div>
            </div>

            {/* Community Rules Accordion */}
            <div className="pt-3 border-t space-y-2" style={{ borderColor: 'var(--border-hairline)' }}>
              <h3
                className="text-[10px] font-bold tracking-[0.06em] uppercase"
                style={{ color: 'var(--text-secondary)' }}
              >
                {activeCommunity.displayName.toUpperCase()} RULES
              </h3>
              <div className="divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
                {activeCommunity.rules.map((rule, idx) => {
                  const detailed = activeCommunity.detailedRules?.[idx];
                  const isOpen = expandedRuleIdx === idx;
                  return (
                    <div key={idx} className="py-2">
                      <button
                        type="button"
                        onClick={() => setExpandedRuleIdx(isOpen ? null : idx)}
                        className="w-full flex items-start justify-between gap-2 text-left text-[11px] font-semibold cursor-pointer hover:opacity-85"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        <span className="flex items-start gap-2">
                          <span style={{ color: 'var(--text-secondary)' }}>{idx + 1}.</span>
                          <span>{detailed ? detailed.title : rule}</span>
                        </span>
                        <ChevronDownIcon
                          size={12}
                          className={`shrink-0 mt-0.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                        />
                      </button>
                      {isOpen && (
                        <p
                          className="mt-1.5 pl-4 text-[11px] leading-relaxed"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {detailed ? detailed.description : rule}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Moderators Section */}
            <div className="pt-3 border-t space-y-2.5" style={{ borderColor: 'var(--border-hairline)' }}>
              <div className="flex items-center justify-between">
                <h3
                  className="text-[10px] font-bold tracking-[0.06em] uppercase"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  MODERATORS
                </h3>
                <Link
                  to={`/p/${activeCommunity.name}/mod`}
                  className="text-[10px] font-bold hover:underline inline-flex items-center gap-1"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  <ShieldModIcon size={12} />
                  <span>Mod Tools</span>
                </Link>
              </div>

              <button
                type="button"
                onClick={() => setMessageModsOpen(true)}
                className="w-full h-8 rounded-full border text-[11px] font-semibold flex items-center justify-center gap-1.5 hover:opacity-85 cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-pill)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              >
                <MailIcon size={13} />
                <span>Message Mods</span>
              </button>

              <div className="space-y-1.5">
                {(activeCommunity.moderators || ['demo_user', 'user_one']).map((modName) => (
                  <Link
                    key={modName}
                    to={`/u/${modName}`}
                    className="flex items-center justify-between text-[11px] py-0.5 hover:underline"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
                        style={{ backgroundColor: 'var(--avatar-bg)' }}
                      >
                        {modName[0]?.toUpperCase()}
                      </span>
                      <span>u/{modName}</span>
                    </span>
                    <span
                      className="px-1.5 py-0.5 rounded text-[9px] font-semibold"
                      style={{
                        backgroundColor: 'var(--bg-pill)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      MOD
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          {/* Community Guide Modal */}
          {guideModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div
                className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
                onClick={() => setGuideModalOpen(false)}
              />
              <div
                className="relative w-full max-w-md rounded-2xl border p-6 shadow-xl z-10 space-y-4"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <CommunityAvatar community={activeCommunity} size="md" />
                    <h3 className="font-serif-display text-lg font-bold">
                      {activeCommunity.displayName} Guide
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setGuideModalOpen(false)}
                    aria-label="Close guide"
                    className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                    style={{ backgroundColor: 'var(--bg-pill)' }}
                  >
                    <CloseIcon size={13} />
                  </button>
                </div>
                <p className="text-[13px] leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                  {activeCommunity.guideText || activeCommunity.description}
                </p>
                <div
                  className="rounded-xl p-3.5 border space-y-1.5"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--ai-secondary)' }}>
                    Key Reminders
                  </div>
                  {activeCommunity.rules.slice(0, 3).map((r, i) => (
                    <div key={i} className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                      • {r}
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setGuideModalOpen(false)}
                  className="w-full h-9 rounded-full text-[13px] font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                >
                  Got It
                </button>
              </div>
            </div>
          )}

          {/* Message Mods Modal */}
          {messageModsOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div
                className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
                onClick={() => setMessageModsOpen(false)}
              />
              <div
                className="relative w-full max-w-md rounded-2xl border p-6 shadow-xl z-10"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-serif-display text-lg font-bold">
                    Message {activeCommunity.displayName} Moderators
                  </h3>
                  <button
                    type="button"
                    onClick={() => setMessageModsOpen(false)}
                    aria-label="Close message moderators"
                    className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                    style={{ backgroundColor: 'var(--bg-pill)' }}
                  >
                    <CloseIcon size={13} />
                  </button>
                </div>
                <form onSubmit={handleSendModMail} className="space-y-3">
                  <div>
                    <label className="block text-[12px] font-semibold mb-1">Subject</label>
                    <input
                      type="text"
                      required
                      value={modSubject}
                      onChange={(e) => setModSubject(e.target.value)}
                      placeholder="Question about a post or flair..."
                      className="w-full h-9 px-3 rounded-xl border text-[13px] outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold mb-1">Message</label>
                    <textarea
                      rows={3}
                      required
                      value={modBody}
                      onChange={(e) => setModBody(e.target.value)}
                      placeholder="Write your message to the moderation team..."
                      className="w-full p-3 rounded-xl border text-[13px] outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setMessageModsOpen(false)}
                      className="h-8 px-4 rounded-full border text-[12px] font-medium cursor-pointer"
                      style={{
                        backgroundColor: 'var(--bg-pill)',
                        borderColor: 'var(--border-hairline)',
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="h-8 px-4 rounded-full text-[12px] font-semibold text-white cursor-pointer"
                      style={{ backgroundColor: 'var(--accent-primary)' }}
                    >
                      Send Message
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </>
      )}

      {/* 2. Profile Contextual Sidebar */}
      {activeProfileUser && !activeCommunity && (
        <section
          className="rounded-[16px] border overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          {/* Profile Banner */}
          <div
            className="h-20 w-full relative"
            style={{
              background:
                activeProfileUser.bannerColor ||
                'linear-gradient(135deg, #78350F 0%, #C2410C 60%, #F59E0B 100%)',
            }}
          >
            {currentUser?.id === activeProfileUser.id && (
              <button
                type="button"
                onClick={() => setStyleAvatarModalOpen(true)}
                title="Customize profile banner & avatar"
                className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 cursor-pointer"
              >
                <PencilIcon size={12} />
              </button>
            )}
          </div>

          <div className="p-5 space-y-4">
            <div>
              <h2 className="font-serif-display text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                {activeProfileUser.displayName}
              </h2>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(window.location.href).catch(() => {});
                    showToast('Profile link copied to clipboard');
                  }}
                  className="h-7 px-3 rounded-full border text-[11px] font-semibold inline-flex items-center gap-1.5 hover:opacity-85 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-pill)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <ShareIcon size={11} />
                  <span>Share</span>
                </button>

                {currentUser?.id !== activeProfileUser.id && (
                  <>
                    <button
                      type="button"
                      onClick={() => toggleFollowUser(activeProfileUser.username)}
                      className="h-7 px-3.5 rounded-full text-[11px] font-semibold border cursor-pointer"
                      style={
                        activeProfileUser.isFollowed
                          ? {
                              backgroundColor: 'var(--accent-tint)',
                              borderColor: 'var(--ai-secondary)',
                              color: 'var(--ai-secondary)',
                            }
                          : {
                              backgroundColor: 'var(--accent-primary)',
                              borderColor: 'var(--accent-primary)',
                              color: '#FFFFFF',
                            }
                      }
                    >
                      {activeProfileUser.isFollowed ? 'Following' : 'Follow'}
                    </button>
                    <button
                      type="button"
                      onClick={() => startChatWithUser(activeProfileUser.username)}
                      className="h-7 px-3 rounded-full border text-[11px] font-semibold inline-flex items-center gap-1.5 hover:opacity-85 cursor-pointer"
                      style={{
                        backgroundColor: 'var(--bg-pill)',
                        borderColor: 'var(--border-hairline)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <ChatIcon size={12} />
                      <span>Chat</span>
                    </button>
                  </>
                )}
              </div>

              <div className="text-[11px] font-semibold mt-2.5 tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                {activeProfileUser.followersCount ?? 0} followers
              </div>
            </div>

            {/* 2x2 Stats Grid (Karma, Contributions, Pine Age, Active in, Gold) */}
            <div
              className="grid grid-cols-2 gap-3 pt-3 border-t text-[11px]"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <div>
                <div className="text-[13px] font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                  {activeProfileUser.karma.toLocaleString()}
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>Karma</div>
              </div>
              <div>
                <div className="text-[13px] font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                  {posts.filter((p) => p.authorId === activeProfileUser.id).length +
                    comments.filter((c) => c.authorId === activeProfileUser.id).length}
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>Contributions</div>
              </div>
              <div>
                <div className="text-[13px] font-bold" style={{ color: 'var(--text-primary)' }}>
                  {activeProfileUser.cakeDay}
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>Cake Day</div>
              </div>
              <div>
                <div className="text-[13px] font-bold" style={{ color: 'var(--text-primary)' }}>
                  {joinedCommunities.length} communities
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>Active in &gt;</div>
              </div>
              <div>
                <div className="text-[13px] font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                  {activeProfileUser.goldEarned ?? 0}
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>Awards earned</div>
              </div>
            </div>

            {/* Achievements Section */}
            <div className="pt-3 border-t space-y-2.5" style={{ borderColor: 'var(--border-hairline)' }}>
              <h3
                className="text-[10px] font-bold tracking-[0.06em] uppercase"
                style={{ color: 'var(--text-secondary)' }}
              >
                ACHIEVEMENTS
              </h3>
              <div className="flex items-center gap-2">
                <div className="flex -space-x-1.5">
                  {achievements
                    .filter((a) => a.unlocked)
                    .slice(0, 4)
                    .map((ach) => (
                      <span
                        key={ach.id}
                        title={ach.title}
                        className="w-8 h-8 rounded-full border flex items-center justify-center shadow-xs"
                        style={{
                          backgroundColor: 'var(--accent-tint)',
                          borderColor: 'var(--ai-secondary)',
                          color: 'var(--accent-primary)',
                        }}
                      >
                        <AchievementIcon name={ach.icon} size={15} />
                      </span>
                    ))}
                </div>
                <span className="text-[11px] leading-tight" style={{ color: 'var(--text-secondary)' }}>
                  Joined Pine, Secured Account + more
                </span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  {achievements.filter((a) => a.unlocked).length} unlocked
                </span>
                <Link
                  to={`/u/${activeProfileUser.username}/achievements`}
                  className="h-7 px-3 rounded-full border text-[11px] font-semibold inline-flex items-center hover:opacity-85"
                  style={{
                    backgroundColor: 'var(--bg-pill)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-primary)',
                  }}
                >
                  View All
                </Link>
              </div>
            </div>

            {/* Own Profile Settings Quick Links */}
            {currentUser?.id === activeProfileUser.id && (
              <div className="pt-3 border-t space-y-2.5" style={{ borderColor: 'var(--border-hairline)' }}>
                <h3
                  className="text-[10px] font-bold tracking-[0.06em] uppercase"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  SETTINGS
                </h3>
                <div className="space-y-2.5 text-[11px]">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="font-semibold">Profile</div>
                      <div style={{ color: 'var(--text-secondary)' }}>Customize your profile</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('/settings?tab=profile')}
                      className="h-7 px-3 rounded-full border font-semibold cursor-pointer"
                      style={{
                        backgroundColor: 'var(--bg-pill)',
                        borderColor: 'var(--border-hairline)',
                      }}
                    >
                      Update
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="font-semibold">Avatar</div>
                      <div style={{ color: 'var(--text-secondary)' }}>Style your avatar</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStyleAvatarModalOpen(true)}
                      className="h-7 px-3 rounded-full border font-semibold inline-flex items-center gap-1 cursor-pointer"
                      style={{
                        backgroundColor: 'var(--bg-pill)',
                        borderColor: 'var(--border-hairline)',
                      }}
                    >
                      <StyleAvatarIcon size={12} />
                      <span>Style</span>
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="font-semibold">Mod Tools</div>
                      <div style={{ color: 'var(--text-secondary)' }}>Moderate your communities</div>
                    </div>
                    <Link
                      to="/p/general/mod"
                      className="h-7 px-3 rounded-full border font-semibold inline-flex items-center"
                      style={{
                        backgroundColor: 'var(--bg-pill)',
                        borderColor: 'var(--border-hairline)',
                      }}
                    >
                      Mod Queue
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 3. DEFAULT HOME / POPULAR / FEED RIGHT SIDEBAR */}
      {!activeCommunity && !activeProfileUser && (
        <>
          {/* POPULAR COMMUNITIES Card */}
          <section
            className="rounded-[16px] border p-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <h2
              className="text-[9px] font-bold tracking-[0.06em] uppercase mb-4"
              style={{ color: 'var(--text-secondary)' }}
            >
              POPULAR COMMUNITIES
            </h2>

            <div className="space-y-3.5">
              {popularCommunities.map((comm, idx) => {
                const isJoined = joinedCommunities.includes(comm.name);
                return (
                  <div key={comm.id} className="flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-3 font-serif-display font-normal text-[12px] tabular-nums shrink-0"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {idx + 1}
                      </span>
                      <CommunityAvatar community={comm} size="md" />
                      <div className="min-w-0">
                        <Link
                          to={`/p/${comm.name}`}
                          className="block text-[11px] font-bold truncate hover:underline"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {comm.displayName}
                        </Link>
                        <span className="block text-[9px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                          {comm.memberCountLabel}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleJoinCommunity(comm.name)}
                      className="shrink-0 w-[54px] h-[25px] rounded-full text-[9px] font-bold border transition-all duration-150 active:scale-95 cursor-pointer flex items-center justify-center"
                      style={
                        isJoined
                          ? {
                              backgroundColor: 'var(--accent-tint)',
                              borderColor: 'var(--ai-secondary)',
                              color: 'var(--ai-secondary)',
                            }
                          : {
                              backgroundColor: 'var(--bg-surface)',
                              borderColor: 'var(--border-action-pill)',
                              color: 'var(--text-primary)',
                            }
                      }
                    >
                      {isJoined ? 'Joined' : '+ Join'}
                    </button>
                  </div>
                );
              })}
            </div>

            <div
              className="mt-4 pt-3 border-t"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <Link
                to="/explore"
                className="text-[11px] font-semibold hover:underline inline-flex items-center gap-1"
                style={{ color: 'var(--accent-primary)' }}
              >
                See more communities →
              </Link>
            </div>
          </section>

          {/* RECENT POSTS Card */}
          {recentPosts.length > 0 && (
            <section
              className="rounded-[16px] border p-5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <div className="flex items-center justify-between mb-3.5">
                <h2
                  className="text-[9px] font-bold tracking-[0.06em] uppercase"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  RECENT POSTS
                </h2>
                <button
                  type="button"
                  onClick={clearRecentPosts}
                  className="text-[9px] font-bold hover:underline cursor-pointer"
                  style={{ color: 'var(--ai-secondary)' }}
                >
                  Clear
                </button>
              </div>

              <div className="divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
                {recentPosts.map((post, i) => (
                  <Link
                    key={post.id}
                    to={`/p/${post.communityName}/comments/${post.id}`}
                    className={`flex items-start justify-between gap-3 hover:opacity-85 transition-opacity ${
                      i === 0 ? 'pb-3' : 'py-3'
                    } ${i === recentPosts.length - 1 ? 'pb-0' : ''}`}
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-[9px] mb-0.5" style={{ color: 'var(--text-secondary)' }}>
                        p/{post.communityName} • {post.createdAt.replace(' hr. ago', 'h ago')}
                      </div>
                      <h3
                        className="text-[11px] font-bold leading-[14px] line-clamp-2 mb-1"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {post.title}
                      </h3>
                      <div className="text-[9px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                        {formatCount(post.score)} upvotes • {formatCount(post.commentCount)} comments
                      </div>
                    </div>
                    {(post.imageUrl || post.thumbnailUrl) && (
                      <img
                        src={post.imageUrl || post.thumbnailUrl}
                        alt=""
                        className="w-12 h-12 rounded-[8px] object-cover shrink-0 border"
                        style={{ borderColor: 'var(--border-hairline)' }}
                      />
                    )}
                  </Link>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {/* Right Sidebar Legal Footer */}
      <div className="px-2 pt-2 text-[11px] space-y-1.5" style={{ color: 'var(--text-secondary)' }}>
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          <Link to="/resources/rules" className="hover:underline">
            Pine Forums Rules
          </Link>
          <Link to="/resources/privacy" className="hover:underline">
            Privacy Policy
          </Link>
          <Link to="/resources/agreement" className="hover:underline">
            User Agreement
          </Link>
          <Link to="/resources/accessibility" className="hover:underline">
            Accessibility
          </Link>
        </div>
        <div className="text-[10px]">Pine Forums, Inc. © 2026. All rights reserved.</div>
      </div>
    </aside>
  );
};
