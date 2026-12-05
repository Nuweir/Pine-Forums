import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type {
  AgentRobotAvatar,
  AgentRobotAvatarAction,
  AvatarAccessory,
} from '@ai-calypse/avatar-studio';
import { useApp } from '../../context/AppContext';
import type { AvatarStudioConfig } from '../../types';
import { APPLE_BACKDROP_TRANSITION, APPLE_SHEET_VARIANTS } from '../../utils/appleMotion';
import { CloseIcon } from '../icons/PineIcons';
import { UserAvatar } from '../avatar/UserAvatar';
import {
  ACCESSORY_CATEGORIES,
  BANNER_COLORS,
  BODY_COLOR_PRESETS,
  DEFAULT_AVATAR_CONFIG,
  EYE_COLOR_PRESETS,
  LIVE_ACTIONS,
  type AccessoryCategoryName,
} from '../avatar/avatarCatalog';

const HEX_COLOR_RE = /^#[0-9a-f]{6}$/i;

function normalizeHex(value: string | undefined, fallback: string): string {
  return value && HEX_COLOR_RE.test(value) ? value : fallback;
}

function seededRandomValues(seed: number) {
  let s = (seed >>> 0) || 1;
  const next = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
  return {
    headRoundness: Math.round(next() * 100),
    eyeSize: Math.round(60 + next() * 65),
    spacing: Math.round(-12 + next() * 24),
  };
}

function buildInitialConfig(
  userConfig?: AvatarStudioConfig,
  avatarColor?: string,
  avatarAccessory?: AvatarAccessory
): AvatarStudioConfig {
  return {
    appearance: {
      antenna: userConfig?.appearance?.antenna ?? true,
      bodyShape: userConfig?.appearance?.bodyShape ?? 'classic',
      shapeSeed: userConfig?.appearance?.shapeSeed ?? 1,
      body: normalizeHex(
        userConfig?.appearance?.body ?? avatarColor,
        DEFAULT_AVATAR_CONFIG.appearance.body ?? '#08090b'
      ),
      eyes: normalizeHex(
        userConfig?.appearance?.eyes,
        DEFAULT_AVATAR_CONFIG.appearance.eyes ?? '#ffffff'
      ),
      accessoryColor: normalizeHex(
        userConfig?.appearance?.accessoryColor,
        DEFAULT_AVATAR_CONFIG.appearance.accessoryColor ?? '#ffffff'
      ),
      matchEyes: userConfig?.appearance?.matchEyes ?? false,
      accessory: userConfig?.appearance?.accessory ?? avatarAccessory ?? 'none',
      eyeSize: userConfig?.appearance?.eyeSize ?? 100,
      spacing: userConfig?.appearance?.spacing ?? 0,
      headRoundness: userConfig?.appearance?.headRoundness ?? 50,
    },
    behavior: {
      antennaFlash: userConfig?.behavior?.antennaFlash ?? false,
      pointerFollow: userConfig?.behavior?.pointerFollow ?? true,
      loop: userConfig?.behavior?.loop ?? true,
      pressSqueeze: userConfig?.behavior?.pressSqueeze ?? true,
      antennaDrag: userConfig?.behavior?.antennaDrag ?? true,
      motion: userConfig?.behavior?.motion ?? 'auto',
      wakeOn: userConfig?.behavior?.wakeOn ?? 'activity',
      autoSleep: userConfig?.behavior?.autoSleep,
    },
    action: userConfig?.action ?? 'idle',
  };
}

export const StyleAvatarModal: React.FC = () => {
  const {
    styleAvatarModalOpen,
    setStyleAvatarModalOpen,
    currentUser,
    updateAvatarStyle,
  } = useApp();

  const avatarRef = useRef<AgentRobotAvatar | null>(null);

  const [config, setConfig] = useState<AvatarStudioConfig>(() =>
    buildInitialConfig(
      currentUser?.avatarConfig,
      currentUser?.avatarColor,
      currentUser?.avatarAccessory
    )
  );
  const [bannerColor, setBannerColor] = useState<string>(() =>
    normalizeHex(currentUser?.bannerColor, BANNER_COLORS[0].hex)
  );
  const [activeCategory, setActiveCategory] = useState<AccessoryCategoryName>(
    ACCESSORY_CATEGORIES[0].category
  );
  const [liveAction, setLiveAction] = useState<AgentRobotAvatarAction>('idle');

  useEffect(() => {
    if (!styleAvatarModalOpen || !currentUser) return;
    setConfig(
      buildInitialConfig(
        currentUser.avatarConfig,
        currentUser.avatarColor,
        currentUser.avatarAccessory
      )
    );
    setBannerColor(normalizeHex(currentUser.bannerColor, BANNER_COLORS[0].hex));
    setLiveAction(currentUser.avatarConfig?.action ?? 'idle');
  }, [styleAvatarModalOpen, currentUser]);

  const isOpen = Boolean(styleAvatarModalOpen && currentUser);

  const { appearance, behavior } = config;
  const bodyShape = appearance.bodyShape ?? 'classic';
  const shapeSeed = appearance.shapeSeed ?? 1;
  const antenna = appearance.antenna ?? true;
  const matchEyes = appearance.matchEyes ?? false;
  const accessory = appearance.accessory ?? 'none';
  const headRoundness = appearance.headRoundness ?? 50;
  const eyeSize = appearance.eyeSize ?? 100;
  const spacing = appearance.spacing ?? 0;

  const updateAppearance = (patch: Partial<AvatarStudioConfig['appearance']>) => {
    setConfig((prev) => ({
      ...prev,
      appearance: {
        ...prev.appearance,
        ...patch,
      },
    }));
  };

  const updateBehavior = (
    patch: Partial<NonNullable<AvatarStudioConfig['behavior']>>
  ) => {
    setConfig((prev) => ({
      ...prev,
      behavior: {
        ...prev.behavior,
        ...patch,
      },
    }));
  };

  const handleRandomizeSeed = () => {
    const nextSeed = Math.floor(1 + Math.random() * 999999);
    const randomized = seededRandomValues(nextSeed);
    updateAppearance({
      bodyShape: 'random',
      shapeSeed: nextSeed,
      ...randomized,
    });
  };

  const handleBodyShapeChange = (shape: 'classic' | 'random') => {
    if (shape === 'classic') {
      updateAppearance({
        bodyShape: 'classic',
        headRoundness: 50,
        eyeSize: 100,
        spacing: 0,
      });
    } else {
      const randomized = seededRandomValues(shapeSeed);
      updateAppearance({
        bodyShape: 'random',
        shapeSeed,
        ...randomized,
      });
    }
  };

  const handleTriggerAction = (actionId: AgentRobotAvatarAction) => {
    setLiveAction(actionId);
    setConfig((prev) => ({ ...prev, action: actionId }));
    const el = avatarRef.current;
    if (el) {
      if (actionId === 'idle') {
        el.reset?.();
      } else {
        el.play?.(actionId);
      }
    }
  };

  const activeCategoryItems =
    ACCESSORY_CATEGORIES.find((group) => group.category === activeCategory)
      ?.items ?? [];

  const behaviorToggles: {
    key: 'antenna' | 'pointerFollow' | 'pressSqueeze' | 'antennaDrag' | 'antennaFlash' | 'loop';
    label: string;
    checked: boolean;
    onChange: (next: boolean) => void;
  }[] = [
    {
      key: 'antenna',
      label: 'Antenna',
      checked: antenna,
      onChange: (next) => updateAppearance({ antenna: next }),
    },
    {
      key: 'pointerFollow',
      label: 'Pointer follow',
      checked: behavior?.pointerFollow ?? true,
      onChange: (next) => updateBehavior({ pointerFollow: next }),
    },
    {
      key: 'pressSqueeze',
      label: 'Press squeeze',
      checked: behavior?.pressSqueeze ?? true,
      onChange: (next) => updateBehavior({ pressSqueeze: next }),
    },
    {
      key: 'antennaDrag',
      label: 'Antenna drag',
      checked: behavior?.antennaDrag ?? true,
      onChange: (next) => updateBehavior({ antennaDrag: next }),
    },
    {
      key: 'antennaFlash',
      label: 'Antenna flash',
      checked: behavior?.antennaFlash ?? false,
      onChange: (next) => updateBehavior({ antennaFlash: next }),
    },
    {
      key: 'loop',
      label: 'Loop waiting',
      checked: behavior?.loop ?? true,
      onChange: (next) => updateBehavior({ loop: next }),
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && currentUser && (
        <motion.div
          key="avatar-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={APPLE_BACKDROP_TRANSITION}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setStyleAvatarModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[3px]"
        >
          <motion.div
            key="avatar-dialog"
            role="dialog"
            aria-label="Edit Avatar"
            variants={APPLE_SHEET_VARIANTS}
            initial="initial"
            animate="animate"
            exit="exit"
            className="aqua-dialog relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl p-6 z-10 space-y-5"
          >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif-display text-xl font-bold">Avatar Studio</h2>
            <p className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
              Move your cursor, press &amp; hold, or drag the antenna on the live avatar.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setStyleAvatarModalOpen(false)}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
            style={{ backgroundColor: 'var(--bg-pill)' }}
          >
            <CloseIcon size={14} />
          </button>
        </div>

        <div
          className="rounded-2xl overflow-hidden border"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div className="h-24 w-full" style={{ backgroundColor: bannerColor }} />
          <div className="px-5 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-20">
            <div className="flex items-end gap-4">
              <div
                className="rounded-full border-4 p-1 flex items-center justify-center shrink-0"
                style={{
                  borderColor: 'var(--bg-surface)',
                  backgroundColor: 'var(--bg-surface)',
                }}
              >
                <UserAvatar
                  user={currentUser}
                  config={config}
                  interactive
                  size={184}
                  action={liveAction}
                  avatarRef={avatarRef}
                />
              </div>
              <div className="pb-2">
                <div className="text-[16px] font-bold">{currentUser.displayName}</div>
                <div className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                  u/{currentUser.username}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 pb-2">
              <button
                type="button"
                onClick={() => {
                  const resetConfig = buildInitialConfig(DEFAULT_AVATAR_CONFIG);
                  setConfig(resetConfig);
                  setBannerColor(BANNER_COLORS[0].hex);
                  setLiveAction('idle');
                }}
                className="h-8 px-3.5 rounded-full border text-[12px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-pill)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                Reset
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            className="rounded-xl border p-4 space-y-3"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold">Body Shape</span>
              <div className="flex items-center gap-1.5">
                {(['classic', 'random'] as const).map((shape) => (
                  <button
                    key={shape}
                    type="button"
                    onClick={() => handleBodyShapeChange(shape)}
                    className="px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer capitalize"
                    style={
                      bodyShape === shape
                        ? {
                            backgroundColor: 'var(--accent-tint)',
                            borderColor: 'var(--accent-primary)',
                            color: 'var(--accent-primary)',
                          }
                        : {
                            backgroundColor: 'var(--bg-pill)',
                            borderColor: 'var(--border-hairline)',
                          }
                    }
                  >
                    {shape}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleRandomizeSeed}
                  className="px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-pill)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  Randomize
                </button>
              </div>
            </div>

            <label className="block text-[12px]">
              <span className="flex justify-between font-medium mb-1">
                <span>Head roundness</span>
                <span style={{ color: 'var(--text-secondary)' }}>{headRoundness}</span>
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={headRoundness}
                onChange={(e) => updateAppearance({ headRoundness: Number(e.target.value) })}
                className="w-full accent-[var(--accent-primary)]"
              />
            </label>

            <label className="block text-[12px]">
              <span className="flex justify-between font-medium mb-1">
                <span>Eye size</span>
                <span style={{ color: 'var(--text-secondary)' }}>{eyeSize}%</span>
              </span>
              <input
                type="range"
                min={60}
                max={125}
                value={eyeSize}
                onChange={(e) => updateAppearance({ eyeSize: Number(e.target.value) })}
                className="w-full accent-[var(--accent-primary)]"
              />
            </label>

            <label className="block text-[12px]">
              <span className="flex justify-between font-medium mb-1">
                <span>Eye spacing</span>
                <span style={{ color: 'var(--text-secondary)' }}>{spacing}</span>
              </span>
              <input
                type="range"
                min={-12}
                max={12}
                value={spacing}
                onChange={(e) => updateAppearance({ spacing: Number(e.target.value) })}
                className="w-full accent-[var(--accent-primary)]"
              />
            </label>
          </div>

          <div
            className="rounded-xl border p-4 space-y-3"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[12px] font-semibold">Body Color</label>
                <input
                  type="color"
                  aria-label="Custom body color"
                  value={appearance.body || '#08090b'}
                  onChange={(e) => updateAppearance({ body: e.target.value })}
                  className="w-7 h-5 rounded cursor-pointer border-0 bg-transparent"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {BODY_COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.hex}
                    type="button"
                    title={preset.label}
                    aria-label={`Body color ${preset.label}`}
                    onClick={() => updateAppearance({ body: preset.hex })}
                    className="w-6 h-6 rounded-full border-2 cursor-pointer"
                    style={{
                      backgroundColor: preset.hex,
                      borderColor:
                        appearance.body?.toLowerCase() === preset.hex.toLowerCase()
                          ? 'var(--text-primary)'
                          : 'var(--border-hairline)',
                    }}
                  />
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[12px] font-semibold">Eye Color</label>
                <input
                  type="color"
                  aria-label="Custom eye color"
                  value={appearance.eyes || '#ffffff'}
                  onChange={(e) => updateAppearance({ eyes: e.target.value })}
                  className="w-7 h-5 rounded cursor-pointer border-0 bg-transparent"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {EYE_COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.hex}
                    type="button"
                    title={preset.label}
                    aria-label={`Eye color ${preset.label}`}
                    onClick={() => updateAppearance({ eyes: preset.hex })}
                    className="w-6 h-6 rounded-full border-2 cursor-pointer"
                    style={{
                      backgroundColor: preset.hex,
                      borderColor:
                        appearance.eyes?.toLowerCase() === preset.hex.toLowerCase()
                          ? 'var(--text-primary)'
                          : 'var(--border-hairline)',
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2">
                <label className="text-[12px] font-semibold">Accessory Color</label>
                <input
                  type="color"
                  aria-label="Custom accessory color"
                  disabled={matchEyes}
                  value={matchEyes ? appearance.eyes || '#ffffff' : appearance.accessoryColor || '#ffffff'}
                  onChange={(e) => updateAppearance({ accessoryColor: e.target.value })}
                  className="w-7 h-5 rounded cursor-pointer border-0 bg-transparent disabled:opacity-40"
                />
              </div>
              <label className="inline-flex items-center gap-1.5 text-[12px] font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={matchEyes}
                  onChange={(e) => updateAppearance({ matchEyes: e.target.checked })}
                  className="accent-[var(--accent-primary)]"
                />
                <span>Match eyes</span>
              </label>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[12px] font-semibold">Solid Banner Color</label>
                <input
                  type="color"
                  aria-label="Custom banner color"
                  value={bannerColor}
                  onChange={(e) => setBannerColor(e.target.value)}
                  className="w-7 h-5 rounded cursor-pointer border-0 bg-transparent"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {BANNER_COLORS.map((preset) => (
                  <button
                    key={preset.hex}
                    type="button"
                    title={preset.label}
                    aria-label={`Banner color ${preset.label}`}
                    onClick={() => setBannerColor(preset.hex)}
                    className="w-6 h-6 rounded-full border-2 cursor-pointer"
                    style={{
                      backgroundColor: preset.hex,
                      borderColor:
                        bannerColor.toLowerCase() === preset.hex.toLowerCase()
                          ? 'var(--text-primary)'
                          : 'transparent',
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div
          className="rounded-xl border p-4 space-y-3"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[12px] font-semibold">Accessories</span>
            <button
              type="button"
              onClick={() => updateAppearance({ accessory: 'none' })}
              className="px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer"
              style={
                accessory === 'none'
                  ? {
                      backgroundColor: 'var(--accent-tint)',
                      borderColor: 'var(--accent-primary)',
                      color: 'var(--accent-primary)',
                    }
                  : {
                      backgroundColor: 'var(--bg-pill)',
                      borderColor: 'var(--border-hairline)',
                    }
              }
            >
              None
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {ACCESSORY_CATEGORIES.map((group) => (
              <button
                key={group.category}
                type="button"
                onClick={() => setActiveCategory(group.category)}
                className="px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer"
                style={
                  activeCategory === group.category
                    ? {
                        backgroundColor: 'var(--accent-tint)',
                        borderColor: 'var(--accent-primary)',
                        color: 'var(--accent-primary)',
                      }
                    : {
                        backgroundColor: 'var(--bg-pill)',
                        borderColor: 'var(--border-hairline)',
                      }
                }
              >
                {group.category} ({group.items.length})
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {activeCategoryItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => updateAppearance({ accessory: item.id })}
                className="px-2.5 py-1 rounded-full text-[11px] font-semibold border inline-flex items-center gap-1 cursor-pointer"
                style={
                  accessory === item.id
                    ? {
                        backgroundColor: 'var(--accent-tint)',
                        borderColor: 'var(--accent-primary)',
                        color: 'var(--accent-primary)',
                      }
                    : {
                        backgroundColor: 'var(--bg-pill)',
                        borderColor: 'var(--border-hairline)',
                      }
                }
              >
                <span>{item.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            className="rounded-xl border p-4 space-y-2.5"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <div className="text-[12px] font-semibold">Behavior</div>
            <div className="grid grid-cols-2 gap-2">
              {behaviorToggles.map((toggle) => (
                <label
                  key={toggle.key}
                  className="inline-flex items-center gap-2 text-[12px] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={toggle.checked}
                    onChange={(e) => toggle.onChange(e.target.checked)}
                    className="accent-[var(--accent-primary)]"
                  />
                  <span>{toggle.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div
            className="rounded-xl border p-4 space-y-2.5"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <div className="text-[12px] font-semibold">Live Action Tester</div>
            <div className="flex flex-wrap gap-1.5">
              {LIVE_ACTIONS.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => handleTriggerAction(act.id)}
                  className="px-2 py-1 rounded-full text-[11px] font-semibold border cursor-pointer"
                  style={
                    liveAction === act.id
                      ? {
                          backgroundColor: 'var(--accent-tint)',
                          borderColor: 'var(--accent-primary)',
                          color: 'var(--accent-primary)',
                        }
                      : {
                          backgroundColor: 'var(--bg-pill)',
                          borderColor: 'var(--border-hairline)',
                        }
                  }
                >
                  {act.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => setStyleAvatarModalOpen(false)}
            className="h-9 px-4 rounded-full border text-[12px] font-semibold cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-pill)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              updateAvatarStyle(
                appearance.body || '#08090b',
                accessory,
                bannerColor,
                config
              );
              setStyleAvatarModalOpen(false);
            }}
            className="h-9 px-5 rounded-full text-[12px] font-semibold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            Save Avatar
          </button>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
