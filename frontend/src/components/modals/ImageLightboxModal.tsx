import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { useApp } from '../../context/AppContext';
import { CloseIcon } from '../icons/PineIcons';

gsap.registerPlugin(useGSAP);

export const ImageLightboxModal: React.FC = () => {
  const { lightboxImage, setLightboxImage } = useApp();
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!lightboxImage) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxImage(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxImage, setLightboxImage]);

  useGSAP(
    () => {
      if (!lightboxImage || !contentRef.current) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.from(contentRef.current, {
        scale: 0.94,
        opacity: 0,
        duration: 0.22,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    },
    { dependencies: [lightboxImage] }
  );

  if (!lightboxImage) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-xs"
        onClick={() => setLightboxImage(null)}
      />
      <div
        ref={contentRef}
        className="relative z-10 max-w-4xl w-full flex flex-col items-center"
      >
        <button
          type="button"
          onClick={() => setLightboxImage(null)}
          aria-label="Close image preview"
          className="self-end mb-2 w-9 h-9 rounded-full flex items-center justify-center text-white bg-black/60 hover:bg-black/80 cursor-pointer"
        >
          <CloseIcon size={16} />
        </button>
        <img
          src={lightboxImage.src}
          alt={lightboxImage.title}
          className="max-h-[80vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl border"
          style={{ borderColor: 'var(--border-hairline)' }}
        />
        <div className="mt-3 flex items-center justify-between gap-4 w-full max-w-2xl px-2 text-white">
          <p className="font-serif-display text-sm md:text-base font-bold truncate">
            {lightboxImage.title}
          </p>
          <Link
            to={lightboxImage.link}
            onClick={() => setLightboxImage(null)}
            className="shrink-0 text-xs font-semibold px-3.5 py-1.5 rounded-full text-white hover:opacity-90"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            View Discussion →
          </Link>
        </div>
      </div>
    </div>
  );
};
