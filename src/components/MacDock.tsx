import { useRef, useState } from 'react';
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
  const dockRef = useRef<HTMLDivElement>(null);
  const [mouseX, setMouseX] = useState<number | null>(null);

  const getScale = (index: number) => {
    if (mouseX === null || !dockRef.current) return 1;
    const items = dockRef.current.querySelectorAll('.dock-item');
    const el = items[index] as HTMLElement | undefined;
    if (!el) return 1;
    const rect = el.getBoundingClientRect();
    const center = rect.left + rect.width / 2;
    const dist = Math.abs(mouseX - center);
    const maxDist = 135;
    if (dist > maxDist) return 1;
    const proximity = 1 - dist / maxDist;
    return 1 + Math.pow(proximity, 1.5) * 0.55;
  };

  return (
    <div className="mac-dock-wrap" aria-label="Quick section dock">
      <div
        ref={dockRef}
        className="mac-dock"
        onMouseMove={(e) => setMouseX(e.clientX)}
        onMouseLeave={() => setMouseX(null)}
      >
        {DOCK_ITEMS.map((item, idx) => {
          const scale = getScale(idx);
          const isActive = activeSection === item.id;
          const Icon = item.Icon;
          return (
            <button
              key={item.id}
              type="button"
              className={`dock-item ${isActive ? 'is-active' : ''}`}
              onClick={() => onNavigate(item.id)}
              aria-label={item.label}
              data-cursor={item.label.toUpperCase()}
              style={{
                transform: `translateY(${-(scale - 1) * 14}px) scale(${scale})`,
              }}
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
