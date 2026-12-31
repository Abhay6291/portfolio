import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import kinetixImg from './assets/kinetix.jpg';
import aetherImg from './assets/aether.jpg';
import formaImg from './assets/forma.jpg';

import { BLOG_POSTS, PROJECTS, type BlogPost, type ProjectItem } from './data/portfolio';
import { Preloader } from './components/Preloader';
import { CustomCursor } from './components/CustomCursor';
import { FloatingNav } from './components/FloatingNav';
import { MenuOverlay } from './components/MenuOverlay';
import { MacDock } from './components/MacDock';
import { Hero } from './components/Hero';
import { StackedProjects } from './components/StackedProjects';
import { ResearchSection } from './components/ResearchSection';
import { BlogSection } from './components/BlogSection';
import { AboutSection } from './components/AboutSection';
import { CaseStudyModal } from './components/CaseStudyModal';
import { BlogPostModal } from './components/BlogPostModal';
import { ReaderView } from './components/ReaderView';
import { Footer } from './components/Footer';

gsap.registerPlugin(ScrollTrigger);

const IMAGE_MAP: Record<ProjectItem['sceneKey'], string> = {
  rag: kinetixImg,
  autorecon: aetherImg,
  trello: formaImg,
};

const SECTION_IDS = ['top', 'work', 'research', 'blog', 'about', 'contact'];

export function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [readerMode, setReaderMode] = useState(false);
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [activeSection, setActiveSection] = useState('top');
  const lenisRef = useRef<Lenis | null>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const projectsWithImages = useMemo<ProjectItem[]>(
    () =>
      PROJECTS.map((project) => ({
        ...project,
        image: IMAGE_MAP[project.sceneKey],
      })),
    []
  );

  const latestWriteup = useMemo(
    () =>
      BLOG_POSTS.find(
        (post) => !post.isSample && (post.platform === 'HTB' || post.platform === 'THM')
      ) || BLOG_POSTS.find((post) => !post.isSample),
    []
  );

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-color-scheme', theme);
  }, [theme]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Do not mount Lenis in Reader View so pure native scrolling always works
    if (prefersReduced || readerMode) return;

    const lenis = new Lenis({
      duration: 0.95,
      easing: (t) => 1 - Math.pow(1 - t, 4),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;
    // Always start right at the top hero section when Lenis attaches
    lenis.scrollTo(0, { immediate: true, force: true });

    let ticking = false;
    lenis.on('scroll', () => {
      ScrollTrigger.update();
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => {
          const max = document.documentElement.scrollHeight - window.innerHeight;
          const ratio = max > 0 ? Math.min(1, Math.max(0, lenis.scroll / max)) : 0;
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${ratio})`;
          }
          ticking = false;
        });
      }
    });

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);

    requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [readerMode]);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveSection(id);
            }
          });
        },
        { rootMargin: '-40% 0px -45% 0px', threshold: 0.01 }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (!preloaderDone || menuOpen || selectedProject || selectedPost) lenis.stop();
    else lenis.start();
  }, [preloaderDone, menuOpen, selectedProject, selectedPost]);

  // After preloader exits, lock scroll cleanly at top Hero section and sync ScrollTrigger
  useEffect(() => {
    if (!preloaderDone || readerMode) return;
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(0, { immediate: true, force: true });
      lenis.start();
    }
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [preloaderDone, readerMode]);

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
  }, []);

  const handleNavigate = useCallback((id: string) => {
    const lenis = lenisRef.current;
    // Resume Lenis synchronously so clicks from inside MenuOverlay never get ignored
    if (lenis) lenis.start();

    if (id === 'top') {
      if (lenis) lenis.scrollTo(0, { duration: 1.0, force: true });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.getElementById(id);
    if (!target) return;
    if (lenis) lenis.scrollTo(target, { offset: -24, duration: 1.0, force: true });
    else target.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleNextProject = useCallback(() => {
    if (!selectedProject) return;
    const idx = projectsWithImages.findIndex((p) => p.id === selectedProject.id);
    setSelectedProject(projectsWithImages[(idx + 1) % projectsWithImages.length]);
  }, [projectsWithImages, selectedProject]);

  const handleToggleReader = useCallback(() => {
    setMenuOpen(false);
    setSelectedProject(null);
    setSelectedPost(null);
    document.body.style.overflow = '';
    setReaderMode((prev) => {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return !prev;
    });
  }, []);

  return (
    <div data-astryx-theme="neutral" className={`portfolio-root ${readerMode ? 'is-reader-mode' : ''}`}>
      {!readerMode && <CustomCursor />}

      {!preloaderDone && !readerMode && (
        <Preloader onComplete={handlePreloaderComplete} />
      )}

      <FloatingNav
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        readerMode={readerMode}
        onToggleReader={handleToggleReader}
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen((prev) => !prev)}
        progressBarRef={progressBarRef}
        onNavigate={(id) => {
          if (readerMode) {
            document.body.style.overflow = '';
            setReaderMode(false);
            window.scrollTo({ top: 0, behavior: 'auto' });
          } else {
            handleNavigate(id);
          }
        }}
      />

      {readerMode ? (
        <ReaderView theme={theme} onExit={handleToggleReader} />
      ) : (
        <>
          <MenuOverlay
            open={menuOpen}
            onClose={() => setMenuOpen(false)}
            onNavigate={handleNavigate}
          />

          <main>
            <Hero
              ready={preloaderDone}
              theme={theme}
              latestPost={latestWriteup}
              onNavigate={handleNavigate}
              onOpenPost={(post) => setSelectedPost(post)}
            />
            <StackedProjects
              projects={projectsWithImages}
              onOpenProject={(p) => setSelectedProject(p)}
            />
            <ResearchSection />
            <BlogSection theme={theme} onOpenPost={(post) => setSelectedPost(post)} />
            <AboutSection />
          </main>

          <Footer onNavigate={handleNavigate} />
          <MacDock activeSection={activeSection} onNavigate={handleNavigate} />

          <CaseStudyModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
            onNext={handleNextProject}
          />
          <BlogPostModal
            post={selectedPost}
            onClose={() => setSelectedPost(null)}
          />
        </>
      )}
    </div>
  );
}

export default App;
