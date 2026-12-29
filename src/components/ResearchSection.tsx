import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Badge } from '@astryxdesign/core/Badge';
import { RESEARCH_NOTES } from '../data/portfolio';
import { SplitText } from './SplitText';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Clean, understated Research Notes section (all three notes in progress, 2026).
 */
export function ResearchSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) return;

      gsap.fromTo(
        '.res-card-reveal',
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.research-notes-grid',
            start: 'top 84%',
            once: true,
          },
        }
      );
    },
    { scope: sectionRef }
  );

  return (
    <section id="research" ref={sectionRef} className="research-section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              02 / RESEARCH
            </span>
            <SplitText
              text="Research Notes"
              italicWords={['Notes']}
              className="section-title"
            />
          </div>
          <p className="section-sub">
            {RESEARCH_NOTES.length === 1
              ? 'In-progress research note (2026), documenting hands-on experiments and reproducible findings as they mature.'
              : 'Research notes in progress (2026), documenting hands-on experiments and reproducible findings as they mature.'}
          </p>
        </div>

        <div
          className={`research-notes-grid ${
            RESEARCH_NOTES.length === 1 ? 'is-single' : ''
          }`}
        >
          {RESEARCH_NOTES.map((note) => (
            <article
              key={note.id}
              className={`research-note-card res-card-reveal ${note.isSlot ? 'is-slot' : ''}`}
            >
              <div className="note-top">
                <span className="mono note-code">
                  {note.code} · {note.year}
                </span>
                <Badge
                  variant={note.isSlot ? 'neutral' : 'warning'}
                  label={note.status}
                />
              </div>
              <h3 className="note-title">{note.title}</h3>
              <p className="note-summary">{note.summary}</p>
              <div className="note-tags">
                {note.tags.map((tag) => (
                  <span key={tag} className="tag-chip mono">
                    #{tag}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
