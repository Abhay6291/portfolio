import { useRef } from 'react';
import { Compass, FileText, FlaskConical, Layers, Mail, Shield } from 'lucide-react';

interface MacDockProps {
  activeSection: string;
  onNavigate: (id: string) => void;
}

const DOCK_ITEMS = [
  { id: 'top', label: 'Home', Icon: Compass },
  { id: 'work', label: 'Projects', Icon: Layers },
  { id: 'research', label: 'Research', Icon: FlaskConical },
  { id: 'blog', label: 'Write-ups', Icon: FileText },
  { id: 'about', label: 'Arsenal', Icon: Shield },
  { id: 'contact', label: 'Connect', Icon: Mail },
];

export function MacDock({ activeSection, onNavigate }: MacDockProps) {
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Direct DOM transforms keep dock magnification silky with zero React re-renders
  const handleMove = (clientX: number, pointerType: string) => {
    if (pointerType !== 'mouse') return;
    if (!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) return;
    const maxDist = 135;
    itemRefs.current.forEach((el) => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const dist = Math.abs(clientX - center);
      const proximity = dist > maxDist ? 0 : 1 - dist / maxDist;
      const scale = 1 + Math.pow(proximity, 1.5) * 0.5;
      el.style.transform = `translate3d(0, ${-(scale - 1) * 14}px, 0) scale(${scale})`;
    });
  };

  const handleLeave = () => {
    itemRefs.current.forEach((el) => {
      if (!el) return;
      el.style.transform = 'translate3d(0, 0, 0) scale(1)';
    });
  };

  return (
    <div className="mac-dock-wrap" aria-label="Quick section dock">
      <div
        className="mac-dock"
        onPointerMove={(e) => handleMove(e.clientX, e.pointerType)}
        onPointerLeave={handleLeave}
      >
        {DOCK_ITEMS.map((item, idx) => {
          const isActive = activeSection === item.id;
          const Icon = item.Icon;
          return (
            <button
              key={item.id}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              type="button"
              className={`dock-item ${isActive ? 'is-active' : ''}`}
              onClick={() => onNavigate(item.id)}
              aria-label={item.label}
              data-cursor={item.label.toUpperCase()}
              style={{ transform: 'translate3d(0, 0, 0) scale(1)' }}
            >
              <span className="dock-tooltip mono">{item.label}</span>
              <span className="dock-icon">
                <Icon size={17} strokeWidth={1.9} />
              </span>
              {isActive && <span className="dock-dot" aria-hidden="true" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
