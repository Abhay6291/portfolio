import { useEffect, useRef } from 'react';

interface Dot {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface DotGridFieldProps {
  theme: 'dark' | 'light';
}

/**
 * Osmo Supply signature interactive inertia dot grid tuned to a
 * tactical phosphor-emerald offensive security palette.
 */
export function DotGridField({ theme }: DotGridFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = 0;
    let height = 0;
    let dots: Dot[] = [];
    const spacing = 42;
    const radius = 155;
    const pointer = { x: -9999, y: -9999, active: false };

    const buildGrid = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      dots = [];
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;
      const offsetX = (width - (cols - 1) * spacing) / 2;
      const offsetY = (height - (rows - 1) * spacing) / 2;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const bx = offsetX + c * spacing;
          const by = offsetY + r * spacing;
          dots.push({ baseX: bx, baseY: by, x: bx, y: by, vx: 0, vy: 0 });
        }
      }
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const baseColor = theme === 'dark' ? [238, 244, 240] : [14, 23, 18];
      const activeColor = theme === 'dark' ? [46, 255, 123] : [11, 122, 75];

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];

        if (!prefersReduced && pointer.active) {
          const dx = d.x - pointer.x;
          const dy = d.y - pointer.y;
          const dist = Math.hypot(dx, dy);

          if (dist < radius && dist > 0.001) {
            const force = (1 - dist / radius) * 2.2;
            d.vx += (dx / dist) * force;
            d.vy += (dy / dist) * force;
          }
        }

        d.vx += (d.baseX - d.x) * 0.095;
        d.vy += (d.baseY - d.y) * 0.095;
        d.vx *= 0.8;
        d.vy *= 0.8;
        d.x += d.vx;
        d.y += d.vy;

        const distFromPointer = pointer.active
          ? Math.hypot(d.x - pointer.x, d.y - pointer.y)
          : radius + 1;
        const glow = Math.max(0, 1 - distFromPointer / radius);

        const size = 1.2 + glow * 2.3;
        const r = Math.round(baseColor[0] + (activeColor[0] - baseColor[0]) * glow);
        const g = Math.round(baseColor[1] + (activeColor[1] - baseColor[1]) * glow);
        const b = Math.round(baseColor[2] + (activeColor[2] - baseColor[2]) * glow);
        const alpha = theme === 'dark' ? 0.13 + glow * 0.82 : 0.13 + glow * 0.72;

        ctx.beginPath();
        ctx.arc(d.x, d.y, size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active =
        pointer.x >= -40 &&
        pointer.x <= rect.width + 40 &&
        pointer.y >= -40 &&
        pointer.y <= rect.height + 40;
    };

    const onLeave = () => {
      pointer.active = false;
    };

    buildGrid();
    render();

    window.addEventListener('resize', buildGrid);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', buildGrid);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [theme]);

  return <canvas ref={canvasRef} className="dot-grid-canvas" aria-hidden="true" />;
}
