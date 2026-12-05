import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { APPLE_SPRINGS } from '../../utils/appleMotion';
import { ChatIcon, CheckIcon, ChevronDownIcon, ChevronRightIcon, CloseIcon, PlusIcon } from '../icons/PineIcons';

export const ChatDrawer: React.FC = () => {
  const {
    chatOpen,
    setChatOpen,
    chatMinimized,
    setChatMinimized,
    activeChatId,
    setActiveChatId,
    chatConversations,
    sendChatMessage,
    startChatWithUser,
    markAllChatsRead,
    currentUser,
    users,
  } = useApp();

  const [messageText, setMessageText] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'direct' | 'group'>('all');
  const [threadsView, setThreadsView] = useState(false);
  const [creatingNewChat, setCreatingNewChat] = useState(false);
  const [newChatUsername, setNewChatUsername] = useState('');
  const [fullScreen, setFullScreen] = useState(false);

  const filteredConversations = chatConversations.filter((c) => {
    if (filterMode === 'direct') return !c.isGroup;
    if (filterMode === 'group') return Boolean(c.isGroup);
    return true;
  });

  const activeConv =
    chatConversations.find((c) => c.id === activeChatId) || null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConv || !messageText.trim()) return;
    sendChatMessage(activeConv.id, messageText);
    setMessageText('');
  };

  const handleStartNewChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChatUsername.trim()) return;
    startChatWithUser(newChatUsername);
    setNewChatUsername('');
    setCreatingNewChat(false);
  };

  return (
    <AnimatePresence>
      {chatOpen && chatMinimized && (
        <motion.div
          key="chat-minimized"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={APPLE_SPRINGS.sheet}
          className="aqua-dialog fixed bottom-0 right-6 z-50 w-64 rounded-t-2xl px-4 py-2.5 flex items-center justify-between cursor-pointer"
          onClick={() => setChatMinimized(false)}
        >
          <div className="flex items-center gap-2">
            <ChatIcon size={16} />
            <span className="text-[13px] font-bold">Chats</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setChatMinimized(false);
              }}
              aria-label="Restore chat window"
              className="text-xs px-1.5 py-0.5 rounded hover:opacity-75 cursor-pointer"
            >
              ▲
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setChatOpen(false);
              }}
              aria-label="Close chat window"
              className="px-1.5 py-0.5 rounded hover:opacity-75 cursor-pointer inline-flex items-center"
            >
              <CloseIcon size={12} />
            </button>
          </div>
        </motion.div>
      )}

      {chatOpen && !chatMinimized && (
        <motion.div
          key="chat-drawer"
          role="dialog"
          aria-label="Chats"
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 14, scale: 0.98, transition: { duration: 0.13, ease: [0.32, 0.72, 0, 1] } }}
          transition={APPLE_SPRINGS.sheet}
          className={`aqua-dialog fixed z-50 overflow-hidden flex flex-col md:flex-row ${
            fullScreen
              ? 'inset-4 rounded-2xl'
              : 'bottom-0 right-4 w-[calc(100vw-2rem)] sm:w-[620px] h-[490px] rounded-t-2xl'
          }`}
        >
      {/* Left Pane: Conversations List */}
      <div
        className="w-full md:w-[240px] border-b md:border-b-0 md:border-r flex flex-col shrink-0"
        style={{
          backgroundColor: 'var(--bg-header)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        {/* Left Header */}
        <div
          className="h-12 px-3.5 border-b flex items-center justify-between"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div className="flex items-center gap-2">
            <span
              className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[11px] font-bold"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              P
            </span>
            <span className="text-[14px] font-bold">Chats</span>
          </div>

          <div className="flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
            <button
              type="button"
              onClick={markAllChatsRead}
              title="Mark all messages as read"
              aria-label="Mark all messages as read"
              className="w-7 h-7 rounded-full flex items-center justify-center hover:opacity-80 cursor-pointer"
            >
              <CheckIcon size={13} />
            </button>
            <button
              type="button"
              onClick={() => {
                setCreatingNewChat(true);
                setActiveChatId(null);
              }}
              title="Start new chat"
              aria-label="Create new chat"
              className="w-7 h-7 rounded-full flex items-center justify-center hover:opacity-80 cursor-pointer"
            >
              <PlusIcon size={14} />
            </button>
            <select
              aria-label="Filter chat inbox"
              value={filterMode}
              onChange={(e) => setFilterMode(e.target.value as 'all' | 'direct' | 'group')}
              className="text-[10px] bg-transparent font-semibold outline-none cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <option value="all">All</option>
              <option value="direct">Direct</option>
              <option value="group">Channels</option>
            </select>
          </div>
        </div>

        {/* Threads Row */}
        <button
          type="button"
          onClick={() => setThreadsView((t) => !t)}
          className="px-3.5 py-2.5 border-b flex items-center justify-between text-[12px] font-medium hover:opacity-85 cursor-pointer"
          style={{
            borderColor: 'var(--border-hairline)',
            color: 'var(--text-primary)',
          }}
        >
          <span className="flex items-center gap-2">
            <span>↩</span>
            <span>Threads</span>
          </span>
          <span style={{ color: 'var(--text-secondary)' }}>
            {threadsView ? <ChevronDownIcon size={12} /> : <ChevronRightIcon size={12} />}
          </span>
        </button>

        {threadsView && (
          <div
            className="px-3.5 py-2 border-b text-[11px]"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-secondary)',
            }}
          >
            No active reply threads yet. Reply to any chat message to start a thread.
          </div>
        )}

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
          {filteredConversations.map((conv) => {
            const isSelected = conv.id === activeChatId && !creatingNewChat;
            return (
              <button
                key={conv.id}
                type="button"
                onClick={() => {
                  setCreatingNewChat(false);
                  setActiveChatId(conv.id);
                }}
                className="w-full px-3.5 py-2.5 flex items-center gap-2.5 text-left transition-colors cursor-pointer"
                style={{
                  backgroundColor: isSelected ? 'var(--accent-tint)' : 'transparent',
                }}
              >
                <div className="relative shrink-0">
                  <span
                    className="w-8 h-8 rounded-full flex items-center justify-center font-serif-display font-bold text-[12px] text-white"
                    style={{
                      backgroundColor: conv.isGroup ? 'var(--accent-primary)' : 'var(--avatar-bg)',
                    }}
                  >
                    {conv.participantInitial}
                  </span>
                  {conv.isOnline && (
                    <span
                      className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border"
                      style={{
                        backgroundColor: 'var(--online-indicator)',
                        borderColor: 'var(--bg-header)',
                      }}
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[12px] font-semibold truncate">
                      {conv.isGroup ? conv.name : `u/${conv.name}`}
                    </span>
                    <span className="text-[10px] shrink-0" style={{ color: 'var(--text-secondary)' }}>
                      {conv.lastTime}
                    </span>
                  </div>
                  <div
                    className="text-[11px] truncate"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {conv.lastMessage}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Pane: Active Chat or Welcome to Chat */}
      <div className="flex-1 flex flex-col min-w-0 h-full">
        {/* Top Window Controls */}
        <div
          className="h-12 px-4 border-b flex items-center justify-between shrink-0"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div className="min-w-0">
            {activeConv && !creatingNewChat ? (
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-bold truncate">
                  {activeConv.isGroup ? activeConv.name : `u/${activeConv.name}`}
                </span>
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: 'var(--online-indicator)' }}
                />
              </div>
            ) : (
              <span className="text-[13px] font-semibold">New Chat</span>
            )}
          </div>

          <div className="flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
            <button
              type="button"
              onClick={() => setFullScreen((f) => !f)}
              title="Open chat in full screen"
              aria-label="Open chat in full screen"
              className="w-7 h-7 rounded-full flex items-center justify-center hover:opacity-80 cursor-pointer text-xs"
            >
              ↗
            </button>
            <button
              type="button"
              onClick={() => setChatMinimized(true)}
              title="Minimize chat window"
              aria-label="Minimize chat window"
              className="w-7 h-7 rounded-full flex items-center justify-center hover:opacity-80 cursor-pointer"
            >
              <ChevronDownIcon size={13} />
            </button>
            <button
              type="button"
              onClick={() => setChatOpen(false)}
              title="Close chat window"
              aria-label="Close chat window"
              className="w-7 h-7 rounded-full flex items-center justify-center hover:opacity-80 cursor-pointer"
            >
              <CloseIcon size={13} />
            </button>
          </div>
        </div>

        {/* Body */}
        {creatingNewChat || !activeConv ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mb-3 border"
              style={{
                backgroundColor: 'var(--accent-tint)',
                borderColor: 'var(--ai-secondary)',
                color: 'var(--accent-primary)',
              }}
            >
              <ChatIcon size={26} />
            </div>
            <h4 className="font-serif-display text-lg font-bold mb-1">Welcome to chat!</h4>
            <p className="text-[12px] mb-4 max-w-xs" style={{ color: 'var(--text-secondary)' }}>
              Start a direct or group chat with other members of Pine Forums.
            </p>

            <form onSubmit={handleStartNewChat} className="w-full max-w-xs space-y-2.5">
              <input
                type="text"
                value={newChatUsername}
                onChange={(e) => setNewChatUsername(e.target.value)}
                placeholder="Type a username (e.g. user_one)..."
                list="chat-user-suggestions"
                className="w-full h-9 px-3.5 rounded-full border text-[12px] outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              />
              <datalist id="chat-user-suggestions">
                {users.map((u) => (
                  <option key={u.id} value={u.username} />
                ))}
              </datalist>
              <button
                type="submit"
                className="h-9 px-5 rounded-full text-[12px] font-bold text-white inline-flex items-center gap-2 cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                <PlusIcon size={13} />
                <span>Start new chat</span>
              </button>
            </form>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {activeConv.messages.length === 0 ? (
                <p className="text-center text-[12px] py-8" style={{ color: 'var(--text-secondary)' }}>
                  Say hello to start the conversation!
                </p>
              ) : (
                activeConv.messages.map((m) => {
                  const isMe = m.senderUsername === currentUser?.username;
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                    >
                      <div className="flex items-center gap-1.5 text-[10px] mb-1" style={{ color: 'var(--text-secondary)' }}>
                        <span className="font-semibold">u/{m.senderUsername}</span>
                        <span>•</span>
                        <span>{m.timestamp}</span>
                      </div>
                      <div
                        className="max-w-[80%] px-3.5 py-2 rounded-2xl text-[12px] leading-relaxed"
                        style={
                          isMe
                            ? {
                                backgroundColor: 'var(--accent-primary)',
                                color: '#FFFFFF',
                              }
                            : {
                                backgroundColor: 'var(--bg-pill)',
                                color: 'var(--text-primary)',
                              }
                        }
                      >
                        {m.text}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSend}
              className="p-3 border-t flex items-center gap-2 shrink-0"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <input
                type="text"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder={`Message ${activeConv.isGroup ? activeConv.name : `u/${activeConv.name}`}...`}
                className="flex-1 h-9 px-4 rounded-full border text-[12px] outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              />
              <button
                type="submit"
                className="h-9 px-4 rounded-full text-[12px] font-semibold text-white cursor-pointer hover:opacity-90"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                Send
              </button>
            </form>
          </>
        )}
      </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
