// --------------------------------------------------------------------------
// ARC CURSOR ENGINE (React Bits Pro Spec)
// A crackling electric arc that trails the cursor with braided luminous filaments,
// screen-blended plasma bloom, high-voltage spark discharges, and dynamic retraction.
// --------------------------------------------------------------------------

export interface ArcCursorOptions {
  mode?: 'glow' | 'ink' | 'auto';
  colors?: [string, string];
  strands?: number;
  length?: number;       // Trail duration in seconds (default: 0.35)
  bend?: number;         // Filament writhe amplitude in px (default: 16)
  thickness?: number;    // Hot core stroke width (default: 1.8)
  glow?: number;         // Bloom blur radius (default: 20)
  crackle?: number;      // High-frequency electric jitter 0..1 (default: 0.75)
  speed?: number;        // Plasma writhe frequency multiplier (default: 1.25)
  flicker?: number;      // Brightness fluctuation 0..1 (default: 0.25)
  autoplay?: boolean;    // Subtle idle drift simulation (default: false)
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

export class ArcCursorEngine {
  private canvas!: HTMLCanvasElement;
  private ctx!: CanvasRenderingContext2D;
  private dpr = 1;

  private mouseX = -200;
  private mouseY = -200;
  private targetX = -200;
  private targetY = -200;
  private isInside = false;
  private isMouseDown = false;
  private isHovered = false;
  private lastMoveTime = performance.now();

  private trail: TrailPoint[] = [];
  private sparks: Spark[] = [];

  private animId = 0;
  private lastTime = performance.now();
  private idleAngle = 0;

  // Options - Tuned to cold polished silver & platinum matching the background silver dots
  private mode: 'glow' | 'ink' | 'auto' = 'glow';
  private primaryColor = '#e2e8f5';   // Cold polished silver starlight
  private secondaryColor = '#b0b8c8'; // Polished metallic chrome silver
  private strands = 3;
  private length = 0.32;
  private bend = 16;
  private thickness = 1.8;
  private glow = 20;
  private crackle = 0.75;
  private speed = 1.25;
  private flicker = 0.25;
  private autoplay = false;

  private prefersReducedMotion = false;

  constructor(options?: ArcCursorOptions) {
    // Only mount on desktop pointer devices
    if (!window.matchMedia('(pointer: fine)').matches) return;

    if (options) {
      if (options.mode) this.mode = options.mode;
      if (options.colors) {
        this.primaryColor = options.colors[0] || this.primaryColor;
        this.secondaryColor = options.colors[1] || this.secondaryColor;
      }
      if (options.strands !== undefined) this.strands = options.strands;
      if (options.length !== undefined) this.length = options.length;
      if (options.bend !== undefined) this.bend = options.bend;
      if (options.thickness !== undefined) this.thickness = options.thickness;
      if (options.glow !== undefined) this.glow = options.glow;
      if (options.crackle !== undefined) this.crackle = options.crackle;
      if (options.speed !== undefined) this.speed = options.speed;
      if (options.flicker !== undefined) this.flicker = options.flicker;
      if (options.autoplay !== undefined) this.autoplay = options.autoplay;
    }

    this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (this.prefersReducedMotion) {
      this.crackle *= 0.15;
      this.flicker *= 0.1;
    }

    this.injectStyles();
    this.createCanvas();
    this.setupEvents();

    window.addEventListener('portfolio:themechange', (e: Event) => {
      const detail = (e as CustomEvent<{ theme?: string }>).detail;
      this.setTheme(detail?.theme === 'light' ? 'light' : 'dark');
    });
    if (document.documentElement.getAttribute('data-theme') === 'light') {
      this.setTheme('light');
    }

    this.tick = this.tick.bind(this);
    this.animId = requestAnimationFrame(this.tick);
  }

  public setTheme(theme: 'dark' | 'light') {
    if (theme === 'light') {
      this.mode = 'ink';
      this.primaryColor = '#141412';
      this.secondaryColor = '#254edb';
    } else {
      this.mode = 'glow';
      this.primaryColor = '#e2e8f5';
      this.secondaryColor = '#b0b8c8';
    }
  }

  private injectStyles() {
    const styleId = 'arc-cursor-styles';
    if (document.getElementById(styleId)) return;

    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      /* Universal base cursor for ambient electric arc */
      html, body {
        cursor: none;
      }

      /* Hand pointer cursor explicitly enforced on all clickable links, certificates & UI */
      a, a *,
      button, button *,
      [role="button"], [role="button"] *,
      .dolly-card, .dolly-card *,
      .stage-card, .stage-card *,
      [data-cert-index], [data-cert-index] *,
      .cert-btn, .cert-btn *,
      .cert-filter, .cert-filter *,
      .cert-scrubber-track, .cert-scrubber-track *,
      .cert-wheel-badge, .cert-wheel-badge *,
      .stage-nav-arrow, .stage-nav-arrow *,
      .carousel-status-pill, .carousel-status-pill *,
      .carousel-pill-arrow, .carousel-pill-arrow *,
      .carousel-dot, .carousel-dot *,
      .whatsapp-action-card, .whatsapp-action-card *,
      .whatsapp-main-submit-btn, .whatsapp-main-submit-btn *,
      #floating-whatsapp-btn, #floating-whatsapp-btn *,
      .lightbox-close-btn, .lightbox-close-btn *,
      .lightbox-nav-btn, .lightbox-nav-btn *,
      .modal-close-btn, .modal-close-btn *,
      .modal-nav-btn, .modal-nav-btn *,
      #modal-card-hires, #modal-card-hires *,
      #hero-cta a, #hero-cta a *,
      #hero-scroll-hint, #hero-scroll-hint *,
      .clickable, .clickable *,
      .hover-trigger, .hover-trigger *,
      [onclick], [onclick] * {
        cursor: pointer !important;
      }

      /* Text inputs must display the standard text cursor */
      input, textarea, select, [contenteditable="true"] {
        cursor: text !important;
      }

      /* Canvas overlay: must not intercept any mouse events */
      .arc-cursor-canvas {
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        pointer-events: none;
        z-index: 10000;
      }
    `;
    document.head.appendChild(style);
  }

  private createCanvas() {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'arc-cursor-canvas';
    document.body.appendChild(this.canvas);

    const context = this.canvas.getContext('2d', { alpha: true });
    if (!context) throw new Error('Could not get canvas 2d context');
    this.ctx = context;

    this.resize = this.resize.bind(this);
    this.resize();
    window.addEventListener('resize', this.resize, { passive: true });
  }

  private resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    this.canvas.width = Math.floor(window.innerWidth * this.dpr);
    this.canvas.height = Math.floor(window.innerHeight * this.dpr);
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.scale(this.dpr, this.dpr);
  }

  private setupEvents() {
    // Comprehensive detection of all interactive elements: links, certificates, buttons, WhatsApp, controls
    const interactiveSelector = `
      a, a *,
      button, button *,
      input, select, textarea,
      [role="button"], [role="button"] *,
      .dolly-card, .dolly-card *,
      .stage-card, .stage-card *,
      [data-cert-index], [data-cert-index] *,
      .cert-btn, .cert-btn *,
      .cert-filter, .cert-filter *,
      .cert-scrubber-track, .cert-scrubber-track *,
      .cert-wheel-badge, .cert-wheel-badge *,
      .metric-card, .timeline-item, .skill-card-tile, .skill-cat-card, .thought-card, .social-pill, .theme-btn, .theme-btn *,
      .stage-nav-arrow, .stage-nav-arrow *,
      .carousel-status-pill, .carousel-status-pill *,
      .carousel-pill-arrow, .carousel-pill-arrow *,
      .carousel-dot, .carousel-dot *,
      .whatsapp-action-card, .whatsapp-action-card *,
      .whatsapp-main-submit-btn, .whatsapp-main-submit-btn *,
      #floating-whatsapp-btn, #floating-whatsapp-btn *,
      .lightbox-close-btn, .lightbox-close-btn *,
      .lightbox-nav-btn, .lightbox-nav-btn *,
      .modal-close-btn, .modal-close-btn *,
      .modal-nav-btn, .modal-nav-btn *,
      #modal-card-hires, #modal-card-hires *,
      #hero-cta a, #hero-cta a *,
      #hero-scroll-hint, #hero-scroll-hint *,
      .clickable, .clickable *,
      .hover-trigger, .hover-trigger *,
      [onclick], [onclick] *
    `;

    const checkInteractive = (el: HTMLElement | null): boolean => {
      if (!el) return false;
      if (el.closest(interactiveSelector)) return true;
      try {
        const computed = window.getComputedStyle(el).cursor;
        if (computed === 'pointer' || computed === 'grab' || computed === 'grabbing') return true;
      } catch {}
      return false;
    };

    const onMove = (e: MouseEvent) => {
      const now = performance.now();
      const vx = e.clientX - this.targetX;
      const vy = e.clientY - this.targetY;

      this.targetX = e.clientX;
      this.targetY = e.clientY;
      this.isInside = true;
      this.lastMoveTime = now;

      // Update interactive hover state with instant responsiveness
      const target = e.target as HTMLElement | null;
      this.isHovered = checkInteractive(target);

      // Add to trail
      this.trail.unshift({
        x: this.targetX,
        y: this.targetY,
        time: now,
        vx,
        vy,
      });

      // Spawn electrical spark on rapid acceleration
      const speed = Math.hypot(vx, vy);
      if (speed > 14 && Math.random() < 0.4) {
        this.sparks.push({
          x: this.targetX + (Math.random() - 0.5) * 8,
          y: this.targetY + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 5 + vx * 0.12,
          vy: (Math.random() - 0.5) * 5 + vy * 0.12,
          life: 1,
          maxLife: 16 + Math.random() * 16,
          color: Math.random() > 0.35 ? this.primaryColor : this.secondaryColor,
          size: 1.2 + Math.random() * 1.6,
        });
      }
    };

    window.addEventListener('mousemove', onMove, { passive: true });

    window.addEventListener('mouseenter', (e) => {
      this.targetX = this.mouseX = e.clientX;
      this.targetY = this.mouseY = e.clientY;
      this.isInside = true;
      this.lastMoveTime = performance.now();
      const target = e.target as HTMLElement | null;
      this.isHovered = checkInteractive(target);
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      this.isInside = false;
      this.isHovered = false;
    });

    window.addEventListener('mousedown', (e) => {
      this.isMouseDown = true;
      // High-voltage radial discharge burst
      const count = 18;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
        const vel = 3.5 + Math.random() * 6;
        this.sparks.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(ang) * vel,
          vy: Math.sin(ang) * vel,
          life: 1,
          maxLife: 22 + Math.random() * 18,
          color: i % 2 === 0 ? this.primaryColor : this.secondaryColor,
          size: 1.6 + Math.random() * 2,
        });
      }
    });

    window.addEventListener('mouseup', () => {
      this.isMouseDown = false;
    });

    document.addEventListener('mouseover', (e) => {
      const target = e.target as HTMLElement | null;
      if (checkInteractive(target)) {
        this.isHovered = true;
      }
    }, { passive: true });

    document.addEventListener('mouseout', (e) => {
      const related = e.relatedTarget as HTMLElement | null;
      if (!checkInteractive(related)) {
        this.isHovered = false;
      }
    }, { passive: true });
  }

  private tick(timestamp: number) {
    this.animId = requestAnimationFrame(this.tick);

    if (document.hidden) return;

    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.1);
    this.lastTime = timestamp;

    // Fluid pointer catch-up
    const lerp = 0.5;
    this.mouseX += (this.targetX - this.mouseX) * lerp;
    this.mouseY += (this.targetY - this.mouseY) * lerp;

    // Autoplay idle drift if enabled
    const idleSeconds = (timestamp - this.lastMoveTime) / 1000;
    if (this.autoplay && idleSeconds > 1.8) {
      this.idleAngle += dt * 1.5;
      const drift = 12;
      this.mouseX += Math.cos(this.idleAngle) * drift * dt * 2.5;
      this.mouseY += Math.sin(this.idleAngle * 0.9) * drift * dt * 2.5;
    }

    // Prune trail points exceeding length
    const maxAge = this.length * 1000;
    while (this.trail.length > 0 && timestamp - this.trail[this.trail.length - 1].time > maxAge) {
      this.trail.pop();
    }

    // Fast canvas clear
    const w = this.canvas.width / this.dpr;
    const h = this.canvas.height / this.dpr;
    this.ctx.clearRect(0, 0, w, h);

    if (!this.isInside && this.trail.length === 0 && this.sparks.length === 0) {
      return;
    }

    const isDarkMode = this.mode === 'glow' || (this.mode === 'auto' && true);
    this.ctx.globalCompositeOperation = isDarkMode ? 'screen' : 'source-over';

    // 1. Render Sparks / Micro-Forks (High-efficiency 120 FPS batch)
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vx *= 0.93;
      s.vy *= 0.93;
      s.life -= 1 / s.maxLife;

      if (s.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }

      this.ctx.fillStyle = s.color;
      this.ctx.globalAlpha = Math.max(0, s.life * 0.9);
      this.ctx.beginPath();
      this.ctx.arc(s.x, s.y, s.size * s.life, 0, Math.PI * 2);
      this.ctx.fill();
    }

    // 2. Render Braided Electric Filaments (Optimized Single-Pass 120 FPS)
    if (this.trail.length >= 2) {
      const numStrands = Math.max(1, Math.min(3, this.strands));
      const tSec = timestamp * 0.001 * (this.isHovered ? this.speed * 1.5 : this.speed);
      const effectiveBend = this.isHovered ? this.bend * 1.3 : this.bend;

      for (let sIdx = 0; sIdx < numStrands; sIdx++) {
        const strandPhase = (sIdx / numStrands) * Math.PI * 2;
        const isMain = sIdx === 0;
        const strokeW = isMain ? this.thickness : this.thickness * 0.72;
        const color = isMain ? this.primaryColor : (sIdx % 2 === 1 ? this.secondaryColor : this.primaryColor);
        const flk = 1 - Math.random() * this.flicker;

        this.ctx.beginPath();
        this.drawFilament(this.trail, sIdx, strandPhase, tSec, effectiveBend, this.crackle);

        // Pass A: Outer Luminous Halo
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = (strokeW + (this.isHovered ? 4.5 : 2.5)) * flk;
        this.ctx.globalAlpha = (isMain ? 0.38 : 0.22) * flk;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        this.ctx.stroke();

        // Pass B: Hot Radiant Core (shares identical precomputed path!)
        this.ctx.strokeStyle = isMain ? (isDarkMode ? '#ffffff' : '#141412') : color;
        this.ctx.lineWidth = strokeW * flk;
        this.ctx.globalAlpha = (isMain ? 0.95 : 0.75) * flk;
        this.ctx.stroke();
      }
    }

    // 3. Render Head Plasma Core at Pointer (hidden on hover so native hand cursor is clearly visible)
    if (this.isInside && !this.isHovered) {
      const pulse = 1 + Math.sin(timestamp * 0.014) * 0.22;
      const clickMul = this.isMouseDown ? 1.7 : 1.0;
      const scale = clickMul;
      const coreColor = isDarkMode ? '#ffffff' : '#141412';

      // Outer Plasma Corona
      this.ctx.save();
      this.ctx.shadowColor = this.primaryColor;
      this.ctx.shadowBlur = this.glow * (isDarkMode ? 1.4 : 0.6);
      this.ctx.fillStyle = this.primaryColor;
      this.ctx.globalAlpha = isDarkMode ? 0.55 : 0.35;
      this.ctx.beginPath();
      this.ctx.arc(this.mouseX, this.mouseY, 5 * pulse * scale, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();

      // Energetic Ring
      this.ctx.save();
      this.ctx.shadowColor = coreColor;
      this.ctx.shadowBlur = isDarkMode ? 10 : 4;
      this.ctx.strokeStyle = this.secondaryColor;
      this.ctx.lineWidth = 1.3;
      this.ctx.globalAlpha = 0.85;
      this.ctx.beginPath();
      this.ctx.arc(this.mouseX, this.mouseY, 7.5 * pulse * scale, 0, Math.PI * 2);
      this.ctx.stroke();
      this.ctx.restore();

      // Overdrive Center
      this.ctx.save();
      this.ctx.fillStyle = coreColor;
      this.ctx.shadowColor = coreColor;
      this.ctx.shadowBlur = isDarkMode ? 12 : 4;
      this.ctx.globalAlpha = 0.98;
      this.ctx.beginPath();
      this.ctx.arc(this.mouseX, this.mouseY, 2.2 * scale, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();
    }
  }

  private drawFilament(
    pts: TrailPoint[],
    strandIdx: number,
    phase: number,
    time: number,
    bendAmp: number,
    crackleAmp: number
  ) {
    if (pts.length < 2) return;

    this.ctx.moveTo(pts[0].x, pts[0].y);

    const total = pts.length;
    for (let i = 1; i < total; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];

      const prog = i / total;
      const envelope = Math.sin(prog * Math.PI);

      const dx = curr.x - prev.x;
      const dy = curr.y - prev.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;

      // Harmonic writhe wave
      const wave = Math.sin(prog * 8.5 + time * 6.5 + phase) * bendAmp * envelope;

      // High-frequency electric crackle jitter
      const crackleJitter = (Math.random() - 0.5) * crackleAmp * 14 * envelope;

      const offset = wave + crackleJitter;
      const px = curr.x + nx * offset;
      const py = curr.y + ny * offset;

      const mx = (prev.x + px) * 0.5;
      const my = (prev.y + py) * 0.5;
      this.ctx.quadraticCurveTo(prev.x, prev.y, mx, my);
    }

    const last = pts[pts.length - 1];
    this.ctx.lineTo(last.x, last.y);
  }

  public destroy() {
    cancelAnimationFrame(this.animId);
    if (this.canvas && this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
  }
}

// Auto-instantiate on page load if running in browser
if (typeof window !== 'undefined') {
  let instance: ArcCursorEngine | null = null;
  const init = () => {
    if (!instance && window.matchMedia('(pointer: fine)').matches) {
      instance = new ArcCursorEngine({
        mode: 'glow',
        colors: ['#e2e8f5', '#b0b8c8'],
        strands: 3,
        length: 0.35,
        bend: 16,
        thickness: 1.8,
        glow: 20,
        crackle: 0.75,
        speed: 1.25,
        flicker: 0.25,
      });
      (window as any).__arcCursor = instance;
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}
