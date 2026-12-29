import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowUpRight, ChevronRight } from 'lucide-react';
import { Divider } from '@astryxdesign/core/Divider';
import { PROFILE } from '../data/portfolio';

interface MenuOverlayProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (sectionId: string) => void;
}

const NAV_LINKS = [
  { id: 'top', index: '00', label: 'Home', hint: 'Overview' },
  { id: 'work', index: '01', label: 'Projects', hint: '3 builds' },
  { id: 'research', index: '02', label: 'Research Notes', hint: '2026 drafts' },
  { id: 'blog', index: '03', label: 'Write-ups & Notes', hint: 'HTB, Labs & Articles' },
  { id: 'about', index: '04', label: 'About & Arsenal', hint: 'Skills & labs' },
  { id: 'contact', index: '05', label: 'Connect', hint: 'Links' },
];

/**
 * Compact floating glass navigation popover anchored under the top navbar.
 * Replaces the oversized fullscreen overlay with clean, Linear-style density.
 */
export function MenuOverlay({ open, onClose, onNavigate }: MenuOverlayProps) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const backdrop = backdropRef.current;
    const panel = panelRef.current;
    if (!backdrop || !panel) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);

    if (open) {
      gsap.set(backdrop, { display: 'block', pointerEvents: 'auto' });
      gsap.fromTo(
        backdrop,
        { opacity: 0 },
        { opacity: 1, duration: 0.18, ease: 'power2.out' }
      );
      gsap.fromTo(
        panel,
        { opacity: 0, y: -10, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.24, ease: 'expo.out' }
      );
    } else {
      gsap.to(panel, { opacity: 0, y: -8, scale: 0.97, duration: 0.16, ease: 'power2.in' });
      gsap.to(backdrop, {
        opacity: 0,
        duration: 0.18,
        ease: 'power2.in',
        onComplete: () => {
          gsap.set(backdrop, { display: 'none', pointerEvents: 'none' });
        },
      });
    }

    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <div
      ref={backdropRef}
      className="menu-popover-backdrop"
      style={{ display: 'none' }}
      onClick={(e) => {
        if (e.target === backdropRef.current) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
    >
      <div className="menu-popover-anchor container">
        <div ref={panelRef} className="menu-popover-panel">
          <div className="menu-popover-head mono">
            <span>{PROFILE.handle}:~$</span>
            <span className="menu-popover-loc">{PROFILE.location}</span>
          </div>

          <ul className="menu-popover-list">
            {NAV_LINKS.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className="menu-popover-item"
                  onClick={() => {
                    onClose();
                    onNavigate(item.id);
                  }}
                >
                  <span className="menu-popover-idx mono">{item.index}</span>
                  <span className="menu-popover-label">{item.label}</span>
                  <span className="menu-popover-hint mono">{item.hint}</span>
                  <ChevronRight size={14} className="menu-popover-chevron" />
                </button>
              </li>
            ))}
          </ul>

          <Divider />

          <div className="menu-popover-footer">
            {PROFILE.socials.map((s) => (
              <a
                key={s.label}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="menu-popover-social mono"
              >
                <span>{s.label}</span>
                <ArrowUpRight size={12} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
