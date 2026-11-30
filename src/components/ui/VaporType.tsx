import React, { useEffect, useRef, useState, useMemo } from 'react';

export interface VaporTypeProps {
  /** Text or array of words/phrases to condense from vapor */
  text?: string | string[];
  /** Secondary highlight line or word (e.g., gradient second line) */
  secondaryText?: string;
  /** Run only once on entrance / refresh and stay solid (default: true) */
  once?: boolean;
  /** Custom class names */
  className?: string;
  /** Duration in ms for vapor to condense into sharp letters */
  condenseDuration?: number;
  /** Duration in ms to hold the sharp text */
  holdDuration?: number;
  /** Duration in ms for text to evaporate and drift away */
  driftDuration?: number;
  /** Pause in ms between cycles */
  pauseDuration?: number;
  /** Max blur filter radius during vaporous state */
  blurMax?: number;
  /** Stagger delay between consecutive characters in ms */
  staggerMs?: number;
  /** Enable mouse cursor mist interaction */
  interactive?: boolean;
  /** Vapor particle accent colors */
  vaporColors?: string[];
}

export const VaporType: React.FC<VaporTypeProps> = ({
  text = 'ALBAKHSH',
  secondaryText = 'KHAN',
  once = true,
  className = '',
  condenseDuration = 1200,
  holdDuration = 3200,
  driftDuration = 1400,
  pauseDuration = 600,
  blurMax = 22,
  staggerMs = 45,
  interactive = true,
  vaporColors = ['#00f0ff', '#ccff00', '#f4f1ea', 'rgba(255,255,255,0.7)'],
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Animation states: 'condensing' -> 'solid' -> 'drifting' -> 'hidden'
  const [phase, setPhase] = useState<'condensing' | 'solid' | 'drifting' | 'hidden'>('condensing');
  const [cycleCount, setCycleCount] = useState(0);

  const primaryChars = useMemo(() => (typeof text === 'string' ? text : text[0] || '').split(''), [text]);
  const secondaryChars = useMemo(() => (secondaryText ? secondaryText.split('') : []), [secondaryText]);

  // Phase state machine loop
  useEffect(() => {
    let timeoutId: number;

    if (phase === 'condensing') {
      timeoutId = window.setTimeout(() => {
        setPhase('solid');
      }, condenseDuration + primaryChars.length * staggerMs);
    } else if (phase === 'solid') {
      if (!once) {
        timeoutId = window.setTimeout(() => {
          setPhase('drifting');
        }, holdDuration);
      }
    } else if (phase === 'drifting') {
      timeoutId = window.setTimeout(() => {
        setPhase('hidden');
      }, driftDuration + primaryChars.length * staggerMs * 0.5);
    } else if (phase === 'hidden') {
      timeoutId = window.setTimeout(() => {
        setCycleCount(c => c + 1);
        setPhase('condensing');
      }, pauseDuration);
    }

    return () => clearTimeout(timeoutId);
  }, [phase, once, condenseDuration, holdDuration, driftDuration, pauseDuration, primaryChars.length, staggerMs]);

  // Canvas particle vapor mist simulation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener('resize', handleResize);

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      alpha: number;
      color: string;
      life: number;
      maxLife: number;
    }

    const particles: Particle[] = [];

    const spawnVapor = (x: number, y: number, count = 2, upwardForce = 0.5) => {
      for (let i = 0; i < count; i++) {
        const color = vaporColors[Math.floor(Math.random() * vaporColors.length)];
        const maxLife = 50 + Math.random() * 40;
        particles.push({
          x: x + (Math.random() - 0.5) * 40,
          y: y + (Math.random() - 0.5) * 20,
          vx: (Math.random() - 0.5) * 0.8,
          vy: -Math.random() * upwardForce - 0.2,
          radius: 12 + Math.random() * 18,
          alpha: 0.18 + Math.random() * 0.15,
          color,
          life: maxLife,
          maxLife,
        });
      }
    };

    // Emit vapor particles depending on the animation phase
    let lastSpawn = 0;
    const render = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      // Periodically spawn mist near text bounds
      if (time - lastSpawn > (phase === 'drifting' ? 40 : phase === 'condensing' ? 70 : 180)) {
        lastSpawn = time;
        const cx = width / 2;
        const cy = height / 2;
        const spawnCount = phase === 'drifting' ? 6 : phase === 'condensing' ? 4 : 1;
        const upward = phase === 'drifting' ? 1.6 : 0.4;
        spawnVapor(cx + (Math.random() - 0.5) * (width * 0.6), cy + (Math.random() - 0.5) * 40, spawnCount, upward);
      }

      // Update and draw particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.radius += 0.22;
        p.life--;

        const progress = p.life / p.maxLife;
        const currentAlpha = p.alpha * Math.sin(progress * Math.PI);

        if (p.life <= 0 || currentAlpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
        grad.addColorStop(0, p.color);
        grad.addColorStop(1, 'transparent');

        ctx.save();
        ctx.globalAlpha = Math.max(0, currentAlpha);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    // Interactive mouse swirl
    const handleMouseMove = (e: MouseEvent) => {
      if (!interactive || !canvas) return;
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      if (mx >= 0 && mx <= rect.width && my >= 0 && my <= rect.height) {
        spawnVapor(mx, my, 3, 0.8);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [phase, vaporColors, interactive]);

  // Compute character style depending on phase
  const getCharStyle = (index: number, totalChars: number) => {
    const delay = `${index * staggerMs}ms`;

    if (phase === 'condensing') {
      return {
        transition: `all ${condenseDuration}ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}`,
        filter: 'blur(0px)',
        opacity: 1,
        transform: 'translateY(0) scale(1) rotate(0deg)',
      };
    } else if (phase === 'solid') {
      return {
        transition: 'all 500ms ease',
        filter: 'blur(0px)',
        opacity: 1,
        transform: 'translateY(0) scale(1)',
      };
    } else if (phase === 'drifting') {
      const exitDelay = `${(totalChars - index) * (staggerMs * 0.5)}ms`;
      return {
        transition: `all ${driftDuration}ms cubic-bezier(0.4, 0, 1, 1) ${exitDelay}`,
        filter: `blur(${blurMax}px)`,
        opacity: 0,
        transform: 'translateY(-24px) scale(1.12) skewX(-4deg)',
      };
    } else {
      // hidden / pre-condense state
      return {
        transition: 'none',
        filter: `blur(${blurMax}px)`,
        opacity: 0,
        transform: 'translateY(16px) scale(1.18) rotate(1deg)',
      };
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative inline-flex flex-col items-center justify-center select-none ${className}`}
      style={{ minHeight: '1.2em' }}
    >
      {/* Background Vapor Particle Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-0"
        style={{ mixBlendMode: 'screen', filter: 'blur(1px)' }}
      />

      {/* Main Text Line */}
      <div className="relative z-10 flex justify-center tracking-tight leading-none">
        {primaryChars.map((char, i) => (
          <span
            key={`prim-${cycleCount}-${i}`}
            className="inline-block transition-transform will-change-transform"
            style={{
              ...getCharStyle(i, primaryChars.length),
              display: char === ' ' ? 'inline' : 'inline-block',
              minWidth: char === ' ' ? '0.3em' : 'auto',
            }}
          >
            {char}
          </span>
        ))}
      </div>

      {/* Secondary Highlight Line (Gradient) */}
      {secondaryChars.length > 0 && (
        <div className="relative z-10 flex justify-center tracking-tight leading-none mt-1">
          <em className="not-italic flex bg-gradient-to-r from-[#00f0ff] to-[#ccff00] bg-clip-text text-transparent">
            {secondaryChars.map((char, i) => (
              <span
                key={`sec-${cycleCount}-${i}`}
                className="inline-block transition-transform will-change-transform"
                style={{
                  ...getCharStyle(primaryChars.length + i, primaryChars.length + secondaryChars.length),
                  display: char === ' ' ? 'inline' : 'inline-block',
                  minWidth: char === ' ' ? '0.3em' : 'auto',
                }}
              >
                {char}
              </span>
            ))}
          </em>
        </div>
      )}
    </div>
  );
};

export default VaporType;
