import { useEffect, useRef, useState, type CSSProperties } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react';
import { PROFILE, type BlogPost, type ProjectItem } from '../data/portfolio';
import CursorGrid from './CursorGrid';
import SpotlightCard from './SpotlightCard';

interface HeroProps {
  ready: boolean;
  theme: 'dark' | 'light';
  projects: ProjectItem[];
  latestPost?: BlogPost;
  onNavigate: (id: string) => void;
  onOpenProject: (project: ProjectItem) => void;
  onOpenPost: (post: BlogPost) => void;
}

/**
 * hero-10 inspired layout: centered cybersecurity-first intro above
 * three subtly fanned, interactive SpotlightCard project previews.
 * Built cleanly with free React Bits SpotlightCard + existing theme tokens.
 */
export function Hero({
  ready,
  theme,
  projects,
  latestPost,
  onNavigate,
  onOpenProject,
  onOpenPost,
}: HeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  // Default center slot focuses project index 0 (RAG Security Lab)
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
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

  // Arrange up to 3 projects so the first sits center-front: [left, center, right]
  const trio = projects.slice(0, 3);
  const deck: { project: ProjectItem; slot: 'left' | 'center' | 'right'; index: number }[] = [];
  if (trio[1]) deck.push({ project: trio[1], slot: 'left', index: 1 });
  if (trio[0]) deck.push({ project: trio[0], slot: 'center', index: 0 });
  if (trio[2]) deck.push({ project: trio[2], slot: 'right', index: 2 });

  useGSAP(
    () => {
      if (!ready) return;
      const el = heroRef.current;
      if (!el) return;

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        gsap.set(el.querySelectorAll('.hero-reveal-line, .hero-fade, .h10-card-slot'), {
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
      )
        .fromTo(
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
        )
        .fromTo(
          el.querySelectorAll('.h10-card-slot'),
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.08,
            ease: 'expo.out',
          },
          '-=0.3'
        );
    },
    { scope: heroRef, dependencies: [ready] }
  );

  const spotlightColor = theme === 'dark' ? '#2eff7b' : '#0b7a4b';
  const spotlightStyle = {
    '--spotlight-card-surface': 'var(--surface)',
    '--spotlight-card-border': 'var(--border-strong)',
    '--spotlight-card-shadow': 'var(--shadow-lg)',
  } as CSSProperties;

  return (
    <section id="top" ref={heroRef} className="hero h10-hero">
      <div className={`h10-art ${motionOK ? 'has-live-grid' : ''}`} aria-hidden="true">
        {motionOK && (
          <CursorGrid
            cellSize={46}
            color={theme === 'dark' ? '#2eff7b' : '#0b7a4b'}
            gridColor={theme === 'dark' ? '#2eff7b' : '#0b7a4b'}
            radius={155}
            falloff="smooth"
            highlight="area"
            holdTime={260}
            fadeDuration={900}
            lineWidth={1}
            maxOpacity={theme === 'dark' ? 0.85 : 0.65}
            fillOpacity={theme === 'dark' ? 0.14 : 0.11}
            gridOpacity={theme === 'dark' ? 0.08 : 0.085}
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

        {/* Three stacked interactive SpotlightCard project previews */}
        <div
          className={`h10-deck ${hoveredIdx !== null ? 'has-hover' : ''}`}
          aria-label="Featured security projects"
        >
          {deck.map(({ project, slot, index }) => {
            const isHovered = hoveredIdx === index;
            return (
              <div
                key={project.id}
                className={`h10-card-slot is-${slot} ${isHovered ? 'is-hovered' : ''}`}
                onMouseEnter={() => setHoveredIdx(index)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                <SpotlightCard
                  theme={theme}
                  spotlightColor={spotlightColor}
                  intensity={theme === 'dark' ? 0.1 : 0.16}
                  borderGlow={0.55}
                  spotlightSize={260}
                  softness={0.82}
                  proximity={0}
                  flare={false}
                  className="h10-spot-card"
                  style={spotlightStyle}
                >
                  <button
                    type="button"
                    className="h10-card-btn"
                    onClick={() => onOpenProject(project)}
                    onFocus={() => setHoveredIdx(index)}
                    onBlur={() => setHoveredIdx(null)}
                    aria-label={`Inspect ${project.title}`}
                    data-cursor="INSPECT"
                  >
                    <div className="h10-card-media">
                      {project.image && (
                        <img src={project.image} alt={project.title} />
                      )}
                      <div className="h10-card-scrim" aria-hidden="true" />
                      <span className="h10-card-badge mono">
                        ● {project.status} · {project.year}
                      </span>
                    </div>

                    <div className="h10-card-footer">
                      <div className="h10-card-text">
                        <span className="h10-card-idx mono">
                          {project.index} · {project.category}
                        </span>
                        <div className="h10-card-title">{project.title}</div>
                      </div>
                      <span className="h10-card-arrow" aria-hidden="true">
                        <ArrowUpRight size={16} />
                      </span>
                    </div>
                  </button>
                </SpotlightCard>
              </div>
            );
          })}
        </div>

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
