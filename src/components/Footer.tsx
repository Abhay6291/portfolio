import { ArrowUp, ArrowUpRight, Github, Linkedin, Terminal } from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';
import { PROFILE } from '../data/portfolio';
import logoGif from '../assets/logo.gif';
import { SplitText } from './SplitText';

interface FooterProps {
  onNavigate: (id: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer id="contact" className="footer-section">
      <div className="container">
        <div className="footer-top">
          <div className="footer-status">
            <Badge variant="success" label={PROFILE.availability} />
            <span className="mono footer-note">
              <Terminal size={12} style={{ verticalAlign: '-2px', marginRight: '6px' }} />
              {PROFILE.handle}:~/connect$ ping --role=vapt
            </span>
          </div>

          <SplitText
            text="Ready to secure your stack."
            italicWords={['secure']}
            className="footer-headline"
          />

          <div className="footer-email-row">
            <a
              href="https://www.linkedin.com/in/abhay-ingale1"
              target="_blank"
              rel="noreferrer"
              className="btn-primary"
              data-cursor="LINKEDIN"
            >
              <Linkedin size={16} />
              <span>Connect on LinkedIn</span>
              <ArrowUpRight size={16} />
            </a>

            <a
              href="https://github.com/Abhay6291"
              target="_blank"
              rel="noreferrer"
              className="footer-email-btn"
              data-cursor="GITHUB"
            >
              <Github size={18} />
              <span className="mono">github.com/Abhay6291</span>
              <ArrowUpRight size={16} />
            </a>
          </div>
        </div>

        <div className="footer-grid">
          <div className="footer-brand-col">
            <img src={logoGif} alt={`${PROFILE.fullName} logo`} className="footer-logo-gif" />
            <p className="footer-bio">{PROFILE.fullName}</p>
            <p className="mono footer-loc">{PROFILE.headline}</p>
          </div>

          <div className="footer-links-col">
            <span className="mono footer-col-label">NAVIGATION</span>
            <ul>
              {[
                { id: 'work', label: 'Projects' },
                { id: 'research', label: 'Research Notes' },
                { id: 'blog', label: 'Blogs' },
                { id: 'about', label: 'About & Arsenal' },
              ].map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className="footer-link"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-links-col">
            <span className="mono footer-col-label">LINKS</span>
            <ul>
              {PROFILE.socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="footer-link"
                  >
                    <span>{s.label}</span>
                    <ArrowUpRight size={13} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-links-col footer-inspo-col">
            <span className="mono footer-col-label">STACK</span>
            <p className="footer-inspo-note">
              Built with React 19, Meta Astryx components, GSAP ScrollTrigger &amp; Flip,
              and Lenis smooth scroll. Edit{' '}
              <code className="inline-code">src/data/portfolio.ts</code> to add your email,
              research notes #2/#3, and real blog posts.
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <span className="mono footer-copy">
            © {new Date().getFullYear()} {PROFILE.fullName.toUpperCase()} · {PROFILE.location.toUpperCase()}
          </span>
          <button
            type="button"
            className="footer-top-btn mono"
            onClick={() => onNavigate('top')}
            data-cursor="TOP"
          >
            <span>BACK TO TOP</span>
            <ArrowUp size={14} />
          </button>
        </div>
      </div>
    </footer>
  );
}
