import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { APPLE_SPRINGS } from '../../utils/appleMotion';
import { classifyImageUrl } from '../../utils/nsfwDetector';
import { EyeHideIcon } from '../icons/PineIcons';

interface SensitiveImageProps {
  src: string;
  alt: string;
  isNsfw?: boolean;
  className?: string;
  containerClassName?: string;
  onOpenLightbox?: () => void;
}

export const SensitiveImage: React.FC<SensitiveImageProps> = ({
  src,
  alt,
  isNsfw = false,
  className = 'w-full h-[210px] sm:h-[260px] object-cover block',
  containerClassName = 'relative w-full mb-3 overflow-hidden rounded-[14px] sm:rounded-[16px] border',
  onOpenLightbox,
}) => {
  const [mlFlagged, setMlFlagged] = useState(false);
  const [mlConfidence, setMlConfidence] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setMlFlagged(false);
    setMlConfidence(null);
    setRevealed(false);

    if (isNsfw || !src) return;

    void classifyImageUrl(src).then((res) => {
      if (!cancelled && res?.isExplicit) {
        setMlFlagged(true);
        setMlConfidence(Math.round(res.explicitScore * 100));
      }
    });

    return () => {
      cancelled = true;
    };
  }, [src, isNsfw]);

  const isSensitive = Boolean(isNsfw || mlFlagged);
  const isBlurred = isSensitive && !revealed;

  return (
    <div
      className={containerClassName}
      style={{ borderColor: 'var(--border-hairline)' }}
    >
      <img
        src={src}
        alt={alt}
        onClick={() => {
          if (isBlurred) {
            setRevealed(true);
          } else {
            onOpenLightbox?.();
          }
        }}
        className={`${className} transition-[filter,transform] duration-300 ${
          isBlurred
            ? 'blur-2xl scale-110 brightness-75 cursor-pointer select-none'
            : onOpenLightbox
              ? 'cursor-zoom-in'
              : ''
        }`}
      />

      {/* macOS Liquid Glass "Sensitive content — Click to reveal" Overlay */}
      <AnimatePresence>
        {isBlurred && (
          <motion.div
            key="nsfw-blur-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.16 } }}
            transition={{ duration: 0.18 }}
            onClick={() => setRevealed(true)}
            className="absolute inset-0 flex items-center justify-center p-4 bg-black/25 cursor-pointer"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.13 } }}
              transition={APPLE_SPRINGS.sheet}
              className="aqua-popover rounded-2xl px-5 py-4 max-w-[280px] text-center space-y-2.5"
              onClick={(e) => {
                e.stopPropagation();
                setRevealed(true);
              }}
            >
              <div
                className="w-9 h-9 mx-auto rounded-full flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--aqua-red-tint)',
                  color: 'var(--aqua-danger)',
                }}
              >
                <EyeHideIcon size={17} />
              </div>

              <div className="space-y-0.5">
                <div
                  className="text-[13px] font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Sensitive content
                </div>
                <div
                  className="text-[11px]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {mlFlagged && !isNsfw
                    ? `Blurred automatically by ML${mlConfidence ? ` (${mlConfidence}%)` : ''}`
                    : 'Marked NSFW (18+)'}
                </div>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                transition={APPLE_SPRINGS.snappy}
                onClick={(e) => {
                  e.stopPropagation();
                  setRevealed(true);
                }}
                className="aqua-btn-silver h-8 px-4 rounded-full text-[11.5px] font-semibold cursor-pointer"
              >
                Click to reveal
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Re-blur pill once revealed */}
      {isSensitive && revealed && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setRevealed(false);
          }}
          className="aqua-popover absolute top-2.5 right-2.5 h-7 px-3 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          style={{ color: 'var(--text-primary)' }}
        >
          <EyeHideIcon size={12} />
          <span>Hide</span>
        </button>
      )}
    </div>
  );
};
