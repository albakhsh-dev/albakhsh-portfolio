import React, { useEffect, useRef } from 'react';

export interface ArcCursorProps {
  /** Mode: 'glow' for dark backgrounds, 'ink' for light backgrounds, 'auto' for auto-detection */
  mode?: 'glow' | 'ink' | 'auto';
  /** Primary and secondary colors for arc core and sparks/forks */
  colors?: [string, string];
  /** Alias for colors in some React Bits releases */
  arcColors?: [string, string];
  /** Number of braided filaments trailing the cursor (1 to 4) */
  strands?: number;
  /** Trail duration / length in seconds before arc retracts (default: 0.35) */
  length?: number;
  /** Amplitude of filament writhe away from path in pixels (default: 16) */
  bend?: number;
  /** Width of the hot filament core in pixels (default: 1.8) */
  thickness?: number;
  /** Glow / bloom radius in pixels (default: 20) */
  glow?: number;
  /** Fine high-frequency electrical crackle intensity 0..1 (default: 0.7) */
  crackle?: number;
  /** Speed of plasma writhe and crackle fluctuation (default: 1.2) */
  speed?: number;
  /** Brightness flicker intensity 0..1 (default: 0.25) */
  flicker?: number;
  /** Whether to simulate subtle idle drift when cursor is stationary */
  autoplay?: boolean;
  /** Speed of idle autoplay simulation */
  autoplaySpeed?: number;
  /** Additional CSS class names */
  className?: string;
  /** Hide native cursor */
  hideNativeCursor?: boolean;
}

interface TrailPoint {
  x: number;
  y: number;
  time: number;
  vx: number;
  vy: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

/**
 * Arc Cursor - React Bits Pro Component
 * A crackling electric arc that trails the cursor with braided filaments,
 * screen-blended plasma glow, dynamic retraction, and high-voltage sparks.
 */
export const ArcCursor: React.FC<ArcCursorProps> = ({
  mode = 'glow',
  colors = ['#e2e8f5', '#b0b8c8'],
  arcColors,
  strands = 3,
  length = 0.35,
  bend = 16,
  thickness = 1.8,
  glow = 20,
  crackle = 0.7,
  speed = 1.2,
  flicker = 0.25,
  autoplay = false,
  autoplaySpeed = 0.5,
  className = '',
  hideNativeCursor = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const effectiveColors = arcColors || colors;
  const primaryColor = effectiveColors[0] || '#e2e8f5';
  const secondaryColor = effectiveColors[1] || '#b0b8c8';

  useEffect(() => {
    // Only mount on desktop pointer devices
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth * window.devicePixelRatio);
    let height = (canvas.height = window.innerHeight * window.devicePixelRatio);
    let dpr = window.devicePixelRatio || 1;

    let mouseX = -200;
    let mouseY = -200;
    let targetX = -200;
    let targetY = -200;
    let lastMoveTime = performance.now();
    let isInside = false;
    let isMouseDown = false;

    const trail: TrailPoint[] = [];
    const sparks: Spark[] = [];

    let animId = 0;
    let lastTime = performance.now();
    let idleAngle = 0;

    // Check prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const effectiveCrackle = prefersReducedMotion ? crackle * 0.15 : crackle;
    const effectiveFlicker = prefersReducedMotion ? flicker * 0.1 : flicker;

    const resize = () => {
      dpr = window.devicePixelRatio || 1;
      width = canvas.width = window.innerWidth * dpr;
      height = canvas.height = window.innerHeight * dpr;
      ctx.scale(dpr, dpr);
    };

    const onMouseMove = (e: MouseEvent) => {
      const now = performance.now();
      const vx = e.clientX - targetX;
      const vy = e.clientY - targetY;
      targetX = e.clientX;
      targetY = e.clientY;
      isInside = true;
      lastMoveTime = now;

      // Push trail point
      trail.unshift({
        x: targetX,
        y: targetY,
        time: now,
        vx,
        vy,
      });

      // Occasional lateral spark on quick movement
      const vel = Math.hypot(vx, vy);
      if (vel > 12 && Math.random() < 0.35) {
        sparks.push({
          x: targetX + (Math.random() - 0.5) * 10,
          y: targetY + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 4 + vx * 0.15,
          vy: (Math.random() - 0.5) * 4 + vy * 0.15,
          life: 1,
          maxLife: 15 + Math.random() * 15,
          color: Math.random() > 0.4 ? primaryColor : secondaryColor,
          size: 1 + Math.random() * 1.5,
        });
      }
    };

    const onMouseEnter = (e: MouseEvent) => {
      targetX = mouseX = e.clientX;
      targetY = mouseY = e.clientY;
      isInside = true;
      lastMoveTime = performance.now();
    };

    const onMouseLeave = () => {
      isInside = false;
    };

    const onMouseDown = (e: MouseEvent) => {
      isMouseDown = true;
      // High-voltage discharge burst
      for (let i = 0; i < 18; i++) {
        const ang = (i / 18) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
        const pVel = 3 + Math.random() * 6;
        sparks.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(ang) * pVel,
          vy: Math.sin(ang) * pVel,
          life: 1,
          maxLife: 20 + Math.random() * 20,
          color: i % 2 === 0 ? primaryColor : secondaryColor,
          size: 1.5 + Math.random() * 2,
        });
      }
    };

    const onMouseUp = () => {
      isMouseDown = false;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseenter', onMouseEnter, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);

    // Dynamic style cursor reset if requested
    let cursorStyleEl: HTMLStyleElement | null = null;
    if (hideNativeCursor) {
      cursorStyleEl = document.createElement('style');
      cursorStyleEl.id = 'arc-cursor-hide-native';
      cursorStyleEl.textContent = `
        body, a, button, input, textarea, select, [role="button"] {
          cursor: none !important;
        }
      `;
      document.head.appendChild(cursorStyleEl);
    }

    const render = (timestamp: number) => {
      animId = requestAnimationFrame(render);

      // Check visibility
      if (document.hidden) return;

      const dt = Math.min((timestamp - lastTime) / 1000, 0.1);
      lastTime = timestamp;

      // Smooth pointer catch-up
      const lerp = 0.45;
      mouseX += (targetX - mouseX) * lerp;
      mouseY += (targetY - mouseY) * lerp;

      // Handle idle autoplay if enabled and mouse stationary
      const idleDuration = (timestamp - lastMoveTime) / 1000;
      if (autoplay && idleDuration > 1.5) {
        idleAngle += dt * autoplaySpeed * 2.5;
        const driftRadius = 14;
        mouseX += Math.cos(idleAngle) * driftRadius * dt * 3;
        mouseY += Math.sin(idleAngle * 0.8) * driftRadius * dt * 3;
      }

      // Prune old trail points based on length (seconds)
      const maxAgeMs = length * 1000;
      while (trail.length > 0 && timestamp - trail[trail.length - 1].time > maxAgeMs) {
        trail.pop();
      }

      // Fast clear
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.restore();

      if (!isInside && trail.length === 0 && sparks.length === 0) {
        return;
      }

      // Configure composite mode
      const isDarkMode = mode === 'glow' || (mode === 'auto' && true);
      ctx.globalCompositeOperation = isDarkMode ? 'screen' : 'source-over';

      // 1. Render Sparks / Micro-Forks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.94;
        s.vy *= 0.94;
        s.life -= 1 / s.maxLife;

        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 8;
        ctx.globalAlpha = Math.max(0, s.life);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * s.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 2. Render Braided Electric Filaments
      if (trail.length >= 2) {
        const numStrands = Math.max(1, Math.min(4, strands));
        const tSec = timestamp * 0.001 * speed;

        for (let sIdx = 0; sIdx < numStrands; sIdx++) {
          const strandPhase = (sIdx / numStrands) * Math.PI * 2;
          const isMain = sIdx === 0;
          const strandThickness = isMain ? thickness : thickness * 0.7;
          const strandColor = isMain ? primaryColor : (sIdx % 2 === 1 ? secondaryColor : primaryColor);

          // Flicker factor
          const strandFlicker = 1 - Math.random() * effectiveFlicker;

          // Glow Pass (Wide blurred halo)
          ctx.save();
          ctx.strokeStyle = strandColor;
          ctx.shadowColor = strandColor;
          ctx.shadowBlur = isMain ? glow : glow * 0.6;
          ctx.lineWidth = (strandThickness + 3) * strandFlicker;
          ctx.globalAlpha = (isMain ? 0.65 : 0.45) * strandFlicker;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';

          ctx.beginPath();
          drawFilamentPath(ctx, trail, sIdx, strandPhase, tSec, bend, effectiveCrackle);
          ctx.stroke();
          ctx.restore();

          // Hot Core Pass (Crisp intense line)
          ctx.save();
          ctx.strokeStyle = isMain ? '#ffffff' : strandColor;
          ctx.shadowColor = strandColor;
          ctx.shadowBlur = 6;
          ctx.lineWidth = strandThickness * strandFlicker;
          ctx.globalAlpha = (isMain ? 0.95 : 0.75) * strandFlicker;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';

          ctx.beginPath();
          drawFilamentPath(ctx, trail, sIdx, strandPhase, tSec, bend, effectiveCrackle);
          ctx.stroke();
          ctx.restore();
        }
      }

      // 3. Render Head Plasma Core at Pointer
      if (isInside) {
        const headPulse = 1 + Math.sin(timestamp * 0.012) * 0.2;
        const clickScale = isMouseDown ? 1.6 : 1.0;

        // Outer glow
        ctx.save();
        ctx.shadowColor = primaryColor;
        ctx.shadowBlur = glow * 1.2;
        ctx.fillStyle = primaryColor;
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.arc(mouseX, mouseY, 4.5 * headPulse * clickScale, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Secondary aura ring
        ctx.save();
        ctx.shadowColor = secondaryColor;
        ctx.shadowBlur = 8;
        ctx.strokeStyle = secondaryColor;
        ctx.lineWidth = 1.2;
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        ctx.arc(mouseX, mouseY, 6.5 * headPulse * clickScale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Hot electric white center
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = 10;
        ctx.globalAlpha = 0.98;
        ctx.beginPath();
        ctx.arc(mouseX, mouseY, 2 * clickScale, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    /**
     * Draws a single braided filament with noise, crackle, and dynamic curvature
     */
    function drawFilamentPath(
      c: CanvasRenderingContext2D,
      pts: TrailPoint[],
      strandIndex: number,
      phase: number,
      time: number,
      bendAmp: number,
      crackleAmp: number
    ) {
      if (pts.length < 2) return;

      // Start at head
      c.moveTo(pts[0].x, pts[0].y);

      const total = pts.length;
      for (let i = 1; i < total; i++) {
        const prev = pts[i - 1];
        const curr = pts[i];

        // Normalized progress 0 (head) to 1 (tail)
        const prog = i / total;
        // Fade amplitude at ends
        const envelope = Math.sin(prog * Math.PI);

        // Vector normal to movement
        const dx = curr.x - prev.x;
        const dy = curr.y - prev.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;

        // Smooth wave displacement
        const wave = Math.sin(prog * 8 + time * 6 + phase) * bendAmp * envelope;

        // High frequency crackle displacement
        const crackleJitter = (Math.random() - 0.5) * crackleAmp * 12 * envelope;

        const totalOffset = wave + crackleJitter;
        const px = curr.x + nx * totalOffset;
        const py = curr.y + ny * totalOffset;

        // Quadratic smoothing to mid-point
        const mx = (prev.x + px) * 0.5;
        const my = (prev.y + py) * 0.5;
        c.quadraticCurveTo(prev.x, prev.y, mx, my);
      }

      // Connect to final tail point
      const last = pts[pts.length - 1];
      c.lineTo(last.x, last.y);
    }

    resize();
    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseenter', onMouseEnter);
      document.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      if (cursorStyleEl && cursorStyleEl.parentNode) {
        cursorStyleEl.parentNode.removeChild(cursorStyleEl);
      }
    };
  }, [
    mode,
    primaryColor,
    secondaryColor,
    strands,
    length,
    bend,
    thickness,
    glow,
    crackle,
    speed,
    flicker,
    autoplay,
    autoplaySpeed,
    hideNativeCursor,
  ]);

  return (
    <canvas
      ref={canvasRef}
      className={`fixed inset-0 pointer-events-none z-[9999] ${className}`}
      style={{ width: '100vw', height: '100vh' }}
    />
  );
};

export default ArcCursor;
