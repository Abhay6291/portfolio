import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight, Github } from 'lucide-react';
import type { ProjectCategory, ProjectItem } from '../data/portfolio';
import { SplitText } from './SplitText';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const CATEGORIES: ProjectCategory[] = ['All', 'AI Security', 'Recon / Tooling', 'Full-Stack'];

interface StackedProjectsProps {
  projects: ProjectItem[];
  onOpenProject: (project: ProjectItem) => void;
}

/**
 * Details.so pinned & stacked card showcase paired with a
 * React-safe GSAP sliding indicator filter bar (no DOM reparenting).
 */
export function StackedProjects({ projects, onOpenProject }: StackedProjectsProps) {
  const [category, setCategory] = useState<ProjectCategory>('All');
  const sectionRef = useRef<HTMLElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const filterBarRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const hasMeasuredRef = useRef(false);

  const filtered = useMemo(() => {
    if (category === 'All') return projects;
    return projects.filter((p) => p.category === category);
  }, [category, projects]);

  // Smoothly slide the active pill to the selected button without mutating React's DOM
  const syncPill = (animate: boolean) => {
    const activeBtn = btnRefs.current[category];
    const indicator = indicatorRef.current;
    if (!activeBtn || !indicator) return;

    const target = {
      x: activeBtn.offsetLeft,
      y: activeBtn.offsetTop,
      width: activeBtn.offsetWidth,
      height: activeBtn.offsetHeight,
      opacity: 1,
    };

    if (animate) {
      gsap.to(indicator, {
        ...target,
        duration: 0.38,
        ease: 'expo.out',
        overwrite: 'auto',
      });
    } else {
      gsap.set(indicator, target);
    }
  };

  useLayoutEffect(() => {
    syncPill(hasMeasuredRef.current);
    hasMeasuredRef.current = true;
  }, [category]);

  useEffect(() => {
    const onResize = () => syncPill(false);
    window.addEventListener('resize', onResize);
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => syncPill(false));
    }
    return () => window.removeEventListener('resize', onResize);
  }, [category]);

  // Animate cards cleanly on filter switch and manage ScrollTrigger pinning
  useGSAP(
    () => {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const wraps = gsap.utils.toArray<HTMLElement>('.stack-card-wrap', stackRef.current);
      const cards = gsap.utils.toArray<HTMLElement>('.stack-card', stackRef.current);

      // Reset any previous ScrollTrigger transforms/opacity so a single filtered card is crisp & full size
      gsap.set(cards, { clearProps: 'scale,opacity,transform' });

      if (!prefersReduced && wraps.length > 0) {
        gsap.fromTo(
          wraps,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }

      if (!prefersReduced && cards.length > 1) {
        cards.forEach((card, idx) => {
          if (idx === cards.length - 1) return;
          const nextWrap = cards[idx + 1]?.parentElement;
          if (!nextWrap) return;

          gsap.to(card, {
            scale: 0.945,
            opacity: 0.72,
            ease: 'none',
            scrollTrigger: {
              trigger: nextWrap,
              start: 'top 88%',
              end: 'top 22%',
              scrub: true,
            },
          });
        });
      }

      ScrollTrigger.refresh();
    },
    { scope: stackRef, dependencies: [category, filtered.length], revertOnUpdate: true }
  );

  return (
    <section id="work" ref={sectionRef} className="work-section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              01 / SELECTED BUILDS
            </span>
            <SplitText
              text="Security & Engineering"
              italicWords={['Security']}
              className="section-title"
            />
          </div>

          <div
            ref={filterBarRef}
            className="filter-bar"
            role="tablist"
            aria-label="Filter projects by category"
          >
            <div ref={indicatorRef} className="filter-active-pill" aria-hidden="true" />
            {CATEGORIES.map((cat) => {
              const active = cat === category;
              return (
                <button
                  key={cat}
                  ref={(el) => {
                    btnRefs.current[cat] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`filter-tab mono ${active ? 'is-active' : ''}`}
                  onClick={() => setCategory(cat)}
                  data-cursor="FILTER"
                >
                  <span className="filter-tab-text">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div ref={stackRef} className="stack-list">
          {filtered.map((project, idx) => (
            <div
              key={project.id}
              className="stack-card-wrap"
              style={{ top: `calc(5.8rem + ${Math.min(idx, 2) * 18}px)` }}
            >
              <article
                className="stack-card"
                onClick={() => onOpenProject(project)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenProject(project);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`Inspect ${project.title}`}
                data-cursor="INSPECT"
              >
                <div className="stack-card-info">
                  <div className="stack-card-top mono">
                    <span className="stack-idx">{project.index}</span>
                    <span className="stack-cat">{project.category}</span>
                    <span
                      className={`stack-status ${
                        project.status === 'IN PROGRESS' ? 'is-wip' : ''
                      }`}
                    >
                      ● {project.status}
                    </span>
                    <span className="stack-year">{project.year}</span>
                  </div>

                  <div className="stack-card-body">
                    <h3 className="stack-title">{project.title}</h3>
                    <p className="stack-subtitle">{project.subtitle}</p>
                    <p className="stack-summary">{project.summary}</p>
                  </div>

                  <div className="stack-card-bottom">
                    <div className="stack-tags">
                      {project.tags.map((tag) => (
                        <span key={tag} className="tag-chip mono">
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="stack-metrics-row">
                      {project.repoUrl ? (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="stack-repo-link mono"
                          onClick={(e) => e.stopPropagation()}
                          data-cursor="REPO"
                        >
                          <Github size={14} />
                          <span>View Source</span>
                        </a>
                      ) : (
                        <span className="stack-local-note mono">
                          &gt; Local lab · open for full notes
                        </span>
                      )}

                      <span className="stack-open-btn" aria-hidden="true">
                        <ArrowUpRight size={20} />
                      </span>
                    </div>
                  </div>
                </div>

                <div className="stack-card-media">
                  {project.image && (
                    <img src={project.image} alt={project.title} loading="lazy" />
                  )}
                  <div className="stack-media-gloss" aria-hidden="true" />
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
