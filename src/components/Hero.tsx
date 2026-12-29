import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react';
import { PROFILE, type BlogPost, type ProjectItem } from '../data/portfolio';
import { DotGridField } from './DotGridField';

interface HeroProps {
  ready: boolean;
  theme: 'dark' | 'light';
  featuredProject: ProjectItem;
  latestPost?: BlogPost;
  onNavigate: (id: string) => void;
  onOpenProject: (project: ProjectItem) => void;
  onOpenPost: (post: BlogPost) => void;
}

/**
 * Grounded, direct hero focused on Abhay S Ingale's name, role,
 * and summary — plus a quiet above-the-fold link to the latest write-up.
 */
export function Hero({
  ready,
  theme,
  featuredProject,
  latestPost,
  onNavigate,
  onOpenProject,
  onOpenPost,
}: HeroProps) {
  const heroRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!ready) return;
      const el = heroRef.current;
      if (!el) return;

      const tl = gsap.timeline();
      tl.fromTo(
        el.querySelectorAll('.hero-reveal-line'),
        { yPercent: 105, opacity: 0.01 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.78,
          stagger: 0.07,
          ease: 'expo.out',
        }
      ).fromTo(
        el.querySelectorAll('.hero-fade'),
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.05,
          ease: 'power3.out',
        },
        '-=0.45'
      );
    },
    { scope: heroRef, dependencies: [ready] }
  );

  return (
    <section id="top" ref={heroRef} className="hero">
      <DotGridField theme={theme} />

      <div className="container hero-inner">
        <div className="hero-topbar hero-fade">
          <div className="hero-eyebrow mono">
            <span className="eyebrow-dot" />
            <span>{PROFILE.location.toUpperCase()}</span>
          </div>
          <div className="hero-availability mono">
            <span>{PROFILE.availability}</span>
          </div>
        </div>

        <div className="hero-headline-grid">
          <div className="hero-headline-col">
            <div className="hero-terminal-prompt mono hero-fade">
              <span className="prompt-user">{PROFILE.handle}</span>
              <span className="prompt-sep">:~$</span>{' '}
              <span className="prompt-cmd">whoami</span>
            </div>

            <h1 className="hero-title hero-title-clean">
              <span className="hero-line-mask">
                <span className="hero-reveal-line">{PROFILE.fullName}</span>
              </span>
            </h1>

            <p className="hero-subtitle-clean hero-fade">
              {PROFILE.headline}
            </p>

            <p className="hero-bio hero-fade">{PROFILE.summary}</p>

            <div className="hero-cta-row hero-fade">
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
                className="hero-latest-note mono hero-fade"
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

          <div className="hero-featured-col hero-fade">
            <button
              type="button"
              className="hero-feature-card"
              onClick={() => onOpenProject(featuredProject)}
              data-cursor="INSPECT"
            >
              <div className="hero-feature-media">
                {featuredProject.image && (
                  <img src={featuredProject.image} alt={featuredProject.title} />
                )}
                <div className="hero-feature-overlay" />
                <span className="hero-feature-tag mono">
                  ● {featuredProject.status} · {featuredProject.year}
                </span>
              </div>
              <div className="hero-feature-footer">
                <div>
                  <div className="hero-feature-title">{featuredProject.title}</div>
                  <div className="hero-feature-sub">{featuredProject.subtitle}</div>
                </div>
                <span className="hero-feature-arrow">
                  <ArrowUpRight size={18} />
                </span>
              </div>
            </button>
          </div>
        </div>

        <div className="hero-stats hero-fade">
          {PROFILE.stats.map((stat) => (
            <div key={stat.label} className="hero-stat-item">
              <div className="hero-stat-value mono">
                {stat.value}
                <span className="hero-stat-suffix">{stat.suffix}</span>
              </div>
              <div className="hero-stat-label mono">{stat.label}</div>
            </div>
          ))}

          <button
            type="button"
            className="hero-scroll-cue mono"
            onClick={() => onNavigate('work')}
            data-cursor="SCROLL"
          >
            <span className="scroll-cue-line" />
            <span>PROJECTS</span>
          </button>
        </div>
      </div>
    </section>
  );
}
