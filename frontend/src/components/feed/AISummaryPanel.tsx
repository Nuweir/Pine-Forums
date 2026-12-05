import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { postsApi } from '../../api';
import type { Post } from '../../types';
import { APPLE_SPRINGS } from '../../utils/appleMotion';
import { SparkleAIIcon } from '../icons/PineIcons';

interface AISummaryPanelProps {
  post: Post;
  onClose?: () => void;
}

export const AISummaryPanel: React.FC<AISummaryPanelProps> = ({ post, onClose }) => {
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<Post['aiSummary'] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    postsApi
      .summary(post.id)
      .then((data) => {
        if (!cancelled) {
          setSummary(data);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to generate AI summary');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [post.id]);

  const resolvedSummary = summary ?? post.aiSummary;

  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4, transition: { duration: 0.12, ease: [0.32, 0.72, 0, 1] } }}
      transition={APPLE_SPRINGS.smooth}
      className="mt-3 rounded-[12px] border overflow-hidden text-[12.5px]"
      style={{
        backgroundColor: 'var(--aqua-blue-tint)',
        borderColor: 'var(--ai-border)',
      }}
    >
      <div className="aqua-glass-header px-3.5 py-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 font-semibold" style={{ color: 'var(--aqua-ink)' }}>
          <SparkleAIIcon size={14} />
          <span>Pine AI Summary</span>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="text-[11px] font-semibold hover:underline cursor-pointer"
            style={{ color: 'var(--aqua-accent)' }}
          >
            Hide
          </button>
        )}
      </div>
      <div className="p-4">

      {loading ? (
        <div className="space-y-2 animate-pulse py-1">
          <div className="h-3 rounded w-3/4" style={{ backgroundColor: 'var(--border-hairline)' }} />
          <div className="h-3 rounded w-5/6" style={{ backgroundColor: 'var(--border-hairline)' }} />
          <div className="h-3 rounded w-2/3" style={{ backgroundColor: 'var(--border-hairline)' }} />
        </div>
      ) : error ? (
        <p className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
          {error}
        </p>
      ) : (
        <div className="space-y-2.5" style={{ color: 'var(--text-primary)' }}>
          <p className="leading-relaxed">{resolvedSummary.tldr}</p>
          <ul className="list-disc pl-5 space-y-1 text-[12px]" style={{ color: 'var(--text-secondary)' }}>
            {resolvedSummary.keyPoints.map((pt, idx) => (
              <li key={idx}>{pt}</li>
            ))}
          </ul>
          <div className="text-[11px] pt-1" style={{ color: 'var(--ai-secondary)' }}>
            Tone: <span className="font-semibold">{resolvedSummary.sentiment}</span>
          </div>
        </div>
      )}
      </div>
    </motion.div>
  );
};
