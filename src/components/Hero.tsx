import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react';
import { PROFILE, type BlogPost } from '../data/portfolio';
import CursorGrid from './CursorGrid';
import { ScratchCard } from './ScratchCard';

interface HeroProps {
  ready: boolean;
  theme: 'dark' | 'light';
  latestPost?: BlogPost;
  onNavigate: (id: string) => void;
  onOpenPost: (post: BlogPost) => void;
}

/**
 * hero-10 inspired centered cybersecurity intro paired with an interactive
 * horizontal ScratchCard revealing rotating security jokes, myths, facts,
 * mini-challenges, and tips without duplicating sections below.
 */
export function Hero({
  ready,
  theme,
  latestPost,
  onNavigate,
  onOpenPost,
}: HeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  // Gate WebGL canvas until mount and respect prefers-reduced-motion (CSS fallback renders immediately)
  const [motionOK, setMotionOK] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) {
      setMotionOK(true);
      return;
    }
    const update = () => setMotionOK(!mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  useGSAP(
    () => {
      if (!ready) return;
      const el = heroRef.current;
      if (!el) return;

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        gsap.set(el.querySelectorAll('.hero-reveal-line, .hero-fade'), {
          opacity: 1,
          y: 0,
          yPercent: 0,
        });
        return;
      }

      const tl = gsap.timeline();
      tl.fromTo(
        el.querySelectorAll('.hero-reveal-line'),
        { yPercent: 105, opacity: 0.01 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.06,
          ease: 'expo.out',
        }
      ).fromTo(
        el.querySelectorAll('.hero-fade'),
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.05,
          ease: 'power3.out',
        },
        '-=0.42'
      );
    },
    { scope: heroRef, dependencies: [ready] }
  );

  return (
    <section id="top" ref={heroRef} className="hero h10-hero">
      <div className={`h10-art ${motionOK ? 'has-live-grid' : ''}`} aria-hidden="true">
        {motionOK && (
          <CursorGrid
            cellSize={46}
            color={theme === 'dark' ? '#2eff7b' : '#097c4c'}
            gridColor={theme === 'dark' ? '#2eff7b' : '#097c4c'}
            radius={155}
            falloff="smooth"
            highlight="area"
            holdTime={260}
            fadeDuration={900}
            lineWidth={1}
            maxOpacity={theme === 'dark' ? 0.85 : 0.78}
            fillOpacity={theme === 'dark' ? 0.14 : 0.15}
            gridOpacity={theme === 'dark' ? 0.08 : 0.11}
            gridStyle="lines"
            spotlight={0.7}
            clickPulse
            pulseSpeed={720}
            ambient={0}
            edgeFade={0.12}
            intro
            lightMode={theme === 'light'}
            dpr={1}
          />
        )}
      </div>
      <div className="h10-veil" aria-hidden="true" />

      <div className="container h10-inner">
        {/* Centered intro lockup */}
        <div className="h10-copy">
          <div className="h10-status-pill mono hero-fade">
            <span className="eyebrow-dot" />
            <span>{PROFILE.location.toUpperCase()}</span>
            <span className="h10-pill-sep">·</span>
            <span>{PROFILE.availability}</span>
          </div>

          <h1 className="hero-title hero-title-clean h10-title">
            <span className="hero-line-mask">
              <span className="hero-reveal-line">{PROFILE.fullName}</span>
            </span>
          </h1>

          <p className="hero-subtitle-clean h10-subtitle hero-fade">
            {PROFILE.headline}
          </p>

          <p className="h10-summary hero-fade">{PROFILE.summary}</p>

          <div className="h10-cta-row hero-fade">
            <button
              type="button"
              className="btn-primary"
              onClick={() => onNavigate('work')}
              data-cursor="PROJECTS"
            >
              <span>View Projects</span>
              <ArrowDownRight size={16} />
            </button>
            <a
              href="https://github.com/Abhay6291"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost"
              data-cursor="GITHUB"
            >
              <span>GitHub</span>
              <ArrowUpRight size={15} />
            </a>
            <a
              href="https://www.linkedin.com/in/abhay-ingale1"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost"
              data-cursor="LINKEDIN"
            >
              <span>LinkedIn</span>
              <ArrowUpRight size={15} />
            </a>
          </div>

          {latestPost && (
            <button
              type="button"
              className="hero-latest-note h10-latest mono hero-fade"
              onClick={() => onOpenPost(latestPost)}
              data-cursor="READ"
            >
              <span className="hero-latest-dot" aria-hidden="true" />
              <span className="hero-latest-kicker">Latest write-up</span>
              <span className="hero-latest-sep">/</span>
              <span className="hero-latest-title">{latestPost.title}</span>
              <span className="hero-latest-meta">{latestPost.readTime}</span>
              <ArrowRight size={13} className="hero-latest-arrow" />
            </button>
          )}
        </div>

        {/* Horizontal interactive scratch card (replaces previous 3-card deck in same footprint) */}
        <ScratchCard theme={theme} />

        {/* Clean compact stats row */}
        <div className="h10-stats hero-fade">
          {PROFILE.stats.map((stat) => (
            <div key={stat.label} className="h10-stat-item">
              <div className="hero-stat-value mono">
                {stat.value}
                <span className="hero-stat-suffix">{stat.suffix}</span>
              </div>
              <div className="hero-stat-label mono">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
