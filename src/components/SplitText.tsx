import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface SplitTextProps {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  /** Set true to animate immediately on mount instead of waiting for ScrollTrigger */
  immediate?: boolean;
  /** Words rendered in Instrument Serif italic for editorial contrast */
  italicWords?: string[];
}

/**
 * Annnimate-style masked word-by-word kinetic text reveal.
 */
export function SplitText({
  text,
  className = '',
  delay = 0,
  stagger = 0.045,
  as: Tag = 'h2',
  immediate = false,
  italicWords = [],
}: SplitTextProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const targets = ref.current?.querySelectorAll('.split-inner');
      if (!targets || targets.length === 0) return;

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        gsap.set(targets, { yPercent: 0, opacity: 1 });
        return;
      }

      gsap.fromTo(
        targets,
        { yPercent: 112, opacity: 0.01 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.85,
          delay,
          stagger,
          ease: 'expo.out',
          scrollTrigger: immediate
            ? undefined
            : {
                trigger: ref.current,
                start: 'top 86%',
                once: true,
              },
        }
      );
    },
    { scope: ref, dependencies: [immediate, text] }
  );

  const words = text.split(' ');
  const italicSet = new Set(italicWords.map((w) => w.toLowerCase()));

  return (
    <div ref={ref}>
      <Tag className={className}>
        {words.map((word, i) => {
          const clean = word.replace(/[^a-zA-Z0-9-]/g, '').toLowerCase();
          const isItalic = italicSet.has(clean);
          return (
            <span key={`${word}-${i}`} className="split-mask">
              <span className={`split-inner ${isItalic ? 'serif-italic' : ''}`}>
                {word}
                {i < words.length - 1 ? '\u00A0' : ''}
              </span>
            </span>
          );
        })}
      </Tag>
    </div>
  );
}
