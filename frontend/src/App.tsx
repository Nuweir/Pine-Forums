import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { TopNav } from './components/layout/TopNav';
import { LeftSidebar } from './components/layout/LeftSidebar';
import { RightSidebar } from './components/layout/RightSidebar';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { AuthModal } from './components/modals/AuthModal';
import { CreatePostModal } from './components/modals/CreatePostModal';
import { CreateCommunityModal } from './components/modals/CreateCommunityModal';
import { CreateCustomFeedModal } from './components/modals/CreateCustomFeedModal';
import { ImageLightboxModal } from './components/modals/ImageLightboxModal';
import { ChatDrawer } from './components/modals/ChatDrawer';
import { ActionModals } from './components/modals/ActionModals';
import { FeedPage } from './pages/FeedPage';
import { CommunityPage } from './pages/CommunityPage';
import { PostDetailPage } from './pages/PostDetailPage';
import { ProfilePage } from './pages/ProfilePage';
import { SearchPage } from './pages/SearchPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ResourcePage } from './pages/ResourcePage';
import { SettingsPage } from './pages/SettingsPage';
import { SubmitPage } from './pages/SubmitPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { DraftsPage } from './pages/DraftsPage';
import { ManageCommunitiesPage } from './pages/ManageCommunitiesPage';
import { ModToolsPage } from './pages/ModToolsPage';

const AppShell: React.FC = () => {
  const { toastMessage } = useApp();

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bg-canvas)' }}>
      <TopNav />

      <div className="flex flex-1 w-full">
        <LeftSidebar />

        <main className="flex-1 min-w-0 flex justify-center gap-6 px-0 md:px-6">
          <div className="flex-1 min-w-0 max-w-[756px]">
            <Routes>
              <Route path="/" element={<FeedPage mode="home" />} />
              <Route path="/popular" element={<FeedPage mode="popular" />} />
              <Route path="/news" element={<FeedPage mode="news" />} />
              <Route path="/explore" element={<FeedPage mode="explore" />} />
              <Route path="/all" element={<FeedPage mode="all" />} />
              <Route path="/feeds/:slug" element={<FeedPage mode="custom" />} />
              <Route path="/submit" element={<SubmitPage />} />
              <Route path="/drafts" element={<DraftsPage />} />
              <Route path="/communities/manage" element={<ManageCommunitiesPage />} />
              <Route path="/p/:name" element={<CommunityPage />} />
              <Route path="/p/:name/mod" element={<ModToolsPage />} />
              <Route path="/p/:name/comments/:postId" element={<PostDetailPage />} />
              <Route path="/u/:username" element={<ProfilePage />} />
              <Route path="/u/:username/achievements" element={<AchievementsPage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/resources/:slug" element={<ResourcePage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>

          <RightSidebar />
        </main>
      </div>

      <MobileBottomNav />
      <AuthModal />
      <CreatePostModal />
      <CreateCommunityModal />
      <CreateCustomFeedModal />
      <ImageLightboxModal />
      <ChatDrawer />
      <ActionModals />

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full border shadow-lg text-[12px] font-semibold"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--accent-primary)',
            color: 'var(--text-primary)',
          }}
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </BrowserRouter>
  );
}

export default App;
