import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { PROFILE } from '../data/portfolio';

interface PreloaderProps {
  onComplete: () => void;
}

/**
 * Security boot-sequence preloader combining Details.so editorial curtain
 * wipe with crisp offensive-security terminal status telemetry.
 */
export function Preloader({ onComplete }: PreloaderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const [lineIdx, setLineIdx] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      onCompleteRef.current();
      return;
    }

    let lastStep = 0;
    let lastCount = -1;
    const counter = { value: 0 };
    const tl = gsap.timeline({
      onComplete: () => onCompleteRef.current(),
    });

    tl.to(counter, {
      value: 100,
      duration: 1.05,
      ease: 'power3.inOut',
      onUpdate: () => {
        const v = Math.round(counter.value);
        if (v !== lastCount && counterRef.current) {
          lastCount = v;
          counterRef.current.textContent = `${String(v).padStart(3, '0')}%`;
        }
        const step = Math.min(
          PROFILE.terminalBootLines.length - 1,
          Math.floor((v / 100) * PROFILE.terminalBootLines.length)
        );
        if (step !== lastStep) {
          lastStep = step;
          setLineIdx(step);
        }
      },
    })
      .to(
        progressBarRef.current,
        { scaleX: 1, duration: 1.05, ease: 'power3.inOut' },
        0
      )
      .to(
        wordRef.current,
        { yPercent: -110, opacity: 0, duration: 0.38, ease: 'power3.in' },
        '+=0.04'
      )
      .to(
        containerRef.current,
        { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.68, ease: 'expo.inOut' },
        '-=0.14'
      );

    return () => {
      tl.kill();
    };
  }, []);

  return (
    <div ref={containerRef} className="preloader" aria-hidden="true">
      <div className="preloader-top mono">
        <span>{PROFILE.handle}:~/portfolio$ ./boot.sh</span>
        <span>{PROFILE.location.toUpperCase()}</span>
      </div>

      <div className="preloader-center">
        <div className="preloader-mask">
          <div ref={wordRef} className="preloader-brand">
            <span>{PROFILE.firstName}</span>
            <span className="serif-italic"> {PROFILE.lastName}</span>
          </div>
        </div>
        <div className="preloader-logs mono">
          {PROFILE.terminalBootLines.slice(0, lineIdx + 1).map((line) => (
            <div key={line} className="preloader-log-line">
              {line}
            </div>
          ))}
        </div>
      </div>

      <div className="preloader-bottom">
        <div className="preloader-meta">
          <span className="mono">
            {PROFILE.headline.toUpperCase()}
          </span>
          <span ref={counterRef} className="preloader-counter mono">
            000%
          </span>
        </div>
        <div className="preloader-track">
          <div ref={progressBarRef} className="preloader-bar" />
        </div>
      </div>
    </div>
  );
}
