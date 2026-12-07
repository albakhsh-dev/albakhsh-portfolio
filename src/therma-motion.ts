import Lenis from 'lenis';

// -------------------------------------------------------------
// THERMA MOTION & TELEMETRY SYSTEM (PERFORMANCE OPTIMIZED)
// Kinetic typography, Lenis 60fps Smooth Scroll, Telemetry HUD & Zero-Jank Transforms
// -------------------------------------------------------------

export class ThermaMotionEngine {
  private chapterHud!: HTMLElement;
  private chapterLabel!: HTMLElement;
  private percentLabel!: HTMLElement;
  private lenis: Lenis | null = null;
  private scrollTicking = false;
  private cachedScrollY = 0;
  private sectionOffsets: { id: string; label: string; offsetTop: number }[] = [];

  private sections: { id: string; label: string; element: HTMLElement | null }[] = [
    { id: 'ai-hero', label: '00 // SYNAPSE HERO', element: null },
    { id: 'about', label: '01 // IDENTITY & PHILOSOPHY', element: null },
    { id: 'certificates', label: '02 // 3D CONCAVE WALL (10)', element: null },
    { id: 'skills', label: '03 // ENGINEERING SKILLS', element: null },
    { id: 'capstone', label: '04 // CAPSTONE PIPELINE', element: null },
    { id: 'timeline', label: '05 // ACCELERATION TIMELINE', element: null },
    { id: 'thoughts', label: '06 // LATEST THOUGHTS', element: null },
    { id: 'contact', label: '07 // TRANSMISSION CONSOLE', element: null },
  ];

  constructor() {
    this.injectStyles();
    this.injectGrainOverlay();
    this.createTelemetryHud();
    this.initSections();
    this.initSmoothScroll();
    this.setupScrollListener();
    this.setupKineticReveals();
    this.setupCapstoneOpenAnimation();
    this.setup3DCardTilt();
    this.setupSmoothAnchorScroll();
  }

  private injectStyles() {
    const style = document.createElement('style');
    style.id = 'therma-motion-styles';
    style.textContent = `
      :root {
        --ease-expo: cubic-bezier(0.16, 1, 0.3, 1);
        --ease-out: cubic-bezier(0.19, 1, 0.22, 1);
        --ease-magic: cubic-bezier(0.33, 0, 0, 1);
        --ease-fold: cubic-bezier(0.77, 0, 0.175, 1);
      }

      /* Lenis Smooth Scroll Rules */
      html.lenis, html.lenis body {
        height: auto;
      }
      .lenis.lenis-smooth {
        scroll-behavior: auto !important;
      }
      .lenis.lenis-smooth [data-lenis-prevent] {
        overscroll-behavior: contain;
      }
      .lenis.lenis-stopped {
        overflow: hidden;
      }

      /* Ultra-lightweight Grain Overlay (Zero GPU overhead) */
      .therma-grain-overlay {
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100vh;
        pointer-events: none;
        z-index: 9990;
        opacity: 0.025;
        background-repeat: repeat;
      }

      /* Fixed Floating Telemetry Chapter HUD (Bottom-Left so Top-Right Navbar Theme Switcher stays unobstructed) */
      .therma-chapter-hud {
        position: fixed;
        bottom: 24px;
        left: 28px;
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 6px 14px;
        border-radius: 99px;
        background: #0d0f15;
        border: 1px solid rgba(244, 241, 234, 0.16);
        z-index: 900;
        font-family: 'IBM Plex Mono', monospace;
        font-size: 11px;
        letter-spacing: 0.08em;
        color: #f4f1ea;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.6);
        pointer-events: auto;
        transform: translateZ(0);
        transition: border-color 0.25s ease, background 0.25s ease, color 0.25s ease;
      }
      html[data-theme="light"] .therma-chapter-hud {
        background: rgba(250, 248, 243, 0.92);
        border-color: rgba(20, 20, 18, 0.14);
        color: #141412;
        box-shadow: 0 8px 28px rgba(20, 20, 18, 0.10);
      }
      html[data-theme="light"] .therma-chapter-hud:hover {
        border-color: rgba(37, 78, 219, 0.45);
        background: #faf8f3;
      }
      html[data-theme="light"] .therma-chapter-label {
        color: #141412;
      }
      html[data-theme="light"] .therma-chapter-percent {
        color: #5c5952;
      }
      html[data-theme="light"] .therma-chapter-dot {
        background: #254edb;
        box-shadow: 0 0 8px rgba(37, 78, 219, 0.55);
      }
      html[data-theme="light"] .therma-pulse-btn {
        background: rgba(37, 78, 219, 0.08);
        border-color: rgba(37, 78, 219, 0.35);
        color: #254edb;
      }
      .therma-chapter-hud:hover {
        border-color: rgba(0, 240, 255, 0.4);
        background: #12151c;
      }
      .therma-chapter-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #00f0ff;
        box-shadow: 0 0 8px #00f0ff;
        animation: thermaPulse 2s ease-in-out infinite;
      }
      .therma-chapter-label {
        font-weight: 500;
        color: #f4f1ea;
        white-space: nowrap;
      }
      .therma-chapter-percent {
        color: #8d8b86;
        font-size: 10px;
        min-width: 32px;
        text-align: right;
      }
      .therma-pulse-btn {
        background: rgba(0, 240, 255, 0.12);
        border: 1px solid rgba(0, 240, 255, 0.4);
        border-radius: 99px;
        padding: 3px 10px;
        color: #00f0ff;
        font-family: 'IBM Plex Mono', monospace;
        font-size: 10px;
        letter-spacing: 0.08em;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        transition: all 0.2s ease;
        margin-left: 4px;
      }
      .therma-pulse-btn:hover {
        background: #00f0ff;
        color: #0a0a0b;
        box-shadow: 0 0 14px rgba(0, 240, 255, 0.6);
        transform: scale(1.04);
      }
      .therma-pulse-btn:active {
        transform: scale(0.92);
      }

      @keyframes thermaPulse {
        0%, 100% { opacity: 1; transform: scale(1); }
        50% { opacity: 0.4; transform: scale(0.85); }
      }

      /* 3D Card Hover Physics (placed before .therma-reveal so scroll reveal transform takes precedence) */
      .metric-card, .thought-card {
        transition: transform 0.22s var(--ease-magic), border-color 0.25s ease, box-shadow 0.25s ease;
        transform: translateZ(0);
      }
      .metric-card:active, .timeline-item:active, .skill-cat-card:active, .thought-card:active {
        transform: scale(0.985) !important;
      }

      /* Pure GPU-Accelerated Scroll Reveal (Reversible jump-in on Scroll UP & DOWN) */
      .therma-reveal {
        opacity: 0;
        transform: perspective(900px) rotateX(10deg) translate3d(0, 48px, 0) scale(0.95);
        transition: opacity 0.62s var(--ease-expo), transform 0.72s cubic-bezier(0.22, 1.28, 0.36, 1);
        will-change: opacity, transform;
      }
      .therma-reveal.in-view {
        opacity: 1;
        transform: perspective(900px) rotateX(0deg) translate3d(0, 0, 0) scale(1);
      }

      /* Stagger delays */
      .therma-delay-1 { transition-delay: 0.04s; }
      .therma-delay-2 { transition-delay: 0.10s; }
      .therma-delay-3 { transition-delay: 0.16s; }
      .therma-delay-4 { transition-delay: 0.22s; }

      @media (max-width: 768px) {
        .therma-chapter-hud {
          bottom: 16px;
          left: 16px;
          font-size: 10px;
          padding: 5px 12px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  private injectGrainOverlay() {
    const svgNoise = `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'>
      <filter id='n'>
        <feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/>
        <feColorMatrix type='matrix' values='1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0'/>
      </filter>
      <rect width='100%' height='100%' filter='url(#n)' opacity='0.7'/>
    </svg>`;
    const dataUri = `data:image/svg+xml;utf8,${encodeURIComponent(svgNoise)}`;

    const grain = document.createElement('div');
    grain.className = 'therma-grain-overlay';
    grain.style.backgroundImage = `url("${dataUri}")`;
    document.body.appendChild(grain);
  }

  private createTelemetryHud() {
    this.chapterHud = document.createElement('div');
    this.chapterHud.className = 'therma-chapter-hud';

    const dot = document.createElement('div');
    dot.className = 'therma-chapter-dot';

    this.chapterLabel = document.createElement('span');
    this.chapterLabel.className = 'therma-chapter-label';
    this.chapterLabel.textContent = '00 // SYNAPSE HERO';

    this.percentLabel = document.createElement('span');
    this.percentLabel.className = 'therma-chapter-percent';
    this.percentLabel.textContent = '0%';

    const pulseBtn = document.createElement('button');
    pulseBtn.className = 'therma-pulse-btn';
    const pulseSpan = document.createElement('span');
    pulseSpan.textContent = '⚡ PULSE';
    pulseBtn.appendChild(pulseSpan);
    pulseBtn.title = 'Trigger Cybernetic Energy Shockwave';
    pulseBtn.onclick = () => {
      (window as any).__liquidChromeHero?.triggerLiquidRipple();
    };

    this.chapterHud.appendChild(dot);
    this.chapterHud.appendChild(this.chapterLabel);
    this.chapterHud.appendChild(this.percentLabel);
    this.chapterHud.appendChild(pulseBtn);

    document.body.appendChild(this.chapterHud);
  }

  private initSections() {
    const computeOffsets = () => {
      this.sectionOffsets = [];
      for (const sec of this.sections) {
        sec.element = document.getElementById(sec.id);
        if (sec.element) {
          const rect = sec.element.getBoundingClientRect();
          this.sectionOffsets.push({
            id: sec.id,
            label: sec.label,
            offsetTop: rect.top + window.scrollY,
          });
        }
      }
    };

    computeOffsets();
    window.addEventListener('resize', computeOffsets, { passive: true });
    window.addEventListener('load', computeOffsets, { passive: true });
  }

  private navLinksCache: { el: HTMLAnchorElement; href: string }[] = [];

  private initSmoothScroll() {
    try {
      this.lenis = new Lenis({
        duration: 0.82,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 0.98,
        touchMultiplier: 1.5,
      });

      const raf = (time: number) => {
        this.lenis?.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);

      (window as any).__lenis = this.lenis;
    } catch (e) {
      console.warn('Lenis smooth scroll fallback to native', e);
    }
  }

  private setupScrollListener() {
    // Cache navLinks once to avoid DOM queries on every scroll frame (120 FPS optimization)
    const links = document.querySelectorAll<HTMLAnchorElement>('.dossier-nav a');
    this.navLinksCache = Array.from(links).map((el) => ({
      el,
      href: el.getAttribute('href') || ''
    }));

    const update = () => {
      this.scrollTicking = false;
      const scrollY = this.cachedScrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.max(0, Math.min(100, Math.round((scrollY / maxScroll) * 100)));

      this.percentLabel.textContent = `${pct}%`;

      const midY = scrollY + window.innerHeight * 0.4;
      let currentLabel = this.sections[0].label;
      let activeId = this.sections[0].id;

      for (let i = 0; i < this.sectionOffsets.length; i++) {
        if (midY >= this.sectionOffsets[i].offsetTop) {
          currentLabel = this.sectionOffsets[i].label;
          activeId = this.sectionOffsets[i].id;
        }
      }

      this.chapterLabel.textContent = currentLabel;

      const targetHref = `#${activeId}`;
      for (let i = 0; i < this.navLinksCache.length; i++) {
        const item = this.navLinksCache[i];
        if (item.href === targetHref) {
          item.el.classList.add('active');
        } else {
          item.el.classList.remove('active');
        }
      }
    };

    const handleScroll = (y: number) => {
      this.cachedScrollY = y;
      if (!this.scrollTicking) {
        this.scrollTicking = true;
        requestAnimationFrame(update);
      }
    };

    if (this.lenis) {
      this.lenis.on('scroll', (e: any) => handleScroll(e.scroll));
    } else {
      window.addEventListener('scroll', () => handleScroll(window.scrollY), { passive: true });
    }

    handleScroll(window.scrollY);
  }

  private setupKineticReveals() {
    const targets = document.querySelectorAll(`
      #hero-panels,
      #hero-role,
      #hero-cta,
      .section-tag,
      .section-title,
      .bio-lead,
      .bio-sub,
      .metric-card,
      .carousel-section,
      .thought-card,
      .contact-wrap
    `);

    targets.forEach((el, idx) => {
      el.classList.add('therma-reveal');
      const stagger = (idx % 4) + 1;
      el.classList.add(`therma-delay-${stagger}`);
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const el = entry.target as HTMLElement;
        if (entry.isIntersecting) {
          el.classList.add('in-view');
          if (el.classList.contains('metric-card')) {
            this.animateMetricNumber(el, true);
          }
        } else {
          // Reversible reveal so scrolling UP or DOWN re-animates every section
          el.classList.remove('in-view');
        }
      });
    }, {
      threshold: 0.06,
      rootMargin: '20px 0px -10px 0px',
    });

    targets.forEach((el) => observer.observe(el));
  }

  private animateMetricNumber(card: HTMLElement, inView: boolean) {
    const numEl = card.querySelector('.metric-num') as HTMLElement | null;
    if (!numEl) return;

    if (!numEl.dataset.original) {
      numEl.dataset.original = numEl.textContent || '';
    }
    const orig = numEl.dataset.original;

    if (!inView) return;

    const match = orig.match(/^(\d+)(.*)$/);
    if (!match) return;

    const targetVal = parseInt(match[1], 10);
    const suffix = match[2];
    const duration = 850;
    const startTime = performance.now();

    const updateCount = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 4);
      const current = Math.floor(ease * targetVal);

      numEl.textContent = `${current}${suffix}`;

      if (progress < 1) {
        requestAnimationFrame(updateCount);
      } else {
        numEl.textContent = orig;
      }
    };

    requestAnimationFrame(updateCount);
  }

  private setupCapstoneOpenAnimation() {
    const flows = document.querySelectorAll<HTMLElement>('.capstone-flow, .timeline-list');
    if (flows.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const el = entry.target as HTMLElement;
        if (entry.isIntersecting) {
          el.classList.add('is-opened');
        } else {
          el.classList.remove('is-opened');
        }
      });
    }, {
      threshold: 0.08,
      rootMargin: '0px 0px -20px 0px',
    });

    flows.forEach((flow) => observer.observe(flow));
  }

  private setup3DCardTilt() {
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const cards = document.querySelectorAll<HTMLElement>('.metric-card, .stage-card, .timeline-item, .thought-card');

    cards.forEach((card) => {
      let rect: DOMRect | null = null;

      card.addEventListener('mouseenter', () => {
        rect = card.getBoundingClientRect();
      }, { passive: true });

      card.addEventListener('mousemove', (e) => {
        if (card.classList.contains('stage-card') && !card.closest('.capstone-flow.is-opened')) return;
        if (card.classList.contains('timeline-item') && !card.closest('.timeline-list.is-opened')) return;

        if (!rect) rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotX = -((y - centerY) / centerY) * 7.5;
        const rotY = ((x - centerX) / centerX) * 8.5;

        card.style.transform = `perspective(800px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px)`;
        card.style.boxShadow = `0 16px 36px rgba(0, 0, 0, 0.6), 0 0 20px rgba(226, 232, 245, 0.12)`;
        card.style.borderColor = 'rgba(226, 232, 245, 0.4)';
      }, { passive: true });

      card.addEventListener('mouseleave', () => {
        rect = null;
        card.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) translateY(0)';
        card.style.boxShadow = '';
        card.style.borderColor = '';
      });
    });
  }

  private setupSmoothAnchorScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;

        const targetEl = document.querySelector(href) as HTMLElement | null;
        if (targetEl) {
          e.preventDefault();
          if (this.lenis) {
            this.lenis.scrollTo(targetEl, { offset: -60, duration: 1.1 });
          } else {
            targetEl.scrollIntoView({ behavior: 'smooth' });
          }
        }
      });
    });
  }
}

// Auto-initialize
document.addEventListener('DOMContentLoaded', () => {
  new ThermaMotionEngine();
});