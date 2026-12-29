import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  FileText,
  FolderOpen,
  Terminal,
} from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';
import { BLOG_POSTS, type BlogPost } from '../data/portfolio';
import {
  PORTSWIGGER_TOPICS,
  type LabDifficulty,
  type PortSwiggerLab,
} from '../data/writeups/portswigger-labs';
import { SplitText } from './SplitText';

interface BlogSectionProps {
  onOpenPost: (post: BlogPost) => void;
}

type PrimaryTab = 'machines' | 'portswigger' | 'articles';
type MachineFilter = 'All' | 'HTB' | 'THM';

function labDifficultyVariant(
  diff: LabDifficulty
): 'success' | 'warning' | 'error' {
  if (diff === 'Apprentice') return 'success';
  if (diff === 'Practitioner') return 'warning';
  return 'error';
}

function labToBlogPost(topicName: string, lab: PortSwiggerLab): BlogPost {
  return {
    id: lab.id,
    date: lab.date,
    sortDate: lab.sortDate,
    platform: 'PortSwigger',
    title: lab.title,
    tags: [topicName.toLowerCase(), lab.subCategory.toLowerCase(), lab.difficulty.toLowerCase()],
    summary: lab.summary,
    readTime: lab.readTime,
    isSample: false,
    targetOs: `${topicName} · ${lab.difficulty}`,
    content: lab.content,
  };
}

/**
 * Organized Write-ups & Notes section:
 * - Machines (HTB / THM sub-filter, latest box slightly larger)
 * - PortSwigger Labs (pinned README + Topic -> Sub-category -> Lab accordion)
 * - Articles (general blog posts)
 */
export function BlogSection({ onOpenPost }: BlogSectionProps) {
  const [tab, setTab] = useState<PrimaryTab>('machines');
  const [machineFilter, setMachineFilter] = useState<MachineFilter>('All');
  const [openTopics, setOpenTopics] = useState<Record<string, boolean>>({
    authentication: true,
  });

  const sortedPosts = useMemo(
    () => [...BLOG_POSTS].sort((a, b) => b.sortDate.localeCompare(a.sortDate)),
    []
  );

  const machinesAll = useMemo(
    () => sortedPosts.filter((p) => p.platform === 'HTB' || p.platform === 'THM'),
    [sortedPosts]
  );

  const machinesFiltered = useMemo(() => {
    if (machineFilter === 'All') return machinesAll;
    return machinesAll.filter((p) => p.platform === machineFilter);
  }, [machineFilter, machinesAll]);

  const machineCounts = useMemo(
    () => ({
      All: machinesAll.length,
      HTB: machinesAll.filter((p) => p.platform === 'HTB').length,
      THM: machinesAll.filter((p) => p.platform === 'THM').length,
    }),
    [machinesAll]
  );

  const totalPsLabs = useMemo(
    () =>
      PORTSWIGGER_TOPICS.reduce(
        (sum, t) =>
          sum + t.subCategories.reduce((s, sub) => s + sub.labs.length, 0),
        0
      ),
    []
  );

  const pinnedReadme = useMemo(
    () => sortedPosts.find((p) => p.id === 'ps-readme'),
    [sortedPosts]
  );

  const articles = useMemo(
    () => sortedPosts.filter((p) => p.platform === 'General'),
    [sortedPosts]
  );

  const featuredMachine = machinesFiltered[0];
  const restMachines = machinesFiltered.slice(1);

  const toggleTopic = (id: string) => {
    setOpenTopics((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section id="blog" className="blog-section blog-section-compact">
      <div className="container">
        <div className="blog-compact-header">
          <div>
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              03 / WRITE-UPS &amp; NOTES
            </span>
            <SplitText text="Write-ups & Notes" className="section-title" />
          </div>

          <div className="blog-filter-tabs" role="tablist" aria-label="Content categories">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'machines'}
              className={`blog-plat-tab mono ${tab === 'machines' ? 'is-active' : ''}`}
              onClick={() => setTab('machines')}
            >
              <Terminal size={12} />
              <span>Machines</span>
              <span className="blog-plat-count">{machinesAll.length}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={tab === 'portswigger'}
              className={`blog-plat-tab mono ${tab === 'portswigger' ? 'is-active' : ''}`}
              onClick={() => setTab('portswigger')}
            >
              <BookOpen size={12} />
              <span>PortSwigger Labs</span>
              <span className="blog-plat-count">{totalPsLabs}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={tab === 'articles'}
              className={`blog-plat-tab mono ${tab === 'articles' ? 'is-active' : ''}`}
              onClick={() => setTab('articles')}
            >
              <FileText size={12} />
              <span>Articles</span>
              <span className="blog-plat-count">{articles.length}</span>
            </button>
          </div>
        </div>

        {/* === MACHINES TAB (HTB / THM) === */}
        {tab === 'machines' && (
          <div className="blog-tab-panel">
            <div className="blog-subfilter-row" role="group" aria-label="Filter machines by platform">
              {(['All', 'HTB', 'THM'] as MachineFilter[]).map((plat) => (
                <button
                  key={plat}
                  type="button"
                  className={`blog-sub-pill mono ${machineFilter === plat ? 'is-active' : ''}`}
                  onClick={() => setMachineFilter(plat)}
                >
                  {plat} ({machineCounts[plat]})
                </button>
              ))}
            </div>

            {machinesFiltered.length === 0 ? (
              <div className="blog-empty mono">
                No {machineFilter} machine write-ups published yet. Coming soon.
              </div>
            ) : (
              <>
                {featuredMachine && (
                  <button
                    type="button"
                    className="blog-latest-card"
                    onClick={() => onOpenPost(featuredMachine)}
                    data-cursor="READ"
                  >
                    <div className="blc-head">
                      <div className="blc-meta mono">
                        <Terminal size={12} className="bf-icon" />
                        <span>LATEST · {featuredMachine.platform}</span>
                        <span className="bf-dot">·</span>
                        <span>{featuredMachine.date.toUpperCase()}</span>
                        {featuredMachine.targetOs && (
                          <>
                            <span className="bf-dot">·</span>
                            <span>{featuredMachine.targetOs}</span>
                          </>
                        )}
                      </div>
                      <span className="blc-read mono">
                        Read ({featuredMachine.readTime}) <ArrowRight size={13} />
                      </span>
                    </div>

                    <div className="blc-body">
                      <h3 className="blc-title">{featuredMachine.title}</h3>
                      <p className="blc-summary">{featuredMachine.summary}</p>
                    </div>

                    {featuredMachine.attackChain && featuredMachine.attackChain.length > 0 && (
                      <div className="blc-chain mono">
                        {featuredMachine.attackChain.map((step, idx) => (
                          <span key={step} className="bf-chain-step">
                            {idx > 0 && <span className="bf-chain-arrow">→</span>}
                            <span
                              className={
                                idx === featuredMachine.attackChain!.length - 1
                                  ? 'bf-chain-end'
                                  : ''
                              }
                            >
                              {step}
                            </span>
                          </span>
                        ))}
                      </div>
                    )}
                  </button>
                )}

                {restMachines.length > 0 && (
                  <div className="blog-compact-list">
                    {restMachines.map((post) => (
                      <button
                        key={post.id}
                        type="button"
                        className="blog-compact-row"
                        onClick={() => onOpenPost(post)}
                        data-cursor="READ"
                      >
                        <span className="bcr-date mono">{post.date}</span>
                        <span className="bcr-main">
                          <Terminal size={13} className="blog-icon" />
                          <span className="bcr-title">{post.title}</span>
                        </span>
                        <span className="bcr-right">
                          <span className="bcr-plat mono">{post.platform}</span>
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
        )}

        {/* === PORTSWIGGER LABS TAB (README + Topic -> Sub-category -> Labs) === */}
        {tab === 'portswigger' && (
          <div className="blog-tab-panel">
            {pinnedReadme && (
              <button
                type="button"
                className="ps-readme-strip"
                onClick={() => onOpenPost(pinnedReadme)}
                data-cursor="OPEN"
              >
                <span className="ps-readme-left">
                  <BookOpen size={14} className="bf-icon" />
                  <span className="ps-readme-title">{pinnedReadme.title}</span>
                  <span className="ps-readme-hint mono">Overview, roadmap &amp; repo structure</span>
                </span>
                <span className="blc-read mono">
                  Open README <ArrowRight size={13} />
                </span>
              </button>
            )}

            <div className="ps-topics-list">
              {PORTSWIGGER_TOPICS.map((topic) => {
                const doneCount = topic.subCategories.reduce(
                  (s, sub) => s + sub.labs.length,
                  0
                );
                const pct = Math.min(100, Math.round((doneCount / topic.totalLabs) * 100));
                const isOpen = !!openTopics[topic.id];

                return (
                  <div key={topic.id} className="ps-topic-card">
                    <button
                      type="button"
                      className="ps-topic-trigger"
                      onClick={() => toggleTopic(topic.id)}
                      aria-expanded={isOpen}
                    >
                      <div className="ps-topic-left">
                        <FolderOpen size={16} className="bf-icon" />
                        <div>
                          <div className="ps-topic-name-row">
                            <span className="ps-topic-name">{topic.name}</span>
                            <span className="ps-topic-count mono">
                              {doneCount} / {topic.totalLabs} labs
                            </span>
                          </div>
                          <p className="ps-topic-desc">{topic.description}</p>
                        </div>
                      </div>

                      <div className="ps-topic-right">
                        <div className="ps-topic-progress" aria-hidden="true">
                          <div
                            className="ps-topic-progress-fill"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <ChevronDown
                          size={16}
                          className={`ps-topic-chevron ${isOpen ? 'is-open' : ''}`}
                        />
                      </div>
                    </button>

                    {isOpen && (
                      <div className="ps-topic-body">
                        {topic.subCategories.map((sub) => (
                          <div key={sub.name} className="ps-subcat-block">
                            <div className="ps-subcat-head mono">
                              <span>{sub.name}</span>
                              <span className="ps-subcat-count">{sub.labs.length}</span>
                            </div>

                            <div className="ps-labs-list">
                              {sub.labs.map((lab) => (
                                <button
                                  key={lab.id}
                                  type="button"
                                  className="ps-lab-row"
                                  onClick={() =>
                                    onOpenPost(labToBlogPost(topic.name, lab))
                                  }
                                  data-cursor="READ"
                                >
                                  <span className="ps-lab-title">{lab.title}</span>
                                  <span className="ps-lab-meta">
                                    <Badge
                                      variant={labDifficultyVariant(lab.difficulty)}
                                      label={lab.difficulty}
                                    />
                                    <span className="bcr-date mono">{lab.date}</span>
                                    <span className="bcr-time mono">{lab.readTime}</span>
                                    <ArrowUpRight size={14} className="blog-arrow" />
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* === ARTICLES TAB === */}
        {tab === 'articles' && (
          <div className="blog-tab-panel">
            {articles.length === 0 ? (
              <div className="blog-empty mono">No articles published yet.</div>
            ) : (
              <div className="blog-compact-list">
                {articles.map((post) => (
                  <button
                    key={post.id}
                    type="button"
                    className="blog-compact-row"
                    onClick={() => onOpenPost(post)}
                    data-cursor={post.isSample ? 'SAMPLE' : 'READ'}
                  >
                    <span className="bcr-date mono">{post.date}</span>
                    <span className="bcr-main">
                      <FileText size={13} className="blog-icon" />
                      <span className="bcr-title">{post.title}</span>
                    </span>
                    <span className="bcr-right">
                      {post.isSample && <Badge variant="info" label="Sample" />}
                      <span className="bcr-time mono">{post.readTime}</span>
                      <ArrowUpRight size={14} className="blog-arrow" />
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
