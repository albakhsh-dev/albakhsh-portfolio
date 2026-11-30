// -------------------------------------------------------------
// CYBERNETIC AI AGENT HUD RETICLE & TACTICAL TELEMETRY CURSOR
// Replaces outdated generic dot with high-tech precision crosshair,
// 4-corner targeting brackets, contextual action badge, sonar pings,
// and aerodynamic velocity physics.
// -------------------------------------------------------------

export class CyberneticAICursor {
  private container!: HTMLElement;
  private crosshair!: HTMLElement;
  private brackets!: HTMLElement;
  private hudTag!: HTMLElement;
  private tagText!: HTMLElement;

  private mouseX = -100;
  private mouseY = -100;
  private smoothX = -100;
  private smoothY = -100;
  private tagX = -100;
  private tagY = -100;

  private velocityX = 0;
  private velocityY = 0;
  private currentAngle = 0;
  private currentScale = 1;

  private isHovered = false;
  private isPressed = false;
  private isVisible = false;
  private currentMode = 'default';

  private animId = 0;
  private lastTime = performance.now();
  private lastMouseX = -100;
  private lastMouseY = -100;

  constructor() {
    // Only mount on desktop / fine pointer devices
    if (!window.matchMedia('(pointer: fine)').matches) return;

    this.injectStyles();
    this.createDom();
    this.setupEvents();

    this.tick = this.tick.bind(this);
    this.animId = requestAnimationFrame(this.tick);
  }

  private injectStyles() {
    const style = document.createElement('style');
    style.id = 'ai-cursor-styles';
    style.textContent = `
      /* Universal Cursor Reset */
      html, body, a, button, input, select, textarea, [role="button"],
      .cert-btn, .metric-card, .stage-card, .timeline-item, .skill-card-tile,
      .carousel-status-pill, .carousel-pill-arrow, #carousel-stage, canvas {
        cursor: none !important;
      }

      /* Fixed Host HUD Container */
      .ai-cursor-hud {
        position: fixed;
        top: 0;
        left: 0;
        pointer-events: none;
        z-index: 10000;
        opacity: 0;
        transform: translate3d(-100px, -100px, 0);
        will-change: transform;
        transition: opacity 0.22s ease;
      }

      /* 1. Precision Center Crosshair */
      .ai-crosshair {
        position: absolute;
        top: 0;
        left: 0;
        width: 16px;
        height: 16px;
        margin-left: -8px;
        margin-top: -8px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.22s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .ai-cross-h {
        position: absolute;
        width: 14px;
        height: 1.5px;
        background: #00f0ff;
        box-shadow: 0 0 6px rgba(0, 240, 255, 0.85);
        border-radius: 1px;
      }
      .ai-cross-v {
        position: absolute;
        width: 1.5px;
        height: 14px;
        background: #00f0ff;
        box-shadow: 0 0 6px rgba(0, 240, 255, 0.85);
        border-radius: 1px;
      }
      .ai-cross-center {
        position: absolute;
        width: 3.5px;
        height: 3.5px;
        border-radius: 50%;
        background: #ffffff;
        box-shadow: 0 0 8px #00f0ff, 0 0 14px #00f0ff;
      }

      /* 2. Tactical 4-Corner Brackets */
      .ai-brackets {
        position: absolute;
        top: 0;
        left: 0;
        width: 34px;
        height: 34px;
        margin-left: -17px;
        margin-top: -17px;
        pointer-events: none;
        transition: width 0.28s cubic-bezier(0.16, 1, 0.3, 1),
                    height 0.28s cubic-bezier(0.16, 1, 0.3, 1),
                    margin 0.28s cubic-bezier(0.16, 1, 0.3, 1),
                    transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .ai-bracket {
        position: absolute;
        width: 7px;
        height: 7px;
        border-color: rgba(0, 240, 255, 0.65);
        border-style: solid;
        transition: border-color 0.22s ease, width 0.22s ease, height 0.22s ease, box-shadow 0.22s ease;
      }
      .ai-bracket.tl { top: 0; left: 0; border-width: 1.5px 0 0 1.5px; }
      .ai-bracket.tr { top: 0; right: 0; border-width: 1.5px 1.5px 0 0; }
      .ai-bracket.bl { bottom: 0; left: 0; border-width: 0 0 1.5px 1.5px; }
      .ai-bracket.br { bottom: 0; right: 0; border-width: 0 1.5px 1.5px 0; }

      /* 3. Floating Micro Telemetry HUD Badge */
      .ai-hud-tag {
        position: absolute;
        left: 18px;
        top: 14px;
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 4px 9px 3px;
        border-radius: 4px;
        background: #090b10;
        border: 1px solid rgba(0, 240, 255, 0.35);
        font-family: 'IBM Plex Mono', monospace;
        font-size: 9px;
        font-weight: 500;
        letter-spacing: 0.12em;
        color: #00f0ff;
        white-space: nowrap;
        pointer-events: none;
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.75), 0 0 10px rgba(0, 240, 255, 0.2);
        transform: translateZ(0);
        transition: opacity 0.2s ease, border-color 0.22s ease, background 0.22s ease, color 0.22s ease;
        user-select: none;
      }
      .ai-hud-tag .tag-status {
        font-size: 7px;
        color: #ccff00;
        display: inline-block;
        animation: hudBlink 1.4s ease infinite;
      }
      @keyframes hudBlink {
        0%, 100% { opacity: 1; transform: scale(1); }
        50% { opacity: 0.3; transform: scale(0.75); }
      }

      /* Hover States */
      .ai-cursor-hud.is-hovered .ai-brackets {
        width: 54px;
        height: 54px;
        margin-left: -27px;
        margin-top: -27px;
      }
      .ai-cursor-hud.is-hovered .ai-bracket {
        width: 10px;
        height: 10px;
        border-color: #ccff00;
        box-shadow: 0 0 8px rgba(204, 255, 0, 0.55);
      }
      .ai-cursor-hud.is-hovered .ai-crosshair {
        transform: rotate(45deg) scale(0.9);
      }
      .ai-cursor-hud.is-hovered .ai-cross-h,
      .ai-cursor-hud.is-hovered .ai-cross-v {
        background: #ccff00;
        box-shadow: 0 0 8px rgba(204, 255, 0, 0.85);
      }
      .ai-cursor-hud.is-hovered .ai-hud-tag {
        border-color: rgba(204, 255, 0, 0.5);
        color: #f4f1ea;
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.8), 0 0 12px rgba(204, 255, 0, 0.25);
      }

      /* Pressed State */
      .ai-cursor-hud.is-pressed .ai-brackets {
        transform: scale(0.82);
      }
      .ai-cursor-hud.is-pressed .ai-crosshair {
        transform: scale(0.8);
      }

      /* Mode-Specific Color Themes */
      .ai-cursor-hud.mode-drag .ai-hud-tag {
        border-color: #ccff00;
        color: #ccff00;
      }
      .ai-cursor-hud.mode-inspect .ai-hud-tag {
        border-color: #00f0ff;
        color: #00f0ff;
      }
      .ai-cursor-hud.mode-shatter .ai-hud-tag {
        border-color: #a78bfa;
        color: #c4b5fd;
      }

      /* Dynamic Sonar Click Pulse */
      .ai-sonar-pulse {
        position: fixed;
        top: 0;
        left: 0;
        width: 14px;
        height: 14px;
        margin-left: -7px;
        margin-top: -7px;
        border-radius: 50%;
        border: 1.5px solid #00f0ff;
        pointer-events: none;
        z-index: 9999;
        animation: sonarRing 0.52s cubic-bezier(0.1, 0.8, 0.3, 1) forwards;
      }
      @keyframes sonarRing {
        0% { transform: scale(0.6); opacity: 1; border-color: #ccff00; }
        100% { transform: scale(4.5); opacity: 0; border-color: #00f0ff; }
      }
    `;
    document.head.appendChild(style);
  }

  private createDom() {
    this.container = document.createElement('div');
    this.container.className = 'ai-cursor-hud';

    // 1. Crosshair
    this.crosshair = document.createElement('div');
    this.crosshair.className = 'ai-crosshair';
    const crossH = document.createElement('span');
    crossH.className = 'ai-cross-h';
    const crossV = document.createElement('span');
    crossV.className = 'ai-cross-v';
    const crossCenter = document.createElement('span');
    crossCenter.className = 'ai-cross-center';
    this.crosshair.append(crossH, crossV, crossCenter);

    // 2. 4 Brackets
    this.brackets = document.createElement('div');
    this.brackets.className = 'ai-brackets';
    ['tl', 'tr', 'bl', 'br'].forEach((pos) => {
      const bracket = document.createElement('span');
      bracket.className = `ai-bracket ${pos}`;
      this.brackets.appendChild(bracket);
    });

    // 3. Telemetry HUD Tag
    this.hudTag = document.createElement('div');
    this.hudTag.className = 'ai-hud-tag';
    const tagStatus = document.createElement('span');
    tagStatus.className = 'tag-status';
    tagStatus.textContent = '●';
    this.tagText = document.createElement('span');
    this.tagText.className = 'tag-label';
    this.tagText.textContent = 'AI.SYS';
    this.hudTag.append(tagStatus, this.tagText);

    this.container.appendChild(this.brackets);
    this.container.appendChild(this.crosshair);
    this.container.appendChild(this.hudTag);

    document.body.appendChild(this.container);
  }

  private setupEvents() {
    window.addEventListener('mousemove', (e) => {
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;

      if (!this.isVisible) {
        this.isVisible = true;
        this.container.style.opacity = '1';
        this.smoothX = this.mouseX;
        this.smoothY = this.mouseY;
        this.tagX = this.mouseX;
        this.tagY = this.mouseY;
      }

      this.inspectTargetUnderCursor(e.target as HTMLElement | null);
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      this.isVisible = false;
      this.container.style.opacity = '0';
    });

    document.addEventListener('mouseenter', () => {
      this.isVisible = true;
      this.container.style.opacity = '1';
    });

    window.addEventListener('mousedown', (e) => {
      this.isPressed = true;
      this.container.classList.add('is-pressed');
      this.spawnSonarPulse(e.clientX, e.clientY);
    }, { passive: true });

    window.addEventListener('mouseup', () => {
      this.isPressed = false;
      this.container.classList.remove('is-pressed');
    }, { passive: true });
  }

  private inspectTargetUnderCursor(target: HTMLElement | null) {
    if (!target) return;

    let mode = 'default';
    let label = 'AI.SYS';
    let isHover = false;

    // Check specific interactive zones
    if (target.closest('#shatter-hero-container') || target.closest('#shatter-canvas')) {
      isHover = true;
      mode = 'shatter';
      label = '⚡ SHATTER';
    } else if (target.closest('#carousel-stage') || target.closest('.carousel-stage-container')) {
      isHover = true;
      mode = 'drag';
      label = '‹ DRAG 3D ›';
    } else if (target.closest('.cert-filter') || target.closest('.cert-btn')) {
      isHover = true;
      mode = 'inspect';
      label = 'FILTER';
    } else if (target.closest('.skill-card-tile')) {
      isHover = true;
      mode = 'inspect';
      label = '03 // MATRIX';
    } else if (target.closest('.metric-card')) {
      isHover = true;
      mode = 'inspect';
      label = 'METRIC';
    } else if (target.closest('.stage-card')) {
      isHover = true;
      mode = 'inspect';
      label = 'PIPELINE';
    } else if (target.closest('.timeline-item')) {
      isHover = true;
      mode = 'inspect';
      label = 'MILESTONE';
    } else if (target.closest('.contact-wrap, .contact-form, input, textarea')) {
      isHover = true;
      mode = 'inspect';
      label = 'TRANSMIT';
    } else if (target.closest('a, button, [role="button"], .carousel-pill-arrow')) {
      isHover = true;
      mode = 'inspect';
      label = 'EXEC // ↗';
    }

    if (this.currentMode !== mode) {
      this.container.classList.remove('mode-default', 'mode-drag', 'mode-inspect', 'mode-shatter');
      this.container.classList.add(`mode-${mode}`);
      this.currentMode = mode;
      this.tagText.textContent = label;
    }

    if (this.isHovered !== isHover) {
      this.isHovered = isHover;
      this.container.classList.toggle('is-hovered', isHover);
    }
  }

  private spawnSonarPulse(x: number, y: number) {
    const pulse = document.createElement('div');
    pulse.className = 'ai-sonar-pulse';
    pulse.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    document.body.appendChild(pulse);
    setTimeout(() => pulse.remove(), 550);
  }

  private tick() {
    this.animId = requestAnimationFrame(this.tick);

    const now = performance.now();
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    if (!this.isVisible) return;

    // 1. Direct crisp tracking for center crosshair (zero perceived input lag)
    this.crosshair.style.transform = `translate3d(${this.mouseX}px, ${this.mouseY}px, 0)`;

    // 2. High-precision dampening for brackets
    const kBrackets = 1 - Math.exp(-22 * dt);
    this.smoothX += (this.mouseX - this.smoothX) * kBrackets;
    this.smoothY += (this.mouseY - this.smoothY) * kBrackets;

    // Compute velocity for aerodynamic tilt & stretch
    const vx = this.mouseX - this.lastMouseX;
    const vy = this.mouseY - this.lastMouseY;
    this.lastMouseX = this.mouseX;
    this.lastMouseY = this.mouseY;

    const speed = Math.hypot(vx, vy);
    const targetAngle = speed > 2 ? Math.atan2(vy, vx) * (180 / Math.PI) * 0.08 : 0;
    this.currentAngle += (targetAngle - this.currentAngle) * 0.15;

    this.brackets.style.transform = `translate3d(${this.smoothX.toFixed(1)}px, ${this.smoothY.toFixed(1)}px, 0) rotate(${this.currentAngle.toFixed(1)}deg)`;

    // 3. Fluid floating physics for HUD tag
    const kTag = 1 - Math.exp(-14 * dt);
    this.tagX += (this.mouseX - this.tagX) * kTag;
    this.tagY += (this.mouseY - this.tagY) * kTag;

    this.hudTag.style.transform = `translate3d(${this.tagX.toFixed(1)}px, ${this.tagY.toFixed(1)}px, 0)`;
  }
}

// Auto-initialize
document.addEventListener('DOMContentLoaded', () => {
  new CyberneticAICursor();
});