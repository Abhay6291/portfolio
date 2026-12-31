import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import gsap from 'gsap';
import { Badge } from '@astryxdesign/core/Badge';
import { Check, Copy, Image as ImageIcon, Terminal, X } from 'lucide-react';
import type { BlogPost } from '../data/portfolio';

interface BlogPostModalProps {
  post: BlogPost | null;
  onClose: () => void;
}

interface TocHeading {
  id: string;
  text: string;
  level: number;
}

function slugifyHeading(text: string, idx: number): string {
  const base = text
    .toLowerCase()
    .replace(/[`*_]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `wp-sec-${idx}-${base || 'section'}`;
}

/**
 * Extracts h2-h4 headings while ignoring fenced code blocks so shell
 * comments like `# extended LDIF` never pollute the index.
 */
function extractHeadings(content: string): TocHeading[] {
  const out: TocHeading[] = [];
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  let inCode = false;
  let count = 0;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('```')) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;

    const m = trimmed.match(/^(#{2,4})\s+(.+)$/);
    if (m) {
      const level = m[1].length;
      const text = m[2].replace(/[`*_]/g, '').trim();
      out.push({ id: slugifyHeading(text, count++), text, level });
    }
  }

  return out;
}

/**
 * Strict URL allowlist for markdown links/images using the standard URL parser.
 * Rejects control characters, backslashes, protocol-relative paths, and non-allowlisted schemes.
 */
function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed || /[\u0000-\u001f\u007f\\]/.test(trimmed)) return false;
  if (trimmed.startsWith('//')) return false;
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:';
  } catch {
    return false;
  }
}

/**
 * Safe inline markdown renderer (no dangerouslySetInnerHTML).
 * Handles bold, italic, inline code, and links cleanly.
 */
function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern =
    /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];

    if (token.startsWith('[')) {
      const m = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (m && isSafeUrl(m[2])) {
        const href = m[2].trim();
        const isExternal = /^https?:/i.test(href);
        nodes.push(
          <a
            key={key++}
            href={href}
            {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className="wp-link"
          >
            {renderInline(m[1])}
          </a>
        );
      } else if (m) {
        nodes.push(renderInline(m[1]));
      } else {
        nodes.push(token);
      }
    } else if (token.startsWith('**')) {
      nodes.push(<strong key={key++}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith('*')) {
      nodes.push(<em key={key++}>{token.slice(1, -1)}</em>);
    } else if (token.startsWith('`')) {
      nodes.push(
        <code key={key++} className="inline-code">
          {token.slice(1, -1)}
        </code>
      );
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function CodeBlock({ lang, code }: { lang: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="wp-code-wrap">
      <div className="wp-code-head mono">
        <span className="wp-code-lang">
          <Terminal size={12} />
          <span>{lang || 'shell'}</span>
        </span>
        <button
          type="button"
          className="wp-copy-btn mono"
          onClick={handleCopy}
          aria-label="Copy command block"
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          <span>{copied ? 'COPIED' : 'COPY'}</span>
        </button>
      </div>
      <pre className="wp-code mono">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function parseTableCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
}

/**
 * Lightweight block markdown renderer for security write-ups.
 * Assigns deterministic heading IDs matching extractHeadings().
 */
function MarkdownBody({ content }: { content: string }) {
  const blocks: ReactNode[] = [];
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  let i = 0;
  let k = 0;
  let headingCounter = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim();
      const buf: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        buf.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      blocks.push(<CodeBlock key={k++} lang={lang} code={buf.join('\n')} />);
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(trimmed)) {
      blocks.push(<hr key={k++} className="wp-hr" />);
      i++;
      continue;
    }

    // Image reference (validate URL scheme; show clean placeholder if relative asset isn't bundled)
    const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      const [, alt, src] = imgMatch;
      const trimmedSrc = src.trim();
      const safeImage =
        isSafeUrl(trimmedSrc) &&
        ((trimmedSrc.startsWith('/') && !trimmedSrc.startsWith('//')) ||
          /^https:\/\//i.test(trimmedSrc));
      if (safeImage) {
        blocks.push(
          <figure key={k++} className="wp-figure">
            <img
              src={trimmedSrc}
              alt={alt}
              className="wp-img"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
            />
          </figure>
        );
      } else {
        blocks.push(
          <div key={k++} className="wp-img-note mono">
            <ImageIcon size={13} />
            <span>Screenshot omitted: {alt || src}</span>
          </div>
        );
      }
      i++;
      continue;
    }

    // Markdown table
    if (
      trimmed.startsWith('|') &&
      i + 1 < lines.length &&
      /^\|?\s*[-:]+\s*(\|\s*[-:]+\s*)+\|?$/.test(lines[i + 1].trim())
    ) {
      const headers = parseTableCells(trimmed);
      i += 2; // skip header + separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseTableCells(lines[i]));
        i++;
      }
      blocks.push(
        <div key={k++} className="wp-table-wrap">
          <table className="wp-table">
            <thead>
              <tr>
                {headers.map((h, idx) => (
                  <th key={idx} className="mono">
                    {renderInline(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx}>{renderInline(cell)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Headings
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const rawText = headingMatch[2];
      const cleanText = rawText.replace(/[`*_]/g, '').trim();

      if (level === 1) {
        blocks.push(
          <h1 key={k++} className="wp-h1">
            {renderInline(rawText)}
          </h1>
        );
      } else {
        const id = slugifyHeading(cleanText, headingCounter++);
        if (level === 2) {
          blocks.push(
            <h2 key={k++} id={id} className="wp-h2">
              {renderInline(rawText)}
            </h2>
          );
        } else if (level === 3) {
          blocks.push(
            <h3 key={k++} id={id} className="wp-h3">
              {renderInline(rawText)}
            </h3>
          );
        } else {
          blocks.push(
            <h4 key={k++} id={id} className="wp-h4">
              {renderInline(rawText)}
            </h4>
          );
        }
      }
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push(
        <blockquote key={k++} className="wp-quote">
          {renderInline(quoteLines.join(' '))}
        </blockquote>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      blocks.push(
        <ol key={k++} className="wp-ol">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Unordered list
    if (/^-\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^-\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^-\s+/, ''));
        i++;
      }
      blocks.push(
        <ul key={k++} className="wp-list">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Paragraph
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('>') &&
      !lines[i].trim().startsWith('|') &&
      !/^!\[[^\]]*\]\([^)]+\)$/.test(lines[i].trim()) &&
      !/^-\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^---+$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push(
      <p key={k++} className="wp-p">
        {renderInline(paraLines.join(' '))}
      </p>
    );
  }

  return <div className="wp-article">{blocks}</div>;
}

export function BlogPostModal({ post, onClose }: BlogPostModalProps) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollPct, setScrollPct] = useState(0);
  const [activeId, setActiveId] = useState('');

  const headings = useMemo<TocHeading[]>(
    () => (post?.content ? extractHeadings(post.content) : []),
    [post]
  );

  // Normalize indentation so highest level present aligns flush left
  const minLevel = useMemo(
    () =>
      headings.length > 0 ? Math.min(...headings.map((h) => h.level)) : 2,
    [headings]
  );

  useEffect(() => {
    if (!post) return;
    document.body.style.overflow = 'hidden';
    setScrollPct(0);
    setActiveId(headings[0]?.id || '');

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);

    if (backdropRef.current && sheetRef.current) {
      gsap.fromTo(backdropRef.current, { opacity: 0 }, { opacity: 1, duration: 0.25 });
      gsap.fromTo(
        sheetRef.current,
        { y: 40, opacity: 0, scale: 0.98 },
        { y: 0, opacity: 1, scale: 1, duration: 0.42, ease: 'expo.out' }
      );
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [post, headings, onClose]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;

    const max = el.scrollHeight - el.clientHeight;
    setScrollPct(max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 0);

    if (headings.length === 0) return;
    const containerTop = el.getBoundingClientRect().top;
    let current = headings[0].id;

    for (const h of headings) {
      const node = el.querySelector<HTMLElement>(`#${CSS.escape(h.id)}`);
      if (!node) continue;
      if (node.getBoundingClientRect().top - containerTop <= 130) {
        current = h.id;
      }
    }
    setActiveId(current);
  };

  const jumpToHeading = (id: string) => {
    const el = scrollRef.current;
    if (!el) return;
    const node = el.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
    if (!node) return;
    const top =
      node.getBoundingClientRect().top -
      el.getBoundingClientRect().top +
      el.scrollTop -
      20;
    el.scrollTo({ top, behavior: 'smooth' });
    setActiveId(id);
  };

  if (!post) return null;

  return (
    <div
      ref={backdropRef}
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={post.title}
      onClick={(e) => {
        if (e.target === backdropRef.current) onClose();
      }}
    >
      <div ref={sheetRef} className="modal-sheet wp-modal-sheet" data-lenis-prevent>
        <div className="modal-topbar wp-topbar">
          <div className="modal-topbar-left">
            <span className="mono modal-idx">
              {post.targetOs ? `WRITE-UP // ${post.targetOs.toUpperCase()}` : 'BLOG POST'}
            </span>
            <Badge
              variant={post.isSample ? 'info' : 'success'}
              label={post.isSample ? 'Sample' : 'Write-up'}
            />
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close write-up"
            data-cursor="CLOSE"
          >
            <X size={18} />
          </button>

          <div
            className="wp-progress-bar"
            style={{ transform: `scaleX(${scrollPct})` }}
            aria-hidden="true"
          />
        </div>

        <div className="wp-body-wrap">
          <div
            ref={scrollRef}
            className="modal-scroll wp-scroll"
            onScroll={handleScroll}
          >
            <div className="wp-header">
              <div className="wp-meta mono">
                <span>{post.date}</span>
                <span>·</span>
                <span>{post.readTime} read</span>
              </div>
              <h2 className="wp-main-title">{post.title}</h2>
              <p className="wp-lead">{post.summary}</p>
              <div className="wp-tags">
                {post.tags.map((tag) => (
                  <Badge key={tag} variant="neutral" label={`#${tag}`} />
                ))}
              </div>
            </div>

            {post.content ? (
              <MarkdownBody content={post.content} />
            ) : (
              <div className="wp-placeholder mono">
                This is a sample post placeholder. Add a markdown <code>content</code> field
                for this entry in <code>src/data/portfolio.ts</code> when ready.
              </div>
            )}
          </div>

          {/* Notion-style minimal dash rail (- - -) with hover-revealed index */}
          {headings.length > 0 && (
            <nav className="wp-toc" aria-label="Write-up section index">
              <div className="wp-toc-dashes" aria-hidden="true">
                {headings.map((h) => {
                  const depth = Math.max(0, h.level - minLevel);
                  const active = activeId === h.id;
                  return (
                    <span
                      key={h.id}
                      className={`wp-toc-dash ${active ? 'is-active' : ''}`}
                      style={{
                        width: depth === 0 ? '18px' : depth === 1 ? '13px' : '9px',
                      }}
                    />
                  );
                })}
              </div>

              <div className="wp-toc-popover" data-lenis-prevent>
                <div className="wp-toc-pop-list">
                  {headings.map((h) => {
                    const depth = Math.max(0, h.level - minLevel);
                    const active = activeId === h.id;
                    return (
                      <button
                        key={h.id}
                        type="button"
                        className={`wp-toc-link ${active ? 'is-active' : ''}`}
                        style={{ paddingLeft: `${0.6 + depth * 0.85}rem` }}
                        onClick={() => jumpToHeading(h.id)}
                      >
                        {h.text}
                      </button>
                    );
                  })}
                </div>
              </div>
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}
