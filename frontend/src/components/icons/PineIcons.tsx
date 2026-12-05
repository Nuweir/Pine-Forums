import React from 'react';
import type { Community } from '../../types';

interface IconProps {
  className?: string;
  size?: number;
  strokeWidth?: number;
}

export const SearchIcon: React.FC<IconProps> = ({ className = '', size = 16, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.5-3.5" />
  </svg>
);

export const ChatIcon: React.FC<IconProps> = ({ className = '', size = 18, strokeWidth = 1.5 }) => (
  <svg width={size} height={size} viewBox="0 0 18 18" fill="none" className={className}>
    <path
      d="M1 1H15C16.1 1 17 1.9 17 3V12C17 13.1 16.1 14 15 14H5L1 17V3C1 1.9 1.9 1 3 1H1Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="5.5" cy="7.5" r="1" fill="currentColor" />
    <circle cx="9" cy="7.5" r="1" fill="currentColor" />
    <circle cx="12.5" cy="7.5" r="1" fill="currentColor" />
  </svg>
);

export const PlusIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 1.9 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const BellIcon: React.FC<IconProps> = ({ className = '', size = 16, strokeWidth = 1.5 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
);

export const HomeIcon: React.FC<IconProps> = ({ className = '', size = 16, strokeWidth = 1.7 }) => (
  <svg width={size} height={size} viewBox="0 0 18 18" fill="none" className={className}>
    <path
      d="M2.778 9H1L9 1L17 9H15.222M2.778 9V15.222C2.778 16.204 3.574 17 4.556 17H13.444C14.426 17 15.222 16.204 15.222 15.222V9M6.333 17V11.667C6.333 10.685 7.129 9.889 8.111 9.889H9.889C10.871 9.889 11.667 10.685 11.667 11.667V17"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const PopularIcon: React.FC<IconProps> = ({ className = '', size = 16, strokeWidth = 1.65 }) => (
  <svg width={size} height={size} viewBox="0 0 14 18" fill="none" className={className}>
    <path
      d="M6.895 8.529C8.86 5.744 7.036 1.941 6.053 1C6.053 3.859 4.171 5.462 2.965 6.647C1.76 7.833 1 9.421 1 11.353C1 14.472 3.639 17 6.895 17C10.151 17 12.79 14.472 12.79 11.353C12.79 9.911 11.752 7.645 10.825 6.647C9.07 9.471 8.082 9.471 6.895 8.529Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const NewspaperIcon: React.FC<IconProps> = ({ className = '', size = 16, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="2.5" y="3" width="15" height="14" rx="2" />
    <path d="M6 7h4v3H6zM12.5 7H14M12.5 10H14M6 13.5h8" />
  </svg>
);

export const ExploreIcon: React.FC<IconProps> = ({ className = '', size = 16, strokeWidth = 1.65 }) => (
  <svg width={size} height={size} viewBox="0 0 18 18" fill="none" className={className}>
    <path
      d="M9 1V2.778M9 15.222V17M1 9H2.778M15.222 9H17M5.444 12.556L7.222 7.222L12.556 5.444L10.778 10.778L5.444 12.556ZM1 9C1 13.418 4.582 17 9 17C13.418 17 17 13.418 17 9C17 4.582 13.418 1 9 1C4.582 1 1 4.582 1 9Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const AllIcon: React.FC<IconProps> = ({ className = '', size = 16, strokeWidth = 1.65 }) => (
  <svg width={size} height={size} viewBox="0 0 13 18" fill="none" className={className}>
    <path
      d="M11.67 4.556V17L6.335 13.444L1 17V4.556C1 2.592 2.592 1 4.557 1H8.113C10.078 1 11.67 2.592 11.67 4.556Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const SidebarCollapseIcon: React.FC<IconProps & { collapsed?: boolean }> = ({
  className = '',
  size = 15,
  strokeWidth = 1.5,
  collapsed = false,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    {/* Apple SF Symbols sidebar.left frame */}
    <rect x="2.5" y="3.5" width="15" height="13" rx="2.75" />
    <path d="M7.5 3.5V16.5" />
    {collapsed ? (
      <path d="M11 8L13 10L11 12" />
    ) : (
      <path d="M13 8L11 10L13 12" />
    )}
  </svg>
);

export const HamburgerIcon: React.FC<IconProps> = ({ className = '', size = 20, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);

export const ChevronDownIcon: React.FC<IconProps> = ({ className = '', size = 12, strokeWidth = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M6 9l6 6 6-6" />
  </svg>
);

export const ViewModeIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 1.3 }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none" className={className}>
    <path
      d="M1 1H13V6H1V1ZM1 8H13V13H1V8Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const CompactViewIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 1.4 }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none" className={className}>
    <path
      d="M1 1.5H13V4.2H1V1.5ZM1 5.6H13V8.3H1V5.6ZM1 9.7H13V12.4H1V9.7Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const UpvoteIcon: React.FC<IconProps & { filled?: boolean }> = ({
  className = '',
  size = 12,
  strokeWidth = 1.3,
  filled = false,
}) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill={filled ? 'currentColor' : 'none'} className={className}>
    <path
      d="M7 1L13 7.286H9.727V13H4.273V7.286H1L7 1Z"
      stroke={filled ? 'none' : 'currentColor'}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const DownvoteIcon: React.FC<IconProps & { filled?: boolean }> = ({
  className = '',
  size = 12,
  strokeWidth = 1.3,
  filled = false,
}) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill={filled ? 'currentColor' : 'none'} className={className}>
    <path
      d="M7 13L13 6.714H9.727V1H4.273V6.714H1L7 13Z"
      stroke={filled ? 'none' : 'currentColor'}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const CommentIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 16 15" fill="none" className={className}>
    <path
      d="M1 13.45L2.01 10.419C0.204 7.748 0.902 4.302 3.642 2.358C6.383 0.414 10.318 0.574 12.848 2.731C15.378 4.889 15.72 8.377 13.648 10.891C11.576 13.405 7.73 14.166 4.653 12.673L1 13.45Z"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const RepostIcon: React.FC<IconProps> = ({ className = '', size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="currentColor" className={className}>
    <path d="M18 10.1a.9.9 0 01-1.8 0c0-2.867-2.332-5.2-5.199-5.2H8.074l.564.564a.9.9 0 01-1.274 1.272l-2.1-2.1a.898.898 0 010-1.272l2.1-2.1a.9.9 0 111.273 1.272l-.564.564H11c3.859 0 7 3.14 7 7Zm-5.363 3.164a.9.9 0 10-1.273 1.272l.564.564H9.001a5.205 5.205 0 01-5.199-5.2.9.9 0 00-1.8 0c0 3.86 3.141 7 7 7h2.927l-.564.564a.9.9 0 001.274 1.272l2.1-2.1a.898.898 0 000-1.272l-2.102-2.1Z" />
  </svg>
);

export const AwardIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="10" cy="7.5" r="5" />
    <path d="M7 12l-1.5 6L10 15.5 14.5 18 13 12" />
  </svg>
);

export const ShareIcon: React.FC<IconProps> = ({ className = '', size = 13, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 13 12" fill="none" className={className}>
    <path
      d="M7 1L12 5.5L7 10M12 5.5H5C2.5 5.5 1 7 1 10.5"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const SparkleAIIcon: React.FC<IconProps> = ({ className = '', size = 12 }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" fill="currentColor" className={className}>
    <path d="M6 0L7.5 4.5L12 6L7.5 7.5L6 12L4.5 7.5L0 6L4.5 4.5L6 0Z" />
  </svg>
);

export const OverflowHorizontalIcon: React.FC<IconProps> = ({ className = '', size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="currentColor" className={className}>
    <path d="M16 11.75a1.75 1.75 0 11.001-3.501A1.75 1.75 0 0116 11.75ZM11.75 10a1.75 1.75 0 10-3.501.001A1.75 1.75 0 0011.75 10Zm-6 0a1.75 1.75 0 10-3.501.001A1.75 1.75 0 005.75 10Z" />
  </svg>
);

export const SettingsIcon: React.FC<IconProps> = ({ className = '', size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="currentColor" className={className}>
    <path d="M11.145 18.995h-2.29a1.56 1.56 0 01-1.501-1.134l-.051-.18a2.161 2.161 0 00-2.604-1.504l-.185.046a1.561 1.561 0 01-1.731-.734l-1.146-1.985a1.561 1.561 0 01.229-1.864l.132-.137a2.163 2.163 0 000-3.007l-.13-.135a1.561 1.561 0 01-.23-1.866L2.783 4.51a1.56 1.56 0 011.73-.734l.186.046a2.161 2.161 0 002.603-1.504l.05-.18a1.562 1.562 0 011.503-1.134h2.29c.697 0 1.31.463 1.5 1.133l.053.183a2.157 2.157 0 002.599 1.502l.189-.047a1.561 1.561 0 011.73.734l1.147 1.985a1.561 1.561 0 01-.23 1.864l-.133.14a2.162 2.162 0 000 3.004l.132.137c.485.5.578 1.262.23 1.866l-1.145 1.984a1.56 1.56 0 01-1.731.734l-.187-.047a2.16 2.16 0 00-2.601 1.503l-.052.182a1.562 1.562 0 01-1.502 1.134Zm-2.11-1.8 1.933-.01a3.947 3.947 0 014.77-2.754l.01.002.967-1.672-.008-.007a3.943 3.943 0 010-5.508l.007-.007-.966-1.672-.01.002a3.945 3.945 0 01-4.771-2.754l-.003-.01-1.933.009A3.946 3.946 0 014.26 5.569l-.01-.002-.966 1.672.008.007a3.943 3.943 0 010 5.508l-.007.007.966 1.672.01-.002a3.947 3.947 0 014.77 2.754l.004.01ZM10 13c-1.654 0-3-1.346-3-3s1.346-3 3-3 3 1.346 3 3-1.346 3-3 3Zm0-4.2c-.661 0-1.2.539-1.2 1.2 0 .66.539 1.2 1.2 1.2.66 0 1.199-.54 1.199-1.2 0-.661-.538-1.2-1.2-1.2Z" />
  </svg>
);

export const TrophyIcon: React.FC<IconProps> = ({ className = '', size = 16, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2Z" />
  </svg>
);

export const DraftsIcon: React.FC<IconProps> = ({ className = '', size = 16, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
  </svg>
);

export const StyleAvatarIcon: React.FC<IconProps> = ({ className = '', size = 16, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z" />
  </svg>
);

export const ShieldModIcon: React.FC<IconProps> = ({ className = '', size = 16, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

export const BookmarkIcon: React.FC<IconProps & { filled?: boolean }> = ({
  className = '',
  size = 15,
  strokeWidth = 1.6,
  filled = false,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
  </svg>
);

export const EyeHideIcon: React.FC<IconProps> = ({ className = '', size = 15, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </svg>
);

export const FlagReportIcon: React.FC<IconProps> = ({ className = '', size = 15, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
    <line x1="4" y1="22" x2="4" y2="15" />
  </svg>
);

export const PinIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 1.7 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
  </svg>
);

export const LockIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 1.7 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

export const ExternalLinkIcon: React.FC<IconProps> = ({ className = '', size = 13, strokeWidth = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

export const ArrowLeftIcon: React.FC<IconProps> = ({ className = '', size = 16, strokeWidth = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
);

export const StarIcon: React.FC<IconProps & { filled?: boolean }> = ({
  className = '',
  size = 15,
  strokeWidth = 1.6,
  filled = false,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

export const GamepadIcon: React.FC<IconProps> = ({ className = '', size = 16, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="6" y1="12" x2="10" y2="12" />
    <line x1="8" y1="10" x2="8" y2="14" />
    <line x1="15" y1="13" x2="15.01" y2="13" />
    <line x1="18" y1="11" x2="18.01" y2="11" />
    <rect x="2" y="6" width="20" height="12" rx="4" />
  </svg>
);

export const CakeIcon: React.FC<IconProps> = ({ className = '', size = 15, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8" />
    <path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1" />
    <path d="M2 21h20M7 8v3M12 8v3M17 8v3M7 4h.01M12 4h.01M17 4h.01" />
  </svg>
);

export const GlobeIcon: React.FC<IconProps> = ({ className = '', size = 15, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10" />
    <line x1="2" y1="12" x2="22" y2="12" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </svg>
);

export const LogoutIcon: React.FC<IconProps> = ({ className = '', size = 16, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

export const MoonIcon: React.FC<IconProps> = ({ className = '', size = 17, strokeWidth = 1.5 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
);

const COMMUNITY_STYLE_MAP: Record<
  Community['iconType'],
  { bg: string; stroke: string }
> = {
  keyboard: { bg: '#FEFCE8', stroke: '#A16207' },
  aww: { bg: '#FEFCE8', stroke: '#A16207' },
  pets: { bg: '#FEFCE8', stroke: '#A16207' },
  cats: { bg: '#FEF2F2', stroke: '#C2410C' },
  tech: { bg: '#FEF2F2', stroke: '#C2410C' },
  ask: { bg: '#FEFCE8', stroke: '#A16207' },
  code: { bg: '#FEFCE8', stroke: '#A16207' },
  gaming: { bg: '#E8E4DC', stroke: '#44403C' },
  linux: { bg: '#E8E4DC', stroke: '#6B5D52' },
  photo: { bg: '#FEF2F2', stroke: '#C2410C' },
  science: { bg: '#FEFCE8', stroke: '#B45309' },
  worldnews: { bg: '#FDECE2', stroke: '#C2410C' },
  default: { bg: '#FDECE2', stroke: '#C2410C' },
};

const renderCommunityGlyph = (iconType: Community['iconType'], stroke: string, px: number) => {
  switch (iconType) {
    case 'keyboard':
    case 'aww':
    case 'pets':
    case 'cats':
      // Paw/cat community glyph
      return (
        <svg width={px} height={px} viewBox="0 0 14 13" fill="none">
          <path
            d="M4.676 4.113C4.715 4.113 4.754 4.113 4.793 4.105C5.475 4.012 5.9 3.132 5.747 2.138C5.6 1.201 4.99 0.5 4.351 0.5C4.312 0.5 4.273 0.5 4.234 0.508C3.552 0.6 3.126 1.48 3.28 2.475C3.428 3.409 4.037 4.113 4.676 4.113M8.45 7.364C7.655 5.919 7.409 5.558 6.5 5.558C5.591 5.558 5.246 6.103 4.452 7.542C3.771 8.773 2.396 8.875 2.053 9.92C1.983 10.111 1.948 10.409 1.95 10.615C1.95 11.465 2.518 12.06 3.25 12.06C4.159 12.06 5.417 11.338 6.5 11.338C7.583 11.338 8.841 12.06 9.75 12.06C10.482 12.06 11.05 11.465 11.05 10.615C11.05 10.409 11.015 10.111 10.945 9.92C10.601 8.872 9.13 8.594 8.45 7.364ZM12.414 3.449C12.321 3.409 12.221 3.389 12.12 3.39H12.109C11.579 3.399 10.983 3.932 10.67 4.738C10.295 5.703 10.468 6.689 11.059 6.943C11.153 6.983 11.251 7.003 11.352 7.003C11.886 7.003 12.489 6.466 12.804 5.654C13.177 4.69 13.001 3.704 12.414 3.449ZM9.718 2.475C9.873 1.48 9.447 0.6 8.765 0.508C8.726 0.502 8.687 0.5 8.648 0.5C8.009 0.5 7.4 1.201 7.254 2.138C7.099 3.132 7.525 4.012 8.207 4.105C8.246 4.109 8.285 4.112 8.324 4.113C8.963 4.113 9.574 3.409 9.718 2.475ZM1.943 6.943C2.532 6.689 2.704 5.701 2.33 4.738C2.015 3.926 1.412 3.39 0.879 3.39C0.777 3.39 0.679 3.41 0.585 3.449C-0.004 3.704 -0.176 4.691 0.198 5.654C0.513 6.466 1.116 7.003 1.649 7.003C1.75 7.003 1.848 6.983 1.943 6.943Z"
            stroke={stroke}
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'tech':
    case 'worldnews':
      return (
        <svg width={px} height={px} viewBox="0 0 15 11" fill="none">
          <path
            d="M1 10.39H14M2.444 1.722C2.444 1.323 2.768 1 3.167 1H11.833C12.232 1 12.556 1.323 12.556 1.722V7.501C12.556 7.9 12.232 8.223 11.833 8.223H3.167C2.768 8.223 2.444 7.9 2.444 7.501V1.722Z"
            stroke={stroke}
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'ask':
      return (
        <svg width={px} height={px} viewBox="0 0 11 15" fill="none">
          <path
            d="M5.335 8.22L3.89 6.776M5.335 7.498L6.78 6.053M5.335 14V4.608M3.763 10.388C3.123 10.35 2.532 10.032 2.15 9.517C1.767 9.003 1.632 8.346 1.781 7.722C1.249 7.28 0.961 6.61 1.004 5.92C1.048 5.231 1.418 4.603 2 4.23C1.48 3.306 1.705 2.142 2.532 1.478C3.359 0.814 4.545 0.845 5.335 1.552C6.126 0.846 7.311 0.815 8.137 1.479C8.964 2.143 9.189 3.307 8.669 4.23C9.252 4.603 9.622 5.23 9.666 5.92C9.709 6.61 9.421 7.28 8.89 7.722C9.043 8.367 8.893 9.047 8.482 9.568C8.071 10.088 7.444 10.392 6.78 10.391H3.89L3.763 10.388Z"
            stroke={stroke}
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'code':
    case 'science':
      return (
        <svg width={px} height={px} viewBox="0 0 15 12" fill="none">
          <path
            d="M1 4.25C1 7.84 3.91 10.75 7.5 10.75C11.09 10.75 14 7.84 14 4.25M7.5 10.75C7.5 7.16 10.41 4.25 14 4.25M1 4.25C4.59 4.25 7.5 7.16 7.5 10.75M7.5 1C8.825 2.265 9.535 4.045 9.444 5.875M5.557 5.875C5.465 4.045 6.175 2.265 7.5 1"
            stroke={stroke}
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'gaming':
      return (
        <svg width={px} height={px} viewBox="0 0 15 15" fill="none">
          <path
            d="M1 8.944C1.6 9.408 2.5 9.679 3.528 9.667C4.556 9.679 5.457 9.408 6.056 8.944C6.656 8.481 7.556 8.21 8.584 8.222C9.612 8.21 10.513 8.481 11.112 8.944M4.612 1C4.147 1.333 3.877 1.873 3.889 2.444C3.877 3.016 4.147 3.556 4.612 3.889M7.501 1C7.037 1.333 6.767 1.873 6.779 2.444C6.767 3.016 7.037 3.556 7.501 3.889M10.929 10.913C11.817 11.321 12.867 11.084 13.494 10.335C14.121 9.587 14.17 8.511 13.613 7.709C13.057 6.907 12.032 6.576 11.111 6.901M1 6.056H11.112V9.667C11.112 12.06 9.172 14 6.779 14H5.334C2.94 14 1 12.06 1 9.667V6.056Z"
            stroke={stroke}
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'linux':
      return (
        <svg width={px} height={px} viewBox="0 0 15 13" fill="none">
          <path
            d="M1 11.26C3.011 10.099 5.489 10.099 7.5 11.26C9.511 10.099 11.989 10.099 14 11.26M1 1.871C3.011 0.71 5.489 0.71 7.5 1.871C9.511 0.71 11.989 0.71 14 1.871M1 1.871V11.26M7.5 1.871V11.26M14 1.871V11.26"
            stroke={stroke}
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'photo':
    default:
      return (
        <svg width={px} height={px} viewBox="0 0 15 14" fill="none">
          <path
            d="M2.444 3.168H3.167C3.964 3.168 4.611 2.521 4.611 1.723C4.611 1.323 4.934 1 5.333 1H9.667C10.066 1 10.389 1.323 10.389 1.723C10.389 2.521 11.036 3.168 11.833 3.168H12.556C13.353 3.168 14 3.814 14 4.613V11.115C14 11.913 13.353 12.56 12.556 12.56H2.444C1.647 12.56 1 11.913 1 11.115V4.613C1 3.814 1.647 3.168 2.444 3.168ZM5.333 7.503C5.333 8.7 6.303 9.67 7.5 9.67C8.697 9.67 9.667 8.7 9.667 7.503C9.667 6.305 8.697 5.335 7.5 5.335C6.303 5.335 5.333 6.305 5.333 7.503Z"
            stroke={stroke}
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
};

export const CommunityAvatar: React.FC<{
  community?: Community;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}> = ({ community, size = 'sm' }) => {
  const iconType = community?.iconType ?? 'default';
  const style = COMMUNITY_STYLE_MAP[iconType] ?? COMMUNITY_STYLE_MAP.default;

  const dim =
    size === 'xl'
      ? 'w-16 h-16'
      : size === 'lg'
        ? 'w-14 h-14'
        : size === 'md'
          ? 'w-[26px] h-[26px]'
          : size === 'xs'
            ? 'w-5 h-5'
            : 'w-6 h-6';

  const glyphSize = size === 'xl' ? 28 : size === 'lg' ? 24 : size === 'md' ? 13 : size === 'xs' ? 10 : 12;

  return (
    <span
      className={`${dim} inline-flex shrink-0 items-center justify-center rounded-full border select-none`}
      style={{
        backgroundColor: style.bg,
        borderColor: 'var(--border-action-pill)',
      }}
      aria-hidden="true"
    >
      {renderCommunityGlyph(iconType, style.stroke, glyphSize)}
    </span>
  );
};

export const CloseIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M18 6L6 18M6 6l12 12" />
  </svg>
);

export const CheckIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M20 6L9 17l-5-5" />
  </svg>
);

export const ChevronRightIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m9 18 6-6-6-6" />
  </svg>
);

export const PencilIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497zM15 5l4 4" />
  </svg>
);

export const BookOpenIcon: React.FC<IconProps> = ({ className = '', size = 15, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 5v16m8.001-2A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z" />
  </svg>
);

export const MailIcon: React.FC<IconProps> = ({ className = '', size = 15, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" />
    <rect width="20" height="16" x="2" y="4" rx="2" />
  </svg>
);

export const PlayIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" />
  </svg>
);

export const PauseIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect width="5" height="18" x="14" y="3" rx="1" />
    <rect width="5" height="18" x="5" y="3" rx="1" />
  </svg>
);

export const VolumeOnIcon: React.FC<IconProps> = ({ className = '', size = 15, strokeWidth = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298zM16 9a5 5 0 0 1 0 6m3.364 3.364a9 9 0 0 0 0-12.728" />
  </svg>
);

export const VolumeOffIcon: React.FC<IconProps> = ({ className = '', size = 15, strokeWidth = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298zm5.5 9.798 5-5m-5 0 5 5" />
  </svg>
);

export const MaximizeIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M15 3h6v6m0-6-7 7M3 21l7-7m-1 7H3v-6" />
  </svg>
);

export const CameraIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z" />
    <circle cx="12" cy="13" r="3" />
  </svg>
);

export const EyeIcon: React.FC<IconProps> = ({ className = '', size = 15, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

export const TagIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
    <circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />
  </svg>
);

export const LinkIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 1.7 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M9 17H7A5 5 0 0 1 7 7h2m6 0h2a5 5 0 1 1 0 10h-2m-7-5h8" />
  </svg>
);

export const MedalIcon: React.FC<IconProps> = ({ className = '', size = 13, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15M11 12 5.12 2.2M13 12l5.88-9.8M8 7h8" />
    <circle cx="12" cy="17" r="5" />
    <path d="M12 18v-2h-.5" />
  </svg>
);

export const UserSearchIcon: React.FC<IconProps> = ({ className = '', size = 24, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="10" cy="7" r="4" />
    <path d="M10.3 15H7a4 4 0 0 0-4 4v2" />
    <circle cx="17" cy="17" r="3" />
    <path d="m21 21-1.9-1.9" />
  </svg>
);

export const InboxIcon: React.FC<IconProps> = ({ className = '', size = 28, strokeWidth = 1.5 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M22 12h-6l-2 3h-4l-2-3H2" />
    <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11" />
  </svg>
);

export const TreePineIcon: React.FC<IconProps> = ({ className = '', size = 18, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m17 14 3 3.3a1 1 0 0 1-.7 1.7H4.7a1 1 0 0 1-.7-1.7L7 14h-.3a1 1 0 0 1-.7-1.7L9 9h-.2A1 1 0 0 1 8 7.3L12 3l4 4.3a1 1 0 0 1-.8 1.7H15l3 3.3a1 1 0 0 1-.7 1.7zm-5 8v-3" />
  </svg>
);

export const BrainIcon: React.FC<IconProps> = ({ className = '', size = 18, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 18V5m3 8a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4m8.707-6.706A3 3 0 1 0 12 5a3 3 0 1 0-5.707 1.294" />
    <path d="M17.996 5.125a4 4 0 0 1 2.526 5.77" />
    <path d="M18 18a4 4 0 0 0 2-7.465" />
    <path d="M19.967 17.482a4 4 0 1 1-7.967.517 4 4 0 1 1-7.967-.517" />
    <path d="M6 18a4 4 0 0 1-2-7.465" />
    <path d="M6.004 5.125a4 4 0 0 0-2.526 5.77" />
  </svg>
);

export const CoffeeIcon: React.FC<IconProps> = ({ className = '', size = 18, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M10 2v2m4-2v2m2 4a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1M6 2v2" />
  </svg>
);

export const HeartHandshakeIcon: React.FC<IconProps> = ({ className = '', size = 18, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M19.414 14.414C21 12.828 22 11.5 22 9.5a5.5 5.5 0 0 0-9.591-3.676.6.6 0 0 1-.818.001A5.5 5.5 0 0 0 2 9.5c0 2.3 1.5 4 3 5.5l5.535 5.362a2 2 0 0 0 2.879.052 2.12 2.12 0 0 0-.004-3 2.124 2.124 0 1 0 3-3 2.124 2.124 0 0 0 3.004 0 2 2 0 0 0 0-2.828l-1.881-1.882a2.41 2.41 0 0 0-3.409 0l-1.71 1.71a2 2 0 0 1-2.828 0 2 2 0 0 1 0-2.828l2.823-2.762" />
  </svg>
);

export const PawPrintIcon: React.FC<IconProps> = ({ className = '', size = 18, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="11" cy="4" r="2" />
    <circle cx="18" cy="8" r="2" />
    <circle cx="20" cy="16" r="2" />
    <path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045q-.64-2.065-2.7-2.705A3.5 3.5 0 0 1 5.5 10Z" />
  </svg>
);

export const GemIcon: React.FC<IconProps> = ({ className = '', size = 18, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M10.5 3 8 9l4 13 4-13-2.5-6" />
    <path d="M17 3a2 2 0 0 1 1.6.8l3 4a2 2 0 0 1 .013 2.382l-7.99 10.986a2 2 0 0 1-3.247 0l-7.99-10.986A2 2 0 0 1 2.4 7.8l2.998-3.997A2 2 0 0 1 7 3zM2 9h20" />
  </svg>
);

export const GlassesIcon: React.FC<IconProps> = ({ className = '', size = 15, strokeWidth = 1.7 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="6" cy="15" r="4" />
    <circle cx="18" cy="15" r="4" />
    <path d="M14 15a2 2 0 0 0-2-2 2 2 0 0 0-2 2m-7.5-2L5 7c.7-1.3 1.4-2 3-2m13.5 8L19 7c-.7-1.3-1.5-2-3-2" />
  </svg>
);

export const CrownIcon: React.FC<IconProps> = ({ className = '', size = 15, strokeWidth = 1.7 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294zM5 21h14" />
  </svg>
);

export const HeadphonesIcon: React.FC<IconProps> = ({ className = '', size = 15, strokeWidth = 1.7 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" />
  </svg>
);

export const BeanieIcon: React.FC<IconProps> = ({ className = '', size = 15, strokeWidth = 1.7 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M10.4 6.2C6.7 6.9 4 10.1 4 14v1" />
    <circle cx="12" cy="5" r="2" />
    <path d="M20 15v-1c0-3.9-2.7-7.1-6.4-7.8" />
    <rect width="20" height="5" x="2" y="15" rx="1" />
    <path d="M6 15v5m4-5v5m4-5v5m4-5v5" />
  </svg>
);

export const ShieldCheckIcon: React.FC<IconProps> = ({ className = '', size = 18, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

export const CompassIcon: React.FC<IconProps> = ({ className = '', size = 18, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10" />
    <path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z" />
  </svg>
);

export const LayersIcon: React.FC<IconProps> = ({ className = '', size = 18, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" />
    <path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" />
    <path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" />
  </svg>
);

export const SparklesIcon: React.FC<IconProps> = ({ className = '', size = 18, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594zM20 2v4m2-2h-4" />
    <circle cx="4" cy="20" r="2" />
  </svg>
);

export const FlameIcon: React.FC<IconProps> = ({ className = '', size = 18, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4" />
  </svg>
);

export const ZapIcon: React.FC<IconProps> = ({ className = '', size = 18, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z" />
  </svg>
);

export const PaletteIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z" />
    <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
    <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
    <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
    <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
  </svg>
);

export const BriefcaseIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    <rect width="20" height="14" x="2" y="6" rx="2" />
  </svg>
);

export const PuzzleIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z" />
  </svg>
);

export const GraduationCapIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0zM22 10v6" />
    <path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" />
  </svg>
);

export const UtensilsIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20m14-7V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2zm0 0v7" />
  </svg>
);

export const FilmIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect width="18" height="18" x="3" y="3" rx="2" />
    <path d="M7 3v18M3 7.5h4M3 12h18M3 16.5h4M17 3v18m0-13.5h4m-4 9h4" />
  </svg>
);

export const MusicIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M9 18V5l12-2v13" />
    <circle cx="6" cy="18" r="3" />
    <circle cx="18" cy="16" r="3" />
  </svg>
);

export const LeafIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M11 20a10 10 0 0 0 10-10 25.9 25.9 0 0 0-1.04-7.281 1 1 0 0 0-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0 0 11 20" />
    <path d="M2 21a5 5 0 0 1 2.911-4.544C7.613 15.212 8.351 15.24 11 13" />
  </svg>
);

export const FlaskIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2M6.453 15h11.094M8.5 2h7" />
  </svg>
);

export const CpuIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 20v2m0-20v2m5 16v2m0-20v2M2 12h2m-2 5h2M2 7h2m16 5h2m-2 5h2M20 7h2M7 20v2M7 2v2" />
    <rect width="16" height="16" x="4" y="4" rx="2" />
    <rect width="8" height="8" x="8" y="8" rx="1" />
  </svg>
);

export const PenLineIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M13 21h8m.174-14.188a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
  </svg>
);

export const SmileIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10" />
    <path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01" />
  </svg>
);

export const TvIcon: React.FC<IconProps> = ({ className = '', size = 14, strokeWidth = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m17 2-5 5-5-5" />
    <rect width="20" height="15" x="2" y="7" rx="2" />
  </svg>
);

export const AchievementIcon: React.FC<{ name: string; size?: number; className?: string }> = ({
  name,
  size = 20,
  className = '',
}) => {
  switch (name) {
    case 'cake':
      return <CakeIcon size={size} className={className} />;
    case 'shield':
      return <ShieldCheckIcon size={size} className={className} />;
    case 'compass':
      return <CompassIcon size={size} className={className} />;
    case 'layers':
      return <LayersIcon size={size} className={className} />;
    case 'sparkles':
      return <SparklesIcon size={size} className={className} />;
    case 'flame':
      return <FlameIcon size={size} className={className} />;
    case 'zap':
      return <ZapIcon size={size} className={className} />;
    case 'star':
      return <StarIcon size={size} className={className} />;
    case 'trophy':
      return <TrophyIcon size={size} className={className} />;
    case 'link':
      return <LinkIcon size={size} className={className} />;
    default:
      return <AwardIcon size={size} className={className} />;
  }
};

export const AwardTypeIcon: React.FC<{
  kind: 'pine' | 'brain' | 'coffee' | 'helpful' | 'paw' | 'gem';
  size?: number;
  className?: string;
}> = ({ kind, size = 20, className = '' }) => {
  switch (kind) {
    case 'pine':
      return <TreePineIcon size={size} className={className} />;
    case 'brain':
      return <BrainIcon size={size} className={className} />;
    case 'coffee':
      return <CoffeeIcon size={size} className={className} />;
    case 'helpful':
      return <HeartHandshakeIcon size={size} className={className} />;
    case 'paw':
      return <PawPrintIcon size={size} className={className} />;
    case 'gem':
      return <GemIcon size={size} className={className} />;
  }
};

export const AccessoryIcon: React.FC<{
  kind: 'glasses' | 'crown' | 'headphones' | 'beanie';
  size?: number;
  className?: string;
}> = ({ kind, size = 14, className = '' }) => {
  switch (kind) {
    case 'glasses':
      return <GlassesIcon size={size} className={className} />;
    case 'crown':
      return <CrownIcon size={size} className={className} />;
    case 'headphones':
      return <HeadphonesIcon size={size} className={className} />;
    case 'beanie':
      return <BeanieIcon size={size} className={className} />;
  }
};

export const TopicIcon: React.FC<{ topic: string; size?: number; className?: string }> = ({
  topic,
  size = 13,
  className = '',
}) => {
  switch (topic) {
    case 'Anime & Cosplay':
      return <TvIcon size={size} className={className} />;
    case 'Art':
      return <PaletteIcon size={size} className={className} />;
    case 'Business & Finance':
      return <BriefcaseIcon size={size} className={className} />;
    case 'Collectibles & Hobbies':
      return <PuzzleIcon size={size} className={className} />;
    case 'Education & Career':
      return <GraduationCapIcon size={size} className={className} />;
    case 'Food & Drinks':
      return <UtensilsIcon size={size} className={className} />;
    case 'Games':
      return <GamepadIcon size={size} className={className} />;
    case 'Home & Garden':
      return <HomeIcon size={size} className={className} />;
    case 'Internet Culture':
      return <SmileIcon size={size} className={className} />;
    case 'Movies & TV':
      return <FilmIcon size={size} className={className} />;
    case 'Music':
      return <MusicIcon size={size} className={className} />;
    case 'Nature & Outdoors':
      return <LeafIcon size={size} className={className} />;
    case 'News & Politics':
      return <NewspaperIcon size={size} className={className} />;
    case 'Q&As & Stories':
      return <PenLineIcon size={size} className={className} />;
    case 'Reading & Writing':
      return <BookOpenIcon size={size} className={className} />;
    case 'Sciences':
      return <FlaskIcon size={size} className={className} />;
    case 'Technology':
    default:
      return <CpuIcon size={size} className={className} />;
  }
};
