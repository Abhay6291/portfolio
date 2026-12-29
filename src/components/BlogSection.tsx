import { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, FileText, Terminal } from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';
import { BLOG_POSTS, type BlogPlatform, type BlogPost } from '../data/portfolio';
import { SplitText } from './SplitText';

interface BlogSectionProps {
  onOpenPost: (post: BlogPost) => void;
}

const PLATFORMS: BlogPlatform[] = ['All', 'HTB', 'THM', 'PortSwigger'];

/**
 * Concise, organized Blogs & Write-ups section.
 * - Filters by platform: All, HTB, THM, PortSwigger Labs
 * - Always sorts newest-first
 * - Keeps ONLY the latest real write-up slightly larger above tight compact rows
 */
export function BlogSection({ onOpenPost }: BlogSectionProps) {
  const [platform, setPlatform] = useState<BlogPlatform>('All');

  const sortedPosts = useMemo(
    () =>
      [...BLOG_POSTS].sort((a, b) =>
        b.sortDate.localeCompare(a.sortDate)
      ),
    []
  );

  const counts = useMemo(() => {
    const map: Record<BlogPlatform, number> = {
      All: sortedPosts.filter((p) => !p.isSample).length,
      HTB: sortedPosts.filter((p) => p.platform === 'HTB').length,
      THM: sortedPosts.filter((p) => p.platform === 'THM').length,
      PortSwigger: sortedPosts.filter((p) => p.platform === 'PortSwigger').length,
    };
    return map;
  }, [sortedPosts]);

  const filtered = useMemo(() => {
    if (platform === 'All') return sortedPosts;
    return sortedPosts.filter((p) => p.platform === platform);
  }, [platform, sortedPosts]);

  // Only keep the single newest non-sample write-up slightly larger
  const featured = filtered.find((p) => !p.isSample);
  const rest = featured
    ? filtered.filter((p) => p.id !== featured.id)
    : filtered;

  return (
    <section id="blog" className="blog-section blog-section-compact">
      <div className="container">
        <div className="blog-compact-header">
          <div>
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              03 / BLOGS
            </span>
            <SplitText text="Blogs" className="section-title" />
          </div>

          <div className="blog-filter-tabs" role="tablist" aria-label="Filter write-ups by platform">
            {PLATFORMS.map((tab) => {
              const active = platform === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`blog-plat-tab mono ${active ? 'is-active' : ''}`}
                  onClick={() => setPlatform(tab)}
                >
                  <span>{tab === 'PortSwigger' ? 'PortSwigger Labs' : tab}</span>
                  <span className="blog-plat-count">{counts[tab]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="blog-empty mono">
            No {platform === 'PortSwigger' ? 'PortSwigger Labs' : platform} write-ups published yet. Coming soon.
          </div>
        ) : (
          <>
            {featured && (
              <button
                type="button"
                className="blog-latest-card"
                onClick={() => onOpenPost(featured)}
                data-cursor="READ"
              >
                <div className="blc-head">
                  <div className="blc-meta mono">
                    <Terminal size={12} className="bf-icon" />
                    <span>LATEST · {featured.platform}</span>
                    <span className="bf-dot">·</span>
                    <span>{featured.date.toUpperCase()}</span>
                    {featured.targetOs && (
                      <>
                        <span className="bf-dot">·</span>
                        <span>{featured.targetOs}</span>
                      </>
                    )}
                  </div>
                  <span className="blc-read mono">
                    Read ({featured.readTime}) <ArrowRight size={13} />
                  </span>
                </div>

                <div className="blc-body">
                  <h3 className="blc-title">{featured.title}</h3>
                  <p className="blc-summary">{featured.summary}</p>
                </div>

                {featured.attackChain && featured.attackChain.length > 0 && (
                  <div className="blc-chain mono">
                    {featured.attackChain.map((step, idx) => (
                      <span key={step} className="bf-chain-step">
                        {idx > 0 && <span className="bf-chain-arrow">→</span>}
                        <span className={idx === featured.attackChain!.length - 1 ? 'bf-chain-end' : ''}>
                          {step}
                        </span>
                      </span>
                    ))}
                  </div>
                )}
              </button>
            )}

            {rest.length > 0 && (
              <div className="blog-compact-list">
                {rest.map((post) => (
                  <button
                    key={post.id}
                    type="button"
                    className="blog-compact-row"
                    onClick={() => onOpenPost(post)}
                    data-cursor={post.isSample ? 'SAMPLE' : 'READ'}
                  >
                    <span className="bcr-date mono">{post.date}</span>

                    <span className="bcr-main">
                      {post.isSample ? (
                        <FileText size={13} className="blog-icon" />
                      ) : (
                        <Terminal size={13} className="blog-icon" />
                      )}
                      <span className="bcr-title">{post.title}</span>
                    </span>

                    <span className="bcr-right">
                      {post.platform !== 'General' ? (
                        <span className="bcr-plat mono">{post.platform}</span>
                      ) : (
                        <Badge variant="info" label="Sample" />
                      )}
                      <span className="bcr-time mono">{post.readTime}</span>
                      <ArrowUpRight size={14} className="blog-arrow" />
                    </span>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
