import { useEffect, useState, type RefObject } from 'react';
import { BookOpen, Moon, Sun } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import logoGif from '../assets/logo.gif';

interface FloatingNavProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  readerMode: boolean;
  onToggleReader: () => void;
  menuOpen: boolean;
  onToggleMenu: () => void;
  progressBarRef: RefObject<HTMLDivElement | null>;
  onNavigate: (id: string) => void;
}

/**
 * Annnimate-style floating glass top navbar with live Pune IST clock,
 * Reader View resume toggle, theme toggle, and scroll progress bar.
 */
export function FloatingNav({
  theme,
  onToggleTheme,
  readerMode,
  onToggleReader,
  menuOpen,
  onToggleMenu,
  progressBarRef,
  onNavigate,
}: FloatingNavProps) {
  const [time, setTime] = useState('');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-GB', {
          timeZone: PROFILE.timezone,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(new Date());
        setTime(formatted);
      } catch {
        setTime(new Date().toLocaleTimeString());
      }
    };

    updateClock();
    const id = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`floating-nav-wrap ${scrolled ? 'is-scrolled' : ''}`}>
      <nav className="floating-nav" aria-label="Primary navigation">
        <button
          type="button"
          className="nav-brand"
          onClick={() => onNavigate('top')}
          data-cursor="TOP"
        >
          <img src={logoGif} alt={`${PROFILE.fullName} logo`} className="nav-logo-gif" />
          <span className="nav-name mono">{PROFILE.handle}:~</span>
        </button>

        <div className="nav-center mono">
          <span className="nav-status-dot" aria-hidden="true" />
          <span>{PROFILE.location.toUpperCase()}</span>
          <span className="nav-sep">//</span>
          <span>{time || '00:00:00'} IST</span>
        </div>

        <div className="nav-actions">
          <button
            type="button"
            className={`nav-reader-btn mono ${readerMode ? 'is-active' : ''}`}
            onClick={onToggleReader}
            aria-pressed={readerMode}
            aria-label={readerMode ? 'Exit reader view' : 'Open resume reader view'}
            data-cursor={readerMode ? 'EXIT' : 'RESUME'}
          >
            <BookOpen size={13} />
            <span>{readerMode ? 'Full View' : 'Reader View'}</span>
          </button>

          <button
            type="button"
            className="nav-icon-btn"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            data-cursor={theme === 'dark' ? 'LIGHT' : 'DARK'}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          {!readerMode && (
            <button
              type="button"
              className={`nav-menu-btn ${menuOpen ? 'is-open' : ''}`}
              onClick={onToggleMenu}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              data-cursor={menuOpen ? 'CLOSE' : 'MENU'}
            >
              <span className="mono">{menuOpen ? 'EXIT' : 'MENU'}</span>
              <span className="nav-hamburger" aria-hidden="true">
                <i />
                <i />
              </span>
            </button>
          )}
        </div>

        {!readerMode && (
          <div
            ref={progressBarRef}
            className="nav-progress"
            style={{ transform: 'scaleX(0)' }}
            aria-hidden="true"
          />
        )}
      </nav>
    </header>
  );
}
