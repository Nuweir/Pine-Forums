import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { InboxIcon, SettingsIcon } from '../components/icons/PineIcons';

export const NotificationsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'messages' ? 'messages' : 'activity';

  const {
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    directMessages,
    sendDirectMessage,
    markDirectMessageRead,
    users,
  } = useApp();

  const [tab, setTab] = useState<'activity' | 'messages'>(initialTab);
  const [activityFilter, setActivityFilter] = useState<'all' | 'unread' | 'reply' | 'upvote'>('all');
  const [composeOpen, setComposeOpen] = useState(false);
  const [toUser, setToUser] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');

  const filteredNotifs = notifications.filter((n) => {
    if (activityFilter === 'unread') return !n.read;
    if (activityFilter === 'reply') return n.type === 'reply' || n.type === 'mention';
    if (activityFilter === 'upvote') return n.type === 'upvote';
    return true;
  });

  const handleSendDm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!toUser.trim() || !body.trim()) return;
    sendDirectMessage(toUser, subject, body);
    setToUser('');
    setSubject('');
    setBody('');
    setComposeOpen(false);
  };

  return (
    <div className="w-full max-w-[732px] mx-auto pt-4 pb-24 md:pb-12 px-4">
      <div className="flex items-center justify-between mb-3">
        <h1 className="font-serif-display text-2xl font-bold">Notifications</h1>
        <div className="flex items-center gap-3">
          {tab === 'activity' ? (
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="text-[12px] font-semibold hover:underline cursor-pointer"
              style={{ color: 'var(--accent-primary)' }}
            >
              Mark all read
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setComposeOpen((o) => !o)}
              className="h-8 px-3.5 rounded-full text-[12px] font-semibold text-white cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              {composeOpen ? 'Cancel' : '+ Send Message'}
            </button>
          )}
          <Link
            to="/settings?tab=notifications"
            title="Notification settings"
            style={{ color: 'var(--text-secondary)' }}
          >
            <SettingsIcon size={16} />
          </Link>
        </div>
      </div>

      {/* Activity vs Messages Tabs */}
      <div
        className="flex items-center gap-2 pb-2.5 mb-4 border-b text-[13px]"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        {(
          [
            { key: 'activity' as const, label: `Activity (${notifications.length})` },
            { key: 'messages' as const, label: `Messages (${directMessages.length})` },
          ]
        ).map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className="px-4 py-1.5 rounded-full font-semibold cursor-pointer"
            style={
              tab === t.key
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

      {tab === 'activity' ? (
        <>
          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 mb-3 text-[11px]">
            {(
              [
                { key: 'all' as const, label: 'All' },
                { key: 'unread' as const, label: 'Unread' },
                { key: 'reply' as const, label: 'Replies & Mentions' },
                { key: 'upvote' as const, label: 'Upvotes' },
              ]
            ).map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setActivityFilter(f.key)}
                className="px-3 py-1 rounded-full border font-semibold cursor-pointer"
                style={
                  activityFilter === f.key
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
                {f.label}
              </button>
            ))}
          </div>

          {filteredNotifs.length === 0 ? (
            /* Empty notifications state */
            <div
              className="rounded-2xl border py-14 px-6 text-center"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <div
                className="w-14 h-14 rounded-full mx-auto mb-3 flex items-center justify-center border"
                style={{
                  backgroundColor: 'var(--bg-pill)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--accent-primary)',
                }}
              >
                <InboxIcon size={26} />
              </div>
              <h2 className="font-serif-display text-lg font-bold mb-1">
                You don&apos;t have any activity in this filter yet
              </h2>
              <p className="text-[12px] max-w-sm mx-auto mb-4" style={{ color: 'var(--text-secondary)' }}>
                That&apos;s okay, maybe you just need the right inspiration. Check out p/general, a popular community for discussion.
              </p>
              <Link
                to="/p/general"
                className="h-9 px-5 rounded-full border text-[12px] font-semibold inline-flex items-center"
                style={{
                  backgroundColor: 'var(--bg-pill)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              >
                Visit p/general
              </Link>
            </div>
          ) : (
            <div
              className="rounded-2xl border divide-y overflow-hidden"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              {filteredNotifs.map((n) => (
                <Link
                  key={n.id}
                  to={n.link}
                  onClick={() => markNotificationRead(n.id)}
                  className="block p-4 hover:opacity-85 transition-opacity"
                  style={{
                    borderColor: 'var(--border-hairline)',
                    backgroundColor: !n.read ? 'var(--accent-tint)' : 'transparent',
                  }}
                >
                  <div className="flex items-center justify-between text-[12px] mb-1">
                    <span className="font-semibold flex items-center gap-2" style={{ color: 'var(--accent-primary)' }}>
                      {!n.read && (
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: 'var(--accent-primary)' }}
                        />
                      )}
                      <span>{n.title}</span>
                    </span>
                    <span style={{ color: 'var(--text-secondary)' }}>{n.timeAgo}</span>
                  </div>
                  <p className="text-[13px] leading-snug">{n.body}</p>
                </Link>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-4">
          {composeOpen && (
            <form
              onSubmit={handleSendDm}
              className="rounded-2xl border p-5 space-y-3"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <h2 className="font-serif-display text-lg font-bold">Send a Private Message</h2>
              <div>
                <label className="block text-[12px] font-semibold mb-1">Recipient Username</label>
                <input
                  type="text"
                  required
                  list="dm-user-list"
                  value={toUser}
                  onChange={(e) => setToUser(e.target.value)}
                  placeholder="u/user_one"
                  className="w-full h-9 px-3 rounded-xl border text-[13px] outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-primary)',
                  }}
                />
                <datalist id="dm-user-list">
                  {users.map((u) => (
                    <option key={u.id} value={u.username} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="block text-[12px] font-semibold mb-1">Subject</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Subject line"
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
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Write your message..."
                  className="w-full p-3 rounded-xl border text-[13px] outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setComposeOpen(false)}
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
          )}

          <div
            className="rounded-2xl border divide-y overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            {directMessages.map((m) => (
              <div
                key={m.id}
                onClick={() => markDirectMessageRead(m.id)}
                className="p-4 space-y-1 cursor-pointer hover:opacity-90"
                style={{
                  borderColor: 'var(--border-hairline)',
                  backgroundColor: !m.read ? 'var(--accent-tint)' : 'transparent',
                }}
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold" style={{ color: 'var(--accent-primary)' }}>
                    From u/{m.fromUsername} → u/{m.toUsername}
                  </span>
                  <span style={{ color: 'var(--text-secondary)' }}>{m.timeAgo}</span>
                </div>
                <div className="text-[13px] font-bold">{m.subject}</div>
                <p className="text-[12px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {m.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
