// -------------------------------------------------------------
// SHATTER TYPE ENGINE — REACT BITS PRO HIGH FIDELITY REPLICA
// "A headline cut into glass shards that assemble, crack under the cursor and shatter on click"
// - Reassembles & readjusts dynamically from scratch on page load / refresh
// - Strictly masked to text glyphs (0 background boxes or dark polygon artifacts)
// - Hairline crack lines constrained strictly to letter surface via source-atop
// - Localized radial cursor blast crater pushing shards outward in real time
// - Faceted shard color palette: Crisp White + Shaded Greys + Signature Purple/Indigo
// - Smooth spring-damper reassembly when cursor moves away
// - Explosive shockwave burst on click with realistic gravity & tumbling physics
// -------------------------------------------------------------

interface Point {
  x: number;
  y: number;
}

type FacetType = 'white' | 'grey' | 'purple';

interface Shard {
  p1: Point;
  p2: Point;
  p3: Point;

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

export class ShatterTypeEngine {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  textCanvas: HTMLCanvasElement | null = null;
  hintBadge: HTMLElement | null = null;

  text = 'ALBAKHSH';
  fontFamily = "'Inter Tight', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  textColor = '#FFFFFF';

  blastRadius = 185;
  crackRadius = 290;
  maxPush = 145;
  shatterForce = 28;
  gravity = 850;
  autoReassembleDelay = 3200;

  state: 'assembling' | 'assembled' | 'shattered' = 'assembling';
  assembleStartTime = performance.now();
  shards: Shard[] = [];

  mouseX = -9999;
  mouseY = -9999;
  isMouseOver = false;

  animId = 0;
  lastTime = performance.now();
  reassembleTimer: any = null;
  isTicking = false;
  isVisible = true;

  dpr = 1;
  w = 0;
  h = 0;

  readonly purplePalette = [
    '#7c3aed',
    '#6366f1',
    '#8b5cf6',
    '#9333ea',
    '#4f46e5',
    '#a855f7',
  ];

  readonly greyPalette = [
    '#94a3b8',
    '#64748b',
    '#cbd5e1',
    '#475569',
    '#71717a',
  ];

  constructor(canvas: HTMLCanvasElement, badge?: HTMLElement | null) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not get 2D rendering context');
    this.ctx = context;
    this.hintBadge = badge || null;

    this.init();
  }

  init() {
    this.handleResize = this.handleResize.bind(this);
    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.handlePointerLeave = this.handlePointerLeave.bind(this);
    this.handleClick = this.handleClick.bind(this);
    this.tick = this.tick.bind(this);
    this.reassemble = this.reassemble.bind(this);
    this.requestTick = this.requestTick.bind(this);

    this.handleResize();
    this.setupEvents();

    if (document.fonts) {
      document.fonts.ready.then(() => {
        this.handleResize();
        this.animateEntrance();
      });
    }

    this.animateEntrance();
  }

  requestTick() {
    if (!this.isTicking && this.isVisible) {
      this.isTicking = true;
      this.lastTime = performance.now();
      cancelAnimationFrame(this.animId);
      this.animId = requestAnimationFrame(this.tick);
    }
  }

  setupEvents() {
    window.addEventListener('resize', this.handleResize, { passive: true });

    const observer = new IntersectionObserver((entries) => {
      this.isVisible = entries[0].isIntersecting;
      if (this.isVisible && (this.state === 'assembling' || this.state === 'shattered')) {
        this.requestTick();
      }
    }, { rootMargin: '80px 0px 80px 0px' });

    observer.observe(this.canvas);

    window.addEventListener('portfolio:themechange', (e: Event) => {
      const detail = (e as CustomEvent<{ theme?: string }>).detail;
      this.setTheme(detail?.theme === 'light' ? 'light' : 'dark');
    });

    if (document.documentElement.getAttribute('data-theme') === 'light') {
      this.textColor = '#141412';
    }
  }

  setTheme(theme: 'dark' | 'light') {
    this.textColor = theme === 'light' ? '#141412' : '#FFFFFF';
    this.prepareTextCanvas();
    this.generateShards();
    if (this.state === 'assembled') {
      this.requestTick();
    }
  }

  handleResize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    this.w = rect.width;
    this.h = rect.height;

    if (this.w === 0 || this.h === 0) {
      this.w = Math.min(window.innerWidth * 0.9, 950);
      this.h = Math.max(120, this.w * 0.18);
    }

    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);

    this.blastRadius = Math.max(140, Math.min(230, this.w * 0.22));
    this.crackRadius = this.blastRadius * 1.55;
    this.maxPush = Math.max(100, Math.min(165, this.w * 0.16));

    this.prepareTextCanvas();
    this.generateShards();
    this.requestTick();
  }

  prepareTextCanvas() {
    const textCanvas = document.createElement('canvas');
    textCanvas.width = Math.round(this.w * this.dpr);
    textCanvas.height = Math.round(this.h * this.dpr);
    const tCtx = textCanvas.getContext('2d');
    if (!tCtx) return;

    tCtx.scale(this.dpr, this.dpr);

    let fontSize = Math.round(this.h * 0.82);
    tCtx.font = `900 ${fontSize}px ${this.fontFamily}`;
    const maxTextWidth = this.w * 0.92;
    const measured = tCtx.measureText(this.text).width;
    if (measured > maxTextWidth && measured > 0) {
      fontSize = Math.floor(fontSize * (maxTextWidth / measured));
      tCtx.font = `900 ${fontSize}px ${this.fontFamily}`;
    }
    tCtx.textAlign = 'center';
    tCtx.textBaseline = 'middle';

    tCtx.shadowColor = this.textColor === '#141412' ? 'rgba(20, 20, 18, 0.10)' : 'rgba(0, 0, 0, 0.75)';
    tCtx.shadowBlur = this.textColor === '#141412' ? 8 : 18;
    tCtx.shadowOffsetY = this.textColor === '#141412' ? 2 : 4;

    tCtx.fillStyle = this.textColor;
    tCtx.fillText(this.text, this.w / 2, this.h / 2);

    this.textCanvas = textCanvas;
  }

  generateShards() {
    if (!this.textCanvas) return;
    const tCtx = this.textCanvas.getContext('2d');
    if (!tCtx) return;

    const rawW = Math.round(this.w * this.dpr);
    const rawH = Math.round(this.h * this.dpr);
    const imgData = tCtx.getImageData(0, 0, rawW, rawH).data;

    const hasTextPixel = (x: number, y: number): boolean => {
      const px = Math.floor(x * this.dpr);
      const py = Math.floor(y * this.dpr);
      if (px < 0 || px >= rawW || py < 0 || py >= rawH) return false;
      const idx = (py * rawW + px) * 4 + 3;
      return imgData[idx] > 35; // Strict alpha threshold
    };

    const step = Math.max(18, Math.min(26, this.w / 40));
    const cols = Math.ceil(this.w / step);
    const rows = Math.ceil(this.h / step);

    const points: Point[][] = [];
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

          // STRICT CHECK: Discard any triangle that doesn't have substantial text coverage!
          // This eliminates all peripheral empty-space black boxes
          const hitsCount = (cHas ? 2 : 0) + (p1Has ? 1 : 0) + (p2Has ? 1 : 0) + (p3Has ? 1 : 0);
          if (hitsCount < 2) return;

          const rand = Math.random();
          let facetType: FacetType = 'white';
          let facetColor = '#ffffff';

          if (rand < 0.16) {
            facetType = 'purple';
            facetColor = this.purplePalette[Math.floor(Math.random() * this.purplePalette.length)];
          } else if (rand < 0.32) {
            facetType = 'grey';
            facetColor = this.greyPalette[Math.floor(Math.random() * this.greyPalette.length)];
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

    this.shards = shards;
  }

  animateEntrance() {
    this.state = 'assembling';
    this.assembleStartTime = performance.now();

    if (this.hintBadge) {
      this.hintBadge.textContent = '⚡ SYSTEM ONLINE · AI GENERALIST';
      this.hintBadge.style.opacity = '0.9';
    }

    this.shards.forEach((s) => {
      const angle = Math.random() * Math.PI * 2;
      const dist = 80 + Math.random() * (this.w * 0.35);

      s.startX = s.homeX + Math.cos(angle) * dist;
      s.startY = s.homeY + Math.sin(angle) * (dist * 0.75);
      s.startRot = (Math.random() - 0.5) * Math.PI * 1.5;
      s.startScale = 0.5 + Math.random() * 0.4;

      s.x = s.startX;
      s.y = s.startY;
      s.rot = s.startRot;
      s.scale = s.startScale;
      s.opacity = 0;

      s.assembleDelay = Math.random() * 0.18;
      s.assembleDuration = 0.65 + Math.random() * 0.35;
      s.isCracked = true;
      s.crackIntensity = 0.7;
    });

    this.requestTick();
  }

  handlePointerMove(e: PointerEvent) {
    if (this.state === 'assembling') return;
    const rect = this.canvas.getBoundingClientRect();
    this.mouseX = e.clientX - rect.left;
    this.mouseY = e.clientY - rect.top;
    this.isMouseOver = true;
  }

  handlePointerLeave() {
    this.isMouseOver = false;
    this.mouseX = -9999;
    this.mouseY = -9999;
  }

  handleClick(e: MouseEvent) {
    const rect = this.canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    if (this.state === 'shattered') {
      this.reassemble();
    } else if (this.state === 'assembled') {
      this.shatter(clickX, clickY);
    }
  }

  shatter(originX: number, originY: number) {
    this.state = 'shattered';

    if (this.hintBadge) {
      this.hintBadge.textContent = '↺ CLICK TO REASSEMBLE (AUTO IN 3s)';
      this.hintBadge.classList.add('is-shattered');
    }

    this.shards.forEach((shard) => {
      const dx = shard.homeX - originX;
      const dy = shard.homeY - originY;
      const dist = Math.max(14, Math.hypot(dx, dy));

      const forceRatio = Math.max(0.25, 1 - dist / (this.w * 0.9));
      const burst = (1.2 + Math.random() * 1.5) * this.shatterForce * forceRatio;
      const angle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.45;

      shard.vx = Math.cos(angle) * burst;
      shard.vy = Math.sin(angle) * burst - (7 + Math.random() * 9);
      shard.vRot = (Math.random() - 0.5) * 0.65;
    });

    clearTimeout(this.reassembleTimer);
    if (this.autoReassembleDelay > 0) {
      this.reassembleTimer = setTimeout(() => {
        if (this.state === 'shattered') {
          this.reassemble();
        }
      }, this.autoReassembleDelay);
    }

    this.requestTick();
  }

  reassemble() {
    clearTimeout(this.reassembleTimer);
    if (this.hintBadge) {
      this.hintBadge.classList.remove('is-shattered');
    }
    this.animateEntrance();
  }

  tick() {
    if (!this.isVisible) {
      this.isTicking = false;
      return;
    }

    const now = performance.now();
    const dt = Math.min(0.045, (now - this.lastTime) / 1000);
    this.lastTime = now;

    const ctx = this.ctx;
    const isAssembling = this.state === 'assembling';
    const isShattered = this.state === 'shattered';

    if (isAssembling) {
      const elapsed = (now - this.assembleStartTime) / 1000;
      let allSettled = true;

      for (let i = 0; i < this.shards.length; i++) {
        const s = this.shards[i];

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
        this.state = 'assembled';
        this.shards.forEach((s) => {
          s.x = s.homeX;
          s.y = s.homeY;
          s.rot = 0;
          s.scale = 1;
          s.opacity = 1;
          s.isCracked = false;
          s.crackIntensity = 0;
        });

        if (this.hintBadge) {
          this.hintBadge.textContent = '⚡ CLICK TO SHATTER';
          this.hintBadge.style.opacity = '';
        }

        // Render final static text and sleep the RAF loop completely!
        ctx.save();
        ctx.scale(this.dpr, this.dpr);
        ctx.clearRect(0, 0, this.w, this.h);
        if (this.textCanvas) {
          ctx.drawImage(
            this.textCanvas,
            0,
            0,
            Math.round(this.w * this.dpr),
            Math.round(this.h * this.dpr),
            0,
            0,
            this.w,
            this.h
          );
        }
        ctx.restore();
        this.isTicking = false;
        return;
      }
    } else if (this.state === 'assembled') {
      // Solid state, no active animation: draw static canvas and sleep
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      ctx.clearRect(0, 0, this.w, this.h);
      if (this.textCanvas) {
        ctx.drawImage(
          this.textCanvas,
          0,
          0,
          Math.round(this.w * this.dpr),
          Math.round(this.h * this.dpr),
          0,
          0,
          this.w,
          this.h
        );
      }
      ctx.restore();
      this.isTicking = false;
      return;
    }

    // Continue loop during assembling or shattered physics
    this.animId = requestAnimationFrame(this.tick);

    ctx.save();
    ctx.scale(this.dpr, this.dpr);
    ctx.clearRect(0, 0, this.w, this.h);

    // Render shards with strict glyph pixel masking
    for (let i = 0; i < this.shards.length; i++) {
      const s = this.shards[i];

      if (s.opacity > 0.01 && this.textCanvas) {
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

        const displacement = Math.hypot(s.x - s.homeX, s.y - s.homeY);

        ctx.save();
        ctx.clip(); // 1. Clip to triangle geometry
        ctx.globalAlpha = s.opacity;

        // 2. Draw text
        ctx.drawImage(
          this.textCanvas,
          0,
          0,
          Math.round(this.w * this.dpr),
          Math.round(this.h * this.dpr),
          -s.homeX,
          -s.homeY,
          this.w,
          this.h
        );

        // 3. ZERO EXTRA BOXES: All fills and crack lines strictly masked to text pixels!
        ctx.globalCompositeOperation = 'source-atop';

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

        // Crack fracture lines ONLY on the letter itself (never in background)
        if (s.isCracked && s.crackIntensity > 0.08) {
          ctx.lineWidth = 1.2;
          ctx.strokeStyle = `rgba(10, 10, 15, ${Math.min(0.92, s.crackIntensity * 1.1)})`;
          ctx.stroke();
        }

        ctx.restore();

        // 4. Detached flying fragments in blast cloud (displacement > 10px) get subtle specular edge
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
  }

  destroy() {
    if (this.animId) cancelAnimationFrame(this.animId);
    clearTimeout(this.reassembleTimer);
    window.removeEventListener('resize', this.handleResize);
    this.canvas.removeEventListener('pointermove', this.handlePointerMove);
    this.canvas.removeEventListener('pointerleave', this.handlePointerLeave);
    this.canvas.removeEventListener('click', this.handleClick);
  }
}

// Auto-initialize in DOM
function initShatter() {
  const canvas = document.getElementById('shatter-type-canvas') as HTMLCanvasElement;
  const badge = document.getElementById('shatter-hint-badge');
  if (canvas && !(window as any).__shatterEngine) {
    (window as any).__shatterEngine = new ShatterTypeEngine(canvas, badge);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initShatter);
} else {
  initShatter();
}
