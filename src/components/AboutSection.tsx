import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Badge } from '@astryxdesign/core/Badge';
import { Divider } from '@astryxdesign/core/Divider';
import { Award, Calendar, GraduationCap, MapPin, ShieldCheck } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import securityBoatLogo from '../assets/securityboat.png';
import { SplitText } from './SplitText';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Abhay's Skills Matrix, spacious Experience showcase card,
 * Education / Certification panel, and Security Practice ledger.
 */
export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) return;

      gsap.fromTo(
        '.about-reveal',
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.62,
          stagger: 0.06,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            once: true,
          },
        }
      );
    },
    { scope: sectionRef }
  );

  return (
    <section id="about" ref={sectionRef} className="about-section">
      <div className="container">
        <div className="about-top-grid">
          <div>
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              04 / ABOUT &amp; ARSENAL
            </span>
            <SplitText
              text="Focused on security. Fluent in the stack."
              italicWords={['security']}
              className="section-title about-title"
            />
          </div>

          <div className="about-manifesto about-reveal">
            <p className="manifesto-lead">{PROFILE.manifestoLead}</p>
            <p className="manifesto-body">{PROFILE.manifestoBody}</p>
            <div className="about-astryx-row">
              <Badge variant="success" label="30+ PortSwigger Labs" />
              <Badge variant="neutral" label="HTB Cyber Apocalypse 2026" />
              <Badge variant="neutral" label="SecurityBoat Pune" />
              <Badge variant="neutral" label="Astryx UI" />
            </div>
          </div>
        </div>

        {/* 4-column Skills Matrix */}
        <div className="capabilities-grid">
          {PROFILE.skills.map((group) => (
            <div key={group.code} className="capability-card about-reveal">
              <div className="capability-head">
                <span className="mono capability-idx">{group.code}</span>
                <h3 className="capability-title">{group.title}</h3>
              </div>
              <Divider />
              <ul className="capability-list">
                {group.items.map((item) => (
                  <li key={item} className="mono">
                    <span className="skill-prefix">&gt;</span> {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Spacious dedicated Experience section */}
        <div className="experience-section about-reveal">
          <div className="exp-section-head">
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              EXPERIENCE &amp; COMMUNITY
            </span>
            <span className="mono exp-count">0{PROFILE.experience.length} ENTRY</span>
          </div>

          {PROFILE.experience.map((exp) => (
            <article key={exp.org} className="exp-showcase-card">
              <div className="exp-side-rail">
                <div className="exp-logo-frame">
                  <img
                    src={securityBoatLogo}
                    alt={`${exp.org} logo`}
                    className="exp-logo-img"
                  />
                </div>
                <div className="exp-meta-stack">
                  <Badge variant="success" label="Active" />
                  <div className="exp-meta-item mono">
                    <Calendar size={13} />
                    <span>{exp.period}</span>
                  </div>
                  <div className="exp-meta-item mono">
                    <MapPin size={13} />
                    <span>{exp.location}</span>
                  </div>
                </div>
              </div>

              <div className="exp-main-body">
                <div className="exp-title-block">
                  <h3 className="exp-role">{exp.role}</h3>
                  <div className="exp-org serif-italic">{exp.org}</div>
                </div>

                <p className="exp-summary">{exp.highlight}</p>

                <Divider />

                <div className="exp-milestones">
                  <div className="exp-milestone-card">
                    <span className="mono exp-ms-date">MAY 2026 - PRESENT</span>
                    <h4 className="exp-ms-title">Active Community Volunteer</h4>
                    <p className="exp-ms-desc">
                      Contributing to local security meetups and peer learning within Pune&apos;s
                      SecurityBoat Community.
                    </p>
                  </div>
                  <div className="exp-milestone-card">
                    <span className="mono exp-ms-date">MAY 2025</span>
                    <h4 className="exp-ms-title">Web Security &amp; Bug Bounty Workshop</h4>
                    <p className="exp-ms-desc">
                      Attended hands-on community workshop covering web vulnerabilities,
                      reconnaissance, and bug bounty methodology.
                    </p>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Balanced 2-column Education + Certifications / Security Practice */}
        <div className="about-lower-grid">
          <div className="education-panel about-reveal">
            <div className="exp-section-head">
              <span className="eyebrow">
                <span className="eyebrow-dot" />
                EDUCATION
              </span>
              <GraduationCap size={16} className="edu-head-icon" />
            </div>

            <div className="edu-cards">
              {PROFILE.education.map((edu) => (
                <div key={edu.degree} className="edu-item-card">
                  <span className="edu-degree mono">{edu.degree}</span>
                  <span className="edu-detail">{edu.detail}</span>
                </div>
              ))}
            </div>

            <div className="certs-block">
              <div className="exp-section-head">
                <span className="eyebrow">
                  <span className="eyebrow-dot" />
                  CERTIFICATIONS
                </span>
                <Award size={15} className="edu-head-icon" />
              </div>

              <div className="cert-cards">
                {PROFILE.certifications.map((cert) => (
                  <div key={cert.title} className="cert-item-card">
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
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="awards-block">
            <div className="exp-section-head">
              <span className="eyebrow">
                <span className="eyebrow-dot" />
                SECURITY PRACTICE &amp; LABS
              </span>
              <span className="mono exp-count">0{PROFILE.learning.length} ITEMS</span>
            </div>

            <div className="learning-list">
              {PROFILE.learning.map((item) => (
                <div key={item.title} className="learning-card about-reveal">
                  <div className="learning-top">
                    <div className="learning-title-wrap">
                      <ShieldCheck size={16} className="award-icon" />
                      <h4 className="learning-title">{item.title}</h4>
                    </div>
                    <Badge
                      variant={item.status === 'DONE' ? 'success' : 'warning'}
                      label={item.status}
                    />
                  </div>
                  <p className="learning-detail">{item.detail}</p>
                  <div className="learning-tags">
                    {item.focus.map((f) => (
                      <span key={f} className="tag-chip mono">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
