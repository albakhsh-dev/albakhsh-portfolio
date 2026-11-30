// -------------------------------------------------------------
// TILE REVEAL SCROLL CONTROLLER FOR SKILLS MATRIX (OPTIMIZED)
// Reversible 60FPS scroll-driven flight/jump reveal on scroll UP & DOWN
// -------------------------------------------------------------

export class SkillTileRevealEngine {
  container: HTMLElement;
  cards: HTMLElement[] = [];
  bars: HTMLElement[] = [];

  progress = 0;
  targetProgress = 0;
  animId = 0;
  isTicking = false;
  isVisible = false;
  scrollScheduled = false;

  constructor(container: HTMLElement) {
    this.container = container;
    this.cards = Array.from(
      this.container.querySelectorAll('.skill-card-tile, .skill-cat-card')
    );
    this.bars = Array.from(this.container.querySelectorAll('.skill-card-bar-fill'));

    this.tick = this.tick.bind(this);
    this.applyProgress(0);
    this.setupEvents();
  }

  setupEvents() {
    const onScroll = () => {
      this.scrollScheduled = false;
      const rect = this.container.getBoundingClientRect();
      const vh = window.innerHeight;

      // 1. Entrance from bottom (scrolling down into #skills)
      const enterStart = vh * 0.98;
      const enterEnd = vh * 0.52;
      const enterProgress = Math.max(
        0,
        Math.min(1, (enterStart - rect.top) / Math.max(1, enterStart - enterEnd))
      );

      // 2. Exit through top (scrolling down past #skills or back up from below)
      const exitStart = vh * 0.32;
      const exitEnd = -60;
      const exitProgress = Math.max(
        0,
        Math.min(1, (exitStart - rect.bottom) / Math.max(1, exitStart - exitEnd))
      );

      const netProgress = enterProgress * (1 - exitProgress);
      if (Math.abs(netProgress - this.targetProgress) > 0.002) {
        this.targetProgress = netProgress;
        this.requestTick();
      }
    };

    const scheduleScroll = () => {
      if (!this.scrollScheduled && this.isVisible) {
        this.scrollScheduled = true;
        requestAnimationFrame(onScroll);
      }
    };

    // Viewport gating (re-activates cleanly on both scroll down and scroll up)
    const observer = new IntersectionObserver(
      (entries) => {
        this.isVisible = entries[0].isIntersecting;
        if (this.isVisible) {
          onScroll();
          this.requestTick();
        } else {
          const rect = this.container.getBoundingClientRect();
          const vh = window.innerHeight;
          // Reset progress to 0 whenever completely out of view so re-entry always jumps in
          if (rect.top >= vh || rect.bottom <= 0) {
            this.targetProgress = 0;
            this.progress = 0;
            this.applyProgress(0);
          }
          this.isTicking = false;
          cancelAnimationFrame(this.animId);
        }
      },
      { rootMargin: '120px 0px 120px 0px' }
    );

    observer.observe(this.container);

    window.addEventListener('scroll', scheduleScroll, { passive: true });
    window.addEventListener('resize', scheduleScroll, { passive: true });

    // Also subscribe to Lenis scroll events if mounted
    const attachLenis = () => {
      const lenis = (window as any).__lenis;
      if (lenis && typeof lenis.on === 'function') {
        lenis.on('scroll', scheduleScroll);
        return true;
      }
      return false;
    };
    if (!attachLenis()) {
      window.setTimeout(attachLenis, 150);
    }
  }

  requestTick() {
    if (!this.isTicking && this.isVisible) {
      this.isTicking = true;
      cancelAnimationFrame(this.animId);
      this.animId = requestAnimationFrame(this.tick);
    }
  }

  applyProgress(p: number) {
    const w = window.innerWidth;
    const isMobile = w < 700;
    const is3Grid = this.container.classList.contains('skills-3grid');
    const cols = isMobile
      ? 1
      : is3Grid
        ? w < 1080
          ? 2
          : 3
        : w < 1200
          ? 2
          : 4;

    for (let i = 0; i < this.cards.length; i++) {
      const card = this.cards[i];
      const bar = this.bars[i];
      const targetPct = Number(card.getAttribute('data-target-pct') || 90);

      const col = i % cols;
      const row = Math.floor(i / cols);

      const enterFromTop = col % 2 === 1;
      const flightDistance = isMobile ? 140 : enterFromTop ? -260 : 260;
      const flightRotation = isMobile ? 0 : enterFromTop ? 3.2 : -3.2;

      const delay = col * 0.08 + row * 0.05;
      const cardProgress = Math.max(0, Math.min(1, (p - delay) / Math.max(0.01, 1 - delay)));
      const ease = 1 - Math.pow(1 - cardProgress, 3);

      const currentY = (1 - ease) * flightDistance;
      const currentRot = (1 - ease) * flightRotation;
      const currentScale = 0.92 + ease * 0.08;
      const opacity = Math.min(1, ease * 1.55);

      card.style.transform = `translate3d(0, ${currentY.toFixed(2)}px, 0) rotate(${currentRot.toFixed(2)}deg) scale(${currentScale.toFixed(4)})`;
      card.style.opacity = opacity.toFixed(3);

      if (bar) {
        const barProgress = Math.max(0, (cardProgress - 0.4) / 0.6);
        const currentBarWidth = (barProgress * targetPct).toFixed(1);
        bar.style.width = `${currentBarWidth}%`;
      }
    }
  }

  tick() {
    if (!this.isVisible) {
      this.isTicking = false;
      return;
    }

    const diff = this.targetProgress - this.progress;
    if (Math.abs(diff) < 0.0015) {
      this.progress = this.targetProgress;
      this.applyProgress(this.progress);
      this.isTicking = false;
      return;
    }

    this.progress += diff * 0.14;
    this.applyProgress(this.progress);

    this.animId = requestAnimationFrame(this.tick);
  }
}

// -------------------------------------------------------------
// Auto-Init on DOM Ready
// -------------------------------------------------------------
function initSkillTileReveal() {
  const container =
    document.getElementById('skills-3grid') ||
    document.getElementById('skills-tile-grid');
  if (!container) return;

  (window as any).__skillTileReveal = new SkillTileRevealEngine(container);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSkillTileReveal);
} else {
  initSkillTileReveal();
}
