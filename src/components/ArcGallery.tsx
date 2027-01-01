import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';
import SpotlightCard from './SpotlightCard';

export interface ArcCardItem {
  id: string;
  code: string;
  badge: string;
  badgeVariant: 'success' | 'warning' | 'error' | 'info' | 'neutral';
  meta: string;
  title: string;
  summary: string;
  footerLeft: string;
  chain?: string[];
  actionLabel: string;
  onOpen: () => void;
}

interface ArcGalleryProps {
  items: ArcCardItem[];
  theme: 'dark' | 'light';
  ariaLabel: string;
}

/**
 * Draggable arc carousel inspired by gallery-5:
 * pointer drag with velocity momentum, smooth snap-to-center physics,
 * keyboard/button navigation, SpotlightCard glow, and active caption readout.
 */
export function ArcGallery({ items, theme, ariaLabel }: ArcGalleryProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [visualPos, setVisualPos] = useState(0); // continuous float position for smooth arc
  const [dragging, setDragging] = useState(false);
  const [stageWidth, setStageWidth] = useState(960);

  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startPos: number;
    lastX: number;
    lastTime: number;
    velocity: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startPos: 0,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
    moved: false,
  });

  const animRef = useRef<number>(0);
  const posRef = useRef(0);
  const count = items.length;

  const clampPos = (v: number) => Math.max(0, Math.min(Math.max(0, count - 1), v));

  // Cancel any running glide animation
  const stopAnim = () => {
    if (animRef.current) {
      cancelAnimationFrame(animRef.current);
      animRef.current = 0;
    }
  };

  // Smooth spring/ease glide to integer target index
  const snapTo = (targetIdx: number) => {
    stopAnim();
    const clamped = Math.max(0, Math.min(Math.max(0, count - 1), targetIdx));
    setActiveIdx(clamped);

    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (prefersReduced) {
      posRef.current = clamped;
      setVisualPos(clamped);
      return;
    }

    const animate = () => {
      const diff = clamped - posRef.current;
      if (Math.abs(diff) < 0.004) {
        posRef.current = clamped;
        setVisualPos(clamped);
        animRef.current = 0;
        return;
      }
      posRef.current += diff * 0.16;
      setVisualPos(posRef.current);
      animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);
  };

  // Reset to first card cleanly whenever filtered list changes
  const itemsKey = items.map((i) => i.id).join('|');
  useEffect(() => {
    stopAnim();
    posRef.current = 0;
    setVisualPos(0);
    setActiveIdx(0);
  }, [itemsKey]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => setStageWidth(Math.max(280, el.clientWidth));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => () => stopAnim(), []);

  if (count === 0) return null;

  const safeActive = Math.min(activeIdx, count - 1);
  const current = items[safeActive];

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (count <= 1 || e.button !== 0) return;
    stopAnim();
    // Defer setPointerCapture until an actual drag crosses the threshold
    // so child card button clicks always fire reliably across browsers.
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startPos: posRef.current,
      lastX: e.clientX,
      lastTime: performance.now(),
      velocity: 0,
      moved: false,
    };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      setDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore if unsupported
      }
    }
    if (!d.moved) return;

    const now = performance.now();
    const dt = Math.max(8, now - d.lastTime);
    d.velocity = (e.clientX - d.lastX) / dt; // px per ms
    d.lastX = e.clientX;
    d.lastTime = now;

    // Resistance slightly past edges
    const raw = d.startPos - dx / 250;
    const next =
      raw < 0 ? raw * 0.25 : raw > count - 1 ? count - 1 + (raw - (count - 1)) * 0.25 : raw;
    posRef.current = next;
    setVisualPos(next);
  };

  const finishDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active || d.pointerId !== e.pointerId) return;
    const wasDrag = d.moved;
    d.active = false;
    setDragging(false);
    if (!wasDrag) return;

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }

    // Apply momentum throw before snapping to nearest card
    const throwOffset = -d.velocity * 0.55;
    const target = Math.round(clampPos(posRef.current + throwOffset));
    snapTo(target);
  };

  const handleCardClick = (item: ArcCardItem) => {
    if (dragRef.current.moved) {
      dragRef.current.moved = false;
      return;
    }
    item.onOpen();
  };

  const spotlightColor = theme === 'dark' ? '#2eff7b' : '#0b7a4b';
  const spotlightStyle = {
    '--spotlight-card-surface': 'var(--surface)',
    '--spotlight-card-border': 'var(--border-strong)',
    '--spotlight-card-shadow': 'var(--shadow-lg)',
  } as CSSProperties;

  return (
    <div
      className="arc-gallery"
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          snapTo(safeActive - 1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          snapTo(safeActive + 1);
        }
      }}
    >
      <div
        ref={stageRef}
        className={`arc-stage ${dragging ? 'is-dragging' : ''} ${count === 1 ? 'is-single' : ''}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        data-cursor={count > 1 ? 'DRAG' : 'OPEN'}
      >
        {items.map((item, idx) => {
          const offset = idx - visualPos;
          const abs = Math.abs(offset);
          const isCenter = idx === safeActive;

          // Responsive curved arc geometry for phones, tablets, laptops & desktops
          const isNarrow = stageWidth < 540;
          const xStep = isNarrow
            ? Math.max(210, stageWidth * 0.72)
            : Math.max(205, Math.min(255, stageWidth * 0.27));
          const tx = offset * xStep;
          const ty = Math.pow(abs, 1.45) * (isNarrow ? 16 : 26);
          const rot = Math.max(isNarrow ? -10 : -18, Math.min(isNarrow ? 10 : 18, offset * (isNarrow ? 4 : 6.5)));
          const scale = Math.max(isNarrow ? 0.84 : 0.76, 1 - abs * 0.11);
          const opacity = abs > (isNarrow ? 1.8 : 2.6) ? 0 : Math.max(0.28, 1 - abs * 0.3);
          const zIndex = 20 - Math.round(abs * 4);

          return (
            <div
              key={item.id}
              className={`arc-slot ${isCenter ? 'is-center' : ''}`}
              style={{
                transform: `translate3d(${tx}px, ${ty}px, 0) rotate(${rot}deg) scale(${scale})`,
                opacity,
                zIndex,
                pointerEvents: abs > 2.4 ? 'none' : 'auto',
              }}
            >
              <SpotlightCard
                theme={theme}
                spotlightColor={spotlightColor}
                intensity={isCenter ? (theme === 'dark' ? 0.11 : 0.16) : 0.04}
                borderGlow={isCenter ? 0.6 : 0.2}
                spotlightSize={250}
                softness={0.82}
                proximity={0}
                flare={false}
                className="arc-spot-card"
                style={spotlightStyle}
              >
                <button
                  type="button"
                  className="arc-card-btn"
                  onClick={() => handleCardClick(item)}
                  aria-label={`Read ${item.title}`}
                  data-cursor="READ"
                >
                  <div className="arc-card-top">
                    <span className="arc-card-code mono">{item.code}</span>
                    <Badge variant={item.badgeVariant} label={item.badge} />
                  </div>

                  <div className="arc-card-body">
                    <span className="arc-card-meta mono">{item.meta}</span>
                    <h3 className="arc-card-title">{item.title}</h3>
                    <p className="arc-card-summary">{item.summary}</p>
                  </div>

                  <div className="arc-card-foot mono">
                    <span>{item.footerLeft}</span>
                    <span className="arc-card-cta">
                      {item.actionLabel}
                      <ArrowRight size={12} />
                    </span>
                  </div>
                </button>
              </SpotlightCard>
            </div>
          );
        })}
      </div>

      {/* Caption readout + snap controls */}
      <div className="arc-caption-bar">
        <div className="arc-caption-copy">
          <div className="arc-caption-meta mono">
            <span className="arc-caption-idx">
              {String(safeActive + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
            <span className="bf-dot">·</span>
            <span>{current.meta}</span>
          </div>
          <div className="arc-caption-title">{current.title}</div>
          {current.chain && current.chain.length > 0 && (
            <div className="arc-caption-chain mono">
              {current.chain.map((step, i) => (
                <span key={step} className="bf-chain-step">
                  {i > 0 && <span className="bf-chain-arrow">→</span>}
                  <span className={i === current.chain!.length - 1 ? 'bf-chain-end' : ''}>
                    {step}
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="arc-caption-actions">
          <button
            type="button"
            className="btn-primary arc-open-btn"
            onClick={current.onOpen}
            data-cursor="READ"
          >
            <span>{current.actionLabel}</span>
            <ArrowRight size={14} />
          </button>

          {count > 1 && (
            <div className="arc-nav-group">
              <button
                type="button"
                className="arc-nav-btn"
                onClick={() => snapTo(safeActive - 1)}
                disabled={safeActive === 0}
                aria-label="Previous write-up"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                className="arc-nav-btn"
                onClick={() => snapTo(safeActive + 1)}
                disabled={safeActive === count - 1}
                aria-label="Next write-up"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Minimal dot indicators */}
      {count > 1 && (
        <div className="arc-dots" aria-label="Slide pagination">
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className={`arc-dot ${idx === safeActive ? 'is-active' : ''}`}
              onClick={() => snapTo(idx)}
              aria-label={`Jump to ${item.title}`}
              aria-current={idx === safeActive ? 'true' : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}
