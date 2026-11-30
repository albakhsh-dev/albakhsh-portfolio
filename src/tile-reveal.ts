// -------------------------------------------------------------
// TILE REVEAL SCROLL CONTROLLER FOR SKILLS & SYSTEMS MATRIX (OPTIMIZED)
// 10 Core Skill Cards flying in on scroll with Idle Loop Gating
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
    this.cards = Array.from(this.container.querySelectorAll('.skill-card-tile'));
    this.bars = Array.from(this.container.querySelectorAll('.skill-card-bar-fill'));

    this.tick = this.tick.bind(this);
    this.setupEvents();
  }

  setupEvents() {
    const onScroll = () => {
      this.scrollScheduled = false;
      if (!this.isVisible) return;

      const rect = this.container.getBoundingClientRect();
      const vh = window.innerHeight;

      // 1. Entrance from bottom (scrolling down into #skills)
      const enterStart = vh * 0.95;
      const enterEnd = vh * 0.25;
      const enterProgress = Math.max(0, Math.min(1, (enterStart - rect.top) / (enterStart - enterEnd)));

      // 2. Exit through top (scrolling down past #skills into #capstone)
      const exitStart = vh * 0.70;
      const exitEnd = -60;
      const exitProgress = Math.max(0, Math.min(1, (exitStart - rect.bottom) / (exitStart - exitEnd)));

      const netProgress = enterProgress * (1 - exitProgress);
      if (Math.abs(netProgress - this.targetProgress) > 0.005) {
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

    // Viewport gating
    const observer = new IntersectionObserver((entries) => {
      this.isVisible = entries[0].isIntersecting;
      if (this.isVisible) {
        onScroll();
      } else {
        this.isTicking = false;
        cancelAnimationFrame(this.animId);
      }
    }, { rootMargin: '100px 0px 100px 0px' });

    observer.observe(this.container);

    window.addEventListener('scroll', scheduleScroll, { passive: true });
    window.addEventListener('resize', scheduleScroll, { passive: true });
  }

  requestTick() {
    if (!this.isTicking && this.isVisible) {
      this.isTicking = true;
      cancelAnimationFrame(this.animId);
      this.animId = requestAnimationFrame(this.tick);
    }
  }

  applyProgress(p: number) {
    const isMobile = window.innerWidth < 768;
    const cols = isMobile ? 1 : (window.innerWidth < 1200 ? 2 : 4);

    for (let i = 0; i < this.cards.length; i++) {
      const card = this.cards[i];
      const bar = this.bars[i];
      const targetPct = Number(card.getAttribute('data-target-pct') || 90);

      const col = i % cols;
      const row = Math.floor(i / cols);

      const enterFromTop = col % 2 === 1;
      const flightDistance = isMobile ? 160 : (enterFromTop ? -320 : 320);
      const flightRotation = isMobile ? 0 : (enterFromTop ? 3.0 : -3.0);

      const delay = (col * 0.07) + (row * 0.05);
      const cardProgress = Math.max(0, Math.min(1, (p - delay) / (1 - delay)));
      const ease = 1 - Math.pow(1 - cardProgress, 3);

      const currentY = (1 - ease) * flightDistance;
      const currentRot = (1 - ease) * flightRotation;
      const opacity = Math.min(1, ease * 1.6);

      card.style.transform = `translate3d(0, ${currentY.toFixed(2)}px, 0) rotate(${currentRot.toFixed(2)}deg)`;
      card.style.opacity = opacity.toFixed(3);

      if (bar) {
        const barProgress = Math.max(0, (cardProgress - 0.40) / 0.60);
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
    if (Math.abs(diff) < 0.001) {
      this.progress = this.targetProgress;
      this.applyProgress(this.progress);
      this.isTicking = false;
      return; // Sleep loop when settled!
    }

    this.progress += diff * 0.12;
    this.applyProgress(this.progress);

    this.animId = requestAnimationFrame(this.tick);
  }
}

// -------------------------------------------------------------
// Auto-Init on DOM Ready
// -------------------------------------------------------------
let skillTileRevealInstance: SkillTileRevealEngine | null = null;

function initSkillTileReveal() {
  const container = document.getElementById('skills-tile-grid');
  if (!container) return;

  skillTileRevealInstance = new SkillTileRevealEngine(container);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSkillTileReveal);
} else {
  initSkillTileReveal();
}