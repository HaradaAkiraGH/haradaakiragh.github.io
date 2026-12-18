import { useCallback, useEffect, useRef, useState } from 'react';
import { StellarMark } from '../ui/StellarMark';

const BASE_FREQ = '404.00 МГЦ';
const GLYPHS = '0123456789#/-?';

function scrambleFreq(step: number): string {
  if (step <= 0) return BASE_FREQ;
  const seed = step * 7 + 3;
  const pick = (offset: number) => GLYPHS[(seed + offset * 5) % GLYPHS.length];
  if (step === 1) return `4${pick(1)}4.${pick(2)}${pick(3)} МГЦ`;
  if (step === 2) return `${pick(0)}0${pick(4)}.${pick(1)}0 МГЦ`;
  return `ERR.0${step % 9} МГЦ`;
}

export function SignalBackdrop() {
  return (
    <div className="signal-atmos" aria-hidden="true">
      <div className="signal-vignette" />
      <div className="signal-grain" />
      <div className="signal-scanlines" />
      <div className="signal-sweep" />
      <div className="signal-bars">
        <span className="signal-bar signal-bar--a" />
        <span className="signal-bar signal-bar--b" />
        <span className="signal-bar signal-bar--c" />
      </div>
      <div className="signal-reticle signal-reticle--tl" />
      <div className="signal-reticle signal-reticle--tr" />
      <div className="signal-reticle signal-reticle--bl" />
      <div className="signal-reticle signal-reticle--br" />
    </div>
  );
}

interface SignalLostProps {
  moving: boolean;
}

export function SignalLost({ moving }: SignalLostProps) {
  const [freq, setFreq] = useState(BASE_FREQ);
  const [burstKey, setBurstKey] = useState(0);
  const [bursting, setBursting] = useState(false);
  const burstTimer = useRef<number | null>(null);
  const scrambleTimers = useRef<number[]>([]);

  const clearScrambles = useCallback(() => {
    for (const id of scrambleTimers.current) window.clearTimeout(id);
    scrambleTimers.current = [];
  }, []);

  const runScramble = useCallback(() => {
    clearScrambles();
    const frames = [1, 2, 3, 1, 0];
    frames.forEach((step, idx) => {
      const id = window.setTimeout(() => {
        setFreq(scrambleFreq(step));
      }, idx * 75);
      scrambleTimers.current.push(id);
    });
  }, [clearScrambles]);

  const triggerBurst = useCallback(() => {
    if (!moving) return;
    setBurstKey((k) => k + 1);
    setBursting(true);
    runScramble();
    if (burstTimer.current !== null) window.clearTimeout(burstTimer.current);
    burstTimer.current = window.setTimeout(() => {
      setBursting(false);
      burstTimer.current = null;
    }, 520);
  }, [moving, runScramble]);

  useEffect(() => {
    if (!moving) {
      clearScrambles();
      if (burstTimer.current !== null) {
        window.clearTimeout(burstTimer.current);
        burstTimer.current = null;
      }
      return;
    }

    const interval = window.setInterval(() => {
      if (document.hidden) return;
      runScramble();
    }, 4600);

    return () => {
      window.clearInterval(interval);
      clearScrambles();
      if (burstTimer.current !== null) {
        window.clearTimeout(burstTimer.current);
        burstTimer.current = null;
      }
    };
  }, [moving, clearScrambles, runScramble]);

  const displayedFreq = moving ? freq : BASE_FREQ;

  return (
    <>
      <div className="signal-logo-wrap" onPointerEnter={triggerBurst} onClick={triggerBurst}>
        <div className="signal-logo-halo" aria-hidden="true" />
        <div
          key={bursting ? `logo-b-${burstKey}` : 'logo-idle'}
          className={bursting ? 'signal-logo-shell is-bursting' : 'signal-logo-shell'}
        >
          <div className="signal-logo-core">
            <StellarMark size={78} orbit />
          </div>
          <div className="signal-logo-echo signal-logo-echo--warm" aria-hidden="true">
            <StellarMark size={78} orbit />
          </div>
          <div className="signal-logo-echo signal-logo-echo--cold" aria-hidden="true">
            <StellarMark size={78} orbit />
          </div>
        </div>
      </div>

      <p className="signal-kicker">
        <span className="signal-dot" aria-hidden="true" />
        <span>СИГНАЛ ПОТЕРЯН</span>
        <span className="signal-sep" aria-hidden="true">·</span>
        <span className="signal-freq">{displayedFreq}</span>
      </p>

      <h1
        key={bursting ? `code-b-${burstKey}` : 'code-idle'}
        className={bursting ? 'signal-code is-bursting' : 'signal-code'}
        onPointerEnter={triggerBurst}
        onClick={triggerBurst}
      >
        <span className="signal-code-base">404</span>
        <span className="signal-code-layer signal-code-layer--warm" aria-hidden="true">404</span>
        <span className="signal-code-layer signal-code-layer--cold" aria-hidden="true">404</span>
        <span className="signal-code-layer signal-code-layer--tear" aria-hidden="true">404</span>
      </h1>

      <div className="signal-rule" aria-hidden="true">
        <span className="signal-rule-node" />
      </div>
    </>
  );
}
