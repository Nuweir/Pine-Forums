import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { UserAvatar } from '../avatar/UserAvatar';
import { APPLE_POPOVER_VARIANTS, APPLE_SPRINGS } from '../../utils/appleMotion';
import {
  BellIcon,
  ChatIcon,
  CloseIcon,
  CommunityAvatar,
  DraftsIcon,
  HamburgerIcon,
  LogoutIcon,
  MoonIcon,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
  SparkleAIIcon,
  StyleAvatarIcon,
  TrophyIcon,
} from '../icons/PineIcons';

export const TopNav: React.FC = () => {
  const {
    theme,
    toggleTheme,
    currentUser,
    logout,
    communities,
    posts,
    users,
    notifications,
    directMessages,
    drafts,
    achievements,
    markAllNotificationsRead,
    setMobileDrawerOpen,
    setAuthModalOpen,
    setStyleAvatarModalOpen,
    chatOpen,
    setChatOpen,
    setChatMinimized,
    chatConversations,
  } = useApp();

  const navigate = useNavigate();
  const location = useLocation();
  const [searchValue, setSearchValue] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifTab, setNotifTab] = useState<'activity' | 'messages'>('activity');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scopeCleared, setScopeCleared] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([
    'sample discussion',
    'react state poll',
    'api guide',
  ]);

  const searchRef = useRef<HTMLFormElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Reset scope chip when route changes
  useEffect(() => {
    setScopeCleared(false);
  }, [location.pathname]);

  // Detect active community or profile scope from URL
  const routeScope = React.useMemo(() => {
    if (scopeCleared) return null;
    const commMatch = location.pathname.match(/^\/p\/([^/]+)/);
    if (commMatch) {
      const name = decodeURIComponent(commMatch[1]);
      const comm = communities.find((c) => c.name.toLowerCase() === name.toLowerCase());
      return {
        type: 'community' as const,
        label: comm ? comm.displayName : `p/${name}`,
        value: comm ? comm.name : name,
        community: comm,
      };
    }
    const userMatch = location.pathname.match(/^\/u\/([^/]+)/);
    if (userMatch) {
      const uname = decodeURIComponent(userMatch[1]);
      return {
        type: 'user' as const,
        label: `u/${uname}`,
        value: uname,
      };
    }
    return null;
  }, [location.pathname, communities, scopeCleared]);

  const unreadNotifCount = notifications.filter((n) => !n.read).length;
  const unreadDmCount = directMessages.filter((m) => !m.read).length;
  const totalUnreadInbox = unreadNotifCount + unreadDmCount;
  const unreadChatCount = chatConversations.reduce((acc, c) => acc + c.unreadCount, 0);
  const unlockedAchievementsCount = achievements.filter((a) => a.unlocked).length;

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;
      if ((e.key === '/' && !isTyping) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchFocused(true);
      }
      if (e.key === 'Escape') {
        setSearchFocused(false);
        setNotifOpen(false);
        setUserMenuOpen(false);
        searchInputRef.current?.blur();
      }
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const query = searchValue.trim().toLowerCase();
  const suggestedCommunities = communities
    .filter((c) => !query || c.name.toLowerCase().includes(query) || c.description.toLowerCase().includes(query))
    .slice(0, 4);
  const suggestedPosts = query
    ? posts.filter((p) => !p.isRemovedByMod && p.title.toLowerCase().includes(query)).slice(0, 3)
    : [];
  const suggestedUsers = query
    ? users.filter((u) => u.username.toLowerCase().includes(query) || u.displayName.toLowerCase().includes(query)).slice(0, 2)
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchValue.trim();
    if (!q && !routeScope) return;
    if (q) {
      setRecentSearches((prev) => [q, ...prev.filter((item) => item.toLowerCase() !== q.toLowerCase())].slice(0, 5));
    }
    setMobileSearchOpen(false);
    setSearchFocused(false);
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (routeScope?.type === 'community') params.set('community', routeScope.value);
    if (routeScope?.type === 'user') params.set('author', routeScope.value);
    navigate(`/search?${params.toString()}`);
  };

  const handleCreateClick = () => {
    if (routeScope?.type === 'community') {
      navigate(`/submit?community=${encodeURIComponent(routeScope.value)}`);
    } else {
      navigate('/submit');
    }
  };

  return (
    <header className="sticky top-0 z-40 aqua-pinstripes">
      {/* Desktop Header (64px) */}
      <div className="hidden md:flex h-16 items-center justify-between px-4 gap-4">
        {/* Left: Brand */}
        <div className="flex items-center gap-2.5 shrink-0">
          <Link to="/" className="flex items-center focus:outline-none">
            <img
              src={theme === 'dark' ? '/assets/logo-dark.png' : '/assets/logo-light.png'}
              alt="Pine Forums"
              className="h-11 w-auto object-contain"
            />
          </Link>
          <span
            className="hidden lg:inline-block text-[8px] font-bold tracking-[0.12em] uppercase mt-2"
            style={{ color: 'var(--text-secondary)' }}
          >
            COMMUNITY DISCUSSIONS
          </span>
        </div>

        {/* Center: Search Pill (560x40px) with Scope Chip & Suggestions Dropdown */}
        <form ref={searchRef} onSubmit={handleSearchSubmit} className="relative flex-1 max-w-[560px] mx-auto">
          <div className="aqua-search-pill relative flex items-center h-10 px-3.5 rounded-full transition-shadow">
            <SearchIcon size={16} className="shrink-0 mr-2.5 pointer-events-none" />

            {/* Contextual Scope Chip */}
            {routeScope && (
              <span
                className="inline-flex items-center gap-1.5 h-6 pl-1.5 pr-2 mr-2 rounded-full text-[11px] font-semibold shrink-0 border"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              >
                {routeScope.type === 'community' && (
                  <CommunityAvatar community={routeScope.community} size="xs" />
                )}
                <span>{routeScope.label}</span>
                <button
                  type="button"
                  onClick={() => setScopeCleared(true)}
                  aria-label={`Remove ${routeScope.label} search filter`}
                  className="ml-0.5 hover:opacity-75 cursor-pointer inline-flex items-center"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <CloseIcon size={11} />
                </button>
              </span>
            )}

            <input
              ref={searchInputRef}
              type="text"
              value={searchValue}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setSearchValue(e.target.value);
                setSearchFocused(true);
              }}
              placeholder={routeScope ? `Search in ${routeScope.label}` : 'Search Pine Forums'}
              aria-label="Search Pine Forums"
              className="w-full h-full bg-transparent text-[12px] outline-none"
              style={{ color: 'var(--text-primary)' }}
            />

            {searchValue ? (
              <button
                type="button"
                onClick={() => {
                  setSearchValue('');
                  searchInputRef.current?.focus();
                }}
                aria-label="Clear search query"
                className="w-5 h-5 rounded-full flex items-center justify-center hover:opacity-80 cursor-pointer shrink-0 ml-1"
                style={{
                  backgroundColor: 'var(--bg-pill)',
                  color: 'var(--text-secondary)',
                }}
              >
                <CloseIcon size={11} />
              </button>
            ) : (
              !searchFocused && (
                <kbd
                  aria-hidden="true"
                  className="hidden lg:inline-flex items-center px-1.5 py-0.5 rounded-[5px] text-[10px] font-medium shrink-0 ml-1 select-none pointer-events-none"
                  style={{
                    backgroundColor: 'var(--apple-fill-tertiary)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  ⌘K
                </kbd>
              )
            )}
          </div>

          <AnimatePresence>
            {searchFocused && (
              <motion.div
                key="search-popover"
                variants={APPLE_POPOVER_VARIANTS}
                initial="initial"
                animate="animate"
                exit="exit"
                style={{ transformOrigin: 'top center' }}
                className="aqua-popover absolute left-0 right-0 mt-2 rounded-2xl overflow-hidden z-50 max-h-[78vh] overflow-y-auto"
              >
              {/* Recent Searches when query is empty */}
              {!query && recentSearches.length > 0 && (
                <div className="py-2 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
                  <div
                    className="px-4 py-1 text-[10px] font-bold uppercase tracking-wider"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Recent Searches
                  </div>
                  {recentSearches.map((term) => (
                    <div
                      key={term}
                      className="flex items-center justify-between px-4 py-1.5 hover:opacity-85"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSearchValue(term);
                          setSearchFocused(false);
                          navigate(`/search?q=${encodeURIComponent(term)}`);
                        }}
                        className="flex items-center gap-2.5 text-[12px] flex-1 text-left cursor-pointer"
                      >
                        <SearchIcon size={13} />
                        <span>{term}</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setRecentSearches((prev) => prev.filter((t) => t !== term));
                        }}
                        aria-label={`Remove ${term} from recent searches`}
                        className="w-5 h-5 rounded-full flex items-center justify-center hover:opacity-75 cursor-pointer"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        <CloseIcon size={11} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Communities */}
              {suggestedCommunities.length > 0 && (
                <div className="py-1.5">
                  <div
                    className="px-4 py-1 text-[10px] font-bold uppercase tracking-wider"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Communities
                  </div>
                  {suggestedCommunities.map((c) => (
                    <Link
                      key={c.id}
                      to={`/p/${c.name}`}
                      onClick={() => setSearchFocused(false)}
                      className="flex items-center justify-between px-4 py-2 hover:opacity-80"
                    >
                      <span className="flex items-center gap-2.5 text-[13px] font-medium">
                        <CommunityAvatar community={c} size="sm" />
                        <span>{c.displayName}</span>
                      </span>
                      <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                        {c.memberCountLabel}
                      </span>
                    </Link>
                  ))}
                </div>
              )}

              {/* Posts */}
              {suggestedPosts.length > 0 && (
                <div className="border-t py-1.5" style={{ borderColor: 'var(--border-hairline)' }}>
                  <div
                    className="px-4 py-1 text-[10px] font-bold uppercase tracking-wider"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Posts
                  </div>
                  {suggestedPosts.map((p) => (
                    <Link
                      key={p.id}
                      to={`/p/${p.communityName}/comments/${p.id}`}
                      onClick={() => setSearchFocused(false)}
                      className="block px-4 py-2 hover:opacity-80"
                    >
                      <div className="text-[12px] font-medium truncate">{p.title}</div>
                      <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                        p/{p.communityName} • {p.score.toLocaleString()} upvotes
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              {/* Profiles */}
              {suggestedUsers.length > 0 && (
                <div className="border-t py-1.5" style={{ borderColor: 'var(--border-hairline)' }}>
                  <div
                    className="px-4 py-1 text-[10px] font-bold uppercase tracking-wider"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    People
                  </div>
                  {suggestedUsers.map((u) => (
                    <Link
                      key={u.id}
                      to={`/u/${u.username}`}
                      onClick={() => setSearchFocused(false)}
                      className="flex items-center justify-between px-4 py-2 hover:opacity-80"
                    >
                      <span className="text-[12px] font-medium">u/{u.username}</span>
                      <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                        {u.karma.toLocaleString()} karma
                      </span>
                    </Link>
                  ))}
                </div>
              )}

              {/* Trending Today when query is empty */}
              {!query && (
                <div className="border-t py-2" style={{ borderColor: 'var(--border-hairline)' }}>
                  <div
                    className="px-4 py-1 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5"
                    style={{ color: 'var(--ai-secondary)' }}
                  >
                    <SparkleAIIcon size={10} />
                    <span>Trending Today</span>
                  </div>
                  {posts.slice(0, 3).map((tp) => (
                    <Link
                      key={tp.id}
                      to={`/p/${tp.communityName}/comments/${tp.id}`}
                      onClick={() => setSearchFocused(false)}
                      className="flex items-center justify-between gap-3 px-4 py-2 hover:opacity-80"
                    >
                      <div className="min-w-0">
                        <div className="text-[12px] font-semibold truncate">{tp.title}</div>
                        <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                          p/{tp.communityName}
                        </div>
                      </div>
                      {(tp.imageUrl || tp.thumbnailUrl) && (
                        <img
                          src={tp.imageUrl || tp.thumbnailUrl}
                          alt=""
                          className="w-10 h-8 rounded-lg object-cover shrink-0 border"
                          style={{ borderColor: 'var(--border-hairline)' }}
                        />
                      )}
                    </Link>
                  ))}
                </div>
              )}
              </motion.div>
            )}
          </AnimatePresence>
        </form>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Open Chat Drawer Button */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.93 }}
            transition={APPLE_SPRINGS.snappy}
            onClick={() => {
              setChatMinimized(false);
              setChatOpen(!chatOpen);
            }}
            title="Open chat"
            aria-label="Open chat"
            className={`relative w-9 h-9 rounded-full flex items-center justify-center cursor-pointer ${
              chatOpen ? 'aqua-btn-primary' : 'aqua-btn-silver'
            }`}
          >
            <ChatIcon size={17} />
            {unreadChatCount > 0 && (
              <span
                className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] px-1 rounded-full text-[9px] font-bold text-white flex items-center justify-center shadow-xs"
                style={{ backgroundColor: '#D6453A' }}
              >
                {unreadChatCount}
              </span>
            )}
          </motion.button>

          {/* + Create Button */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            transition={APPLE_SPRINGS.snappy}
            onClick={handleCreateClick}
            className="aqua-btn-primary h-9 px-4 rounded-full flex items-center justify-center gap-2 text-[11.5px] font-bold cursor-pointer"
          >
            <PlusIcon size={13} strokeWidth={2.2} />
            <span>Create</span>
          </motion.button>

          {/* Notifications / Inbox */}
          <div className="relative" ref={notifRef}>
            <motion.button
              type="button"
              whileTap={{ scale: 0.93 }}
              transition={APPLE_SPRINGS.snappy}
              onClick={() => {
                setNotifOpen((o) => !o);
                if (!notifOpen) markAllNotificationsRead();
              }}
              title="Open inbox"
              aria-label="Notifications"
              className={`relative w-9 h-9 rounded-full flex items-center justify-center cursor-pointer ${
                notifOpen ? 'aqua-btn-primary' : 'aqua-btn-silver'
              }`}
            >
              <BellIcon size={17} />
              {totalUnreadInbox > 0 && (
                <span
                  className="absolute top-1 right-1 w-2 h-2 rounded-full"
                  style={{ backgroundColor: '#D6453A' }}
                />
              )}
            </motion.button>

            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  key="notif-popover"
                  variants={APPLE_POPOVER_VARIANTS}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  style={{ transformOrigin: 'top right' }}
                  className="aqua-popover absolute right-0 mt-2 w-88 rounded-2xl overflow-hidden z-50"
                >
                <div
                  className="px-4 pt-3 pb-2 border-b"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[14px] font-bold">Notifications</span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-[11px] font-semibold hover:underline cursor-pointer"
                        style={{ color: 'var(--accent-primary)' }}
                      >
                        Mark all read
                      </button>
                      <Link
                        to="/settings?tab=notifications"
                        onClick={() => setNotifOpen(false)}
                        title="Notification settings"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        <SettingsIcon size={14} />
                      </Link>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {(
                      [
                        { key: 'activity' as const, label: `Activity (${notifications.length})` },
                        { key: 'messages' as const, label: `Messages (${directMessages.length})` },
                      ]
                    ).map((t) => (
                      <button
                        key={t.key}
                        type="button"
                        onClick={() => setNotifTab(t.key)}
                        className="px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer"
                        style={
                          notifTab === t.key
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
                </div>

                {notifTab === 'activity' ? (
                  <div className="max-h-72 overflow-y-auto divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
                    {notifications.map((n) => (
                      <Link
                        key={n.id}
                        to={n.link}
                        onClick={() => setNotifOpen(false)}
                        className="block px-4 py-3 hover:opacity-85 transition-opacity"
                        style={{ borderColor: 'var(--border-hairline)' }}
                      >
                        <div className="flex items-center justify-between text-[11px] mb-0.5">
                          <span className="font-semibold" style={{ color: 'var(--accent-primary)' }}>
                            {n.title}
                          </span>
                          <span style={{ color: 'var(--text-secondary)' }}>{n.timeAgo}</span>
                        </div>
                        <p className="text-[12px] leading-snug" style={{ color: 'var(--text-primary)' }}>
                          {n.body}
                        </p>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="max-h-72 overflow-y-auto divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
                    {directMessages.map((m) => (
                      <Link
                        key={m.id}
                        to="/notifications?tab=messages"
                        onClick={() => setNotifOpen(false)}
                        className="block px-4 py-3 hover:opacity-85 transition-opacity"
                        style={{ borderColor: 'var(--border-hairline)' }}
                      >
                        <div className="flex items-center justify-between text-[11px] mb-0.5">
                          <span className="font-semibold" style={{ color: 'var(--accent-primary)' }}>
                            u/{m.fromUsername} • {m.subject}
                          </span>
                          <span style={{ color: 'var(--text-secondary)' }}>{m.timeAgo}</span>
                        </div>
                        <p className="text-[12px] line-clamp-2" style={{ color: 'var(--text-primary)' }}>
                          {m.body}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}

                <div
                  className="p-2.5 border-t text-center"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  <Link
                    to="/notifications"
                    onClick={() => setNotifOpen(false)}
                    className="text-[12px] font-semibold hover:underline"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    See all notifications →
                  </Link>
                </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* User Avatar / Expand User Menu */}
          {currentUser ? (
            <div className="relative" ref={userMenuRef}>
              <motion.button
                type="button"
                whileTap={{ scale: 0.93 }}
                transition={APPLE_SPRINGS.snappy}
                onClick={() => setUserMenuOpen((o) => !o)}
                aria-label="User menu"
                aria-expanded={userMenuOpen}
                className="relative w-9 h-9 rounded-full flex items-center justify-center font-serif-display font-bold text-[15px] cursor-pointer"
              >
                <UserAvatar user={currentUser} size={36} textClass="text-[15px] font-serif-display" />
                <span
                  className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2"
                  style={{
                    backgroundColor: 'var(--online-indicator)',
                    borderColor: 'var(--bg-header)',
                  }}
                />
              </motion.button>

              <AnimatePresence>
                {userMenuOpen && (
                  <motion.div
                    key="user-menu-popover"
                    variants={APPLE_POPOVER_VARIANTS}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    style={{ transformOrigin: 'top right' }}
                    className="aqua-popover absolute right-0 mt-2 w-64 rounded-2xl py-2 z-50 text-[13px]"
                  >
                  {/* View Profile */}
                  <Link
                    to={`/u/${currentUser.username}`}
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 hover:opacity-80"
                  >
                    <UserAvatar user={currentUser} size={32} textClass="text-[13px] font-serif-display" />
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold">View Profile</div>
                      <div className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>
                        u/{currentUser.username}
                      </div>
                    </div>
                  </Link>

                  {/* Edit Avatar */}
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      setStyleAvatarModalOpen(true);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:opacity-80 cursor-pointer text-left"
                  >
                    <StyleAvatarIcon size={17} />
                    <span>Edit Avatar</span>
                  </button>

                  {/* Drafts */}
                  <Link
                    to="/drafts"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center justify-between px-4 py-2.5 hover:opacity-80"
                  >
                    <span className="flex items-center gap-3">
                      <DraftsIcon size={17} />
                      <span>Drafts</span>
                    </span>
                    {drafts.length > 0 && (
                      <span
                        className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                        style={{
                          backgroundColor: 'var(--bg-pill)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {drafts.length}
                      </span>
                    )}
                  </Link>

                  {/* Achievements */}
                  <Link
                    to={`/u/${currentUser.username}/achievements`}
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2 hover:opacity-80"
                  >
                    <TrophyIcon size={17} />
                    <div>
                      <div className="text-[13px]">Achievements</div>
                      <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                        {unlockedAchievementsCount} unlocked
                      </div>
                    </div>
                  </Link>

                  {/* Display Mode */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={theme === 'dark'}
                    onClick={() => toggleTheme()}
                    className="w-full flex items-center justify-between px-4 py-2.5 hover:opacity-85 cursor-pointer"
                  >
                    <span className="flex items-center gap-3">
                      <MoonIcon size={17} />
                      <span>Dark Mode</span>
                    </span>
                    <span
                      className="w-9 h-5 rounded-full p-0.5 transition-colors flex items-center"
                      style={{
                        backgroundColor:
                          theme === 'dark' ? 'var(--accent-primary)' : 'var(--border-action-pill)',
                      }}
                    >
                      <span
                        className={`w-4 h-4 rounded-full bg-white shadow transition-transform ${
                          theme === 'dark' ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </span>
                  </button>

                  {/* Log Out */}
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:opacity-80 cursor-pointer text-left"
                  >
                    <LogoutIcon size={17} />
                    <span>Log Out</span>
                  </button>

                  <div className="my-1.5 border-t" style={{ borderColor: 'var(--border-hairline)' }} />

                  {/* Settings */}
                  <Link
                    to="/settings"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 hover:opacity-80"
                  >
                    <SettingsIcon size={16} />
                    <span>Settings</span>
                  </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="h-9 px-4 rounded-full text-[13px] font-semibold border cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-pill)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            >
              Log In
            </button>
          )}
        </div>
      </div>

      {/* Mobile Header (58px) */}
      <div className="flex md:hidden h-[58px] items-center justify-between px-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            aria-label="Open navigation menu"
            className="w-10 h-10 -ml-1 rounded-full flex items-center justify-center cursor-pointer transition-transform duration-150 active:scale-95"
            style={{ color: 'var(--text-primary)' }}
          >
            <HamburgerIcon size={21} />
          </button>
          <Link to="/" className="flex items-center">
            <img
              src={theme === 'dark' ? '/assets/logo-dark.png' : '/assets/logo-light.png'}
              alt="Pine Forums"
              className="h-8 w-auto object-contain"
            />
          </Link>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMobileSearchOpen((s) => !s)}
            aria-label="Search"
            className="w-10 h-10 rounded-full border flex items-center justify-center cursor-pointer transition-transform duration-150 active:scale-95"
            style={{
              backgroundColor: 'var(--bg-pill)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          >
            <SearchIcon size={16} />
          </button>

          <button
            type="button"
            onClick={() => {
              setChatMinimized(false);
              setChatOpen(!chatOpen);
            }}
            aria-label="Open chat"
            className="w-10 h-10 rounded-full border flex items-center justify-center cursor-pointer transition-transform duration-150 active:scale-95"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          >
            <ChatIcon size={16} />
          </button>

          <button
            type="button"
            onClick={() => {
              markAllNotificationsRead();
              navigate('/notifications');
            }}
            aria-label="Notifications"
            className="relative w-10 h-10 rounded-full border flex items-center justify-center cursor-pointer transition-transform duration-150 active:scale-95"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          >
            <BellIcon size={16} />
            {totalUnreadInbox > 0 && (
              <span
                className="absolute top-2 right-2 w-2 h-2 rounded-full"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Expandable Search Bar */}
      {mobileSearchOpen && (
        <form
          onSubmit={handleSearchSubmit}
          className="md:hidden px-4 pb-3 pt-1 border-t"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div className="relative flex items-center">
            <SearchIcon size={15} className="absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              autoFocus
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder={routeScope ? `Search in ${routeScope.label}...` : 'Search Pine Forums...'}
              className="w-full h-9 pl-9 pr-4 rounded-full text-[13px] outline-none border"
              style={{
                backgroundColor: 'var(--bg-pill)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
        </form>
      )}
    </header>
  );
};
