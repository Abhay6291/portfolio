import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import {
  AlertTriangle,
  Eye,
  Lightbulb,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';

type CardCategory = 'JOKE' | 'MYTH' | 'FACT' | 'CHALLENGE' | 'TIP';

interface ScratchEntry {
  id: string;
  category: CardCategory;
  prompt: string;
  detail: string;
  answer?: string;
}

const DECK: ScratchEntry[] = [
  {
    id: 'joke-sql',
    category: 'JOKE',
    prompt: 'A SQL query walks into a bar, approaches two tables, and asks...',
    detail: '"Can I JOIN you?"',
  },
  {
    id: 'myth-https',
    category: 'MYTH',
    prompt: 'Myth: "HTTPS means a website is safe to trust."',
    detail: 'TLS only encrypts traffic in transit. Phishing pages and broken APIs happily run over HTTPS.',
  },
  {
    id: 'challenge-b64',
    category: 'CHALLENGE',
    prompt: 'Decode this Base64 clue:',
    detail: 'cHVzaF90b19wcm9kX2ZyaWRheQ==',
    answer: 'push_to_prod_friday',
  },
  {
    id: 'tip-server',
    category: 'TIP',
    prompt: 'Treat every client-side check as UX, never as security.',
    detail: 'Enforce auth, roles, and input limits on the server for every single request.',
  },
  {
    id: 'fact-moth',
    category: 'FACT',
    prompt: 'The first famous computer "bug" was literally a moth.',
    detail: 'In 1947, engineers pulled one from a Harvard Mark II relay and taped it into the logbook.',
  },
  {
    id: 'myth-obscurity',
    category: 'MYTH',
    prompt: 'Myth: "Hiding an API route stops attackers from finding it."',
    detail: 'Security through obscurity breaks as soon as someone inspects client bundles or wordlists.',
  },
  {
    id: 'joke-roadmap',
    category: 'JOKE',
    prompt: 'Why did the team ignore the pentest finding?',
    detail: 'They reclassified the broken auth check as an "undocumented feature."',
  },
  {
    id: 'challenge-sqli',
    category: 'CHALLENGE',
    prompt: 'Spot the flaw in this query:',
    detail: "SELECT * FROM users WHERE id = '${req.query.id}'",
    answer: 'String interpolation allows SQL injection. Use parameterized queries instead.',
  },
  {
    id: 'fact-jwt',
    category: 'FACT',
    prompt: 'Standard JWTs are signed, not encrypted.',
    detail: 'Anyone who sees one can Base64-decode its header and payload in a second.',
  },
  {
    id: 'tip-read-first',
    category: 'TIP',
    prompt: 'Read the app for 10 quiet minutes before firing payloads.',
    detail: 'Mapping roles, cookies, and API flows manually beats blasting noisy scanners.',
  },
  {
    id: 'myth-internal',
    category: 'MYTH',
    prompt: 'Myth: "Internal services do not need strict authentication."',
    detail: 'One SSRF bug or leaked token turns a trusted internal endpoint into an open door.',
  },
  {
    id: 'joke-bobby',
    category: 'JOKE',
    prompt: 'There are 10 types of people in AppSec.',
    detail: "Those who parameterize SQL, and those who meet Robert'); DROP TABLE users;--.",
  },
  {
    id: 'challenge-header',
    category: 'CHALLENGE',
    prompt: 'Which HTTP header stops browsers from MIME-sniffing responses?',
    detail: 'Hint: common hardening header set on static sites and APIs.',
    answer: 'X-Content-Type-Options: nosniff',
  },
  {
    id: 'fact-prompt',
    category: 'FACT',
    prompt: 'Most prompt injections look like ordinary sentences.',
    detail: 'LLMs cannot inherently separate trusted instructions from untrusted retrieved text.',
  },
  {
    id: 'tip-secrets',
    category: 'TIP',
    prompt: 'Rotate a secret the second it hits a public commit.',
    detail: 'Force-pushing over it later is not enough; automated bots scrape tokens in seconds.',
  },
];

const CATEGORY_META: Record<
  CardCategory,
  {
    label: string;
    variant: 'info' | 'warning' | 'success' | 'error' | 'neutral';
    Icon: typeof Sparkles;
  }
> = {
  JOKE: { label: 'JOKE', variant: 'info', Icon: Sparkles },
  MYTH: { label: 'MYTH BUST', variant: 'warning', Icon: AlertTriangle },
  FACT: { label: 'FACT', variant: 'success', Icon: ShieldCheck },
  CHALLENGE: { label: 'CHALLENGE', variant: 'error', Icon: Terminal },
  TIP: { label: 'SECURITY TIP', variant: 'success', Icon: Lightbulb },
};

function buildShuffledIndices(exclude?: number): number[] {
  const arr = DECK.map((_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (exclude !== undefined && arr[0] === exclude && arr.length > 1) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

const GRID_COLS = 40;
const GRID_ROWS = 12;
const GRID_TOTAL = GRID_COLS * GRID_ROWS;

interface ScratchCardProps {
  theme: 'dark' | 'light';
}

/**
 * Horizontal tactile scratch-off foil card displaying a rotating
 * cybersecurity joke, myth, fact, mini-challenge, or tip.
 * Zero extra dependencies; uses CPU cell tracking (no GPU readback!)
 * so scratching stays locked at 60-120fps and sleeps at 0 CPU when idle.
 */
export function ScratchCard({ theme }: ScratchCardProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const cardIndexRef = useRef(0);
  const sizeRef = useRef({ w: 1, h: 1 });
  const cellsRef = useRef<Uint8Array>(new Uint8Array(GRID_TOTAL));
  const clearedCountRef = useRef(0);
  const lastPctRef = useRef(0);

  const [order, setOrder] = useState<number[]>(() => buildShuffledIndices());
  const [cursor, setCursor] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [started, setStarted] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [progress, setProgress] = useState(0);

  const entry = DECK[order[cursor] ?? 0];
  const meta = CATEGORY_META[entry.category];
  const CategoryIcon = meta.Icon;

  const paintFoil = useCallback(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const rect = wrap.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    sizeRef.current = { w, h };
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';

    const isDark = theme === 'dark';

    // Brushed metallic security-seal foil gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);
    if (isDark) {
      grad.addColorStop(0, '#101814');
      grad.addColorStop(0.32, '#1b2821');
      grad.addColorStop(0.54, '#24352c');
      grad.addColorStop(0.76, '#14201a');
      grad.addColorStop(1, '#0e1612');
    } else {
      grad.addColorStop(0, '#d7e1db');
      grad.addColorStop(0.32, '#e6ede9');
      grad.addColorStop(0.54, '#cdd9d2');
      grad.addColorStop(0.76, '#dfe7e2');
      grad.addColorStop(1, '#cfdad4');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle diagonal machined hatch lines
    ctx.save();
    ctx.strokeStyle = isDark ? 'rgba(46, 255, 123, 0.065)' : 'rgba(11, 122, 75, 0.075)';
    ctx.lineWidth = 1;
    for (let x = -h; x < w + h; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h, h);
      ctx.stroke();
    }
    ctx.restore();

    // Soft top highlight sheen
    const sheen = ctx.createLinearGradient(0, 0, w, 0);
    sheen.addColorStop(0, 'transparent');
    sheen.addColorStop(0.5, isDark ? 'rgba(46, 255, 123, 0.14)' : 'rgba(255, 255, 255, 0.55)');
    sheen.addColorStop(1, 'transparent');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, w, 2);

    // Crisp corner registration ticks
    const tick = 14;
    const pad = 16;
    ctx.strokeStyle = isDark ? 'rgba(46, 255, 123, 0.55)' : 'rgba(11, 122, 75, 0.55)';
    ctx.lineWidth = 1.5;
    // top-left
    ctx.beginPath();
    ctx.moveTo(pad, pad + tick);
    ctx.lineTo(pad, pad);
    ctx.lineTo(pad + tick, pad);
    // top-right
    ctx.moveTo(w - pad - tick, pad);
    ctx.lineTo(w - pad, pad);
    ctx.lineTo(w - pad, pad + tick);
    // bottom-left
    ctx.moveTo(pad, h - pad - tick);
    ctx.lineTo(pad, h - pad);
    ctx.lineTo(pad + tick, h - pad);
    // bottom-right
    ctx.moveTo(w - pad - tick, h - pad);
    ctx.lineTo(w - pad, h - pad);
    ctx.lineTo(w - pad, h - pad - tick);
    ctx.stroke();

    // Faint metadata stamps along corners
    ctx.font = '500 10px "JetBrains Mono", monospace';
    ctx.fillStyle = isDark ? 'rgba(190, 224, 203, 0.48)' : 'rgba(15, 58, 38, 0.56)';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`PAYLOAD ${String(cardIndexRef.current + 1).padStart(2, '0')}/${DECK.length}`, pad + 20, pad - 2);
    ctx.textAlign = 'right';
    ctx.fillText('SEAL: INTACT', w - pad - 20, pad - 2);

    // Center seal typography
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isDark ? '#2eff7b' : '#0b7a4b';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillText('[  SCRATCH TO DECRYPT  ]', w / 2, h / 2 - 11);

    ctx.fillStyle = isDark ? 'rgba(229, 240, 233, 0.72)' : 'rgba(19, 32, 24, 0.74)';
    ctx.font = '400 13px "Geist", system-ui, sans-serif';
    ctx.fillText('Joke · Myth · Fact · Challenge · Security Tip', w / 2, h / 2 + 14);
  }, [theme]);

  // Repaint foil whenever card resets or theme changes while sealed
  useEffect(() => {
    cardIndexRef.current = cursor;
    if (!revealed) paintFoil();
  }, [cursor, revealed, paintFoil]);

  // Repaint neatly if resized while untouched
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    let lastW = Math.round(wrap.getBoundingClientRect().width);
    const ro = new ResizeObserver((entries) => {
      const nextW = Math.round(entries[0]?.contentRect.width ?? 0);
      if (nextW > 0 && Math.abs(nextW - lastW) > 6 && !revealed && !started) {
        lastW = nextW;
        paintFoil();
      }
    });
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [revealed, started, paintFoil]);

  // Pure CPU coverage tracking (zero getImageData GPU stall during scratching)
  const markCellsAlong = useCallback((x0: number, y0: number, x1: number, y1: number) => {
    const { w, h } = sizeRef.current;
    if (w <= 1 || h <= 1) return;
    const brushR = 24;
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 14));
    const cells = cellsRef.current;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t;
      const cMin = Math.max(0, Math.floor(((px - brushR) / w) * GRID_COLS));
      const cMax = Math.min(GRID_COLS - 1, Math.floor(((px + brushR) / w) * GRID_COLS));
      const rMin = Math.max(0, Math.floor(((py - brushR) / h) * GRID_ROWS));
      const rMax = Math.min(GRID_ROWS - 1, Math.floor(((py + brushR) / h) * GRID_ROWS));
      for (let r = rMin; r <= rMax; r++) {
        for (let c = cMin; c <= cMax; c++) {
          const idx = r * GRID_COLS + c;
          if (!cells[idx]) {
            cells[idx] = 1;
            clearedCountRef.current++;
          }
        }
      }
    }
    const pct = clearedCountRef.current / GRID_TOTAL;
    if (pct - lastPctRef.current >= 0.04 || pct >= 0.42) {
      lastPctRef.current = pct;
      setProgress(pct);
    }
    if (pct >= 0.42) {
      setRevealed(true);
    }
  }, []);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 48;

    const prev = lastPtRef.current;
    ctx.beginPath();
    if (prev) {
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(x, y);
      ctx.stroke();
      markCellsAlong(prev.x, prev.y, x, y);
    } else {
      ctx.arc(x, y, 24, 0, Math.PI * 2);
      ctx.fill();
      markCellsAlong(x, y, x, y);
    }
    lastPtRef.current = { x, y };
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (revealed || e.button !== 0) return;
    drawingRef.current = true;
    lastPtRef.current = null;
    if (!started) setStarted(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if unsupported
    }
    scratchAt(e.clientX, e.clientY);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || revealed) return;
    scratchAt(e.clientX, e.clientY);
  };

  const onPointerEnd = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPtRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
  };

  const handleNext = () => {
    cellsRef.current.fill(0);
    clearedCountRef.current = 0;
    lastPctRef.current = 0;
    setShowAnswer(false);
    setStarted(false);
    setProgress(0);
    setRevealed(false);
    if (cursor + 1 >= order.length) {
      const currentEntryIdx = order[cursor];
      setOrder(buildShuffledIndices(currentEntryIdx));
      setCursor(0);
    } else {
      setCursor((c) => c + 1);
    }
  };

  return (
    <div className="scratch-wrap hero-fade">
      <div className="scratch-header mono">
        <span>FIELD DROP · {String(cursor + 1).padStart(2, '0')} / {DECK.length}</span>
        <div className="scratch-header-actions">
          {!revealed ? (
            <button
              type="button"
              className="scratch-text-btn mono"
              onClick={() => setRevealed(true)}
            >
              <Eye size={12} />
              <span>Reveal</span>
            </button>
          ) : (
            <button
              type="button"
              className="scratch-text-btn is-accent mono"
              onClick={handleNext}
            >
              <RefreshCw size={12} />
              <span>Next Card</span>
            </button>
          )}
        </div>
      </div>

      <div
        ref={wrapRef}
        className={`scratch-card ${revealed ? 'is-revealed' : ''} ${started ? 'is-started' : ''}`}
      >
        {/* Revealed payload underneath */}
        <div className="scratch-payload" aria-live="polite">
          <div className="scratch-payload-top">
            <span className="scratch-cat-chip">
              <CategoryIcon size={13} className="scratch-cat-icon" />
              <Badge variant={meta.variant} label={meta.label} />
            </span>
            <span className="scratch-status mono">
              {revealed ? 'UNLOCKED' : `${Math.round(progress * 100)}%`}
            </span>
          </div>

          <div className="scratch-payload-body">
            <p className="scratch-prompt">{entry.prompt}</p>
            <p className={`scratch-detail ${entry.category === 'CHALLENGE' ? 'mono is-code' : ''}`}>
              {entry.detail}
            </p>
          </div>

          <div className="scratch-payload-foot">
            {entry.answer ? (
              showAnswer ? (
                <span className="scratch-answer mono">Answer: {entry.answer}</span>
              ) : (
                <button
                  type="button"
                  className="scratch-answer-btn mono"
                  onClick={() => setShowAnswer(true)}
                >
                  Show answer
                </button>
              )
            ) : (
              <span className="scratch-foot-note mono">
                {entry.category === 'JOKE' && 'laugh_track.exe optional'}
                {entry.category === 'MYTH' && 'verify assumptions in the lab'}
                {entry.category === 'FACT' && 'true story from security history'}
                {entry.category === 'TIP' && 'save this for your next assessment'}
              </span>
            )}
          </div>
        </div>

        {/* Interactive scratch foil overlay */}
        <canvas
          ref={canvasRef}
          className={`scratch-canvas ${revealed ? 'is-cleared' : ''}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          data-cursor={revealed ? undefined : 'SCRATCH'}
          aria-label="Scratch off foil to reveal a cybersecurity joke, myth, fact, challenge, or tip"
        />
      </div>
    </div>
  );
}