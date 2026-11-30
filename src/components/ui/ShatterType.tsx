import React, { useEffect, useRef, useState, useCallback } from 'react';

export interface ShatterTypeProps {
  /** Text to render and shatter into glass shards */
  text?: string;
  /** Secondary subtitle text (optional) */
  secondaryText?: string;
  /** Explicit font size in pixels (optional, scales responsively by default) */
  fontSize?: number;
  /** Font family string */
  fontFamily?: string;
  /** Text fill color (default: '#ffffff') */
  color?: string;
  /** Blast radius in px where shards are pushed away from pointer */
  blastRadius?: number;
  /** Radius in px where crack seams begin to appear */
  crackRadius?: number;
  /** Micro-shift force in crack zone */
  crackForce?: number;
  /** Maximum push distance from pointer in px */
  maxPush?: number;
  /** Initial explosive burst velocity on click */
  shatterForce?: number;
  /** Automatically reassemble after ms (0 to disable) */
  autoReassembleDelay?: number;
  /** Custom CSS classes */
  className?: string;
  /** Callback fired when shattered */
  onShatter?: () => void;
  /** Callback fired when reassembled */
  onReassemble?: () => void;
}

type FacetType = 'white' | 'grey' | 'purple';

interface Shard {
  p1: { x: number; y: number };
  p2: { x: number; y: number };
  p3: { x: number; y: number };
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  rot: number;
  scale: number;
  opacity: number;
  targetX: number;
  targetY: number;
  targetRot: number;
  startX: number;
  startY: number;
  startRot: number;
  startScale: number;
  assembleDelay: number;
  assembleDuration: number;
  vx: number;
  vy: number;
  vRot: number;
  facetType: FacetType;
  facetColor: string;
  sheenAlpha: number;
  pushMultiplier: number;
  spinFactor: number;
  jitterX: number;
  jitterY: number;
  isCracked: boolean;
  crackIntensity: number;
}

const PURPLE_PALETTE = ['#7c3aed', '#6366f1', '#8b5cf6', '#9333ea', '#4f46e5', '#a855f7'];
const GREY_PALETTE = ['#94a3b8', '#64748b', '#cbd5e1', '#475569', '#71717a'];

export const ShatterType: React.FC<ShatterTypeProps> = ({
  text = 'ALBAKHSH',
  secondaryText,
  fontSize: propFontSize,
  fontFamily = "'Inter Tight', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  color = '#FFFFFF',
  blastRadius = 185,
  crackRadius = 290,
  maxPush = 145,
  shatterForce = 28,
  autoReassembleDelay = 3200,
  className = '',
  onShatter,
  onReassemble,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [state, setState] = useState<'assembling' | 'assembled' | 'shattered'>('assembling');
  const [hintVisible, setHintVisible] = useState(false);

  const shardsRef = useRef<Shard[]>([]);
  const stateRef = useRef<'assembling' | 'assembled' | 'shattered'>('assembling');
  const assembleStartTimeRef = useRef(performance.now());
  const mouseRef = useRef({ x: -9999, y: -9999, isOver: false });
  const animIdRef = useRef<number | null>(null);
  const reassembleTimerRef = useRef<any>(null);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const prepareTextCanvas = useCallback((w: number, h: number, dpr: number) => {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.scale(dpr, dpr);
    const resolvedFontSize = propFontSize || Math.round(h * 0.84);
    ctx.font = `900 ${resolvedFontSize}px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 4;

    ctx.fillStyle = color;
    ctx.fillText(text, w / 2, h / 2);

    textCanvasRef.current = canvas;
    return canvas;
  }, [fontFamily, color, text, propFontSize]);

  const generateShards = useCallback((w: number, h: number, dpr: number, textCanvas: HTMLCanvasElement) => {
    const tCtx = textCanvas.getContext('2d');
    if (!tCtx) return;

    const rawW = Math.round(w * dpr);
    const rawH = Math.round(h * dpr);
    const imgData = tCtx.getImageData(0, 0, rawW, rawH).data;

    const hasTextPixel = (x: number, y: number): boolean => {
      const px = Math.floor(x * dpr);
      const py = Math.floor(y * dpr);
      if (px < 0 || px >= rawW || py < 0 || py >= rawH) return false;
      const idx = (py * rawW + px) * 4 + 3;
      return imgData[idx] > 35; // Strict alpha threshold
    };

    const step = Math.max(18, Math.min(26, w / 40));
    const cols = Math.ceil(w / step);
    const rows = Math.ceil(h / step);

    const points: { x: number; y: number }[][] = [];
    for (let r = 0; r <= rows; r++) {
      points[r] = [];
      for (let c = 0; c <= cols; c++) {
        const jitterX = (c === 0 || c === cols) ? 0 : (Math.random() - 0.5) * step * 0.72;
        const jitterY = (r === 0 || r === rows) ? 0 : (Math.random() - 0.5) * step * 0.72;
        points[r][c] = {
          x: c * step + jitterX,
          y: r * step + jitterY,
        };
      }
    }

    const shards: Shard[] = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const pTL = points[r][c];
        const pTR = points[r][c + 1];
        const pBL = points[r + 1][c];
        const pBR = points[r + 1][c + 1];

        const alternate = (r + c) % 2 === 0;
        const tri1 = alternate ? [pTL, pTR, pBL] : [pTL, pTR, pBR];
        const tri2 = alternate ? [pTR, pBR, pBL] : [pTL, pBR, pBL];

        [tri1, tri2].forEach((tri) => {
          const cx = (tri[0].x + tri[1].x + tri[2].x) / 3;
          const cy = (tri[0].y + tri[1].y + tri[2].y) / 3;

          const cHas = hasTextPixel(cx, cy);
          const p1Has = hasTextPixel(tri[0].x, tri[0].y);
          const p2Has = hasTextPixel(tri[1].x, tri[1].y);
          const p3Has = hasTextPixel(tri[2].x, tri[2].y);

          // Discard any triangle without solid text (removes background black boxes)
          const hitsCount = (cHas ? 2 : 0) + (p1Has ? 1 : 0) + (p2Has ? 1 : 0) + (p3Has ? 1 : 0);
          if (hitsCount < 2) return;

          const rand = Math.random();
          let facetType: FacetType = 'white';
          let facetColor = '#ffffff';

          if (rand < 0.16) {
            facetType = 'purple';
            facetColor = PURPLE_PALETTE[Math.floor(Math.random() * PURPLE_PALETTE.length)];
          } else if (rand < 0.32) {
            facetType = 'grey';
            facetColor = GREY_PALETTE[Math.floor(Math.random() * GREY_PALETTE.length)];
          }

          shards.push({
            p1: { x: tri[0].x, y: tri[0].y },
            p2: { x: tri[1].x, y: tri[1].y },
            p3: { x: tri[2].x, y: tri[2].y },
            homeX: cx,
            homeY: cy,
            x: cx,
            y: cy,
            rot: 0,
            scale: 1,
            opacity: 1,
            targetX: cx,
            targetY: cy,
            targetRot: 0,
            startX: cx,
            startY: cy,
            startRot: 0,
            startScale: 1,
            assembleDelay: 0,
            assembleDuration: 1.2,
            vx: 0,
            vy: 0,
            vRot: 0,
            facetType,
            facetColor,
            sheenAlpha: 0.04 + Math.random() * 0.12,
            pushMultiplier: 0.85 + Math.random() * 0.45,
            spinFactor: (Math.random() - 0.5) * 1.8,
            jitterX: (Math.random() - 0.5) * 18,
            jitterY: (Math.random() - 0.5) * 18,
            isCracked: false,
            crackIntensity: 0,
          });
        });
      }
    }

    shardsRef.current = shards;
  }, []);

  const triggerAssembleEntrance = useCallback(() => {
    setState('assembling');
    stateRef.current = 'assembling';
    assembleStartTimeRef.current = performance.now();

    const canvas = canvasRef.current;
    const w = canvas ? canvas.getBoundingClientRect().width : 800;

    shardsRef.current.forEach((s) => {
      const angle = Math.random() * Math.PI * 2;
      const dist = 140 + Math.random() * (w * 0.62);

      s.startX = s.homeX + Math.cos(angle) * dist;
      s.startY = s.homeY + Math.sin(angle) * (dist * 0.85);
      s.startRot = (Math.random() - 0.5) * Math.PI * 2.4;
      s.startScale = 0.3 + Math.random() * 0.45;

      s.x = s.startX;
      s.y = s.startY;
      s.rot = s.startRot;
      s.scale = s.startScale;
      s.opacity = 0;

      s.assembleDelay = Math.random() * 0.48;
      s.assembleDuration = 1.05 + Math.random() * 0.4;
      s.isCracked = true;
      s.crackIntensity = 0.9;
    });
  }, []);

  const shatter = useCallback((clickX?: number, clickY?: number) => {
    setState('shattered');
    stateRef.current = 'shattered';

    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();

    const originX = clickX !== undefined ? clickX : rect.width / 2;
    const originY = clickY !== undefined ? clickY : rect.height / 2;

    shardsRef.current.forEach((shard) => {
      const dx = shard.homeX - originX;
      const dy = shard.homeY - originY;
      const dist = Math.max(14, Math.hypot(dx, dy));

      const forceRatio = Math.max(0.25, 1 - dist / (rect.width * 0.9));
      const burst = (1.2 + Math.random() * 1.5) * shatterForce * forceRatio;
      const angle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.45;

      shard.vx = Math.cos(angle) * burst;
      shard.vy = Math.sin(angle) * burst - (7 + Math.random() * 9);
      shard.vRot = (Math.random() - 0.5) * 0.65;
    });

    if (onShatter) onShatter();

    if (autoReassembleDelay > 0) {
      clearTimeout(reassembleTimerRef.current);
      reassembleTimerRef.current = setTimeout(() => {
        reassemble();
      }, autoReassembleDelay);
    }
  }, [shatterForce, autoReassembleDelay, onShatter]);

  const reassemble = useCallback(() => {
    clearTimeout(reassembleTimerRef.current);
    triggerAssembleEntrance();
    if (onReassemble) onReassemble();
  }, [triggerAssembleEntrance, onReassemble]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;

    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    const tCanvas = prepareTextCanvas(w, h, dpr);
    if (tCanvas) {
      generateShards(w, h, dpr, tCanvas);
    }

    triggerAssembleEntrance();

    let lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.045, (now - lastTime) / 1000);
      lastTime = now;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const isAssembling = stateRef.current === 'assembling';
      const isShattered = stateRef.current === 'shattered';
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      const isMouseOver = mouseRef.current.isOver;

      if (isAssembling) {
        const elapsed = (now - assembleStartTimeRef.current) / 1000;
        let allSettled = true;

        for (let i = 0; i < shardsRef.current.length; i++) {
          const s = shardsRef.current[i];

          if (elapsed < s.assembleDelay) {
            s.opacity = 0;
            allSettled = false;
            continue;
          }

          const t = Math.min(1, (elapsed - s.assembleDelay) / s.assembleDuration);
          if (t < 1) allSettled = false;

          const ease = 1 - Math.pow(1 - t, 3.2);
          const overshoot = Math.sin(t * Math.PI) * 0.05 * (1 - t);

          s.x = s.startX + (s.homeX - s.startX) * (ease + overshoot);
          s.y = s.startY + (s.homeY - s.startY) * (ease + overshoot);
          s.rot = s.startRot * (1 - ease);
          s.scale = s.startScale + (1 - s.startScale) * ease;
          s.opacity = Math.min(1, t * 1.8);
          s.crackIntensity = (1 - ease) * 0.9;
          s.isCracked = t < 0.94;
        }

        if (allSettled || elapsed > 1.95) {
          setState('assembled');
          stateRef.current = 'assembled';
          shardsRef.current.forEach((s) => {
            s.x = s.homeX;
            s.y = s.homeY;
            s.rot = 0;
            s.scale = 1;
            s.opacity = 1;
            s.isCracked = false;
            s.crackIntensity = 0;
          });
        }
      } else {
        for (let i = 0; i < shardsRef.current.length; i++) {
          const s = shardsRef.current[i];

          if (isShattered) {
            s.vy += 850 * dt;
            s.vx *= Math.pow(0.965, dt * 60);
            s.vy *= Math.pow(0.985, dt * 60);
            s.vRot *= Math.pow(0.97, dt * 60);

            s.x += s.vx * dt * 42;
            s.y += s.vy * dt * 42;
            s.rot += s.vRot * dt * 50;

            s.opacity = Math.max(0, s.opacity - 0.22 * dt);
            s.crackIntensity = 1;
          } else {
            s.opacity += (1 - s.opacity) * 0.16;

            if (isMouseOver) {
              const dist = Math.hypot(s.homeX - mx, s.homeY - my);

              if (dist < blastRadius) {
                const t = 1 - dist / blastRadius;
                const push = Math.pow(t, 1.45) * maxPush * s.pushMultiplier;
                const angle = Math.atan2(s.homeY - my, s.homeX - mx);

                s.targetX = s.homeX + Math.cos(angle) * push + s.jitterX * t;
                s.targetY = s.homeY + Math.sin(angle) * push + s.jitterY * t;
                s.targetRot = (Math.cos(angle) * 0.7 + s.spinFactor) * t * 2.2;
                s.isCracked = true;
                s.crackIntensity = t;
              } else if (dist < crackRadius) {
                const t = 1 - (dist - blastRadius) / (crackRadius - blastRadius);
                const microShift = t * 4.5;
                const angle = Math.atan2(s.homeY - my, s.homeX - mx);

                s.targetX = s.homeX + Math.cos(angle) * microShift;
                s.targetY = s.homeY + Math.sin(angle) * microShift;
                s.targetRot = s.spinFactor * t * 0.18;
                s.isCracked = true;
                s.crackIntensity = t * 0.65;
              } else {
                s.targetX = s.homeX;
                s.targetY = s.homeY;
                s.targetRot = 0;
                s.isCracked = false;
                s.crackIntensity = 0;
              }
            } else {
              s.targetX = s.homeX;
              s.targetY = s.homeY;
              s.targetRot = 0;
              s.isCracked = false;
              s.crackIntensity = 0;
            }

            s.x += (s.targetX - s.x) * 0.14;
            s.y += (s.targetY - s.y) * 0.14;
            s.rot += (s.targetRot - s.rot) * 0.14;
          }
        }
      }

      // Draw shards
      for (let i = 0; i < shardsRef.current.length; i++) {
        const s = shardsRef.current[i];

        if (s.opacity > 0.01 && textCanvasRef.current) {
          ctx.save();
          ctx.translate(s.x, s.y);
          ctx.rotate(s.rot);
          if (s.scale !== 1) {
            ctx.scale(s.scale, s.scale);
          }

          const p1x = s.p1.x - s.homeX;
          const p1y = s.p1.y - s.homeY;
          const p2x = s.p2.x - s.homeX;
          const p2y = s.p2.y - s.homeY;
          const p3x = s.p3.x - s.homeX;
          const p3y = s.p3.y - s.homeY;

          ctx.beginPath();
          ctx.moveTo(p1x, p1y);
          ctx.lineTo(p2x, p2y);
          ctx.lineTo(p3x, p3y);
          ctx.closePath();

          ctx.save();
          ctx.clip();
          ctx.globalAlpha = s.opacity;

          ctx.drawImage(
            textCanvasRef.current,
            0,
            0,
            Math.round(w * dpr),
            Math.round(h * dpr),
            -s.homeX,
            -s.homeY,
            w,
            h
          );

          // Restrict all fills & cracks strictly to letter pixels (eliminates background boxes)
          ctx.globalCompositeOperation = 'source-atop';

          const displacement = Math.hypot(s.x - s.homeX, s.y - s.homeY);
          const facetAlpha = Math.min(0.95, displacement / 24);

          if (s.facetType === 'purple' && facetAlpha > 0.05) {
            ctx.fillStyle = s.facetColor;
            ctx.globalAlpha = s.opacity * facetAlpha;
            ctx.fill();
          } else if (s.facetType === 'grey' && facetAlpha > 0.05) {
            ctx.fillStyle = s.facetColor;
            ctx.globalAlpha = s.opacity * facetAlpha * 0.85;
            ctx.fill();
          }

          if (s.isCracked && s.crackIntensity > 0.08) {
            ctx.lineWidth = 1.2;
            ctx.strokeStyle = `rgba(10, 10, 15, ${Math.min(0.92, s.crackIntensity * 1.1)})`;
            ctx.stroke();
          }

          ctx.restore();

          if (displacement > 10) {
            ctx.lineWidth = 0.75;
            ctx.strokeStyle = s.facetType === 'purple'
              ? 'rgba(196, 181, 253, 0.75)'
              : 'rgba(255, 255, 255, 0.45)';
            ctx.stroke();
          }

          ctx.restore();
        }
      }

      ctx.restore();
      animIdRef.current = requestAnimationFrame(tick);
    };

    animIdRef.current = requestAnimationFrame(tick);

    return () => {
      if (animIdRef.current) cancelAnimationFrame(animIdRef.current);
    };
  }, [blastRadius, crackRadius, maxPush, prepareTextCanvas, generateShards, triggerAssembleEntrance]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (state === 'assembling') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    mouseRef.current.x = e.clientX - rect.left;
    mouseRef.current.y = e.clientY - rect.top;
    mouseRef.current.isOver = true;
    setHintVisible(true);
  };

  const handlePointerLeave = () => {
    mouseRef.current.isOver = false;
    mouseRef.current.x = -9999;
    mouseRef.current.y = -9999;
    setHintVisible(false);
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    if (stateRef.current === 'shattered') {
      reassemble();
    } else if (stateRef.current === 'assembled') {
      shatter(clickX, clickY);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative inline-flex flex-col items-center select-none ${className}`}
      style={{ userSelect: 'none' }}
    >
      <div className="relative cursor-pointer group">
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onClick={handleClick}
          className="block w-[340px] sm:w-[560px] md:w-[780px] lg:w-[980px] h-[105px] sm:h-[145px] md:h-[175px] lg:h-[200px] touch-none"
          title="Hover to crack, click to shatter"
        />

        <div
          className={`absolute -bottom-3 left-1/2 -translate-x-1/2 pointer-events-none transition-all duration-300 font-mono text-[10px] tracking-widest uppercase px-3 py-1 rounded-full border backdrop-blur-md ${state === 'assembling'
              ? 'opacity-90 bg-[#7c3aed]/15 border-[#7c3aed]/40 text-[#c4b5fd]'
              : state === 'shattered'
                ? 'opacity-100 bg-[#7c3aed]/20 border-[#7c3aed]/50 text-[#c4b5fd] pointer-events-auto cursor-pointer hover:bg-[#7c3aed]/30 shadow-[0_0_15px_rgba(124,58,237,0.3)]'
                : hintVisible
                  ? 'opacity-85 bg-black/70 border-white/20 text-[#a1a1aa]'
                  : 'opacity-0'
            }`}
          onClick={state === 'shattered' ? reassemble : undefined}
        >
          {state === 'assembling'
            ? '⚡ ASSEMBLING CRYSTALLINE MATRIX...'
            : state === 'shattered'
              ? '↺ CLICK TO REASSEMBLE'
              : '⚡ HOVER TO CRACK · CLICK TO SHATTER'}
        </div>
      </div>

      {secondaryText && (
        <div className="mt-2 font-sans font-bold text-4xl sm:text-5xl md:text-6xl lg:text-7xl tracking-tight text-center">
          <span className="bg-gradient-to-r from-[#00f0ff] to-[#ccff00] bg-clip-text text-transparent italic">
            {secondaryText}
          </span>
        </div>
      )}
    </div>
  );
};

export default ShatterType;
