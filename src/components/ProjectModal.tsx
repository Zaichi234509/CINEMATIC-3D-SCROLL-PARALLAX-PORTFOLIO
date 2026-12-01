import { ArrowDownRight, ArrowUpRight, X } from 'lucide-react';
import { gsap } from 'gsap';
import { useEffect, useRef, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import type { Project } from '../data/projects';

type ProjectModalProps = {
  project: Project;
  reducedMotion: boolean;
  onClose: () => void;
};

const focusableSelector = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function ProjectModal({ project, reducedMotion, onClose }: ProjectModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const closingRef = useRef(false);

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overlay = overlayRef.current;
    const card = cardRef.current;
    const detail = detailRef.current;
    if (!overlay || !card || !detail) return;

    if (reducedMotion) {
      gsap.set(overlay, { autoAlpha: 1 });
      gsap.set(card, { autoAlpha: 1, y: 0, z: 0, scale: 1, rotateX: 0, rotateY: 0 });
      gsap.set(detail, { autoAlpha: 1, y: 0 });
    } else {
      const timeline = gsap.timeline({ paused: true });
      timeline
        .fromTo(overlay, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.26, ease: 'power2.out' }, 0)
        .fromTo(
          card,
          { autoAlpha: 0, y: 38, z: -280, scale: 0.82, rotateX: 12, rotateY: -8 },
          { autoAlpha: 1, y: 0, z: 0, scale: 1, rotateX: 0, rotateY: 0, duration: 0.78, ease: 'power3.out' },
          0.04,
        )
        .fromTo(detail, { autoAlpha: 0, y: 15 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out' }, 0.48);
      timelineRef.current = timeline;
      timeline.play();
    }

    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 80);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        requestClose();
        return;
      }

      if (event.key !== 'Tab' || !overlayRef.current) return;
      const focusables = Array.from(overlayRef.current.querySelectorAll<HTMLElement>(focusableSelector)).filter(
        (element) => element.getAttribute('aria-hidden') !== 'true',
      );
      if (focusables.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      timelineRef.current?.kill();
      timelineRef.current = null;
      previousFocus?.focus({ preventScroll: true });
    };
    // The project is fixed for the lifetime of this dialog instance.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const requestClose = () => {
    if (closingRef.current) return;
    closingRef.current = true;
    if (reducedMotion) {
      onClose();
      return;
    }
    const timeline = timelineRef.current;
    if (!timeline) {
      onClose();
      return;
    }
    timeline.eventCallback('onReverseComplete', onClose);
    timeline.reverse();
  };

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (reducedMotion || closingRef.current || !cardRef.current || timelineRef.current?.isActive()) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    gsap.to(cardRef.current, {
      rotateX: -y * 3.2,
      rotateY: x * 4.2,
      duration: 0.32,
      ease: 'power2.out',
      overwrite: true,
    });
  };

  const resetTilt = () => {
    if (reducedMotion || closingRef.current || !cardRef.current) return;
    gsap.to(cardRef.current, { rotateX: 0, rotateY: 0, duration: 0.5, ease: 'power3.out', overwrite: true });
  };

  const preview = project.thumbnail ? (
    <img
      className="project-modal__image"
      src={project.thumbnail}
      alt={project.thumbnailAlt ?? `${project.title} project preview`}
      style={{ objectPosition: project.imagePosition ?? 'center' }}
    />
  ) : project.previewUrl ? (
    <iframe
      className="project-modal__iframe"
      title={`${project.title} live preview`}
      src={project.previewUrl}
      loading="eager"
      tabIndex={-1}
      referrerPolicy="strict-origin-when-cross-origin"
      allow="camera; microphone; autoplay; clipboard-write"
      sandbox="allow-scripts allow-same-origin allow-forms"
    />
  ) : (
    <div className="project-modal__missing-preview">Live preview unavailable</div>
  );

  return createPortal(
    <div
      ref={overlayRef}
      className="project-modal"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
    >
      <div className="project-modal__backdrop" aria-hidden="true" onClick={requestClose} />
      <div className="project-modal__stage">
        <article
          ref={cardRef}
          className="project-modal__card"
          role="dialog"
          aria-modal="true"
          aria-labelledby={`project-modal-title-${project.id}`}
          onPointerMove={handlePointerMove}
          onPointerLeave={resetTilt}
        >
          <div className="project-modal__visual">
            <div className="project-modal__visual-head">
              <span className="project-modal__number">{project.number} <i /> 08</span>
              <span className="project-modal__visual-label">SELECTED WORK</span>
            </div>
            <div className={`project-modal__media${project.thumbnail ? ' has-image' : ' is-live'}`}>
              {preview}
              {!project.thumbnail && <span className="project-modal__live-tag"><i /> LIVE PROJECT</span>}
            </div>
            <div className="project-modal__visual-foot">
              <span>{project.category}</span>
              <ArrowDownRight size={16} aria-hidden="true" />
            </div>
          </div>

          <div ref={detailRef} className="project-modal__details">
            <div className="project-modal__topline">
              <span className="project-modal__eyebrow">PROJECT FILE / {project.number}</span>
              <button ref={closeRef} className="project-modal__close" type="button" onClick={requestClose} aria-label="Close project details">
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <h2 id={`project-modal-title-${project.id}`}>{project.title}</h2>
            <p className="project-modal__description">{project.description}</p>

            <div className="project-modal__tech-section">
              <span className="project-modal__eyebrow">BUILT WITH</span>
              <ul className="project-modal__tech-list" aria-label="Technologies">
                {project.technologies.slice(0, 5).map((technology) => <li key={technology}>{technology}</li>)}
              </ul>
            </div>

            <div className="project-modal__actions">
              <a className="project-modal__action project-modal__action--primary" href={project.liveUrl} target="_blank" rel="noreferrer">
                LIVE WEBSITE <ArrowUpRight size={16} aria-hidden="true" />
              </a>
              <a className="project-modal__action" href={project.githubUrl} target="_blank" rel="noreferrer">
                GITHUB REPOSITORY <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
            {!project.thumbnail && project.previewType === 'remote' && (
              <p className="project-modal__preview-note">If the embedded preview is restricted by its host, open the live website above.</p>
            )}
          </div>
        </article>
      </div>
    </div>,
    document.body,
  );
}
