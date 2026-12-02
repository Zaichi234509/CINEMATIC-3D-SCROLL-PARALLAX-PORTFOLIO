import { ArrowDown, ArrowRight, ArrowUpRight, Github, MoveUpRight } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { CanvasErrorBoundary } from './components/CanvasErrorBoundary';
import { ProjectModal } from './components/ProjectModal';
import { SplitFlapBoard } from './components/SplitFlap';
import { portfolioLinks, projects, type Project } from './data/projects';
import { sceneState, setSceneProgress } from './lib/sceneState';

gsap.registerPlugin(ScrollTrigger);

const ExperienceCanvas = lazy(() => import('./components/ExperienceCanvas').then((module) => ({ default: module.ExperienceCanvas })));

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function useExperienceScroll(
  trackRef: RefObject<HTMLDivElement>,
  setActiveChapter: (chapter: number) => void,
  setReducedMotion: (reduced: boolean) => void,
) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const setMotionPreference = () => {
      sceneState.reducedMotion = reduceQuery.matches;
      setReducedMotion(reduceQuery.matches);
    };
    setMotionPreference();
    reduceQuery.addEventListener?.('change', setMotionPreference);

    const lenis = reduceQuery.matches
      ? null
      : new Lenis({
          lerp: 0.085,
          wheelMultiplier: 0.82,
          touchMultiplier: 1.05,
          smoothWheel: true,
          syncTouch: false,
          anchors: true,
        });

    lenisRef.current = lenis;
    const raf = (time: number) => lenis?.raf(time * 1000);

    if (lenis) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
    }

    const track = trackRef.current;
    const progressTrigger = track
      ? ScrollTrigger.create({
          trigger: track,
          start: 'top top',
          end: 'bottom bottom',
          invalidateOnRefresh: true,
          onUpdate: (self) => setSceneProgress(self.progress),
          onRefresh: (self) => setSceneProgress(self.progress),
        })
      : null;

    const chapterTriggers = track
      ? Array.from(track.querySelectorAll<HTMLElement>('[data-chapter]')).map((chapter, index) =>
          ScrollTrigger.create({
            trigger: chapter,
            start: 'top 52%',
            end: 'bottom 52%',
            onEnter: () => setActiveChapter(index),
            onEnterBack: () => setActiveChapter(index),
          }),
        )
      : [];

    const handleResize = () => ScrollTrigger.refresh();
    window.addEventListener('resize', handleResize, { passive: true });
    ScrollTrigger.refresh();

    if (track) {
      const chapters = Array.from(track.querySelectorAll<HTMLElement>('[data-chapter]'));
      const current = chapters.findIndex((chapter) => {
        const bounds = chapter.getBoundingClientRect();
        return bounds.top <= window.innerHeight * 0.52 && bounds.bottom > window.innerHeight * 0.52;
      });
      if (current >= 0) setActiveChapter(current);
      const range = document.documentElement.scrollHeight - window.innerHeight;
      setSceneProgress(range > 0 ? window.scrollY / range : 0);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      reduceQuery.removeEventListener?.('change', setMotionPreference);
      progressTrigger?.kill();
      chapterTriggers.forEach((trigger) => trigger.kill());
      if (lenis) {
        gsap.ticker.remove(raf);
        lenis.destroy();
      }
      lenisRef.current = null;
    };
  }, [setActiveChapter, setReducedMotion, trackRef]);

  return lenisRef;
}

function SceneFallback({
  project,
}: {
  project: Project | null;
}) {
  return (
    <div className="scene-fallback" aria-hidden="true">
      <div className="scene-fallback__grid" />
      <div className="scene-fallback__artifact">
        <span />
        <i />
        <b />
      </div>
      {project && (
        <div className="scene-fallback__window">
          {project.thumbnail ? (
            <img src={project.thumbnail} alt="" />
          ) : project.previewUrl ? (
            <iframe title="Project preview" src={project.previewUrl} loading="lazy" tabIndex={-1} />
          ) : null}
        </div>
      )}
    </div>
  );
}

function ContactItem({ label, href, email = false }: { label: string; href: string; email?: boolean }) {
  if (href) {
    return (
      <a
        className="final-link"
        href={email ? `mailto:${href}` : href}
        target={email ? undefined : '_blank'}
        rel={email ? undefined : 'noreferrer'}
        title={email ? href : undefined}
        aria-label={email ? `Email ${href}` : `${label} — opens in a new tab`}
      >
        {label} <ArrowUpRight size={14} aria-hidden="true" />
      </a>
    );
  }
  return (
    <span className="final-link final-link--unavailable" aria-disabled="true" title={`${label} destination has not been provided yet`}>
      {label} <span className="final-link__pending" aria-hidden="true">—</span>
    </span>
  );
}

export default function App() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeChapter, setActiveChapter] = useState(0);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [webglAvailable, setWebglAvailable] = useState<boolean | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);

  const setChapter = useMemo(() => (chapter: number) => setActiveChapter(chapter), []);
  const setMotion = useMemo(() => (reduced: boolean) => setReducedMotion(reduced), []);
  const lenisRef = useExperienceScroll(trackRef, setChapter, setMotion);

  useEffect(() => {
    setWebglAvailable(supportsWebGL());
  }, []);

  useEffect(() => {
    if (activeChapter > 0 && activeChapter <= projects.length) {
      setActiveProject(projects[activeChapter - 1]);
    } else {
      setActiveProject(null);
    }
  }, [activeChapter]);

  useEffect(() => {
    if (!selectedProject) return;
    const previousOverflow = document.body.style.overflow;
    lenisRef.current?.stop();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
      lenisRef.current?.start();
    };
  }, [selectedProject, lenisRef]);

  const jumpTo = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    if (reducedMotion || !lenisRef.current) {
      target.scrollIntoView({ behavior: 'auto', block: 'start' });
    } else {
      lenisRef.current.scrollTo(target, {
        duration: 1.3,
        easing: (t: number) => 1 - Math.pow(1 - t, 4),
      });
    }
  };

  const showCanvas = webglAvailable === true;
  const fallbackProject = selectedProject ? null : activeProject;

  return (
    <div className={`experience-shell${selectedProject ? ' has-open-project' : ''}`}>
      <a className="skip-link" href="#project-01">Skip to the project exhibition</a>

      {showCanvas && (
        <CanvasErrorBoundary onError={() => setWebglAvailable(false)}>
          <Suspense fallback={null}>
            <ExperienceCanvas
              activeProjectId={selectedProject ? undefined : activeProject?.id}
              reducedMotion={reducedMotion}
              onOpenProject={setSelectedProject}
              onReady={() => setCanvasReady(true)}
            />
          </Suspense>
        </CanvasErrorBoundary>
      )}
      {webglAvailable === false && <SceneFallback project={fallbackProject} />}
      {webglAvailable === null && <div className="scene-loading" aria-hidden="true"><span /></div>}

      <div className="atmosphere-overlay" aria-hidden="true" />
      <div className="film-grain" aria-hidden="true" />
      <div className="top-progress" aria-hidden="true"><span /></div>

      <header className="site-header">
        <a className="brand-lockup" href="#home" onClick={(event) => { event.preventDefault(); jumpTo('home'); }} aria-label="Jastine Tolentino — go to entrance">
          <span className="brand-lockup__mark">JT<span>.</span></span>
          <span className="brand-lockup__name">JASTINE TOLENTINO<small>PORTFOLIO / SELECTED WORK</small></span>
        </a>
        <nav className="header-nav" aria-label="Main navigation">
          <a href="#project-01" onClick={(event) => { event.preventDefault(); jumpTo('project-01'); }}>THE EXHIBITION <ArrowDown size={13} aria-hidden="true" /></a>
          <a className="header-nav__github" href={portfolioLinks.github} target="_blank" rel="noreferrer"><Github size={14} aria-hidden="true" /> GITHUB <ArrowUpRight size={12} aria-hidden="true" /></a>
        </nav>
      </header>

      <nav className="scene-index" aria-label="Jump to a project">
        <span className="scene-index__label">INDEX</span>
        {projects.map((project, index) => (
          <a
            key={project.id}
            href={`#project-${project.number}`}
            className={activeChapter === index + 1 ? 'is-active' : ''}
            aria-label={`Jump to project ${project.number}: ${project.title}`}
            aria-current={activeChapter === index + 1 ? 'step' : undefined}
            title={`${project.number} · ${project.shortTitle}`}
            onClick={(event) => { event.preventDefault(); jumpTo(`project-${project.number}`); }}
          >
            <span>{project.number}</span>
          </a>
        ))}
        <span className="scene-index__line" aria-hidden="true" />
      </nav>

      <div className="journey-ticker" aria-hidden="true">
        <div className="journey-ticker__track">
          {[0, 1].map((copy) => <span key={copy}>{projects.map((project) => `${project.number} · ${project.shortTitle}   —   `).join('')}</span>)}
        </div>
      </div>

      <main ref={trackRef} className="experience-scroll-track" id="experience">
        <section className="experience-chapter hero-chapter" id="home" data-chapter="hero" aria-labelledby="hero-title">
          <div className="hero-board">
            <SplitFlapBoard title="DEPARTURE · SELECTED WORK" meta="JT / 01" rows={[
              { label: 'ROUTE', value: 'EXHIBITION' },
              { label: 'STOPS', value: String(projects.length).padStart(2, '0') },
              { label: 'NEXT', value: projects[0].sign },
            ]} reducedMotion={reducedMotion} />
          </div>
          <div className="hero-copy">
            <div className="eyebrow hero-eyebrow"><span className="live-pulse" /> INDEPENDENT CREATIVE DEVELOPER</div>
            <h1 id="hero-title">JASTINE<br /><span>TOLENTINO</span></h1>
            <p className="hero-role">FRONTEND / WEB DEVELOPER</p>
            <p className="hero-intro">Designing and building interactive digital experiences.</p>
            <div className="hero-actions">
              <a className="button button--primary" href="#project-01" onClick={(event) => { event.preventDefault(); jumpTo('project-01'); }}>
                ENTER THE EXHIBITION <ArrowRight size={15} aria-hidden="true" />
              </a>
              <a className="button button--quiet" href={portfolioLinks.github} target="_blank" rel="noreferrer">GITHUB <ArrowUpRight size={14} aria-hidden="true" /></a>
            </div>
          </div>
          <a className="scroll-cue" href="#project-01" onClick={(event) => { event.preventDefault(); jumpTo('project-01'); }}>
            <span>SCROLL = EXPLORE</span><i aria-hidden="true" /><ArrowDown size={14} aria-hidden="true" />
          </a>
          <div className="hero-coordinate" aria-hidden="true"><span>00</span> / DEPARTURE</div>
        </section>

        {projects.map((project, index) => {
          const chapterNumber = index + 1;
          const isActive = activeChapter === chapterNumber;
          return (
            <section
              key={project.id}
              className={`experience-chapter project-chapter${index % 2 === 0 ? ' project-chapter--caption-left' : ' project-chapter--caption-right'}`}
              id={`project-${project.number}`}
              data-chapter="project"
              aria-labelledby={`chapter-title-${project.id}`}
            >
              <h2 id={`chapter-title-${project.id}`} className="visually-hidden">{project.title}</h2>
              <div className={`project-caption${isActive ? ' is-visible' : ''}`} aria-hidden={!isActive}>
                <div className="project-caption__topline"><span>{project.number} · STATION · {project.category}</span><span>{String(projects.length).padStart(2, '0')}</span></div>
                <div className="station-title" aria-hidden="true">{project.titleLines[0]}<br /><span>{project.titleLines[1]}</span></div>
                <p>{project.description}</p>
                <ul className="station-tags" aria-label="Technologies">{project.technologies.slice(0, 3).map((technology) => <li key={technology}>{technology}</li>)}</ul>
                <button type="button" disabled={!isActive} onClick={() => setSelectedProject(project)}>
                  EXPLORE PROJECT <ArrowUpRight size={14} aria-hidden="true" />
                </button>
              </div>
              <span className="chapter-coordinate" aria-hidden="true">{project.number} / 08</span>
            </section>
          );
        })}

        <section className="experience-chapter finale-chapter" id="contact" data-chapter="finale" aria-labelledby="finale-title">
          <div className="finale-copy">
            <div className="eyebrow"><span className="live-pulse" /> END OF EXHIBITION</div>
            <h2 id="finale-title">THANK YOU<br /><span>FOR EXPLORING.</span></h2>
            <p className="finale-name">Jastine B. Tolentino</p>
            <div className="final-links" aria-label="Contact links">
              <ContactItem label="GITHUB" href={portfolioLinks.github} />
              <ContactItem label="EMAIL" href={portfolioLinks.email} email />
              <ContactItem label="RESUME" href={portfolioLinks.resume} />
            </div>
          </div>
          <a className="back-to-top" href="#home" onClick={(event) => { event.preventDefault(); jumpTo('home'); }}>
            BACK TO THE BEGINNING <MoveUpRight size={14} aria-hidden="true" />
          </a>
          <footer className="site-footer"><span>JASTINE B. TOLENTINO</span><span>INTERACTIVE DIGITAL EXHIBITION</span></footer>
        </section>
      </main>

      {activeProject && <div className="journey-hud" aria-hidden="true"><span>JT / SELECTED WORK</span><span>{activeProject.number} / {String(projects.length).padStart(2, '0')}</span></div>}

      {activeProject && !selectedProject && (
        <div className="active-project-readout" aria-live="polite" aria-atomic="true">
          <span className="active-project-readout__dot" />
          <span>{activeProject.number} / 08&nbsp; · &nbsp;{activeProject.shortTitle}</span>
        </div>
      )}

      {!canvasReady && webglAvailable === true && <div className="scene-loader-label" aria-hidden="true">PREPARING THE EXHIBITION<span>—</span></div>}

      {selectedProject && <ProjectModal project={selectedProject} reducedMotion={reducedMotion} onClose={() => setSelectedProject(null)} />}
    </div>
  );
}
