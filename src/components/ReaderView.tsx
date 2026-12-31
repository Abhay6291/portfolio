import { useEffect, useState, type CSSProperties } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';
import { PROFILE, PROJECTS } from '../data/portfolio';
import securityBoatLogo from '../assets/securityboat.png';
import SpotlightCard from './SpotlightCard';

interface ReaderViewProps {
  theme: 'dark' | 'light';
  onExit: () => void;
}

const QUICK_JUMP_SECTIONS = [
  { id: 'rv-about', short: '01 About' },
  { id: 'rv-projects', short: '02 Projects' },
  { id: 'rv-experience', short: '03 Experience' },
  { id: 'rv-skills', short: '04 Skills' },
  { id: 'rv-education', short: '05 Education' },
] as const;

/**
 * Resume-style Reader View enhanced with React Bits SpotlightCard
 * and a compact sticky quick-jump bar.
 * Exact section order: About me -> Projects -> Experience -> Skills -> Education.
 */
export function ReaderView({ theme, onExit }: ReaderViewProps) {
  const [activeSec, setActiveSec] = useState<string>('rv-about');

  // Scroll-spy for the compact quick-jump pill bar (pure native scrolling)
  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    QUICK_JUMP_SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) setActiveSec(id);
          });
        },
        { rootMargin: '-22% 0px -62% 0px', threshold: 0.01 }
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    setActiveSec(id);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
  };

  // Exact tokens.css color binding for React Bits SpotlightCard
  const spotlightColor = theme === 'dark' ? '#2eff7b' : '#0b7a4b';
  const spotlightStyle = {
    '--spotlight-card-surface': 'var(--bg-subtle)',
    '--spotlight-card-border': 'var(--border-strong)',
    '--spotlight-card-shadow': 'none',
  } as CSSProperties;

  return (
    <article className="reader-view" aria-label="Resume reader view">
      {/* Compact sticky quick-jump bar */}
      <div className="reader-quickbar-wrap no-print">
        <div className="reader-quickbar">
          <button
            type="button"
            className="reader-back-pill mono"
            onClick={onExit}
            aria-label="Back to full portfolio"
          >
            <ArrowLeft size={13} />
            <span>Back</span>
          </button>

          <nav className="reader-jump-nav" aria-label="Resume sections">
            {QUICK_JUMP_SECTIONS.map((sec) => {
              const active = activeSec === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => jumpTo(sec.id)}
                  className={`reader-jump-pill mono ${active ? 'is-active' : ''}`}
                  aria-current={active ? 'true' : undefined}
                >
                  {sec.short}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="reader-sheet">
        {/* Header */}
        <header className="reader-header">
          <div>
            <h1 className="reader-name">{PROFILE.fullName}</h1>
            <p className="reader-headline">{PROFILE.headline}</p>
            <p className="reader-meta mono">
              {PROFILE.location} · {PROFILE.availability}
            </p>
          </div>

          <div className="reader-links">
            {PROFILE.socials.map((s) => (
              <a
                key={s.label}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="reader-link mono"
              >
                <span>{s.handle}</span>
                <ArrowUpRight size={13} />
              </a>
            ))}
          </div>
        </header>

        {/* 1] About me */}
        <section id="rv-about" className="reader-section" aria-labelledby="rv-about-h">
          <h2 id="rv-about-h" className="reader-sec-title mono">
            01 · About Me
          </h2>
          <p className="reader-body">{PROFILE.summary}</p>
        </section>

        {/* 2] Projects */}
        <section id="rv-projects" className="reader-section" aria-labelledby="rv-projects-h">
          <h2 id="rv-projects-h" className="reader-sec-title mono">
            02 · Projects
          </h2>
          <div className="reader-card-stack">
            {PROJECTS.map((project) => (
              <SpotlightCard
                key={project.id}
                theme={theme}
                spotlightColor={spotlightColor}
                intensity={theme === 'dark' ? 0.08 : 0.14}
                borderGlow={0.45}
                spotlightSize={280}
                softness={0.85}
                proximity={64}
                flare={false}
                className="reader-spot-card"
                style={spotlightStyle}
              >
                <div className="reader-item-head">
                  <div>
                    <h3 className="reader-item-title">
                      {project.title}
                      {project.status === 'IN PROGRESS' && (
                        <span className="reader-inline-tag mono"> (In progress)</span>
                      )}
                    </h3>
                    <div className="reader-item-sub mono">
                      {project.tags.join(' · ')}
                    </div>
                  </div>
                  <div className="reader-item-right mono">
                    <span>{project.year}</span>
                    {project.repoUrl && (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="reader-repo"
                      >
                        Repo <ArrowUpRight size={12} />
                      </a>
                    )}
                  </div>
                </div>
                <ul className="reader-bullets">
                  {project.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </SpotlightCard>
            ))}
          </div>
        </section>

        {/* 3] Experience */}
        <section id="rv-experience" className="reader-section" aria-labelledby="rv-experience-h">
          <h2 id="rv-experience-h" className="reader-sec-title mono">
            03 · Experience
          </h2>
          <div className="reader-card-stack">
            {PROFILE.experience.map((exp) => (
              <SpotlightCard
                key={exp.org}
                theme={theme}
                spotlightColor={spotlightColor}
                intensity={theme === 'dark' ? 0.08 : 0.14}
                borderGlow={0.45}
                spotlightSize={280}
                softness={0.85}
                proximity={64}
                flare={false}
                className="reader-spot-card"
                style={spotlightStyle}
              >
                <div className="reader-exp-grid">
                  <div className="exp-logo-frame reader-exp-logo">
                    <img
                      src={securityBoatLogo}
                      alt={`${exp.org} logo`}
                      className="exp-logo-img"
                    />
                  </div>
                  <div className="reader-exp-content">
                    <div className="reader-item-head">
                      <div>
                        <h3 className="reader-item-title">
                          {exp.role}, {exp.org}
                        </h3>
                        <div className="reader-item-sub mono">{exp.location}</div>
                      </div>
                      <div className="reader-item-right mono">{exp.period}</div>
                    </div>
                    <p className="reader-body">{exp.highlight}</p>
                  </div>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </section>

        {/* 4] Skills */}
        <section id="rv-skills" className="reader-section" aria-labelledby="rv-skills-h">
          <h2 id="rv-skills-h" className="reader-sec-title mono">
            04 · Skills
          </h2>
          <div className="reader-skills-grid">
            {PROFILE.skills.map((group) => (
              <div key={group.code} className="reader-skill-row">
                <span className="reader-skill-cat">{group.title}</span>
                <span className="reader-skill-vals">{group.items.join(', ')}</span>
              </div>
            ))}
          </div>

          <div className="reader-subblock">
            <h3 className="reader-sub-title mono">SECURITY PRACTICE</h3>
            <ul className="reader-bullets">
              {PROFILE.learning.map((item) => (
                <li key={item.title}>
                  <strong>{item.title}</strong> ({item.status.toLowerCase()}): {item.detail}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 5] Education & Certifications */}
        <section id="rv-education" className="reader-section" aria-labelledby="rv-education-h">
          <h2 id="rv-education-h" className="reader-sec-title mono">
            05 · Education &amp; Certifications
          </h2>
          <div className="reader-edu-list">
            {PROFILE.education.map((edu) => (
              <div key={edu.degree} className="reader-edu-row">
                <strong className="reader-edu-deg">{edu.degree}</strong>
                <span className="reader-edu-det">{edu.detail}</span>
              </div>
            ))}
          </div>

          <div className="reader-subblock">
            <h3 className="reader-sub-title mono">CERTIFICATIONS</h3>
            <div className="reader-cert-stack">
              {PROFILE.certifications.map((cert) => (
                <SpotlightCard
                  key={cert.title}
                  theme={theme}
                  spotlightColor={spotlightColor}
                  intensity={theme === 'dark' ? 0.08 : 0.14}
                  borderGlow={0.42}
                  spotlightSize={240}
                  softness={0.85}
                  proximity={56}
                  flare={false}
                  className="reader-spot-card is-compact"
                  style={spotlightStyle}
                >
                  <div className="cert-top">
                    <div>
                      <h4 className="cert-title">{cert.title}</h4>
                      <div className="cert-issuer mono">
                        {cert.issuer} · {cert.date}
                      </div>
                    </div>
                    <Badge
                      variant={cert.kind === 'CTF CERT' ? 'info' : 'success'}
                      label={cert.kind === 'CTF CERT' ? 'CTF' : 'Cert'}
                    />
                  </div>
                  {cert.detail && <p className="cert-detail">{cert.detail}</p>}
                  {cert.credentialId && (
                    <div className="cert-id mono">ID: {cert.credentialId}</div>
                  )}
                </SpotlightCard>
              ))}
            </div>
          </div>
        </section>
      </div>
    </article>
  );
}
