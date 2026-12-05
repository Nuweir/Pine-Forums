import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { APPLE_BACKDROP_TRANSITION, APPLE_SPRINGS, projectMomentum } from '../../utils/appleMotion';
import {
  AllIcon,
  ChevronDownIcon,
  CommunityAvatar,
  ExploreIcon,
  HomeIcon,
  NewspaperIcon,
  PlusIcon,
  PopularIcon,
  SettingsIcon,
  SidebarCollapseIcon,
  StarIcon,
} from '../icons/PineIcons';

export const LeftSidebar: React.FC = () => {
  const {
    communities,
    joinedCommunities,
    toggleFavoriteCommunity,
    recentCommunities,
    customFeeds,
    toggleFavoriteCustomFeed,
    isSidebarCollapsed,
    setSidebarCollapsed,
    isMobileDrawerOpen,
    setMobileDrawerOpen,
    setCreateCommunityModalOpen,
    setCreateCustomFeedModalOpen,
  } = useApp();

  const [customFeedsExpanded, setCustomFeedsExpanded] = useState(true);
  const [recentExpanded, setRecentExpanded] = useState(true);
  const [communitiesExpanded, setCommunitiesExpanded] = useState(true);
  const [resourcesExpanded, setResourcesExpanded] = useState(true);

  const userCommunities = communities.filter((c) => joinedCommunities.includes(c.name));
  const recentCommunityObjs = recentCommunities
    .map((name) => communities.find((c) => c.name === name))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const navContent = (onNavigate?: () => void, isMobile = false) => (
    <div className="flex flex-col h-full justify-between py-4 px-3 select-none overflow-y-auto">
      <div className="space-y-4">
        {/* Primary Navigation */}
        <nav className="space-y-0.5" aria-label="Primary navigation">
          {[
            { to: '/', label: 'Home', icon: <HomeIcon size={18} /> },
            { to: '/popular', label: 'Popular', icon: <PopularIcon size={18} /> },
            { to: '/news', label: 'News', icon: <NewspaperIcon size={18} /> },
            { to: '/explore', label: 'Explore', icon: <ExploreIcon size={18} /> },
            { to: '/all', label: 'All', icon: <AllIcon size={18} /> },
          ].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={onNavigate}
              className={({ isActive }) =>
                `relative flex items-center gap-3 px-3.5 py-2 rounded-[9px] text-[13px] ${
                  isActive ? 'font-semibold' : 'aqua-source-item font-medium'
                }`
              }
              style={({ isActive }) => (isActive ? { color: 'var(--accent-primary)' } : undefined)}
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId={isMobile ? 'sidebar-glass-pill-mobile' : 'sidebar-glass-pill'}
                      transition={APPLE_SPRINGS.snappy}
                      style={{ borderRadius: 9 }}
                      className="absolute inset-0 liquid-glass-lens liquid-glass-lens-tinted pointer-events-none"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-3">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                </>
              )}
            </NavLink>
          ))}

          <button
            type="button"
            onClick={() => {
              onNavigate?.();
              setCreateCommunityModalOpen(true);
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-[13px] font-medium transition-colors aqua-source-item cursor-pointer text-left"
          >
            <PlusIcon size={17} />
            <span>Start a community</span>
          </button>
        </nav>

        <div className="border-t" style={{ borderColor: 'var(--border-hairline)' }} />

        {/* Communities List */}
        <div>
          <button
            type="button"
            onClick={() => setCommunitiesExpanded((v) => !v)}
            className="w-full flex items-center justify-between px-3.5 py-1 text-[10px] font-semibold tracking-[0.08em] uppercase cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <span>YOUR COMMUNITIES</span>
            <ChevronDownIcon
              size={12}
              className={`transition-transform duration-150 ${communitiesExpanded ? 'rotate-180' : ''}`}
            />
          </button>

          {communitiesExpanded && (
            <div className="mt-1 space-y-0.5">
              <Link
                to="/communities/manage"
                onClick={onNavigate}
                className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl text-[12px] font-medium transition-opacity hover:opacity-80"
                style={{ color: 'var(--text-secondary)' }}
              >
                <SettingsIcon size={14} />
                <span>Manage Communities</span>
              </Link>

              {userCommunities.length === 0 ? (
                <p className="px-3.5 py-2 text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                  Join communities from Explore to see them here.
                </p>
              ) : (
                userCommunities.map((comm) => (
                  <div
                    key={comm.id}
                    className="group flex items-center justify-between px-3.5 py-1.5 rounded-xl text-[13px] transition-colors hover:opacity-90"
                  >
                    <NavLink
                      to={`/p/${comm.name}`}
                      onClick={onNavigate}
                      className="flex items-center gap-2.5 min-w-0 flex-1"
                      style={({ isActive }) => ({
                        color: isActive ? 'var(--accent-primary)' : 'var(--text-primary)',
                        fontWeight: isActive ? 600 : 500,
                      })}
                    >
                      <CommunityAvatar community={comm} size="sm" />
                      <span className="truncate">{comm.displayName}</span>
                    </NavLink>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {comm.hasNotificationDot && (
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: 'var(--ai-secondary)' }}
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => toggleFavoriteCommunity(comm.name)}
                        aria-label={`Favorite ${comm.displayName}`}
                        className="p-0.5 opacity-60 hover:opacity-100 cursor-pointer"
                        style={{
                          color: comm.isFavorite ? 'var(--ai-secondary)' : 'var(--text-secondary)',
                        }}
                      >
                        <StarIcon size={13} filled={Boolean(comm.isFavorite)} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <div className="border-t" style={{ borderColor: 'var(--border-hairline)' }} />

        {/* CUSTOM FEEDS */}
        <div>
          <button
            type="button"
            onClick={() => setCustomFeedsExpanded((v) => !v)}
            className="w-full flex items-center justify-between px-3.5 py-1 text-[10px] font-semibold tracking-[0.08em] uppercase cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <span>CUSTOM FEEDS</span>
            <ChevronDownIcon
              size={12}
              className={`transition-transform duration-150 ${customFeedsExpanded ? 'rotate-180' : ''}`}
            />
          </button>

          {customFeedsExpanded && (
            <div className="mt-1 space-y-0.5">
              <button
                type="button"
                onClick={() => {
                  onNavigate?.();
                  setCreateCustomFeedModalOpen(true);
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-[12px] font-medium hover:opacity-80 cursor-pointer text-left"
                style={{ color: 'var(--text-primary)' }}
              >
                <PlusIcon size={15} />
                <span>Create Custom Feed</span>
              </button>

              {customFeeds.map((cf) => (
                <div
                  key={cf.id}
                  className="flex items-center justify-between px-3.5 py-1.5 rounded-xl text-[12px]"
                >
                  <NavLink
                    to={`/feeds/${cf.slug}`}
                    onClick={onNavigate}
                    className="flex items-center gap-2.5 min-w-0 flex-1 truncate"
                    style={({ isActive }) => ({
                      color: isActive ? 'var(--accent-primary)' : 'var(--text-primary)',
                      fontWeight: isActive ? 600 : 500,
                    })}
                  >
                    <span
                      className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold shrink-0"
                      style={{
                        backgroundColor: 'var(--accent-tint)',
                        color: 'var(--accent-primary)',
                      }}
                    >
                      {cf.name[0]?.toUpperCase()}
                    </span>
                    <span className="truncate">{cf.name}</span>
                  </NavLink>
                  <button
                    type="button"
                    onClick={() => toggleFavoriteCustomFeed(cf.id)}
                    aria-label={`Favorite ${cf.name}`}
                    className="p-0.5 opacity-60 hover:opacity-100 cursor-pointer"
                    style={{
                      color: cf.isFavorite ? 'var(--ai-secondary)' : 'var(--text-secondary)',
                    }}
                  >
                    <StarIcon size={12} filled={Boolean(cf.isFavorite)} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t" style={{ borderColor: 'var(--border-hairline)' }} />

        {/* RECENT COMMUNITIES */}
        {recentCommunityObjs.length > 0 && (
          <>
            <div>
              <button
                type="button"
                onClick={() => setRecentExpanded((v) => !v)}
                className="w-full flex items-center justify-between px-3.5 py-1 text-[10px] font-semibold tracking-[0.08em] uppercase cursor-pointer"
                style={{ color: 'var(--text-secondary)' }}
              >
                <span>RECENT</span>
                <ChevronDownIcon
                  size={12}
                  className={`transition-transform duration-150 ${recentExpanded ? 'rotate-180' : ''}`}
                />
              </button>

              {recentExpanded && (
                <div className="mt-1 space-y-0.5">
                  {recentCommunityObjs.map((comm) => (
                    <NavLink
                      key={`rec-${comm.id}`}
                      to={`/p/${comm.name}`}
                      onClick={onNavigate}
                      className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl text-[12px] hover:opacity-85"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      <CommunityAvatar community={comm} size="sm" />
                      <span className="truncate">{comm.displayName}</span>
                    </NavLink>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t" style={{ borderColor: 'var(--border-hairline)' }} />
          </>
        )}

        {/* RESOURCES */}
        <div>
          <button
            type="button"
            onClick={() => setResourcesExpanded((v) => !v)}
            className="w-full flex items-center justify-between px-3.5 py-1 text-[10px] font-semibold tracking-[0.08em] uppercase cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <span>RESOURCES</span>
            <ChevronDownIcon
              size={12}
              className={`transition-transform duration-150 ${resourcesExpanded ? 'rotate-180' : ''}`}
            />
          </button>

          {resourcesExpanded && (
            <div className="mt-1 space-y-0.5">
              {[
                { to: '/resources/about', label: 'About Pine Forums' },
                { to: '/resources/developers', label: 'Developer Platform' },
                { to: '/resources/rules', label: 'Pine Forums Rules' },
                { to: '/resources/moderation', label: 'Moderator Code of Conduct' },
                { to: '/resources/help', label: 'Pine Forums Help' },
                { to: '/resources/privacy', label: 'Privacy Policy' },
                { to: '/resources/agreement', label: 'User Agreement' },
                { to: '/resources/accessibility', label: 'Accessibility' },
              ].map((res) => (
                <Link
                  key={res.to}
                  to={res.to}
                  onClick={onNavigate}
                  className="block px-3.5 py-1.5 rounded-lg text-[12px] transition-opacity hover:opacity-80"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {res.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div
        className="px-3.5 pt-6 pb-2 text-[10px] tracking-[0.06em] uppercase"
        style={{ color: 'var(--text-secondary)' }}
      >
        PINE FORUMS, INC. © 2026
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Left Sidebar (272px, smoothly collapsible) */}
      <aside
        className="hidden md:block relative shrink-0 aqua-sidebar-surface overflow-x-clip"
        style={{
          width: isSidebarCollapsed ? '0px' : '272px',
          transition: 'width 240ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <div
          className="sticky top-16 h-[calc(100vh-4rem)] w-[272px]"
          style={{
            opacity: isSidebarCollapsed ? 0 : 1,
            transform: isSidebarCollapsed ? 'translateX(-16px)' : 'translateX(0px)',
            transition: 'opacity 180ms ease, transform 240ms cubic-bezier(0.22, 1, 0.36, 1)',
            pointerEvents: isSidebarCollapsed ? 'none' : 'auto',
          }}
        >
          {navContent()}
        </div>
      </aside>

      {/* Circular Sidebar Collapse Toggle (macOS Tahoe sidebar.left control) */}
      <button
        type="button"
        onClick={() => setSidebarCollapsed(!isSidebarCollapsed)}
        title={isSidebarCollapsed ? 'Show sidebar' : 'Hide sidebar'}
        aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className="hidden md:inline-flex items-center justify-center fixed top-[78px] z-30 w-7 h-7 rounded-full cursor-pointer transition-colors duration-150 hover:opacity-100"
        style={{
          left: isSidebarCollapsed ? '12px' : '258px',
          backgroundColor: 'var(--bg-surface)',
          color: 'var(--text-secondary)',
          border: '0.5px solid var(--border-strong)',
          boxShadow: 'var(--shadow-raised)',
          transition: 'left 240ms cubic-bezier(0.22, 1, 0.36, 1), background-color 140ms ease, color 140ms ease',
        }}
      >
        <SidebarCollapseIcon size={15} collapsed={isSidebarCollapsed} />
      </button>

      {/* Mobile Slide-Over Drawer (Interruptible Swipe-to-Dismiss) */}
      <AnimatePresence>
        {isMobileDrawerOpen && (
          <motion.div
            key="mobile-drawer-root"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={APPLE_BACKDROP_TRANSITION}
            className="fixed inset-0 z-50 md:hidden flex bg-black/45 backdrop-blur-[3px]"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setMobileDrawerOpen(false);
            }}
          >
            <motion.aside
              key="mobile-drawer-panel"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%', transition: { duration: 0.18, ease: [0.32, 0.72, 0, 1] } }}
              transition={APPLE_SPRINGS.sheet}
              drag="x"
              dragConstraints={{ left: -320, right: 0 }}
              dragElastic={0.12}
              onDragEnd={(_, info) => {
                const projected = info.offset.x + projectMomentum(info.velocity.x, 0.99);
                if (projected < -90) {
                  setMobileDrawerOpen(false);
                }
              }}
              className="relative w-72 max-w-[82vw] h-full aqua-sidebar-surface shadow-2xl z-10 touch-pan-y"
            >
              {navContent(() => setMobileDrawerOpen(false), true)}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
