import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { PROFILE, PROJECTS } from '../data/portfolio';

interface ReaderViewProps {
  onExit: () => void;
}

/**
 * Distraction-free, resume-style Reader View.
 * Zero scroll choreography or ambient animations — pure structured information
 * in the exact order: About me -> Projects -> Experience -> Skills -> Education.
 */
export function ReaderView({ onExit }: ReaderViewProps) {
  return (
    <article className="reader-view" aria-label="Resume reader view">
      <div className="reader-toolbar no-print">
        <button type="button" className="reader-tool-btn mono" onClick={onExit}>
          <ArrowLeft size={14} />
          <span>Back to Portfolio</span>
        </button>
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
        <section className="reader-section" aria-labelledby="rv-about">
          <h2 id="rv-about" className="reader-sec-title mono">
            01 · About Me
          </h2>
          <p className="reader-body">{PROFILE.summary}</p>
        </section>

        {/* 2] Projects */}
        <section className="reader-section" aria-labelledby="rv-projects">
          <h2 id="rv-projects" className="reader-sec-title mono">
            02 · Projects
          </h2>
          <div className="reader-items">
            {PROJECTS.map((project) => (
              <div key={project.id} className="reader-item">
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
              </div>
            ))}
          </div>
        </section>

        {/* 3] Experience */}
        <section className="reader-section" aria-labelledby="rv-experience">
          <h2 id="rv-experience" className="reader-sec-title mono">
            03 · Experience
          </h2>
          <div className="reader-items">
            {PROFILE.experience.map((exp) => (
              <div key={exp.org} className="reader-item">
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
            ))}
          </div>
        </section>

        {/* 4] Skills */}
        <section className="reader-section" aria-labelledby="rv-skills">
          <h2 id="rv-skills" className="reader-sec-title mono">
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

        {/* 5] Education */}
        <section className="reader-section" aria-labelledby="rv-education">
          <h2 id="rv-education" className="reader-sec-title mono">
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
            <ul className="reader-bullets">
              {PROFILE.certifications.map((cert) => (
                <li key={cert.title}>
                  <strong>{cert.title}</strong>, {cert.issuer} ({cert.date})
                  {cert.detail ? `: ${cert.detail}` : ''}
                  {cert.credentialId ? ` [ID: ${cert.credentialId}]` : ''}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </article>
  );
}
