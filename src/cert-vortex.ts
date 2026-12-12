import * as THREE from 'three';
import type { PortfolioCertificate } from './portfolio-ui';
import { CERTS as FALLBACK_CERTS } from './concave-carousel';

interface CertEntry {
  globalIndex: number;
  title: string;
  subtitle: string;
  issuer: string;
  mentor: string;
  date: string;
  image: string;
  category: string;
  badge: string;
  skills: readonly string[];
  desc: string;
  accent: string;
}

const CATEGORY_ACCENTS: Record<string, string> = {
  workshops: '#00f0ff',
  products: '#38bdf8',
  agents: '#22d3ee',
  analytics: '#818cf8',
  foundations: '#00f0ff',
  career: '#34d399',
  capstone: '#00f0ff',
};

const CATEGORY_ACCENTS_LIGHT: Record<string, string> = {
  workshops: '#254edb',
  products: '#1d4ed8',
  agents: '#0284c7',
  analytics: '#4338ca',
  foundations: '#254edb',
  career: '#0f766e',
  capstone: '#254edb',
};

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

function hexToRawRGB(hex: string): THREE.Vector3 {
  const n = parseInt(hex.replace('#', ''), 16);
  return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

function hexToRawColor(hex: string): THREE.Color {
  const v = hexToRawRGB(hex);
  return new THREE.Color().setRGB(v.x, v.y, v.z, THREE.LinearSRGBColorSpace);
}

function buildAllEntries(): CertEntry[] {
  const raw = (window as any).CERTIFICATES as readonly PortfolioCertificate[] | undefined;
  if (raw && raw.length > 0) {
    return raw.map((c, idx) => ({
      globalIndex: idx,
      title: c.title,
      subtitle: c.subtitle,
      issuer: c.issuer,
      mentor: c.mentor,
      date: c.date,
      image: c.image,
      category: c.category,
      badge: c.badge,
      skills: c.skills,
      desc: c.desc,
      accent: CATEGORY_ACCENTS[c.category] || '#00f0ff',
    }));
  }
  return FALLBACK_CERTS.map((c, idx) => ({
    globalIndex: idx,
    title: c.title,
    subtitle: c.subtitle,
    issuer: c.issuer,
    mentor: '',
    date: c.date,
    image: c.image,
    category: c.category,
    badge: 'Verified Credential',
    skills: [],
    desc: c.subtitle,
    accent: CATEGORY_ACCENTS[c.category] || '#00f0ff',
  }));
}

function drawCertCanvas(canvas: HTMLCanvasElement, entry: CertEntry, img: HTMLImageElement | null, isLight: boolean) {
  const W = 1024;
  const H = 720;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = isLight ? '#faf8f3' : '#0b0d14';
  ctx.fillRect(0, 0, W, H);

  if (isLight) {
    ctx.strokeStyle = 'rgba(20, 20, 18, 0.22)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, W - 4, H - 4);
  }

  const pad = 16;
  const rw = W - pad * 2;
  const rh = H - pad * 2;
  const r = 20;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(pad + r, pad);
  ctx.lineTo(pad + rw - r, pad);
  ctx.quadraticCurveTo(pad + rw, pad, pad + rw, pad + r);
  ctx.lineTo(pad + rw, pad + rh - r);
  ctx.quadraticCurveTo(pad + rw, pad + rh, pad + rw - r, pad + rh);
  ctx.lineTo(pad + r, pad + rh);
  ctx.quadraticCurveTo(pad, pad + rh, pad, pad + rh - r);
  ctx.lineTo(pad, pad + r);
  ctx.quadraticCurveTo(pad, pad, pad + r, pad);
  ctx.closePath();
  ctx.clip();

  if (img && img.naturalWidth > 0) {
    const scale = Math.max(rw / img.naturalWidth, rh / img.naturalHeight);
    const sw = rw / scale;
    const sh = rh / scale;
    const sx = (img.naturalWidth - sw) * 0.5;
    ctx.drawImage(img, sx, 0, sw, sh, pad, pad, rw, rh);
  } else {
    ctx.fillStyle = isLight ? '#ece8df' : '#121624';
    ctx.fillRect(pad, pad, rw, rh);
    ctx.fillStyle = isLight ? '#141412' : '#f4f1ea';
    ctx.font = '700 38px "Inter Tight", system-ui, sans-serif';
    ctx.fillText(entry.title, 48, 120);
  }
  ctx.restore();
}

export class CertVortexEngine {
  private sectionEl: HTMLElement;
  private stageBoxEl: HTMLElement;
  private stageEl: HTMLElement;
  private canvasEl: HTMLCanvasElement;
  private fallbackEl: HTMLElement;

  private wheelBadgeEl: HTMLElement;
  private wheelBadgeTextEl: HTMLElement;
  private scrubberTrackEl: HTMLElement;
  private scrubberFillEl: HTMLElement;
  private scrubberThumbEl: HTMLElement;
  private statusCountEl: HTMLElement;

  private metasEl: HTMLElement;
  private titlesEl: HTMLElement;

  private pillEl: HTMLElement;
  private pillDotEl: HTMLElement;
  private pillNameEl: HTMLElement;

  private caseEl: HTMLElement;
  private caseBackdropEl: HTMLElement;
  private slotEl: HTMLElement;
  private panelEl: HTMLElement;
  private caseDotEl: HTMLElement;
  private caseKickerTextEl: HTMLElement;
  private caseTitleEl: HTMLElement;
  private caseSubtitleEl: HTMLElement;
  private caseDescEl: HTMLElement;
  private caseSkillsEl: HTMLElement;
  private caseIssuerEl: HTMLElement;
  private caseDateEl: HTMLElement;
  private caseHiresBtn: HTMLButtonElement;
  private prevCaseBtn: HTMLButtonElement;
  private nextCaseBtn: HTMLButtonElement;
  private closeCaseBtn: HTMLButtonElement;

  private allEntries: CertEntry[] = [];
  private activeEntries: CertEntry[] = [];
  private textureCache = new Map<number, { canvas: HTMLCanvasElement; tex: THREE.CanvasTexture; img: HTMLImageElement | null }>();

  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private bgUniforms: Record<string, THREE.IUniform> | null = null;
  private cardGroup = new THREE.Group();
  private cardMeshes: THREE.Mesh[] = [];
  private cardStates: {
    alpha: number;
    hover: number;
    glint: number;
    prevCurvature: number;
    origPos: Float32Array;
    pos: THREE.Vector3;
    quat: THREE.Quaternion;
  }[] = [];
  private flights: {
    progress: number;
    from: number;
    to: number;
    startTime: number;
    duration: number;
    rollSign: number;
    active: boolean;
  }[] = [];

  private metaNodes: HTMLElement[] = [];
  private titleNodes: HTMLElement[] = [];

  private isLight = false;
  private reducedMotion = false;
  private width = 1;
  private height = 1;
  private dpr = 1;

  private targetProgress = 0;
  private disp = 0;
  private currentIdx = -1;
  private openIdx: number | null = null;
  private openAmount = 0;

  private wheelActive = false;
  private lastWheelStepTime = 0;

  private pointerDown = false;
  private isDragging = false;
  private dragMoved = false;
  private dragAxis: 'none' | 'x' | 'y' = 'none';
  private dragStartX = 0;
  private dragStartY = 0;
  private dragStartProgress = 0;
  private isScrubbing = false;
  private hoverIdx = -1;
  private snapTimer: number | null = null;

  private clientX = -999;
  private clientY = -999;
  private targetNdcX = 0;
  private targetNdcY = 0;
  private lookX = 0;
  private lookY = 0;
  private pointerTypeMouse = false;
  private pillX = -999;
  private pillY = -999;
  private pillVisible = false;

  private spin = 0;
  private warp = 0;
  private elapsed = 0;
  private lastTime = performance.now();
  private rafId = 0;
  private isVisibleOnScreen = true;
  private isTabVisible = !document.hidden;
  private accentColor = new THREE.Vector3(0, 0.94, 1);
  private targetAccent = new THREE.Vector3(0, 0.94, 1);

  private raycaster = new THREE.Raycaster();
  private ndcPointer = new THREE.Vector2();
  private worldUp = new THREE.Vector3(0, 1, 0);
  private vN = new THREE.Vector3();
  private vUp = new THREE.Vector3();
  private vRight = new THREE.Vector3();
  private mRot = new THREE.Matrix4();
  private coreVec = new THREE.Vector3();
  private coreProj = new THREE.Vector3();
  private targetWorldPos = new THREE.Vector3();
  private localTarget = new THREE.Vector3();
  private targetQuat = new THREE.Quaternion();
  private tiltEuler = new THREE.Euler();
  private tiltQuat = new THREE.Quaternion();
  private rollQuat = new THREE.Quaternion();
  private viewAxis = new THREE.Vector3(0, 0, 1);
  private arcVec = new THREE.Vector3();

  constructor(sectionEl: HTMLElement) {
    this.sectionEl = sectionEl;
    this.stageBoxEl = sectionEl.querySelector('.cvx-stage-box') as HTMLElement;
    this.stageEl = sectionEl.querySelector('.cvx-stage') as HTMLElement;
    this.canvasEl = document.getElementById('cvx-canvas') as HTMLCanvasElement;
    this.fallbackEl = document.getElementById('cvx-fallback') as HTMLElement;

    this.wheelBadgeEl = document.getElementById('cvx-wheel-badge') as HTMLElement;
    this.wheelBadgeTextEl = document.getElementById('cvx-wheel-text') as HTMLElement;
    this.scrubberTrackEl = document.getElementById('cert-scrubber-track') as HTMLElement;
    this.scrubberFillEl = document.getElementById('cert-scrubber-fill') as HTMLElement;
    this.scrubberThumbEl = document.getElementById('cert-scrubber-thumb') as HTMLElement;
    this.statusCountEl = document.getElementById('c-status-idx') as HTMLElement;

    this.metasEl = document.getElementById('cvx-metas') as HTMLElement;
    this.titlesEl = document.getElementById('cvx-titles') as HTMLElement;

    this.pillEl = document.getElementById('cvx-pill') as HTMLElement;
    this.pillDotEl = document.getElementById('cvx-pill-dot') as HTMLElement;
    this.pillNameEl = document.getElementById('cvx-pill-name') as HTMLElement;

    this.caseEl = document.getElementById('cvx-case') as HTMLElement;
    this.caseBackdropEl = document.getElementById('cvx-case-backdrop') as HTMLElement;
    this.slotEl = document.getElementById('cvx-slot') as HTMLElement;
    this.panelEl = document.getElementById('cvx-panel') as HTMLElement;
    this.caseDotEl = document.getElementById('cvx-case-dot') as HTMLElement;
    this.caseKickerTextEl = document.getElementById('cvx-case-kicker-text') as HTMLElement;
    this.caseTitleEl = document.getElementById('cvx-case-title') as HTMLElement;
    this.caseSubtitleEl = document.getElementById('cvx-case-subtitle') as HTMLElement;
    this.caseDescEl = document.getElementById('cvx-case-desc') as HTMLElement;
    this.caseSkillsEl = document.getElementById('cvx-case-skills') as HTMLElement;
    this.caseIssuerEl = document.getElementById('cvx-case-issuer') as HTMLElement;
    this.caseDateEl = document.getElementById('cvx-case-date') as HTMLElement;
    this.caseHiresBtn = document.getElementById('cvx-hires') as HTMLButtonElement;
    this.prevCaseBtn = document.getElementById('cvx-prev-case') as HTMLButtonElement;
    this.nextCaseBtn = document.getElementById('cvx-next-case') as HTMLButtonElement;
    this.closeCaseBtn = document.getElementById('cvx-close') as HTMLButtonElement;

    this.isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const rmQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.reducedMotion = rmQuery.matches;
    rmQuery.addEventListener('change', (e) => {
      this.reducedMotion = e.matches;
    });

    this.allEntries = buildAllEntries();
    this.initWebGL();
    this.setCategory('all');
    this.bindEvents();
    this.observeTheme();
    this.resizeScene();
    this.syncLoop();
  }

  private getStageHex(): string {
    return this.isLight ? '#f4f1ea' : '#07080c';
  }

  private getAccentHex(entry: CertEntry): string {
    if (this.isLight) return CATEGORY_ACCENTS_LIGHT[entry.category] || '#254edb';
    return entry.accent;
  }

  private getOrCreateTexture(entry: CertEntry): THREE.CanvasTexture {
    const cached = this.textureCache.get(entry.globalIndex);
    if (cached) return cached.tex;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 720;
    drawCertCanvas(canvas, entry, null, this.isLight);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.NoColorSpace;
    tex.anisotropy = this.renderer ? Math.min(8, this.renderer.capabilities.getMaxAnisotropy()) : 4;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;

    const rec: { canvas: HTMLCanvasElement; tex: THREE.CanvasTexture; img: HTMLImageElement | null } = {
      canvas,
      tex,
      img: null,
    };
    this.textureCache.set(entry.globalIndex, rec);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      rec.img = img;
      drawCertCanvas(canvas, entry, img, this.isLight);
      tex.needsUpdate = true;
      this.renderNow();
    };
    img.src = entry.image;

    return tex;
  }

  private renderNow() {
    if (!this.renderer || !this.scene || !this.camera) return;
    if (!this.rafId) {
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame(this.frame);
    }
    this.renderer.render(this.scene, this.camera);
  }

  private initWebGL() {
    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvasEl,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      this.sectionEl.classList.add('no-webgl');
      this.buildFallback();
      return;
    }

    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setClearColor(hexToRawColor(this.getStageHex()), 1);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(50, 1, 0.05, 120);
    this.camera.position.set(0, 0, 0);

    const bgGeo = new THREE.BufferGeometry();
    bgGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)
    );

    this.bgUniforms = {
      uResolution: { value: new THREE.Vector2(1, 1) },
      uCorePixel: { value: new THREE.Vector2(0.5, 0.5) },
      uStage: { value: hexToRawRGB(this.getStageHex()) },
      uAccent: { value: hexToRawRGB(this.isLight ? '#254edb' : '#00f0ff') },
      uSpin: { value: 0 },
      uDisp: { value: 0 },
      uTravel: { value: 0 },
      uOpenAmount: { value: 0 },
      uLight: { value: this.isLight ? 1.0 : 0.0 },
      uTime: { value: 0 },
    };

    const bgMat = new THREE.ShaderMaterial({
      uniforms: this.bgUniforms,
      depthTest: false,
      depthWrite: false,
      vertexShader: `
        void main() {
          gl_Position = vec4(position.xy, 0.9999, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec2 uResolution;
        uniform vec2 uCorePixel;
        uniform vec3 uStage;
        uniform vec3 uAccent;
        uniform float uSpin;
        uniform float uDisp;
        uniform float uTravel;
        uniform float uOpenAmount;
        uniform float uLight;
        uniform float uTime;

        void main() {
          vec2 p = (gl_FragCoord.xy - uCorePixel) / max(1.0, uResolution.y);
          float r = length(p);
          float a = atan(p.y, p.x);
          vec2 uv = gl_FragCoord.xy / max(vec2(1.0), uResolution);

          float aspect = uResolution.x / max(1.0, uResolution.y);
          float vignette = smoothstep(1.3, 0.15, length((uv - 0.5) * vec2(aspect, 1.0)));

          float S = uSpin * 2.0 + uDisp * 0.15;
          float rays = pow((0.5 + 0.5 * sin(9.0 * a + 2.0 * S)) * (0.5 + 0.5 * sin(23.0 * a - 3.0 * S + 1.7)), 3.0)
                     * exp(-2.4 * r) * smoothstep(0.0, 0.14, r);

          float rings = pow(1.0 - abs(fract(log(r + 0.001) * 2.4 - uTravel) - 0.5) * 2.0, 22.0)
                      * smoothstep(0.06, 0.35, r) * exp(-1.1 * r);

          float halo = exp(-5.2 * r);
          float core = exp(-260.0 * r * r);
          vec3 tint = mix(vec3(0.88, 0.96, 1.0), uAccent, 0.5);

          vec3 col;
          if (uLight < 0.5) {
            col = uStage * mix(0.58, 1.0, vignette)
                + tint * (halo * 0.24 + rays * 0.14)
                + vec3(1.0) * rings * 0.038
                + vec3(0.92, 0.98, 1.0) * core * 0.68;
            col *= (1.0 - uOpenAmount * 0.6);
          } else {
            col = uStage * mix(0.92, 1.0, vignette);
            col = mix(col, mix(vec3(1.0), uAccent, 0.22), halo * 0.3);
            col += vec3(1.0) * (rays * 0.09 + core * 0.3) - vec3(0.025) * rings;
            col = mix(col, vec3(0.957, 0.945, 0.918), uOpenAmount * 0.55);
          }

          float noise = fract(sin(dot(gl_FragCoord.xy + fract(uTime * 17.3) * 100.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
          col += noise * (uLight > 0.5 ? 0.024 : 0.036);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    const bgMesh = new THREE.Mesh(bgGeo, bgMat);
    bgMesh.renderOrder = -10;
    bgMesh.frustumCulled = false;
    this.scene.add(bgMesh);
    this.scene.add(this.cardGroup);
  }

  private buildFallback() {
    this.fallbackEl.replaceChildren();
    this.activeEntries.forEach((entry, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cvx-fallback-card';
      btn.setAttribute('aria-label', `Inspect ${entry.title}`);
      const img = document.createElement('img');
      img.src = entry.image;
      img.alt = entry.title;
      btn.appendChild(img);
      btn.addEventListener('click', () => this.openCase(idx));
      this.fallbackEl.appendChild(btn);
    });
  }

  public setCategory(cat: string) {
    if (this.openIdx !== null) this.closeCase();

    document.querySelectorAll<HTMLButtonElement>('#certificates .cert-btn[data-cat]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-cat') === cat);
    });

    if (cat === 'all') {
      this.activeEntries = [...this.allEntries];
    } else if (cat === 'workshops') {
      this.activeEntries = this.allEntries.filter(
        (e) => e.category === 'workshops' || e.category === 'foundations'
      );
    } else if (cat === 'products') {
      this.activeEntries = this.allEntries.filter(
        (e) => e.category === 'products' || e.category === 'career' || e.category === 'capstone'
      );
    } else {
      this.activeEntries = this.allEntries.filter((e) => e.category === cat);
    }

    if (this.activeEntries.length === 0) {
      this.activeEntries = [...this.allEntries];
    }

    this.rebuildDOM();
    this.rebuildMeshes();

    this.currentIdx = -1;
    this.targetProgress = 0;
    this.disp = 0;
    this.updateActiveUI(0);
    this.updateScrubber(0);
    this.wakeUp();
  }

  private rebuildDOM() {
    this.metasEl.replaceChildren();
    this.titlesEl.replaceChildren();
    this.metaNodes = [];
    this.titleNodes = [];

    this.activeEntries.forEach((entry, i) => {
      const m = document.createElement('div');
      m.className = 'cvx-meta' + (i === 0 ? ' is-cur' : '');
      m.textContent = `${entry.issuer} · ${entry.subtitle.split('·').pop()?.trim() || entry.badge} · ${entry.date}`;
      this.metasEl.appendChild(m);
      this.metaNodes.push(m);

      const t = document.createElement('h3');
      t.className = 'cvx-title' + (i === 0 ? ' is-cur' : '');
      const dot = document.createElement('span');
      dot.className = 'cvx-dot';
      dot.style.background = this.getAccentHex(entry);
      t.appendChild(dot);
      const txt = document.createElement('span');
      txt.className = 'cvx-title-text';
      txt.textContent = entry.title;
      t.appendChild(txt);
      this.titlesEl.appendChild(t);
      this.titleNodes.push(t);
    });

    this.scrubberTrackEl.setAttribute('aria-valuemax', String(Math.max(1, this.activeEntries.length)));

    if (this.sectionEl.classList.contains('no-webgl')) {
      this.buildFallback();
    }
  }

  private rebuildMeshes() {
    while (this.cardGroup.children.length > 0) {
      const m = this.cardGroup.children[0] as THREE.Mesh;
      this.cardGroup.remove(m);
      m.geometry.dispose();
      (m.material as THREE.ShaderMaterial).dispose();
    }
    this.cardMeshes = [];
    this.cardStates = [];
    this.flights = [];

    const cardVert = `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vNormal;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `;

    const cardFrag = `
      uniform sampler2D uMap;
      uniform vec3 uCardColor;
      uniform vec3 uStageColor;
      uniform vec3 uCorePos;
      uniform float uAlpha;
      uniform float uFog;
      uniform float uGlint;
      uniform float uHover;
      uniform float uLight;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vNormal;

      void main() {
        vec2 p = (vUv - 0.5) * vec2(2.5, 1.758);
        vec2 q = abs(p) - (vec2(1.25, 0.879) - 0.085);
        float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.085;
        float fw = fwidth(d) * 1.2;
        float cov = 1.0 - smoothstep(-fw, fw, d);
        if (cov < 0.002) discard;

        vec3 N = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 texCol = texture2D(uMap, vUv).rgb;
        vec3 baseCol = gl_FrontFacing ? texCol : uCardColor * 0.45;

        float facing = clamp(dot(N, V), 0.0, 1.0);
        vec3 col = baseCol * (0.86 + 0.14 * facing);

        float edgeGlow = smoothstep(-0.045, 0.0, d);
        float fresnel = pow(1.0 - facing, 3.0);
        vec3 L = normalize(uCorePos - vWorldPos);
        float lambert = max(dot(N, L), 0.0);
        vec3 litCol = uLight > 0.5 ? vec3(0.15, 0.31, 0.86) : vec3(0.68, 0.96, 1.0);
        col += litCol * (edgeGlow * 0.32 + fresnel * 0.22) * (0.35 + lambert);

        if (uGlint > -0.4 && uGlint < 1.6) {
          float g = vUv.x * 0.85 + vUv.y * 0.4 - uGlint;
          col += litCol * 0.22 * exp(-60.0 * g * g);
        }

        col += uHover * 0.03;
        col = mix(col, uStageColor, uFog);

        gl_FragColor = vec4(col, cov * uAlpha);
      }
    `;

    this.activeEntries.forEach((entry, i) => {
      const geo = new THREE.PlaneGeometry(2.5, 1.758, 40, 1);
      const origPos = new Float32Array(geo.attributes.position.array);
      const tex = this.getOrCreateTexture(entry);

      const mat = new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: true,
        depthTest: true,
        uniforms: {
          uMap: { value: tex },
          uCardColor: { value: hexToRawRGB(this.getAccentHex(entry)) },
          uStageColor: { value: hexToRawRGB(this.getStageHex()) },
          uCorePos: { value: new THREE.Vector3(0, 0, -20) },
          uAlpha: { value: 1 },
          uFog: { value: 0 },
          uGlint: { value: -1 },
          uHover: { value: 0 },
          uLight: { value: this.isLight ? 1.0 : 0.0 },
        },
        vertexShader: cardVert,
        fragmentShader: cardFrag,
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.userData.index = i;
      this.cardGroup.add(mesh);
      this.cardMeshes.push(mesh);
      this.cardStates.push({
        alpha: 0,
        hover: 0,
        glint: -1,
        prevCurvature: -1,
        origPos,
        pos: new THREE.Vector3(),
        quat: new THREE.Quaternion(),
      });
      this.flights.push({
        progress: 0,
        from: 0,
        to: 0,
        startTime: 0,
        duration: 950,
        rollSign: 1,
        active: false,
      });
    });
  }

  public setTargetProgress(val: number, instant = false) {
    const maxIdx = Math.max(0, this.activeEntries.length - 1);
    this.targetProgress = clamp(val, 0, maxIdx);
    if (instant || this.reducedMotion) {
      this.disp = this.targetProgress;
    }
    this.wakeUp();
  }

  public jumpTo(idx: number, instant = false) {
    this.setTargetProgress(idx, instant);
  }

  public navigate(dir: number) {
    const n = this.activeEntries.length;
    if (n === 0) return;
    const base = Math.round(this.targetProgress);
    const next = clamp(base + dir, 0, n - 1);
    this.setTargetProgress(next, false);
  }

  private setWheelActive(active: boolean) {
    this.wheelActive = active;
    this.wheelBadgeEl.classList.toggle('is-active', active);
    this.wheelBadgeTextEl.textContent = active
      ? 'WHEEL ACTIVE · SCROLL SPIRAL OR PRESS ESC TO EXIT'
      : 'CLICK STAGE TO WHEEL-SCROLL';
  }

  private updateScrubber(progress: number) {
    const maxIdx = Math.max(1, this.activeEntries.length - 1);
    const pct = this.activeEntries.length <= 1 ? 100 : clamp((progress / maxIdx) * 100, 0, 100);
    this.scrubberFillEl.style.width = `${pct.toFixed(2)}%`;
    this.scrubberThumbEl.style.left = `${pct.toFixed(2)}%`;
    this.scrubberTrackEl.setAttribute('aria-valuenow', String(this.currentIdx + 1));
  }

  private updateActiveUI(idx: number) {
    if (idx === this.currentIdx) return;
    this.currentIdx = idx;
    const n = this.activeEntries.length;
    this.statusCountEl.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;

    for (let i = 0; i < n; i++) {
      this.metaNodes[i]?.classList.toggle('is-cur', i === idx);
      this.metaNodes[i]?.classList.toggle('is-prev', i < idx);
      this.titleNodes[i]?.classList.toggle('is-cur', i === idx);
      this.titleNodes[i]?.classList.toggle('is-prev', i < idx);
    }
  }

  private startFlight(idx: number, toValue: number) {
    const f = this.flights[idx];
    if (!f) return;
    f.from = f.progress;
    f.to = toValue;
    f.startTime = performance.now();
    f.duration = this.reducedMotion ? 320 : toValue > f.from ? 950 : 850;
    f.rollSign = Math.random() < 0.5 ? -1 : 1;
    f.active = true;
  }

  public openCase(idx: number) {
    const n = this.activeEntries.length;
    if (n === 0) return;
    const safeIdx = ((idx % n) + n) % n;
    const entry = this.activeEntries[safeIdx];

    // On mobile viewports, use the full-screen 3D certificate modal so it stays spacious
    if (window.innerWidth <= 760 && typeof (window as any).open3DCertModal === 'function') {
      (window as any).open3DCertModal(entry.globalIndex);
      return;
    }

    if (this.snapTimer) clearTimeout(this.snapTimer);
    const prevOpen = this.openIdx;
    if (prevOpen !== null && prevOpen !== safeIdx) {
      this.startFlight(prevOpen, 0);
    }

    this.openIdx = safeIdx;
    this.setTargetProgress(safeIdx, false);
    this.startFlight(safeIdx, 1);

    const numStr = String(safeIdx + 1).padStart(2, '0');
    const totStr = String(n).padStart(2, '0');
    this.caseDotEl.style.background = this.getAccentHex(entry);
    this.caseKickerTextEl.textContent = `Credential ${numStr} / ${totStr} · ${entry.date}`;
    this.caseTitleEl.textContent = entry.title;
    this.caseSubtitleEl.textContent = entry.subtitle;
    this.caseDescEl.textContent = entry.desc;
    this.caseIssuerEl.textContent = entry.mentor ? `${entry.issuer} · ${entry.mentor}` : entry.issuer;
    this.caseDateEl.textContent = entry.badge;

    this.caseSkillsEl.replaceChildren();
    entry.skills.forEach((sk) => {
      const span = document.createElement('span');
      span.className = 'cvx-skill-chip';
      span.textContent = sk;
      this.caseSkillsEl.appendChild(span);
    });

    this.stageBoxEl.classList.add('is-case');
    this.caseEl.classList.add('is-open');
    this.caseEl.setAttribute('aria-hidden', 'false');
    this.pillVisible = false;
    this.pillEl.classList.remove('is-show');
    this.stageEl.classList.remove('is-hover');

    this.updateActiveUI(safeIdx);
    this.closeCaseBtn.focus({ preventScroll: true });
  }

  public closeCase() {
    if (this.openIdx === null) return;
    this.startFlight(this.openIdx, 0);
    this.openIdx = null;
    this.stageBoxEl.classList.remove('is-case');
    this.caseEl.classList.remove('is-open');
    this.caseEl.setAttribute('aria-hidden', 'true');
  }

  public jumpToGlobal(globalIdx: number, instant = false) {
    const localIdx = this.activeEntries.findIndex((e) => e.globalIndex === globalIdx);
    if (localIdx >= 0) {
      this.setTargetProgress(localIdx, instant);
    }
  }

  public wakeUp() {
    if (!this.rafId && this.isVisibleOnScreen && this.isTabVisible) {
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame(this.frame);
    }
  }

  private scheduleSnap() {
    if (this.snapTimer) clearTimeout(this.snapTimer);
    this.snapTimer = window.setTimeout(() => {
      if (this.openIdx === null && !this.isDragging && !this.isScrubbing) {
        const nearest = Math.round(clamp(this.targetProgress, 0, Math.max(0, this.activeEntries.length - 1)));
        this.setTargetProgress(nearest, false);
      }
    }, 170);
  }

  private observeTheme() {
    const obs = new MutationObserver(() => {
      const light = document.documentElement.getAttribute('data-theme') === 'light';
      if (light === this.isLight) return;
      this.isLight = light;

      if (this.renderer) {
        this.renderer.setClearColor(hexToRawColor(this.getStageHex()), 1);
      }
      if (this.bgUniforms) {
        (this.bgUniforms.uStage.value as THREE.Vector3).copy(hexToRawRGB(this.getStageHex()));
        this.bgUniforms.uLight.value = light ? 1.0 : 0.0;
      }

      this.activeEntries.forEach((entry, i) => {
        const rec = this.textureCache.get(entry.globalIndex);
        if (rec) {
          drawCertCanvas(rec.canvas, entry, rec.img, light);
          rec.tex.needsUpdate = true;
        }
        const m = this.cardMeshes[i];
        if (m) {
          const u = (m.material as THREE.ShaderMaterial).uniforms;
          (u.uStageColor.value as THREE.Vector3).copy(hexToRawRGB(this.getStageHex()));
          (u.uCardColor.value as THREE.Vector3).copy(hexToRawRGB(this.getAccentHex(entry)));
          u.uLight.value = light ? 1.0 : 0.0;
        }
        const dot = this.titleNodes[i]?.querySelector<HTMLElement>('.cvx-dot');
        if (dot) dot.style.background = this.getAccentHex(entry);
      });
      this.renderNow();
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }

  private bindEvents() {
    this.closeCaseBtn.addEventListener('click', () => this.closeCase());
    this.caseBackdropEl.addEventListener('click', () => this.closeCase());
    this.prevCaseBtn.addEventListener('click', () => {
      if (this.openIdx === null) return;
      this.openCase(this.openIdx - 1);
    });
    this.nextCaseBtn.addEventListener('click', () => {
      if (this.openIdx === null) return;
      this.openCase(this.openIdx + 1);
    });
    this.caseHiresBtn.addEventListener('click', () => {
      if (this.openIdx === null) return;
      const entry = this.activeEntries[this.openIdx];
      this.closeCase();
      if (entry && typeof (window as any).openCertLightbox === 'function') {
        (window as any).openCertLightbox(entry.globalIndex);
      }
    });

    // Optional wheel-active toggle badge
    this.wheelBadgeEl.addEventListener('click', (e) => {
      e.stopPropagation();
      this.setWheelActive(!this.wheelActive);
    });

    // Click outside stage exits wheelActive
    document.addEventListener('click', (e) => {
      if (this.wheelActive && !this.stageBoxEl.contains(e.target as Node)) {
        this.setWheelActive(false);
      }
    });

    // Wheel inside stage ONLY intercepts when wheelActive is enabled (never hijacks normal page scroll!)
    this.stageBoxEl.addEventListener(
      'wheel',
      (e) => {
        if (this.openIdx !== null) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        if (!this.wheelActive) return;
        e.preventDefault();
        e.stopPropagation();

        const now = performance.now();
        if (Math.abs(e.deltaY) >= 24 || Math.abs(e.deltaX) >= 24) {
          if (now - this.lastWheelStepTime < 140) return;
          const dir = Math.sign(Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX);
          this.navigate(dir);
          this.lastWheelStepTime = now;
        }
      },
      { passive: false }
    );

    // Scrubber bar pointer interaction
    const scrubAtClientX = (cx: number) => {
      const rect = this.scrubberTrackEl.getBoundingClientRect();
      if (rect.width <= 0) return;
      const frac = clamp((cx - rect.left) / rect.width, 0, 1);
      const maxIdx = Math.max(0, this.activeEntries.length - 1);
      this.setTargetProgress(frac * maxIdx, false);
    };

    this.scrubberTrackEl.addEventListener('pointerdown', (e) => {
      this.isScrubbing = true;
      try { this.scrubberTrackEl.setPointerCapture(e.pointerId); } catch { }
      scrubAtClientX(e.clientX);
    });
    this.scrubberTrackEl.addEventListener('click', (e) => {
      scrubAtClientX(e.clientX);
      this.scheduleSnap();
    });
    this.scrubberTrackEl.addEventListener('pointermove', (e) => {
      if (!this.isScrubbing) return;
      scrubAtClientX(e.clientX);
    });
    const endScrub = () => {
      if (!this.isScrubbing) return;
      this.isScrubbing = false;
      this.scheduleSnap();
    };
    this.scrubberTrackEl.addEventListener('pointerup', endScrub);
    this.scrubberTrackEl.addEventListener('pointercancel', endScrub);

    this.scrubberTrackEl.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        this.navigate(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        this.navigate(-1);
      }
    });

    // Stage keyboard controls
    this.stageEl.addEventListener('keydown', (e) => {
      if (this.openIdx !== null) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        this.navigate(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        this.navigate(-1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        this.setTargetProgress(0, false);
      } else if (e.key === 'End') {
        e.preventDefault();
        this.setTargetProgress(this.activeEntries.length - 1, false);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.openCase(this.currentIdx);
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (this.openIdx !== null) this.closeCase();
        else if (this.wheelActive) this.setWheelActive(false);
        return;
      }
      if (this.openIdx !== null) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          this.openCase(this.openIdx + 1);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          this.openCase(this.openIdx - 1);
        }
      }
    });

    // Stage pointer parallax, hover & drag/swipe
    this.stageBoxEl.addEventListener('pointermove', (e) => {
      this.pointerTypeMouse = e.pointerType === 'mouse';
      this.clientX = e.clientX;
      this.clientY = e.clientY;
      const rect = this.stageBoxEl.getBoundingClientRect();
      this.targetNdcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.targetNdcY = 1 - ((e.clientY - rect.top) / rect.height) * 2;
    });

    this.stageEl.addEventListener('pointerleave', () => {
      this.targetNdcX = 0;
      this.targetNdcY = 0;
      this.hoverIdx = -1;
      this.pillVisible = false;
      this.pillEl.classList.remove('is-show');
      this.stageEl.classList.remove('is-hover');
    });

    this.stageEl.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || this.openIdx !== null) return;
      this.pointerDown = true;
      this.isDragging = false;
      this.dragMoved = false;
      this.dragAxis = 'none';
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
      this.dragStartProgress = this.targetProgress;
      if (e.pointerType === 'mouse') {
        try { this.stageEl.setPointerCapture(e.pointerId); } catch { }
      }
    });

    this.stageEl.addEventListener('pointermove', (e) => {
      if (!this.pointerDown) return;
      const dx = e.clientX - this.dragStartX;
      const dy = e.clientY - this.dragStartY;

      if (e.pointerType !== 'mouse') {
        if (this.dragAxis === 'none' && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
          this.dragAxis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
        }
        if (this.dragAxis !== 'x') return;
      }

      if (!this.dragMoved && Math.hypot(dx, dy) > 5) {
        this.dragMoved = true;
        this.isDragging = true;
        this.stageEl.classList.add('is-drag');
      }
      if (this.dragMoved) {
        const delta = e.pointerType === 'mouse' ? -(dx + dy * 0.5) / 220 : -dx / 180;
        this.setTargetProgress(this.dragStartProgress + delta, false);
      }
    });

    const endDrag = (e: PointerEvent) => {
      if (!this.pointerDown) return;
      this.pointerDown = false;
      if (this.dragMoved) {
        this.isDragging = false;
        this.stageEl.classList.remove('is-drag');
        this.scheduleSnap();
        return;
      }
      if (this.openIdx === null) {
        const hit = this.pickCardAtPointer(e.clientX, e.clientY);
        if (hit >= 0) {
          this.openCase(hit);
        } else if (e.pointerType === 'mouse') {
          this.setWheelActive(!this.wheelActive);
        }
      }
    };
    this.stageEl.addEventListener('pointerup', endDrag);
    this.stageEl.addEventListener('pointercancel', () => {
      this.pointerDown = false;
      this.isDragging = false;
      this.dragMoved = false;
      this.stageEl.classList.remove('is-drag');
    });

    const ro = new ResizeObserver(() => this.resizeScene());
    ro.observe(this.stageEl);

    const io = new IntersectionObserver(
      (entries) => {
        this.isVisibleOnScreen = entries[0]?.isIntersecting ?? true;
        this.syncLoop();
      },
      { threshold: 0 }
    );
    io.observe(this.stageBoxEl);

    document.addEventListener('visibilitychange', () => {
      this.isTabVisible = !document.hidden;
      this.syncLoop();
    });
  }

  private getRig() {
    const aspect = this.width / Math.max(1, this.height);
    if (aspect < 0.85) {
      return {
        axisX: 0.65,
        axisY: -0.35,
        r: 2.3,
        step: 0.85,
        dz: 1.4,
        z0: -6.2,
        tilt: 0.95,
        theta0: 1.95,
        dir: -1,
        fov: 62,
      };
    }
    return {
      axisX: 1.35,
      axisY: -0.15,
      r: 2.55,
      step: 0.84,
      dz: 1.35,
      z0: -5.5,
      tilt: 0.88,
      theta0: 2.65,
      dir: -1,
      fov: 50,
    };
  }

  private resizeScene() {
    const rect = this.stageEl.getBoundingClientRect();
    this.width = Math.max(1, rect.width);
    this.height = Math.max(1, rect.height);
    if (!this.renderer || !this.camera || !this.bgUniforms) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(this.width, this.height, false);
    const rig = this.getRig();
    this.camera.fov = rig.fov;
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    (this.bgUniforms.uResolution.value as THREE.Vector2).set(this.width * this.dpr, this.height * this.dpr);
    this.renderNow();
  }

  private pickCardAtPointer(cx: number, cy: number): number {
    if (!this.renderer || !this.camera) return -1;
    const rect = this.stageEl.getBoundingClientRect();
    if (cx < rect.left || cx > rect.right || cy < rect.top || cy > rect.bottom) return -1;
    this.ndcPointer.x = ((cx - rect.left) / rect.width) * 2 - 1;
    this.ndcPointer.y = 1 - ((cy - rect.top) / rect.height) * 2;
    this.raycaster.setFromCamera(this.ndcPointer, this.camera);
    const candidates = this.cardMeshes.filter((m, idx) => m.visible && (this.cardStates[idx]?.alpha ?? 0) > 0.35);
    const hits = this.raycaster.intersectObjects(candidates, false);
    if (hits.length > 0) {
      return hits[0].object.userData.index as number;
    }
    return -1;
  }

  private bendGeometry(mesh: THREE.Mesh, state: (typeof this.cardStates)[number], k: number) {
    if (Math.abs(k - state.prevCurvature) <= 1e-4) return;
    state.prevCurvature = k;
    const geo = mesh.geometry;
    const posAttr = geo.attributes.position as THREE.BufferAttribute;
    const normAttr = geo.attributes.normal as THREE.BufferAttribute;
    const orig = state.origPos;
    const count = posAttr.count;

    if (k < 1e-4) {
      for (let i = 0; i < count; i++) {
        const idx = i * 3;
        posAttr.setXYZ(i, orig[idx], orig[idx + 1], orig[idx + 2]);
        normAttr.setXYZ(i, 0, 0, 1);
      }
    } else {
      for (let i = 0; i < count; i++) {
        const idx = i * 3;
        const x = orig[idx];
        const y = orig[idx + 1];
        const a = x * k;
        const sinA = Math.sin(a);
        const cosA = Math.cos(a);
        posAttr.setXYZ(i, sinA / k, y, (1 - cosA) / k);
        normAttr.setXYZ(i, -sinA, 0, cosA);
      }
    }
    posAttr.needsUpdate = true;
    normAttr.needsUpdate = true;
  }

  private frame = (now: number) => {
    this.rafId = 0;
    if (!this.isVisibleOnScreen || !this.isTabVisible) return;

    const dt = Math.min(0.05, Math.max(0.0001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    if (!this.reducedMotion) this.elapsed += dt;

    const n = this.activeEntries.length;

    for (let i = 0; i < n; i++) {
      const f = this.flights[i];
      if (!f || !f.active) continue;
      const rawT = clamp((now - f.startTime) / f.duration, 0, 1);
      const eased = this.reducedMotion ? rawT : f.to > f.from ? easeInOutCubic(rawT) : easeOutQuart(rawT);
      f.progress = lerp(f.from, f.to, eased);
      if (rawT >= 1) {
        f.progress = f.to;
        f.active = false;
      }
    }

    const prevDisp = this.disp;
    const dispRate = this.reducedMotion ? 40 : 7;
    this.disp += (this.targetProgress - this.disp) * (1 - Math.exp(-dispRate * dt));
    if (Math.abs(this.targetProgress - this.disp) < 1e-4) this.disp = this.targetProgress;

    const v = (this.disp - prevDisp) / dt;
    const targetWarp = this.reducedMotion ? 0 : clamp(Math.abs(v) * 0.32, 0, 1.3);
    this.warp += (targetWarp - this.warp) * (1 - Math.exp(-5 * dt));

    const targetOpen = this.openIdx !== null ? 1 : 0;
    this.openAmount += (targetOpen - this.openAmount) * (1 - Math.exp(-5 * dt));

    if (!this.reducedMotion) {
      this.spin += dt * 0.03 * (1 - this.openAmount * 0.7);
    }

    const travel = this.disp * 0.5 + (this.reducedMotion ? 0 : this.elapsed * 0.04);

    const lookLerp = 1 - Math.exp(-3 * dt);
    this.lookX += (this.targetNdcX - this.lookX) * lookLerp;
    this.lookY += (this.targetNdcY - this.lookY) * lookLerp;

    if (this.camera) {
      this.camera.rotation.order = 'YXZ';
      this.camera.rotation.x = this.reducedMotion ? 0 : this.lookY * 0.035;
      this.camera.rotation.y = this.reducedMotion ? 0 : -this.lookX * 0.05;
      this.camera.rotation.z = 0;
      this.camera.updateMatrixWorld();
    }

    const activeIdx = n > 0 ? Math.round(clamp(this.disp, 0, n - 1)) : 0;
    this.updateActiveUI(activeIdx);
    this.updateScrubber(this.disp);

    if (n > 0) {
      const accentEntry = this.activeEntries[this.openIdx !== null ? this.openIdx : activeIdx];
      this.targetAccent.copy(hexToRawRGB(this.getAccentHex(accentEntry)));
      this.accentColor.lerp(this.targetAccent, 1 - Math.exp(-3 * dt));
    }

    let newHoverIdx = -1;
    if (this.pointerTypeMouse && this.openIdx === null && !this.isDragging && this.clientX >= 0) {
      newHoverIdx = this.pickCardAtPointer(this.clientX, this.clientY);
    }
    if (newHoverIdx !== this.hoverIdx) {
      if (newHoverIdx >= 0 && !this.reducedMotion && this.cardStates[newHoverIdx]) {
        this.cardStates[newHoverIdx].glint = -0.4;
      }
      this.hoverIdx = newHoverIdx;
    }

    if (this.hoverIdx >= 0 && this.pointerTypeMouse && this.openIdx === null && this.activeEntries[this.hoverIdx]) {
      const entry = this.activeEntries[this.hoverIdx];
      this.pillDotEl.style.background = this.getAccentHex(entry);
      this.pillNameEl.textContent = entry.title;
      this.stageEl.classList.add('is-hover');
      if (!this.pillVisible) {
        this.pillVisible = true;
        this.pillX = this.clientX + 18;
        this.pillY = this.clientY + 18;
        this.pillEl.classList.add('is-show');
      }
    } else {
      this.stageEl.classList.remove('is-hover');
      if (this.pillVisible) {
        this.pillVisible = false;
        this.pillEl.classList.remove('is-show');
      }
    }

    if (this.pillVisible || this.pillEl.classList.contains('is-show')) {
      const tx = this.clientX + 18;
      const ty = this.clientY + 18;
      this.pillX += (tx - this.pillX) * 0.22;
      this.pillY += (ty - this.pillY) * 0.22;
      const sc = this.pillVisible ? 1 : 0.6;
      this.pillEl.style.transform = `translate3d(${this.pillX.toFixed(2)}px, ${this.pillY.toFixed(2)}px, 0) scale(${sc})`;
    }

    if (this.renderer && this.scene && this.camera && this.bgUniforms) {
      const rig = this.getRig();
      this.coreVec.set(rig.axisX, rig.axisY, rig.z0 - rig.dz * Math.max(8, n));
      this.coreProj.copy(this.coreVec).project(this.camera);
      (this.bgUniforms.uCorePixel.value as THREE.Vector2).set(
        (this.coreProj.x * 0.5 + 0.5) * this.width * this.dpr,
        (this.coreProj.y * 0.5 + 0.5) * this.height * this.dpr
      );
      (this.bgUniforms.uAccent.value as THREE.Vector3).copy(this.accentColor);
      this.bgUniforms.uSpin.value = this.spin;
      this.bgUniforms.uDisp.value = this.disp;
      this.bgUniforms.uTravel.value = travel;
      this.bgUniforms.uOpenAmount.value = this.openAmount;
      this.bgUniforms.uTime.value = this.elapsed;

      let hasSlotTarget = false;
      for (let i = 0; i < n; i++) {
        if (this.flights[i]?.progress > 0.001) {
          hasSlotTarget = true;
          break;
        }
      }
      if (hasSlotTarget) {
        const boxRect = this.stageEl.getBoundingClientRect();
        const sRect = this.slotEl.getBoundingClientRect();
        const F = Math.max(40, Math.min(sRect.width, sRect.height * (2.5 / 1.758)));
        const fovRad = THREE.MathUtils.degToRad(rig.fov);
        const D = (2.5 * this.height) / (2 * F * Math.tan(fovRad * 0.5));
        const ndcX = ((sRect.left - boxRect.left + sRect.width * 0.5) / this.width) * 2 - 1;
        const ndcY = 1 - ((sRect.top - boxRect.top + sRect.height * 0.5) / this.height) * 2;
        const halfH = D * Math.tan(fovRad * 0.5);
        const halfW = halfH * (this.width / this.height);
        this.localTarget.set(ndcX * halfW, ndcY * halfH, -D);
        this.targetWorldPos.copy(this.localTarget).applyMatrix4(this.camera.matrixWorld);

        if (this.reducedMotion) {
          this.targetQuat.copy(this.camera.quaternion);
        } else {
          this.tiltEuler.set(this.lookY * 0.1, -this.lookX * 0.14, 0, 'YXZ');
          this.tiltQuat.setFromEuler(this.tiltEuler);
          this.targetQuat.copy(this.camera.quaternion).multiply(this.tiltQuat);
        }
      }

      for (let j = 0; j < n; j++) {
        const mesh = this.cardMeshes[j];
        const state = this.cardStates[j];
        const f = this.flights[j];
        if (!mesh || !state || !f) continue;

        const op = f.progress;
        const targetHover = j === this.hoverIdx ? 1 : 0;
        state.hover += (targetHover - state.hover) * (1 - Math.exp(-9 * dt));
        if (state.glint >= -0.4 && state.glint < 1.6) {
          state.glint += dt * 2.2;
          if (state.glint >= 1.6) state.glint = -1;
        }
        if (this.reducedMotion) state.glint = -1;

        const X = j - this.disp;

        const U = rig.theta0 + rig.dir * X * rig.step * (1 - this.warp * 0.06) + this.spin;
        const cosU = Math.cos(U);
        const sinU = Math.sin(U);
        const rEff = rig.r - 0.32 * state.hover * (1 - op);
        const z = rig.z0 - X * rig.dz * (1 + this.warp * 0.2) + 0.3 * state.hover * (1 - op);

        state.pos.set(rig.axisX + rEff * cosU, rig.axisY + rEff * sinU, z);

        this.vN.set(-cosU, -sinU, rig.tilt * (1 + state.hover * 0.35)).normalize();
        this.vUp.copy(this.worldUp).addScaledVector(this.vN, -this.vN.y).normalize();
        this.vRight.crossVectors(this.vUp, this.vN).normalize();
        this.mRot.makeBasis(this.vRight, this.vUp, this.vN);
        state.quat.setFromRotationMatrix(this.mRot);

        const backEnd = Math.max(4, n + 1);
        const back = smoothstep(1.2, backEnd, X);
        const frontFade = smoothstep(-0.95, -0.25, X) * (1 - back * 0.88);
        const dim = 1 - this.openAmount * (1 - op) * 0.82;
        let alpha = (frontFade + (1 - frontFade) * op) * dim;
        const fog = Math.min(1, back * 0.35 * (1 - op) + this.openAmount * (1 - op) * 0.8);

        if (this.reducedMotion && op > 0.001 && op < 0.999) {
          if (op < 0.5) {
            alpha *= 1 - op * 2;
            mesh.position.copy(state.pos);
            mesh.quaternion.copy(state.quat);
          } else {
            alpha = (op - 0.5) * 2;
            mesh.position.copy(this.targetWorldPos);
            mesh.quaternion.copy(this.targetQuat);
          }
        } else if (op > 0.001) {
          mesh.position.lerpVectors(state.pos, this.targetWorldPos, op);
          this.arcVec.copy(this.viewAxis).applyQuaternion(this.camera.quaternion);
          mesh.position.addScaledVector(this.arcVec, Math.sin(Math.PI * op) * 0.7);

          mesh.quaternion.slerpQuaternions(state.quat, this.targetQuat, op);
          if (!this.reducedMotion) {
            this.rollQuat.setFromAxisAngle(this.arcVec, Math.sin(Math.PI * op) * 0.22 * f.rollSign);
            mesh.quaternion.premultiply(this.rollQuat);
          }
        } else {
          mesh.position.copy(state.pos);
          mesh.quaternion.copy(state.quat);
        }

        state.alpha = alpha;
        mesh.visible = alpha >= 0.002;
        if (!mesh.visible) continue;

        mesh.scale.setScalar(lerp(1 + 0.035 * state.hover, 1, op));
        const curvature =
          0.42 * (1 + this.warp * 0.9) * (1 - state.hover * 0.25) * (1 - smoothstep(0.12, 0.85, op));
        this.bendGeometry(mesh, state, curvature);

        const mat = mesh.material as THREE.ShaderMaterial;
        mat.depthTest = op <= 0.02;
        mesh.renderOrder = op > 0.02 ? 10 : 0;
        (mat.uniforms.uCorePos.value as THREE.Vector3).copy(this.coreVec);
        mat.uniforms.uAlpha.value = alpha;
        mat.uniforms.uFog.value = fog;
        mat.uniforms.uGlint.value = state.glint;
        mat.uniforms.uHover.value = state.hover;
      }

      this.renderer.render(this.scene, this.camera);
    }

    this.rafId = requestAnimationFrame(this.frame);
  };

  private syncLoop() {
    if (this.isVisibleOnScreen && this.isTabVisible && !this.rafId) {
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame(this.frame);
    } else if ((!this.isVisibleOnScreen || !this.isTabVisible) && this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }
}

function initCertVortex() {
  const section = document.getElementById('certificates');
  if (!section || !section.querySelector('.cvx-stage-box')) return;

  const engine = new CertVortexEngine(section);
  (window as any).__certVortex = engine;
  (window as any).filterCarouselCat = (cat: string) => engine.setCategory(cat);
  (window as any).__dollyGallery = {
    wakeUp: () => engine.wakeUp(),
    jumpTo: (idx: number, instant = false) => engine.jumpToGlobal(idx, instant),
    navigate: (dir: number) => engine.navigate(dir),
    setScrollMode: () => { },
  };
}

if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCertVortex);
  } else {
    initCertVortex();
  }
}
