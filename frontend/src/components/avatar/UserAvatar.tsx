import React, { useEffect, useRef } from 'react';
import '@ai-calypse/avatar-studio';
import {
  customizeAvatar,
  type AgentRobotAvatar,
  type AgentRobotAvatarAction,
  type AvatarAccessory,
  type AvatarAppearance,
} from '@ai-calypse/avatar-studio';
import type { AvatarStudioConfig, User } from '../../types';

type AgentRobotAvatarElementProps = React.DetailedHTMLProps<
  React.HTMLAttributes<AgentRobotAvatar>,
  AgentRobotAvatar
> & {
  color?: string;
  size?: string | number;
  'auto-sleep'?: string | number;
  'pointer-follow'?: string;
  'press-squeeze'?: string;
  'antenna-drag'?: string;
  'antenna-flash'?: string;
  motion?: string;
  'wake-on'?: string;
};

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'agent-robot-avatar': AgentRobotAvatarElementProps;
    }
  }
}

interface UserAvatarProps {
  user: Pick<
    User,
    | 'initial'
    | 'displayName'
    | 'avatarColor'
    | 'avatarAccessory'
    | 'avatarSvg'
    | 'avatarConfig'
  >;
  config?: AvatarStudioConfig;
  size?: number;
  action?: AgentRobotAvatarAction;
  interactive?: boolean;
  avatarRef?: React.RefObject<AgentRobotAvatar | null>;
  sizeClass?: string;
  textClass?: string;
  className?: string;
}

const HEX_COLOR_RE = /^#[0-9a-f]{6}$/i;

function resolveAppearance(
  user: UserAvatarProps['user'],
  config?: AvatarStudioConfig
): AvatarAppearance {
  const source = config?.appearance ?? user.avatarConfig?.appearance;
  const fallbackBody =
    user.avatarColor && HEX_COLOR_RE.test(user.avatarColor)
      ? user.avatarColor
      : '#08090b';

  const appearance: AvatarAppearance = {
    body:
      source?.body && HEX_COLOR_RE.test(source.body)
        ? source.body
        : fallbackBody,
    eyes:
      source?.eyes && HEX_COLOR_RE.test(source.eyes) ? source.eyes : '#ffffff',
    accessoryColor:
      source?.accessoryColor && HEX_COLOR_RE.test(source.accessoryColor)
        ? source.accessoryColor
        : '#ffffff',
    matchEyes: source?.matchEyes ?? false,
    accessory: (source?.accessory ??
      user.avatarAccessory ??
      'none') as AvatarAccessory,
    eyeSize: source?.eyeSize ?? 100,
    spacing: source?.spacing ?? 0,
    headRoundness: source?.headRoundness ?? 50,
  };

  return appearance;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  user,
  config,
  size,
  action,
  interactive = true,
  avatarRef: externalAvatarRef,
  sizeClass = 'w-8 h-8',
  className = '',
}) => {
  const internalAvatarRef = useRef<AgentRobotAvatar | null>(null);
  const avatarRef = externalAvatarRef ?? internalAvatarRef;
  const lastActionRef = useRef<AgentRobotAvatarAction | undefined>(undefined);

  const effectiveConfig = config ?? user.avatarConfig;
  const appearance = resolveAppearance(user, config);
  const behavior = effectiveConfig?.behavior;
  const effectiveAction = action ?? effectiveConfig?.action;

  const showAntenna = (effectiveConfig?.appearance?.antenna ?? true) !== false;
  const pointerFollow = interactive ? (behavior?.pointerFollow ?? true) : false;
  const pressSqueeze = interactive ? (behavior?.pressSqueeze ?? true) : false;
  const antennaDrag = interactive ? (behavior?.antennaDrag ?? true) : false;
  const antennaFlash = behavior?.antennaFlash ?? false;
  const loop = behavior?.loop ?? true;
  const motion = behavior?.motion ?? 'auto';
  const wakeOn = behavior?.wakeOn ?? 'activity';
  const autoSleep = behavior?.autoSleep;

  const {
    body,
    eyes,
    accessoryColor,
    matchEyes,
    accessory,
    eyeSize,
    spacing,
    headRoundness,
  } = appearance;

  useEffect(() => {
    const el = avatarRef.current;
    if (!el || !el.isConnected) return;

    customizeAvatar(el, {
      body,
      eyes,
      accessoryColor,
      matchEyes,
      accessory,
      eyeSize,
      spacing,
      headRoundness,
    });

    el.setPointerFollow?.(pointerFollow);
    el.setPressSqueeze?.(pressSqueeze);
    el.setAntennaDrag?.(antennaDrag);
    el.setAntennaFlash?.(antennaFlash);

    if (loop === false) {
      el.stopWaiting?.();
    }

    const antennaDot = el.shadowRoot?.getElementById('antennaDot');
    if (antennaDot) {
      antennaDot.style.display = showAntenna ? '' : 'none';
    }
  }, [
    body,
    eyes,
    accessoryColor,
    matchEyes,
    accessory,
    eyeSize,
    spacing,
    headRoundness,
    showAntenna,
    pointerFollow,
    pressSqueeze,
    antennaDrag,
    antennaFlash,
    loop,
    size,
    avatarRef,
  ]);

  useEffect(() => {
    const el = avatarRef.current;
    if (!el || !el.isConnected) return;
    if (!effectiveAction || effectiveAction === lastActionRef.current) return;

    lastActionRef.current = effectiveAction;
    if (effectiveAction === 'idle') {
      el.reset?.();
    } else {
      el.play?.(effectiveAction);
    }
  }, [effectiveAction, avatarRef]);

  const wrapperStyle: React.CSSProperties | undefined = size
    ? { width: size, height: size }
    : undefined;

  return (
    <span
      aria-label={`${user.displayName} avatar`}
      className={`${size ? '' : sizeClass} relative inline-flex items-center justify-center shrink-0 overflow-visible select-none ${className}`}
      style={wrapperStyle}
    >
      <agent-robot-avatar
        ref={avatarRef}
        color={appearance.body}
        size={size}
        motion={motion}
        wake-on={wakeOn}
        auto-sleep={autoSleep}
        pointer-follow={String(pointerFollow)}
        press-squeeze={String(pressSqueeze)}
        antenna-drag={String(antennaDrag)}
        antenna-flash={String(antennaFlash)}
        style={{
          width: '100%',
          height: '100%',
          ['--face-size' as string]: size ? `${size}px` : '100%',
        }}
      />
    </span>
  );
};
