import { useEffect, useRef, useState } from 'react';

/**
 * Zero-lag magnetic cursor indicator.
 * Tracks pointer position synchronously inside `pointermove` via direct
 * GPU `translate3d` writes (no tween delay on the primary dot!).
 * The contextual label pill (`VIEW CASE`, `COPY`, `OPEN`) floats
 * cleanly off-center so it never obscures what you're clicking.
 */
export function CustomCursor() {
  const pillRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('');

  useEffect(() => {
    const isFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!isFine) return;

    const pill = pillRef.current;
    const reticle = targetRef.current;
    if (!pill || !reticle) return;

    let raf = 0;
    let pointerX = -200;
    let pointerY = -200;
    let pillX = -200;
    let pillY = -200;
    let visible = false;
    let lastLabel = '';

    // Sleep when settled so the cursor adds 0 CPU work while idle
    const tick = () => {
      raf = 0;
      if (!visible) return;
      const targetX = pointerX + 18;
      const targetY = pointerY + 18;
      pillX += (targetX - pillX) * 0.45;
      pillY += (targetY - pillY) * 0.45;
      pill.style.transform = `translate3d(${pillX}px, ${pillY}px, 0)`;
      if (Math.abs(targetX - pillX) > 0.2 || Math.abs(targetY - pillY) > 0.2) {
        raf = requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (!raf && visible) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      if (!visible) {
        pillX = pointerX + 18;
        pillY = pointerY + 18;
        pill.style.transform = `translate3d(${pillX}px, ${pillY}px, 0)`;
      }
      visible = true;

      // 1:1 instant transform — zero lag on the subtle corner reticle
      reticle.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0) translate(-50%, -50%)`;
      reticle.style.opacity = '1';

      const target = (e.target as HTMLElement | null)?.closest('[data-cursor]');
      const cursorText = target?.getAttribute('data-cursor') || '';
      if (cursorText !== lastLabel) {
        lastLabel = cursorText;
        setLabel(cursorText);
      }

      if (cursorText) wake();
    };

    const onLeave = () => {
      visible = false;
      reticle.style.opacity = '0';
      if (lastLabel) {
        lastLabel = '';
        setLabel('');
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <>
      <div
        ref={targetRef}
        className={`cursor-reticle ${label ? 'is-locked' : ''}`}
        aria-hidden="true"
      />
      <div
        ref={pillRef}
        className={`cursor-pill ${label ? 'is-visible' : ''}`}
        aria-hidden="true"
      >
        <span className="mono">{label}</span>
      </div>
    </>
  );
}
