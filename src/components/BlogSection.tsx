import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, FileText, Terminal } from 'lucide-react';
import { BLOG_POSTS, type BlogPost } from '../data/portfolio';
import {
  PORTSWIGGER_TOPICS,
  type LabDifficulty,
  type PortSwiggerLab,
} from '../data/writeups/portswigger-labs';
import { ArcGallery, type ArcCardItem } from './ArcGallery';
import { SplitText } from './SplitText';

interface BlogSectionProps {
  theme: 'dark' | 'light';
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
 * Organized Write-ups & Notes section powered by a gallery-5 inspired
 * draggable arc carousel while keeping all primary tabs and sub-filters intact.
 */
export function BlogSection({ theme, onOpenPost }: BlogSectionProps) {
  const [tab, setTab] = useState<PrimaryTab>('machines');
  const [machineFilter, setMachineFilter] = useState<MachineFilter>('All');
  const [psTopicId, setPsTopicId] = useState<string>(PORTSWIGGER_TOPICS[0]?.id ?? 'authentication');
  const [psSubFilter, setPsSubFilter] = useState<string>('All');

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

  const activeTopic = useMemo(
    () => PORTSWIGGER_TOPICS.find((t) => t.id === psTopicId) ?? PORTSWIGGER_TOPICS[0],
    [psTopicId]
  );

  const psLabsFiltered = useMemo(() => {
    if (!activeTopic) return [];
    if (psSubFilter === 'All') {
      return activeTopic.subCategories.flatMap((sub) => sub.labs);
    }
    const found = activeTopic.subCategories.find((s) => s.name === psSubFilter);
    return found ? found.labs : [];
  }, [activeTopic, psSubFilter]);

  const articles = useMemo(
    () => sortedPosts.filter((p) => p.platform === 'General'),
    [sortedPosts]
  );

  const machineArcItems = useMemo<ArcCardItem[]>(
    () =>
      machinesFiltered.map((post, i) => ({
        id: post.id,
        code: `${post.platform}.${String(i + 1).padStart(2, '0')}`,
        badge: i === 0 ? 'Latest' : post.platform,
        badgeVariant: i === 0 ? 'success' : 'neutral',
        meta: `${post.date.toUpperCase()}${post.targetOs ? ` · ${post.targetOs}` : ''}`,
        title: post.title,
        summary: post.summary,
        footerLeft: `${post.readTime} read`,
        chain: post.attackChain,
        actionLabel: 'Read write-up',
        onOpen: () => onOpenPost(post),
      })),
    [machinesFiltered, onOpenPost]
  );

  const psArcItems = useMemo<ArcCardItem[]>(
    () =>
      psLabsFiltered.map((lab, i) => ({
        id: lab.id,
        code: `LAB.${String(i + 1).padStart(2, '0')}`,
        badge: lab.difficulty,
        badgeVariant: labDifficultyVariant(lab.difficulty),
        meta: `${lab.date.toUpperCase()} · ${lab.subCategory}`,
        title: lab.title,
        summary: lab.summary,
        footerLeft: `${lab.readTime} read`,
        actionLabel: 'Read lab',
        onOpen: () => onOpenPost(labToBlogPost(activeTopic?.name ?? 'Authentication', lab)),
      })),
    [psLabsFiltered, activeTopic, onOpenPost]
  );

  const articleArcItems = useMemo<ArcCardItem[]>(
    () =>
      articles.map((post, i) => ({
        id: post.id,
        code: `ART.${String(i + 1).padStart(2, '0')}`,
        badge: post.isSample ? 'Sample' : 'Article',
        badgeVariant: post.isSample ? 'info' : 'success',
        meta: post.date.toUpperCase(),
        title: post.title,
        summary: post.summary,
        footerLeft: `${post.readTime} read`,
        actionLabel: post.isSample ? 'Preview' : 'Read article',
        onOpen: () => onOpenPost(post),
      })),
    [articles, onOpenPost]
  );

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

        {/* === MACHINES TAB (HTB / THM sub-filters preserved) === */}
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

            {machineArcItems.length === 0 ? (
              <div className="blog-empty mono">
                No {machineFilter} machine write-ups published yet. Coming soon.
              </div>
            ) : (
              <ArcGallery
                items={machineArcItems}
                theme={theme}
                ariaLabel="Machine write-ups carousel"
              />
            )}
          </div>
        )}

        {/* === PORTSWIGGER LABS TAB (README strip + Topic & Sub-category filters preserved) === */}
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
                  <span className="ps-readme-hint mono">
                    {activeTopic
                      ? `${activeTopic.name} · ${psLabsFiltered.length} shown / ${activeTopic.totalLabs} total`
                      : 'Overview & progress'}
                  </span>
                </span>
                <span className="blc-read mono">
                  Open README <ArrowRight size={13} />
                </span>
              </button>
            )}

            <div className="blog-subfilter-row" role="group" aria-label="Filter PortSwigger topics">
              {PORTSWIGGER_TOPICS.map((topic) => (
                <button
                  key={topic.id}
                  type="button"
                  className={`blog-sub-pill mono ${psTopicId === topic.id ? 'is-active' : ''}`}
                  onClick={() => {
                    setPsTopicId(topic.id);
                    setPsSubFilter('All');
                  }}
                >
                  {topic.name} ({topic.subCategories.reduce((s, x) => s + x.labs.length, 0)}/{topic.totalLabs})
                </button>
              ))}

              {activeTopic && (
                <>
                  <span className="ps-filter-divider" aria-hidden="true">|</span>
                  <button
                    type="button"
                    className={`blog-sub-pill mono ${psSubFilter === 'All' ? 'is-active' : ''}`}
                    onClick={() => setPsSubFilter('All')}
                  >
                    All ({activeTopic.subCategories.reduce((s, x) => s + x.labs.length, 0)})
                  </button>
                  {activeTopic.subCategories.map((sub) => (
                    <button
                      key={sub.name}
                      type="button"
                      className={`blog-sub-pill mono ${psSubFilter === sub.name ? 'is-active' : ''}`}
                      onClick={() => setPsSubFilter(sub.name)}
                    >
                      {sub.name} ({sub.labs.length})
                    </button>
                  ))}
                </>
              )}
            </div>

            {psArcItems.length === 0 ? (
              <div className="blog-empty mono">No labs found in this category yet.</div>
            ) : (
              <ArcGallery
                items={psArcItems}
                theme={theme}
                ariaLabel="PortSwigger lab write-ups carousel"
              />
            )}
          </div>
        )}

        {/* === ARTICLES TAB === */}
        {tab === 'articles' && (
          <div className="blog-tab-panel">
            {articleArcItems.length === 0 ? (
              <div className="blog-empty mono">No articles published yet.</div>
            ) : (
              <ArcGallery
                items={articleArcItems}
                theme={theme}
                ariaLabel="Articles carousel"
              />
            )}
          </div>
        )}
      </div>
    </section>
  );
}
