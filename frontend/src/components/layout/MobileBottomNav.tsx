import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { BellIcon, ExploreIcon, HomeIcon, PlusIcon } from '../icons/PineIcons';

export const MobileBottomNav: React.FC = () => {
  const { currentUser, openCreatePostModal, setAuthModalOpen } = useApp();
  const navigate = useNavigate();

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 inset-x-0 z-40 md:hidden h-[67px] border-t grid grid-cols-5 items-center"
      style={{
        backgroundColor: 'var(--bg-header)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      <NavLink
        to="/"
        end
        className="flex flex-col items-center justify-center gap-1 h-full text-[10px] font-medium"
        style={({ isActive }) => ({
          color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)',
        })}
      >
        <HomeIcon size={20} />
        <span>Home</span>
      </NavLink>

      <NavLink
        to="/explore"
        className="flex flex-col items-center justify-center gap-1 h-full text-[10px] font-medium"
        style={({ isActive }) => ({
          color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)',
        })}
      >
        <ExploreIcon size={20} />
        <span>Explore</span>
      </NavLink>

      <div className="flex items-center justify-center h-full">
        <button
          type="button"
          onClick={() => openCreatePostModal()}
          aria-label="Create post"
          className="w-11 h-11 rounded-full flex items-center justify-center text-white shadow-md active:scale-95 transition-transform cursor-pointer"
          style={{ backgroundColor: 'var(--accent-primary)' }}
        >
          <PlusIcon size={22} strokeWidth={2.2} />
        </button>
      </div>

      <NavLink
        to="/notifications"
        className="flex flex-col items-center justify-center gap-1 h-full text-[10px] font-medium"
        style={({ isActive }) => ({
          color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)',
        })}
      >
        <BellIcon size={20} />
        <span>Alerts</span>
      </NavLink>

      <button
        type="button"
        aria-label="Profile"
        onClick={() => {
          if (currentUser) {
            navigate(`/u/${currentUser.username}`);
          } else {
            setAuthModalOpen(true);
          }
        }}
        className="flex flex-col items-center justify-center gap-1 h-full text-[10px] font-medium cursor-pointer"
        style={{ color: 'var(--text-secondary)' }}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
        <span>You</span>
      </button>
    </nav>
  );
};
