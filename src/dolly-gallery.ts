// --------------------------------------------------------------------------
// DOLLY 3D DEPTH FLOW GALLERY (React Bits Pro Spec)
// Active card large, bright and focal; inactive cards horizontally offset,
// scaled down and darkened in depth (matching Dolomites landscape reference).
// Complete scroll isolation toggle: scroll certificates without scrolling site.
// --------------------------------------------------------------------------

import { CERTS } from './concave-carousel';

export interface DollyCertItem {
  id?: string;
  number?: string;
  title: string;
  subtitle?: string;
  category: string;
  image: string;
  badge?: string;
  skills?: string[];
  desc?: string;
}

export type CertScrollMode = 'certs' | 'site';

export class DollyGalleryEngine {
  private container: HTMLElement;
  private sectionEl: HTMLElement | null = null;
  private items: DollyCertItem[] = [];
  private cardEls: HTMLElement[] = [];
  private scrimEls: HTMLElement[] = [];
  private corridorEl!: HTMLElement;

  private perspective = 1100;

  public progress = 0;
  private targetProgress = 0;
  private animId = 0;
  private lastTickTime = 0;
  private isVisible = true;
  private isDestroyed = false;

  private isDragging = false;
  private isScrubbing = false;
  private dragAxis: 'none' | 'x' | 'y' = 'none';
  private dragPointerType = 'mouse';
  private hasDragged = false;
  private dragDistance = 0;
  private startX = 0;
  private startY = 0;
  private startProgress = 0;

  private snapTimer: number | null = null;

  private activeIndex = 0;
  private lastFocalIdx = -1;
  public scrollMode: CertScrollMode = 'site';

  private isTicking = false;
  private lastOpenTime = 0;

  public openCard(index: number) {
    const now = Date.now();
    if (now - this.lastOpenTime < 350) return;
    this.lastOpenTime = now;
    if ((window as any).openCertLightbox) {
      (window as any).openCertLightbox(index);
    } else if ((window as any).open3DCertModal) {
      (window as any).open3DCertModal(index);
    }
  }

  public wakeUp() {
    if ((window as any).__certLightboxOpen) return;
    if (!this.isTicking && !this.isDestroyed && this.isVisible) {
      this.isTicking = true;
      this.lastTickTime = 0;
      cancelAnimationFrame(this.animId);
      this.animId = requestAnimationFrame(this.tick);
    }
  }

  constructor(container: HTMLElement, items: DollyCertItem[]) {
    this.container = container;
    this.items = items;

    this.createDom();
    this.setupEvents();
    this.setupVisibilityObserver();

    this.tick = this.tick.bind(this);
    this.isTicking = true;
    this.animId = requestAnimationFrame(this.tick);
  }

  private createDom() {
    this.container.replaceChildren();
    // Do NOT set data-lenis-prevent by default so the page scrolls completely normally
    this.container.removeAttribute('data-lenis-prevent');
    this.container.style.perspective = `${this.perspective}px`;
    this.container.style.overflow = 'hidden';
    this.container.style.position = 'relative';
    this.container.style.userSelect = 'none';

    // 3D Corridor
    this.corridorEl = document.createElement('div');
    this.corridorEl.className = 'dolly-corridor';
    this.corridorEl.style.position = 'absolute';
    this.corridorEl.style.inset = '0';
    this.corridorEl.style.display = 'flex';
    this.corridorEl.style.alignItems = 'center';
    this.corridorEl.style.justifyContent = 'center';
    this.corridorEl.style.transformStyle = 'preserve-3d';
    this.corridorEl.style.pointerEvents = 'none';
    this.container.appendChild(this.corridorEl);

    // Create 3D cards (Zero-glitter GPU composited layers — no CSS filter or per-frame shadow thrashing)
    this.scrimEls = [];
    this.cardEls = this.items.map((item, index) => {
      const card = document.createElement('div');
      card.className = 'dolly-card';
      card.style.position = 'absolute';
      card.style.top = '50%';
      card.style.left = '50%';
      card.style.width = 'min(520px, 84vw)';
      card.style.aspectRatio = '1.414 / 1';
      card.style.borderRadius = '16px';
      card.style.overflow = 'hidden';
      card.style.backgroundColor = '#08090d';
      card.style.border = '1px solid rgba(226, 232, 245, 0.24)';
      card.style.boxShadow = '0 22px 54px rgba(0, 0, 0, 0.86)';
      card.style.pointerEvents = 'auto';
      card.style.cursor = 'pointer';
      card.style.willChange = 'transform, opacity';
      card.style.backfaceVisibility = 'hidden';
      card.style.transformStyle = 'flat';

      // Certificate Image (WebP + lazy-loaded for offscreen cards)
      const img = document.createElement('img');
      img.src = item.image;
      img.alt = item.title;
      img.width = 520;
      img.height = 368;
      img.loading = index < 2 ? 'eager' : 'lazy';
      img.decoding = 'async';
      img.style.width = '100%';
      img.style.height = '100%';
      img.style.objectFit = 'cover';
      img.style.objectPosition = 'top center';
      img.style.display = 'block';
      img.style.userSelect = 'none';
      img.style.backfaceVisibility = 'hidden';
      img.style.transform = 'translateZ(0)';
      img.draggable = false;
      card.appendChild(img);

      // Subtle Specular Edge Glare
      const glare = document.createElement('div');
      glare.className = 'dolly-glare';
      glare.style.position = 'absolute';
      glare.style.inset = '0';
      glare.style.background = 'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, transparent 55%, rgba(226,232,245,0.04) 100%)';
      glare.style.pointerEvents = 'none';
      card.appendChild(glare);

      // Pure GPU Compositor Depth Scrim (replaces CSS `filter: brightness()` that caused text shimmer)
      const scrim = document.createElement('div');
      scrim.className = 'dolly-scrim';
      scrim.style.position = 'absolute';
      scrim.style.inset = '0';
      scrim.style.backgroundColor = '#030407';
      scrim.style.opacity = '0';
      scrim.style.pointerEvents = 'none';
      scrim.style.willChange = 'opacity';
      card.appendChild(scrim);
      this.scrimEls.push(scrim);

      // Direct Certificate Click Handler: Click directly on certificate to view in full view!
      card.setAttribute('data-cert-index', String(index));
      card.style.cursor = 'pointer';

      card.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.hasDragged || this.dragDistance > 6) return;
        this.openCard(index);
      });

      this.corridorEl.appendChild(card);
      return card;
    });

    this.updatePagination();
  }

  public setScrollMode(mode: CertScrollMode) {
    this.scrollMode = mode;
    (window as any).currentCertScrollMode = mode;
    const section = this.sectionEl || (this.container.closest('.carousel-section') as HTMLElement | null);
    this.sectionEl = section;

    if (this.scrollMode === 'certs') {
      this.container.setAttribute('data-lenis-prevent', 'true');
      if (section) section.classList.add('wheel-active');
    } else {
      this.container.removeAttribute('data-lenis-prevent');
      if (section) section.classList.remove('wheel-active');
      if ((window as any).__lenis) {
        (window as any).__lenis.start();
      }
    }

    const desktopHint = document.getElementById('cert-desktop-hint');
    if (desktopHint) {
      desktopHint.textContent = mode === 'certs'
        ? 'SCROLL TO BROWSE CERTIFICATES · CLICK OUTSIDE OR ESC TO EXIT'
        : 'CLICK BACKDROP TO SCROLL · DRAG OR CLICK CARD';
    }
  }

  private setupEvents() {
    const maxIdx = Math.max(0, this.items.length - 1);
    this.sectionEl = this.container.closest('.carousel-section') as HTMLElement | null;
    const wheelSurface = this.sectionEl || this.container;

    // 1. Desktop Click-Black-Backdrop-To-Scroll Certificates (Never Traps Default Scroll!):
    //    - By default (`scrollMode === 'site'`), vertical page scrolling NEVER gets caught or stuck.
    //    - Clicking the dark obsidian backdrop inside `.carousel-section` (outside white cards/buttons)
    //      activates vertical wheel certificate scrolling (`scrollMode = 'certs'`).
    //    - Horizontal trackpad swipe always scrubs smoothly.
    if (this.sectionEl) {
      this.sectionEl.addEventListener('click', (e: MouseEvent) => {
        if (!window.matchMedia('(pointer: fine)').matches) return;
        if (this.hasDragged || this.dragDistance > 6) return;

        const target = e.target as HTMLElement | null;
        if (!target) return;

        // Clicking badge turns wheel mode off cleanly
        if (target.closest('#cert-wheel-badge')) {
          this.setScrollMode('site');
          return;
        }

        // Ignore clicks on certificate cards, filter buttons, scrubber, or links
        if (target.closest('.dolly-card, .cert-btn, #cert-scrubber-track, button, a, input, select, textarea')) {
          return;
        }

        this.setScrollMode(this.scrollMode === 'certs' ? 'site' : 'certs');
      });
    }

    // Clicking anywhere outside the showroom box or pressing Escape returns immediately to normal site scroll
    document.addEventListener('click', (e: MouseEvent) => {
      if (this.scrollMode !== 'certs') return;
      const target = e.target as Node | null;
      const root = this.sectionEl || this.container;
      if (target && !root.contains(target)) {
        this.setScrollMode('site');
      }
    });

    window.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Escape' && this.scrollMode === 'certs') {
        this.setScrollMode('site');
      }
    });

    window.addEventListener('resize', () => {
      if (!this.isDestroyed) this.renderCards();
    }, { passive: true });

    // Wheel listener on the showroom box: vertical wheel scrolls certificates ONLY when active ('certs')
    wheelSurface.addEventListener('wheel', (e: WheelEvent) => {
      if ((window as any).__certLightboxOpen) return;
      const modal = document.getElementById('modal-3d-cert');
      if (modal && modal.classList.contains('open')) return;

      const isHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (!isHorizontal && this.scrollMode !== 'certs') {
        // Default state: let the webpage scroll 100% normally without ever getting stuck!
        return;
      }

      let rawDelta = isHorizontal ? e.deltaX : e.deltaY;
      if (e.deltaMode === 1) rawDelta *= 34;
      else if (e.deltaMode === 2) rawDelta *= 400;
      if (Math.abs(rawDelta) < 0.5) return;

      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();

      const delta = rawDelta * 0.0022;
      this.targetProgress = Math.max(0, Math.min(maxIdx, this.targetProgress + delta));
      this.wakeUp();

      if (this.snapTimer !== null) {
        window.clearTimeout(this.snapTimer);
      }
      this.snapTimer = window.setTimeout(() => {
        if (!this.isDragging && !this.isScrubbing) {
          this.targetProgress = Math.round(this.targetProgress);
          this.wakeUp();
        }
      }, 380);
    }, { passive: false });

    const wheelBadge = document.getElementById('cert-wheel-badge');
    if (wheelBadge) {
      wheelBadge.addEventListener('keydown', (e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.setScrollMode('site');
        }
      });
    }

    // Interactive Bottom Scrubber Bar (click, drag, keyboard accessible)
    const scrubberTrack = document.getElementById('cert-scrubber-track');
    if (scrubberTrack) {
      const scrubFromClientX = (clientX: number) => {
        const rect = scrubberTrack.getBoundingClientRect();
        if (!rect.width) return;
        const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        this.targetProgress = ratio * maxIdx;
        this.wakeUp();
      };

      scrubberTrack.addEventListener('pointerdown', (e: PointerEvent) => {
        e.preventDefault();
        e.stopPropagation();
        this.isScrubbing = true;
        try { scrubberTrack.setPointerCapture(e.pointerId); } catch (_) { }
        scrubFromClientX(e.clientX);
      });

      scrubberTrack.addEventListener('pointermove', (e: PointerEvent) => {
        if (!this.isScrubbing) return;
        scrubFromClientX(e.clientX);
      });

      const endScrub = (e: PointerEvent) => {
        if (!this.isScrubbing) return;
        this.isScrubbing = false;
        try {
          if (scrubberTrack.hasPointerCapture(e.pointerId)) {
            scrubberTrack.releasePointerCapture(e.pointerId);
          }
        } catch (_) { }
        this.targetProgress = Math.round(this.targetProgress);
        this.wakeUp();
      };

      scrubberTrack.addEventListener('pointerup', endScrub);
      scrubberTrack.addEventListener('pointercancel', endScrub);

      scrubberTrack.addEventListener('keydown', (e: KeyboardEvent) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          this.navigate(1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          this.navigate(-1);
        }
      });
    }

    this.container.addEventListener('mouseleave', () => {
      if (this.isDragging) {
        this.isDragging = false;
        this.targetProgress = Math.round(this.targetProgress);
        this.wakeUp();
      }
    });

    // Pointer Drag (Desktop horizontal drag + Mobile Left/Right horizontal swipe ONLY;
    // vertical mobile swipe always yields cleanly to webpage scroll!)
    this.container.addEventListener('pointerdown', (e) => {
      if ((e.target as HTMLElement).closest('button, a, input, select, textarea, .stage-nav-arrow, .carousel-pill-arrow, .cert-btn, #cert-wheel-badge')) {
        return;
      }
      this.isDragging = true;
      this.dragAxis = 'none';
      this.dragPointerType = e.pointerType || 'mouse';
      this.hasDragged = false;
      this.dragDistance = 0;
      this.startX = e.clientX;
      this.startY = e.clientY;
      this.startProgress = this.targetProgress;
      // Note: Do NOT setPointerCapture on pointerdown, so click events dispatch normally and touch pan-y stays free!
      this.wakeUp();
    });

    this.container.addEventListener('pointermove', (e) => {
      if (!this.isDragging) return;
      const dx = this.startX - e.clientX;
      const dy = this.startY - e.clientY;
      this.dragDistance = Math.hypot(dx, dy);

      if (this.dragPointerType === 'touch') {
        if (this.dragAxis === 'none' && this.dragDistance > 8) {
          if (Math.abs(dy) > Math.abs(dx)) {
            // Vertical finger scroll on mobile -> cancel certificate swipe & let browser scroll the webpage freely!
            this.dragAxis = 'y';
            this.isDragging = false;
            return;
          }
          this.dragAxis = 'x';
        }
        if (this.dragAxis !== 'x') return;

        this.hasDragged = true;
        try {
          if (!this.container.hasPointerCapture(e.pointerId)) {
            this.container.setPointerCapture(e.pointerId);
          }
        } catch (_) { }
        const mobileDivisor = Math.max(185, window.innerWidth * 0.52);
        this.targetProgress = Math.max(0, Math.min(maxIdx, this.startProgress + (dx / mobileDivisor)));
        this.wakeUp();
        return;
      }

      // Desktop mouse drag (horizontal only, smooth glide)
      if (this.dragDistance > 6) {
        this.hasDragged = true;
        try {
          if (!this.container.hasPointerCapture(e.pointerId)) {
            this.container.setPointerCapture(e.pointerId);
          }
        } catch (_) { }
      }
      if (Math.abs(dx) > 4) {
        this.targetProgress = Math.max(0, Math.min(maxIdx, this.startProgress + (dx / 280)));
        this.wakeUp();
      }
    });

    const onPointerUp = (e: PointerEvent) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      try {
        if (this.container.hasPointerCapture(e.pointerId)) {
          this.container.releasePointerCapture(e.pointerId);
        }
      } catch (_) { }

      // Click fallback: If pointer released without dragging, open clicked certificate!
      if (!this.hasDragged && this.dragDistance <= 6) {
        const target = e.target as HTMLElement;
        const cardEl = target ? (target.closest('.dolly-card') as HTMLElement) : null;
        if (cardEl) {
          const idxStr = cardEl.getAttribute('data-cert-index');
          const idx = idxStr !== null ? parseInt(idxStr, 10) : -1;
          if (idx >= 0) {
            this.openCard(idx);
          }
        }
      } else if (this.dragPointerType === 'touch' && this.dragAxis === 'x') {
        // Directional flick bias on mobile swipe so even short swipes feel snappy left/right
        const dx = this.startX - e.clientX;
        const flickThreshold = 36;
        if (Math.abs(dx) > flickThreshold && Math.abs(this.targetProgress - this.startProgress) < 0.5) {
          this.targetProgress = Math.max(0, Math.min(maxIdx, Math.round(this.startProgress) + (dx > 0 ? 1 : -1)));
        } else {
          this.targetProgress = Math.round(this.targetProgress);
        }
        this.wakeUp();
        setTimeout(() => {
          this.hasDragged = false;
          this.dragDistance = 0;
          this.dragAxis = 'none';
        }, 50);
        return;
      }

      this.targetProgress = Math.round(this.targetProgress);
      this.wakeUp();
      setTimeout(() => {
        this.hasDragged = false;
        this.dragDistance = 0;
        this.dragAxis = 'none';
      }, 50);
    };

    this.container.addEventListener('pointerup', onPointerUp);
    this.container.addEventListener('pointercancel', onPointerUp);

    // Delegated click listener as ultimate safety fallback
    this.container.addEventListener('click', (e) => {
      if (this.hasDragged || this.dragDistance > 6) return;
      const target = e.target as HTMLElement;
      if (target.closest('button, a, input, select, textarea, .stage-nav-arrow, .carousel-pill-arrow, .cert-btn')) {
        return;
      }
      const cardEl = target.closest('.dolly-card') as HTMLElement;
      if (cardEl) {
        const idxStr = cardEl.getAttribute('data-cert-index');
        const idx = idxStr !== null ? parseInt(idxStr, 10) : -1;
        if (idx >= 0) {
          this.openCard(idx);
        }
      }
    });

    // Keyboard navigation
    window.addEventListener('keydown', (e) => {
      if (!this.isVisible || document.hidden) return;
      const modal = document.getElementById('modal-3d-cert');
      if (modal && modal.classList.contains('open')) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        this.navigate(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        this.navigate(-1);
      }
    });
  }

  private setupVisibilityObserver() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        this.isVisible = entry.isIntersecting;
        if (this.isVisible) {
          this.wakeUp();
        }
      });
    }, { threshold: 0.05 });

    observer.observe(this.container);
  }

  public navigate(dir: number) {
    const current = Math.round(this.targetProgress);
    const total = this.items.length;
    let next = current + dir;

    if (next >= total) {
      // Seamless forward wrap from 10th certificate to 1st
      this.progress = -0.5;
      this.targetProgress = 0;
      this.wakeUp();
      return;
    }

    if (next < 0) {
      // Seamless backward wrap from 1st certificate to 10th
      this.progress = total - 0.5;
      this.targetProgress = total - 1;
      this.wakeUp();
      return;
    }

    this.targetProgress = next;
    this.wakeUp();
  }

  public jumpTo(index: number, immediate: boolean = false) {
    this.targetProgress = Math.max(0, Math.min(this.items.length - 1, index));
    if (immediate) {
      this.progress = this.targetProgress;
      this.renderCards();
      this.updatePagination();
    } else {
      this.wakeUp();
    }
  }

  private tick(timestamp?: number) {
    if (this.isDestroyed || (window as any).__certLightboxOpen) {
      this.isTicking = false;
      this.lastTickTime = 0;
      return;
    }

    if (!this.isVisible || document.hidden) {
      this.isTicking = false;
      this.lastTickTime = 0;
      return;
    }

    const now = typeof timestamp === 'number' ? timestamp : performance.now();
    const dt = this.lastTickTime ? Math.min(0.05, Math.max(0.001, (now - this.lastTickTime) / 1000)) : (1 / 60);
    this.lastTickTime = now;

    // Frame-rate independent exponential smoothing (identical butter-smooth glide at 60/120/144Hz)
    const diff = this.targetProgress - this.progress;
    if (Math.abs(diff) < 0.00025 && !this.isDragging && !this.isScrubbing) {
      this.progress = this.targetProgress;
      this.renderCards();
      this.isTicking = false;
      this.lastTickTime = 0;
      return; // Sleep RAF loop when settled! 0% CPU & 0% GPU overhead
    }

    this.isTicking = true;
    this.animId = requestAnimationFrame(this.tick);

    const alpha = 1 - Math.exp(-9.5 * dt);
    this.progress += diff * alpha;
    this.renderCards();
  }

  private renderCards() {
    const closest = Math.max(0, Math.min(this.items.length - 1, Math.round(this.progress)));
    if (closest !== this.activeIndex) {
      this.activeIndex = closest;
      this.updatePagination();
    }

    const stageW = this.container.clientWidth || window.innerWidth;
    const isMobile = window.innerWidth < 768;
    const total = this.items.length;

    // Update subtle focal border class only when active index changes (zero per-frame shadow thrash)
    if (closest !== this.lastFocalIdx) {
      if (this.lastFocalIdx >= 0 && this.cardEls[this.lastFocalIdx]) {
        this.cardEls[this.lastFocalIdx].classList.remove('is-focal');
      }
      if (this.cardEls[closest]) {
        this.cardEls[closest].classList.add('is-focal');
      }
      this.lastFocalIdx = closest;
    }

    const laneWidth = Math.min(310, Math.max(200, stageW * 0.235));
    const mobileStep = Math.round(Math.min(315, stageW * 0.88));

    for (let i = 0; i < total; i++) {
      const card = this.cardEls[i];
      const scrim = this.scrimEls[i];
      if (!card) continue;

      const d = i - this.progress;
      const absD = Math.abs(d);

      if (isMobile) {
        // Mobile Horizontal Left/Right CoverFlow Track
        if (absD > 2.3) {
          card.style.visibility = 'hidden';
          card.style.opacity = '0';
          card.style.pointerEvents = 'none';
          continue;
        }

        card.style.visibility = 'visible';
        const x = d * mobileStep;
        const z = -absD * 140;
        const scale = 1.0 / (1.0 + absD * 0.22);
        const opacity = absD > 1.5 ? Math.max(0, 1.0 - (absD - 1.5) / 0.8) : 1.0;
        const scrimOpacity = Math.min(0.68, absD * 0.36);
        const zIndex = Math.round(300 - absD * 50);

        card.style.transform = `translate3d(-50%, -50%, 0) translate3d(${x.toFixed(1)}px, 0, ${z.toFixed(1)}px) scale(${scale.toFixed(4)})`;
        card.style.opacity = opacity.toFixed(3);
        card.style.zIndex = `${zIndex}`;
        card.style.pointerEvents = absD < 1.2 ? 'auto' : 'none';
        if (scrim) scrim.style.opacity = scrimOpacity.toFixed(3);
        continue;
      }

      // Desktop Two-Lane React Bits Pro Dolly Corridor (Left = even cards, Right = odd cards)
      // Cards stay smoothly in their own lanes flying forward past the camera in Z without crossing over!
      if (d < -0.65 || d > 3.2) {
        card.style.visibility = 'hidden';
        card.style.opacity = '0';
        card.style.pointerEvents = 'none';
        continue;
      }

      card.style.visibility = 'visible';
      const side = (i % 2 === 0) ? -1 : 1;

      let x = 0;
      let z = 0;
      let scale = 1.0;
      let opacity = 1.0;
      let scrimOpacity = 0;
      let zIndex = 100;

      if (d < 0) {
        // Gliding smoothly forward past the camera in its own lane (-0.65 <= d < 0)
        const u = -d;
        x = side * (laneWidth + u * 110);
        z = u * 340;
        scale = 1.0 + u * 0.14;
        opacity = Math.max(0, 1.0 - Math.pow(u / 0.60, 1.25));
        scrimOpacity = Math.min(0.32, u * 0.42);
        zIndex = 340;
        card.style.pointerEvents = u < 0.25 ? 'auto' : 'none';
      } else {
        // Approaching smoothly along the Z-depth hallway (0 <= d <= 3.2)
        x = side * (laneWidth * Math.max(0.46, 1.0 - d * 0.165));
        z = -d * 340;
        scale = 1.0 / (1.0 + d * 0.30);
        opacity = d > 2.3 ? Math.max(0, 1.0 - (d - 2.3) / 0.9) : 1.0;
        scrimOpacity = Math.min(0.80, d * 0.27);
        zIndex = Math.round(300 - d * 55);
        card.style.pointerEvents = d < 2.2 ? 'auto' : 'none';
      }

      card.style.transform = `translate3d(-50%, -50%, 0) translate3d(${x.toFixed(1)}px, 0, ${z.toFixed(1)}px) scale(${scale.toFixed(4)})`;
      card.style.opacity = opacity.toFixed(3);
      card.style.zIndex = `${zIndex}`;
      if (scrim) scrim.style.opacity = scrimOpacity.toFixed(3);
    }

    this.updateScrubber(this.progress);
  }

  private updateScrubber(progress: number) {
    const maxIdx = Math.max(1, this.items.length - 1);
    const pct = Math.max(0, Math.min(100, (progress / maxIdx) * 100));
    const fill = document.getElementById('cert-scrubber-fill');
    const thumb = document.getElementById('cert-scrubber-thumb');
    const track = document.getElementById('cert-scrubber-track');
    if (fill) fill.style.width = `${pct.toFixed(2)}%`;
    if (thumb) thumb.style.left = `${pct.toFixed(2)}%`;
    if (track) track.setAttribute('aria-valuenow', String(this.activeIndex + 1));
  }

  private updatePagination() {
    const idxEl = document.getElementById('c-status-idx');
    const titleEl = document.getElementById('c-status-title');

    const total = this.items.length;
    const current = this.activeIndex;
    const item = this.items[current];

    if (idxEl) {
      idxEl.textContent = `${String(current + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    }

    if (titleEl && item) {
      titleEl.textContent = item.title.toUpperCase();
    }

    // Update dots row if available
    const dotsRow = document.getElementById('carousel-dots-row');
    if (dotsRow && dotsRow.children.length === 0) {
      dotsRow.replaceChildren();
      for (let i = 0; i < total; i++) {
        const dot = document.createElement('button');
        dot.className = 'carousel-dot';
        dot.id = 'dolly-dot-' + i;
        dot.title = `Jump to Certificate ${i + 1}`;
        dot.addEventListener('click', () => this.jumpTo(i));
        dotsRow.appendChild(dot);
      }
    }

    for (let i = 0; i < total; i++) {
      const dot = document.getElementById('dolly-dot-' + i) || document.getElementById('c-dot-' + i);
      if (dot) {
        dot.classList.toggle('active', i === current);
      }
    }
  }

  public destroy() {
    this.isDestroyed = true;
    cancelAnimationFrame(this.animId);
  }
}

// Global bootstrap for portfolio
let dollyInstance: DollyGalleryEngine | null = null;

export function initDollyGallery() {
  const container = document.getElementById('dolly-gallery-stage');
  if (!container) return;

  const raw = (window as any).CERTIFICATES;
  const certs = (raw && Array.isArray(raw) && raw.length > 0) ? raw : CERTS;

  dollyInstance = new DollyGalleryEngine(container, certs);
  (window as any).__dollyGallery = dollyInstance;
}

// Global scroll mode setter for HTML buttons
(window as any).setCertScrollMode = function (mode: CertScrollMode) {
  if (dollyInstance) {
    dollyInstance.setScrollMode(mode);
  }
};

(window as any).navigateCarousel = function (dir: number) {
  if (dollyInstance && ((window as any).currentGalleryMode === 'dolly' || !(window as any).currentGalleryMode)) {
    dollyInstance.navigate(dir);
  } else if ((window as any).__carouselInstance) {
    (window as any).__carouselInstance.navigate(dir);
  }
};

if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDollyGallery);
  } else {
    initDollyGallery();
  }
}
