import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { postsApi } from '../../api';
import type { Post } from '../../types';
import { SparkleAIIcon } from '../icons/PineIcons';

gsap.registerPlugin(useGSAP);

interface AISummaryPanelProps {
  post: Post;
  onClose?: () => void;
}

export const AISummaryPanel: React.FC<AISummaryPanelProps> = ({ post, onClose }) => {
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<Post['aiSummary'] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.from(panelRef.current, {
        y: -6,
        opacity: 0,
        duration: 0.24,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    },
    { scope: panelRef }
  );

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
    <div
      ref={panelRef}
      className="mt-3 rounded-2xl border p-4 text-[13px] transition-all"
      style={{
        backgroundColor: 'var(--accent-tint)',
        borderColor: 'var(--ai-secondary)',
      }}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 font-semibold" style={{ color: 'var(--ai-secondary)' }}>
          <SparkleAIIcon size={14} />
          <span>Pine AI Summary</span>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="text-[11px] font-medium hover:underline cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            Hide
          </button>
        )}
      </div>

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
  );
};
