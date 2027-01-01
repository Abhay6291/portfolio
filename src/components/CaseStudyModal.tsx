import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { ArrowRight, ArrowUpRight, Terminal, X } from 'lucide-react';
import type { ProjectItem } from '../data/portfolio';
import { isSafeHttpUrl } from '../utils/safeUrl';

interface CaseStudyModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onNext: () => void;
}

/**
 * Case study dossier drawer built with Meta Astryx Badge & Button
 * primitives and crisp GSAP entrance choreography.
 */
export function CaseStudyModal({ project, onClose, onNext }: CaseStudyModalProps) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!project) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);

    if (backdropRef.current && sheetRef.current) {
      gsap.fromTo(backdropRef.current, { opacity: 0 }, { opacity: 1, duration: 0.28, ease: 'power2.out' });
      gsap.fromTo(
        sheetRef.current,
        { y: 48, opacity: 0, scale: 0.98 },
        { y: 0, opacity: 1, scale: 1, duration: 0.45, ease: 'expo.out' }
      );
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      prevFocus?.focus?.();
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      ref={backdropRef}
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} details`}
      onClick={(e) => {
        if (e.target === backdropRef.current) onClose();
      }}
    >
      <div ref={sheetRef} className="modal-sheet" data-lenis-prevent>
        <div className="modal-topbar">
          <div className="modal-topbar-left">
            <span className="mono modal-idx">{project.index} // PROJECT DOSSIER</span>
            <Badge
              variant={project.status === 'IN PROGRESS' ? 'warning' : 'success'}
              label={project.status}
            />
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close project details"
            data-cursor="CLOSE"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-scroll">
          <div className="modal-hero-media">
            {project.image && <img src={project.image} alt={project.title} />}
          </div>

          <div className="modal-content">
            <div className="modal-heading-row">
              <div>
                <h2 className="modal-title">{project.title}</h2>
                <p className="modal-subtitle">{project.subtitle}</p>
              </div>
              <div className="modal-actions">
                {project.repoUrl && isSafeHttpUrl(project.repoUrl) && (
                  <Button
                    label="GitHub Repo"
                    variant="primary"
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    endContent={<ArrowUpRight size={14} />}
                  />
                )}
                {project.liveUrl && isSafeHttpUrl(project.liveUrl) && (
                  <Button
                    label="Live Demo"
                    variant="secondary"
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    endContent={<ArrowUpRight size={14} />}
                  />
                )}
              </div>
            </div>

            <div className="modal-meta-grid">
              <div>
                <span className="mono modal-meta-label">CATEGORY</span>
                <div className="modal-meta-value">{project.category}</div>
              </div>
              <div>
                <span className="mono modal-meta-label">ROLE</span>
                <div className="modal-meta-value">{project.role}</div>
              </div>
              <div>
                <span className="mono modal-meta-label">STATUS</span>
                <div className="modal-meta-value">{project.status}</div>
              </div>
              <div>
                <span className="mono modal-meta-label">YEAR</span>
                <div className="modal-meta-value">{project.year}</div>
              </div>
            </div>

            <div className="modal-highlights-box">
              <div className="mono modal-story-label">
                <Terminal size={12} style={{ verticalAlign: '-2px', marginRight: '6px' }} />
                KEY FINDINGS &amp; IMPLEMENTATION
              </div>
              <ul className="modal-highlights-list">
                {project.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="modal-narrative">
              <div className="modal-story-block">
                <span className="mono modal-story-label">OVERVIEW</span>
                <p>{project.summary}</p>
              </div>
              <div className="modal-story-block">
                <span className="mono modal-story-label">CHALLENGE</span>
                <p>{project.challenge}</p>
              </div>
              <div className="modal-story-block">
                <span className="mono modal-story-label">APPROACH</span>
                <p>{project.solution}</p>
              </div>
            </div>

            <div className="modal-tags">
              {project.tags.map((tag) => (
                <Badge key={tag} variant="neutral" label={tag} />
              ))}
            </div>

            <div className="modal-next-row">
              <button
                type="button"
                className="modal-next-btn"
                onClick={onNext}
                data-cursor="NEXT"
              >
                <div>
                  <span className="mono modal-next-label">NEXT PROJECT</span>
                  <div className="modal-next-title">Inspect next build</div>
                </div>
                <ArrowRight size={22} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
