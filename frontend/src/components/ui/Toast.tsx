import React from 'react';

export interface ToastProps {
  message: string;
  tone?: 'info' | 'success' | 'warning' | 'danger';
}

const ACCENT_MAP: Record<NonNullable<ToastProps['tone']>, string> = {
  info: 'var(--aqua-accent)',
  success: 'var(--aqua-success)',
  warning: 'var(--aqua-warning)',
  danger: 'var(--aqua-danger)',
};

export const Toast: React.FC<ToastProps> = ({ message, tone = 'info' }) => (
  <div
    role="status"
    className="aqua-popover rounded-[12px] overflow-hidden inline-flex items-stretch w-max max-w-[90vw] sm:max-w-md"
  >
    <div className="w-1 shrink-0" style={{ backgroundColor: ACCENT_MAP[tone] }} />
    <div
      className="px-4 py-2.5 text-[12.5px] font-medium whitespace-nowrap overflow-hidden text-ellipsis"
      style={{ color: 'var(--aqua-ink)' }}
    >
      {message}
    </div>
  </div>
);
