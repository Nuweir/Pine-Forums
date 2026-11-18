import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import type { SortOption, ViewMode } from '../types';

type SettingsTab = 'feed' | 'profile' | 'account' | 'privacy' | 'notifications' | 'email';

export const SettingsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as SettingsTab) || 'feed';

  const {
    theme,
    toggleTheme,
    currentUser,
    updateProfile,
    setAuthModalOpen,
    setStyleAvatarModalOpen,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<SettingsTab>(initialTab);
  const [displayName, setDisplayName] = useState(currentUser?.displayName || '');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [defaultSort, setDefaultSort] = useState<SortOption>(() => {
    return (localStorage.getItem('pine_forums_default_sort') as SortOption) || 'best';
  });
  const [defaultView, setDefaultView] = useState<ViewMode>(() => {
    return (localStorage.getItem('pine_forums_default_view') as ViewMode) || 'card';
  });

  // Account Tab state
  const [emailAddress, setEmailAddress] = useState('demo.user@example.com');
  const [editingEmail, setEditingEmail] = useState(false);
  const [gender, setGender] = useState('Prefer not to say');
  const [locationPref, setLocationPref] = useState('Use approximate location (based on IP)');
  const [googleConnected, setGoogleConnected] = useState(false);
  const [appleConnected, setAppleConnected] = useState(false);
  const [twoFactor, setTwoFactor] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  // Privacy & Preferences state
  const [autoplayMedia, setAutoplayMedia] = useState(true);
  const [communityThemes, setCommunityThemes] = useState(true);
  const [showInSearch, setShowInSearch] = useState(true);
  const [allowFollowers, setAllowFollowers] = useState(true);
  const [notifReplies, setNotifReplies] = useState(true);
  const [notifUpvotes, setNotifUpvotes] = useState(true);
  const [notifMentions, setNotifMentions] = useState(true);
  const [emailDigest, setEmailDigest] = useState(true);

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    updateProfile(displayName, bio);
  };

  const handleSortChange = (val: SortOption) => {
    setDefaultSort(val);
    localStorage.setItem('pine_forums_default_sort', val);
    showToast(`Default feed sort set to ${val}`);
  };

  const handleViewChange = (val: ViewMode) => {
    setDefaultView(val);
    localStorage.setItem('pine_forums_default_view', val);
    showToast(`Default view set to ${val}`);
  };

  return (
    <div className="w-full max-w-[732px] mx-auto pt-6 pb-24 md:pb-12 px-4">
      <div className="mb-5">
        <h1 className="font-serif-display text-[24px] font-bold mb-1">Settings</h1>
        <p className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
          Manage your account, profile, privacy, notifications, and display preferences.
        </p>
      </div>

      {/* Settings Tabs */}
      <div
        className="flex items-center gap-1.5 pb-3 mb-5 border-b overflow-x-auto text-[13px]"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        {(
          [
            { key: 'feed' as const, label: 'Feed & Appearance' },
            { key: 'profile' as const, label: 'Profile' },
            { key: 'account' as const, label: 'Account' },
            { key: 'privacy' as const, label: 'Privacy' },
            { key: 'notifications' as const, label: 'Notifications' },
            { key: 'email' as const, label: 'Email' },
          ]
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className="px-3.5 py-1.5 rounded-full font-semibold cursor-pointer transition-colors shrink-0"
            style={
              tab === item.key
                ? {
                    backgroundColor: 'var(--accent-tint)',
                    color: 'var(--accent-primary)',
                  }
                : { color: 'var(--text-secondary)' }
            }
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* 1. FEED & APPEARANCE (Preferences) */}
      {tab === 'feed' && (
        <section
          className="rounded-2xl border p-5 space-y-6"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          {/* Dark Mode Setting */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-[14px] font-semibold">Dark Mode</h2>
              <p className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                Switch between light and dark mode.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={theme === 'dark'}
              aria-label="Dark Mode"
              onClick={toggleTheme}
              className="w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 flex items-center"
              style={{
                backgroundColor:
                  theme === 'dark' ? 'var(--accent-primary)' : 'var(--border-action-pill)',
              }}
            >
              <span
                className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  theme === 'dark' ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="border-t" style={{ borderColor: 'var(--border-hairline)' }} />

          {/* Default Sort */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-[14px] font-semibold">Default Community Sort</h2>
              <p className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                Choose how posts are ordered when you open a feed.
              </p>
            </div>
            <select
              value={defaultSort}
              onChange={(e) => handleSortChange(e.target.value as SortOption)}
              className="h-9 px-3 rounded-xl border text-[13px] outline-none cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            >
              <option value="best">Best</option>
              <option value="hot">Hot</option>
              <option value="new">New</option>
              <option value="top">Top</option>
            </select>
          </div>

          <div className="border-t" style={{ borderColor: 'var(--border-hairline)' }} />

          {/* Default View Mode */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-[14px] font-semibold">Default Feed View</h2>
              <p className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                Display posts as full Cards or Compact rows.
              </p>
            </div>
            <select
              value={defaultView}
              onChange={(e) => handleViewChange(e.target.value as ViewMode)}
              className="h-9 px-3 rounded-xl border text-[13px] outline-none cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            >
              <option value="card">Card</option>
              <option value="compact">Compact</option>
            </select>
          </div>

          <div className="border-t" style={{ borderColor: 'var(--border-hairline)' }} />

          {/* Autoplay Media */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-[14px] font-semibold">Autoplay Media</h2>
              <p className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                Play videos and animations automatically while scrolling feeds.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={autoplayMedia}
              onClick={() => {
                setAutoplayMedia((v) => !v);
                showToast(`Autoplay media ${!autoplayMedia ? 'enabled' : 'disabled'}`);
              }}
              className="w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 flex items-center"
              style={{
                backgroundColor: autoplayMedia
                  ? 'var(--accent-primary)'
                  : 'var(--border-action-pill)',
              }}
            >
              <span
                className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  autoplayMedia ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="border-t" style={{ borderColor: 'var(--border-hairline)' }} />

          {/* Use Community Themes */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-[14px] font-semibold">Use Community Themes</h2>
              <p className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                Display custom banners, icon accents, and status tags in communities.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={communityThemes}
              onClick={() => {
                setCommunityThemes((v) => !v);
                showToast(`Community themes ${!communityThemes ? 'enabled' : 'disabled'}`);
              }}
              className="w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 flex items-center"
              style={{
                backgroundColor: communityThemes
                  ? 'var(--accent-primary)'
                  : 'var(--border-action-pill)',
              }}
            >
              <span
                className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  communityThemes ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </section>
      )}

      {/* 2. PROFILE TAB */}
      {tab === 'profile' && (
        <section
          className="rounded-2xl border p-5 space-y-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          {currentUser ? (
            <>
              <form onSubmit={handleProfileSave} className="space-y-4">
                <div>
                  <label className="block text-[12px] font-semibold mb-1">Display Name</label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl border text-[13px] outline-none"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold mb-1">About (Bio)</label>
                  <textarea
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full p-3.5 rounded-xl border text-[13px] outline-none"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>
                <div className="flex items-center justify-between pt-1">
                  <Link
                    to={`/u/${currentUser.username}`}
                    className="text-[12px] font-semibold hover:underline"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    View public profile →
                  </Link>
                  <button
                    type="submit"
                    className="h-9 px-5 rounded-full text-[13px] font-semibold text-white cursor-pointer hover:opacity-90"
                    style={{ backgroundColor: 'var(--accent-primary)' }}
                  >
                    Save Profile
                  </button>
                </div>
              </form>

              <div className="border-t pt-4 flex items-center justify-between" style={{ borderColor: 'var(--border-hairline)' }}>
                <div>
                  <div className="text-[13px] font-semibold">Avatar &amp; Profile Banner</div>
                  <div className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                    Customize your avatar color, accessories, and banner gradient.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStyleAvatarModalOpen(true)}
                  className="h-8 px-4 rounded-full border text-[12px] font-semibold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-pill)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  Style Avatar
                </button>
              </div>
            </>
          ) : (
            <div className="text-center py-6">
              <p className="text-[13px] mb-3" style={{ color: 'var(--text-secondary)' }}>
                Sign in to customize your profile details.
              </p>
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="h-9 px-5 rounded-full text-[13px] font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                Sign In
              </button>
            </div>
          )}
        </section>
      )}

      {/* 3. ACCOUNT TAB */}
      {tab === 'account' && (
        <section
          className="rounded-2xl border p-5 space-y-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div>
            <h2 className="text-[15px] font-bold mb-3">General</h2>
            <div className="space-y-4">
              {/* Email Address */}
              <div className="flex items-center justify-between gap-4">
                <div className="text-[13px] font-medium">Email address</div>
                {editingEmail ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="email"
                      value={emailAddress}
                      onChange={(e) => setEmailAddress(e.target.value)}
                      className="h-8 px-3 rounded-lg border text-[12px] outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setEditingEmail(false);
                        showToast('Email address updated');
                      }}
                      className="h-8 px-3 rounded-full text-[11px] font-semibold text-white cursor-pointer"
                      style={{ backgroundColor: 'var(--accent-primary)' }}
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setEditingEmail(true)}
                    className="flex items-center gap-2 text-[13px] hover:opacity-80 cursor-pointer"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <span>{emailAddress}</span>
                    <span>›</span>
                  </button>
                )}
              </div>

              {/* Gender */}
              <div className="flex items-center justify-between gap-4">
                <div className="text-[13px] font-medium">Gender</div>
                <select
                  value={gender}
                  onChange={(e) => {
                    setGender(e.target.value);
                    showToast(`Gender preference updated to ${e.target.value}`);
                  }}
                  className="h-8 px-3 rounded-lg border text-[12px] outline-none cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <option value="Non-binary">Non-binary</option>
                  <option value="Woman">Woman</option>
                  <option value="Man">Man</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>

              {/* Location Customization */}
              <div className="flex items-center justify-between gap-4">
                <div className="text-[13px] font-medium">Location customization</div>
                <select
                  value={locationPref}
                  onChange={(e) => {
                    setLocationPref(e.target.value);
                    showToast('Location preference updated');
                  }}
                  className="h-8 px-3 rounded-lg border text-[12px] outline-none cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <option value="Use approximate location (based on IP)">
                    Use approximate location (based on IP)
                  </option>
                  <option value="No location specified">No location specified</option>
                  <option value="United States">United States</option>
                  <option value="United Kingdom">United Kingdom</option>
                </select>
              </div>
            </div>
          </div>

          <div className="border-t pt-4" style={{ borderColor: 'var(--border-hairline)' }}>
            <h2 className="text-[15px] font-bold mb-3">Account authorization</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-[13px] font-semibold">Google</div>
                  <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    Connect to log in to Pine Forums with your Google account
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setGoogleConnected((v) => !v);
                    showToast(googleConnected ? 'Google account disconnected' : 'Google account connected');
                  }}
                  className="h-8 px-4 rounded-full border text-[12px] font-semibold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-pill)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  {googleConnected ? 'Disconnect' : 'Connect'}
                </button>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-[13px] font-semibold">Apple</div>
                  <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    Connect to log in to Pine Forums with your Apple account
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAppleConnected((v) => !v);
                    showToast(appleConnected ? 'Apple account disconnected' : 'Apple account connected');
                  }}
                  className="h-8 px-4 rounded-full border text-[12px] font-semibold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-pill)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  {appleConnected ? 'Disconnect' : 'Connect'}
                </button>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div className="text-[13px] font-semibold">Two-factor authentication</div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={twoFactor}
                  onClick={() => {
                    setTwoFactor((v) => !v);
                    showToast(`Two-factor authentication ${!twoFactor ? 'enabled' : 'disabled'}`);
                  }}
                  className="w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer flex items-center"
                  style={{
                    backgroundColor: twoFactor
                      ? 'var(--accent-primary)'
                      : 'var(--border-action-pill)',
                  }}
                >
                  <span
                    className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      twoFactor ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          <div className="border-t pt-4" style={{ borderColor: 'var(--border-hairline)' }}>
            <h2 className="text-[15px] font-bold mb-2">Advanced</h2>
            <div className="flex items-center justify-between">
              <span className="text-[13px]">Delete account</span>
              <button
                type="button"
                onClick={() => setDeleteConfirmOpen((v) => !v)}
                className="text-[12px] font-semibold hover:underline cursor-pointer"
                style={{ color: 'var(--accent-primary)' }}
              >
                Delete account ›
              </button>
            </div>
            {deleteConfirmOpen && (
              <div
                className="mt-3 p-3.5 rounded-xl border text-[12px] space-y-2"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <p>Account deletion is temporarily unavailable. Contact support if you need your account removed.</p>
                <button
                  type="button"
                  onClick={() => setDeleteConfirmOpen(false)}
                  className="h-7 px-3 rounded-full border text-[11px] font-semibold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-pill)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  Dismiss
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 4. PRIVACY TAB */}
      {tab === 'privacy' && (
        <section
          className="rounded-2xl border p-5 space-y-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-[14px] font-semibold">Show up in search results</div>
              <div className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                Allow search engines and Pine Forums search to index your profile.
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={showInSearch}
              onClick={() => setShowInSearch((v) => !v)}
              className="w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer flex items-center"
              style={{
                backgroundColor: showInSearch
                  ? 'var(--accent-primary)'
                  : 'var(--border-action-pill)',
              }}
            >
              <span
                className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  showInSearch ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="border-t pt-4 flex items-center justify-between gap-4" style={{ borderColor: 'var(--border-hairline)' }}>
            <div>
              <div className="text-[14px] font-semibold">Allow people to follow you</div>
              <div className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                Followers will be notified about posts you make to your profile.
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={allowFollowers}
              onClick={() => setAllowFollowers((v) => !v)}
              className="w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer flex items-center"
              style={{
                backgroundColor: allowFollowers
                  ? 'var(--accent-primary)'
                  : 'var(--border-action-pill)',
              }}
            >
              <span
                className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  allowFollowers ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </section>
      )}

      {/* 5. NOTIFICATIONS TAB */}
      {tab === 'notifications' && (
        <section
          className="rounded-2xl border p-5 space-y-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          {[
            {
              label: 'Comments on your posts',
              desc: 'Get notified when someone replies to your posts.',
              val: notifReplies,
              toggle: () => setNotifReplies((v) => !v),
            },
            {
              label: 'Upvotes on your posts & comments',
              desc: 'Get notified when your contributions hit upvote milestones.',
              val: notifUpvotes,
              toggle: () => setNotifUpvotes((v) => !v),
            },
            {
              label: 'Username mentions',
              desc: currentUser
                ? `Get notified when someone mentions u/${currentUser.username} in a thread.`
                : 'Get notified when someone mentions your username in a thread.',
              val: notifMentions,
              toggle: () => setNotifMentions((v) => !v),
            },
          ].map((item, idx) => (
            <div
              key={item.label}
              className={`flex items-center justify-between gap-4 ${idx > 0 ? 'border-t pt-4' : ''}`}
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <div>
                <div className="text-[14px] font-semibold">{item.label}</div>
                <div className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                  {item.desc}
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={item.val}
                onClick={item.toggle}
                className="w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer flex items-center"
                style={{
                  backgroundColor: item.val ? 'var(--accent-primary)' : 'var(--border-action-pill)',
                }}
              >
                <span
                  className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    item.val ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          ))}
        </section>
      )}

      {/* 6. EMAIL TAB */}
      {tab === 'email' && (
        <section
          className="rounded-2xl border p-5 space-y-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-[14px] font-semibold">Daily Community Digest</div>
              <div className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                Receive top discussions from your joined communities via email.
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={emailDigest}
              onClick={() => setEmailDigest((v) => !v)}
              className="w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer flex items-center"
              style={{
                backgroundColor: emailDigest
                  ? 'var(--accent-primary)'
                  : 'var(--border-action-pill)',
              }}
            >
              <span
                className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  emailDigest ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
