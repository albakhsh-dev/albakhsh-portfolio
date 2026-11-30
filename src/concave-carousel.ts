import * as THREE from 'three';

// -------------------------------------------------------------
// CERTIFICATES DATA (10 Authentic Credentials)
// -------------------------------------------------------------
interface CertItem {
  id: string;
  title: string;
  subtitle: string;
  issuer: string;
  date: string;
  image: string;
  category: string;
}

export const CERTS: CertItem[] = [
  {
    id: "cert-01",
    title: "Python Using AI Workshop",
    subtitle: "AI for Techies · Aditya Kachave",
    issuer: "AI FOR TECHIES",
    date: "04/26",
    image: "/assets/certificates/01-python-workshop.webp",
    category: "workshops"
  },
  {
    id: "cert-02",
    title: "AI Tools & ChatGPT Workshop",
    subtitle: "be10x · 10x Productivity Architecture",
    issuer: "BE10X EXECUTIVE",
    date: "05/26",
    image: "/assets/certificates/02-ai-tools-workshop.webp",
    category: "workshops"
  },
  {
    id: "cert-03",
    title: "Certified AI Foundations & Tools Specialist",
    subtitle: "be10x · ISO & DPIIT Recognized",
    issuer: "BE10X ACCELERATOR",
    date: "06/26",
    image: "/assets/certificates/03-ai-foundations.webp",
    category: "workshops"
  },
  {
    id: "cert-04",
    title: "Phase 1.2: Build Products & Launch an AI Business",
    subtitle: "be10x · GenAI Concepts & Monetization",
    issuer: "BE10X ACCELERATOR",
    date: "06/26",
    image: "/assets/certificates/04-build-products-business.webp",
    category: "products"
  },
  {
    id: "cert-05",
    title: "Phase 1.3: AI Agents & Automation Systems",
    subtitle: "be10x · n8n, Multi-Agent & Real-Time MCP",
    issuer: "BE10X ACCELERATOR",
    date: "06/26",
    image: "/assets/certificates/05-ai-agents-automation.webp",
    category: "agents"
  },
  {
    id: "cert-06",
    title: "Certified AI Product Development Professional",
    subtitle: "be10x · Venture Creation & Tech 101",
    issuer: "BE10X ACCELERATOR",
    date: "07/26",
    image: "/assets/certificates/06-product-dev-pro.webp",
    category: "products"
  },
  {
    id: "cert-07",
    title: "Certified AI-Powered Data Analytics Specialist",
    subtitle: "be10x · Advanced Excel & Storytelling",
    issuer: "BE10X ACCELERATOR",
    date: "07/26",
    image: "/assets/certificates/07-data-analytics-specialist.webp",
    category: "analytics"
  },
  {
    id: "cert-08",
    title: "Career Readiness Using AI",
    subtitle: "be10x · Professional Positioning",
    issuer: "BE10X ACCELERATOR",
    date: "07/26",
    image: "/assets/certificates/08-career-readiness.webp",
    category: "products"
  },
  {
    id: "cert-09",
    title: "Certified in AI Strategy, Branding & Leadership",
    subtitle: "be10x · Enterprise AI Culture & Media",
    issuer: "BE10X ACCELERATOR",
    date: "07/26",
    image: "/assets/certificates/09-strategy-branding-leadership.webp",
    category: "products"
  },
  {
    id: "cert-10",
    title: "Capstone Project — AI Mastery",
    subtitle: "be10x · Flagship Multi-Agent System",
    issuer: "BE10X ACCELERATOR",
    date: "07/26",
    image: "/assets/certificates/10-capstone-project.webp",
    category: "agents"
  }
];

// Helper for drawing cross-browser rounded rectangle
function drawRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  if (typeof (ctx as any).roundRect === 'function') {
    (ctx as any).roundRect(x, y, w, h, r);
  } else {
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
  }
}

// Generates crisp, artifact-free textures with native 2D canvas rounded corners and soft lighting
function createCardCanvas(img: HTMLImageElement, isReflection = false): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 800;
  const ctx = canvas.getContext('2d')!;

  const w = 1280;
  const h = 800;
  const r = 44; // Sleek curved corner radius

  if (isReflection) {
    ctx.save();
    // Flipped vertically for mirror reflection
    ctx.translate(0, h);
    ctx.scale(1, -1);

    ctx.beginPath();
    drawRoundedRect(ctx, 0, 0, w, h, r);
    ctx.clip();

    ctx.drawImage(img, 0, 0, w, h);
    ctx.restore();

    // Smooth linear vertical fade into dark showroom floor
    ctx.globalCompositeOperation = 'destination-in';
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.00, 'rgba(0,0,0, 0.40)'); // Top of reflection
    grad.addColorStop(0.20, 'rgba(0,0,0, 0.20)');
    grad.addColorStop(0.55, 'rgba(0,0,0, 0.03)');
    grad.addColorStop(0.80, 'rgba(0,0,0, 0.00)');
    grad.addColorStop(1.00, 'rgba(0,0,0, 0.00)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
  } else {
    // 1. Clip to rounded rectangle
    ctx.save();
    ctx.beginPath();
    drawRoundedRect(ctx, 0, 0, w, h, r);
    ctx.clip();

    // 2. Draw certificate image
    ctx.drawImage(img, 0, 0, w, h);

    // 3. Subtle glass highlight
    const sheen = ctx.createLinearGradient(0, 0, w * 0.75, h * 0.75);
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0.15)');
    sheen.addColorStop(0.35, 'rgba(255, 255, 255, 0.02)');
    sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    // 4. Subtle hairline border
    ctx.beginPath();
    drawRoundedRect(ctx, 1.5, 1.5, w - 3, h - 3, r);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.stroke();
  }

  return canvas;
}

export class ConcaveCarouselScene {
  container: HTMLElement;
  canvas: HTMLCanvasElement;
  labelsLayer: HTMLElement;
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;

  cardMeshes: THREE.Mesh[] = [];
  reflectMeshes: THREE.Mesh[] = [];
  cardMaterials: THREE.MeshBasicMaterial[] = [];
  reflectMaterials: THREE.MeshBasicMaterial[] = [];
  cardGroups: THREE.Group[] = [];
  labelElements: HTMLElement[] = [];

  // Elegant Cinema Screen Dimensions
  cardWidth = 1.96;
  cardHeight = 1.24; // 1.58 : 1 aspect ratio
  cardBendRadius = 5.6; // Gentle, elegant curvature (graceful arc, zero distortion!)
  carouselRadius = 4.6; // Amphitheater circle radius
  angleStep = (28.5 * Math.PI) / 180; // 28.5 degrees spacing (clean gap, zero overlapping!)

  progress = 0;
  targetProgress = 0;
  autoSpin = false;
  autoSpinTimer: any = null;

  isDragging = false;
  dragStartX = 0;
  dragStartProgress = 0;
  lastDragX = 0;
  lastDragTime = 0;
  dragVelocity = 0;

  mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
  raycaster = new THREE.Raycaster();
  mouseCoords = new THREE.Vector2();
  tempVec = new THREE.Vector3();

  animId = 0;
  isVisible = true;
  private elIdx: HTMLElement | null = null;
  private elTitle: HTMLElement | null = null;
  private prevArrow: HTMLElement | null = null;
  private nextArrow: HTMLElement | null = null;
  private dots: HTMLElement[] = [];
  private lastActiveIdx = -1;

  constructor(container: HTMLElement, canvas: HTMLCanvasElement, labelsLayer: HTMLElement) {
    this.container = container;
    this.canvas = canvas;
    this.labelsLayer = labelsLayer;

    this.tick = this.tick.bind(this);
    this.onResize = this.onResize.bind(this);
    this.isVisible = true;

    // 1. Scene & Camera (Viewing slightly from above, facing down toward the concave curve)
    const initW = Math.max(320, this.container.clientWidth || window.innerWidth);
    const initH = Math.max(400, this.container.clientHeight || 560);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(36, initW / initH, 0.1, 50);
    this.camera.position.set(0, 0.20, 4.35);
    this.camera.lookAt(0, -0.05, 0);

    // 2. WebGL Renderer (Clamped pixel ratio for solid 60+ FPS)
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderer.setSize(initW, initH);

    // 3. Build Curved Cards
    this.buildCards();

    // 4. Build Labels
    this.buildLabels();

    // 5. Build Segment Dots
    this.buildDots();

    // Cache HUD DOM references to avoid continuous querySelector layout queries
    this.cacheDomElements();

    // 6. Setup Events & Viewport Visibility Observer
    this.setupEvents();
    this.setupVisibilityObserver();

    // Immediate initial layout & render pass
    this.onResize();
    this.tick();
  }

  cacheDomElements() {
    this.elIdx = document.getElementById('c-status-idx');
    this.elTitle = document.getElementById('c-status-title');
    this.prevArrow = document.querySelector('.carousel-pill-arrow.prev') as HTMLElement | null;
    this.nextArrow = document.querySelector('.carousel-pill-arrow.next') as HTMLElement | null;
    this.dots = Array.from(document.querySelectorAll('.carousel-dot'));
  }

  setupVisibilityObserver() {
    const observer = new IntersectionObserver((entries) => {
      const isIntersecting = entries[0].isIntersecting;
      if (isIntersecting && !this.isVisible) {
        this.isVisible = true;
        cancelAnimationFrame(this.animId);
        this.animId = requestAnimationFrame(this.tick);
      } else if (!isIntersecting && this.isVisible) {
        this.isVisible = false;
        cancelAnimationFrame(this.animId);
      }
    }, {
      rootMargin: '250px 0px 250px 0px'
    });

    observer.observe(this.container);
  }

  // Creates a clean, smoothly curved plane along a gentle cylinder radius
  createCurvedGeometry(w: number, h: number, r: number, segments = 48) {
    const geom = new THREE.PlaneGeometry(w, h, segments, 1);
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const theta = x / r;
      // Gentle concave curve: edges curve forward toward the viewer
      const newX = r * Math.sin(theta);
      const newZ = r * (1 - Math.cos(theta));
      pos.setXYZ(i, newX, pos.getY(i), newZ);
    }
    geom.computeVertexNormals();
    return geom;
  }

  buildCards() {
    const geom = this.createCurvedGeometry(this.cardWidth, this.cardHeight, this.cardBendRadius, 48);

    CERTS.forEach((cert, i) => {
      const group = new THREE.Group();

      // Placeholder material while image loads
      const cardMat = new THREE.MeshBasicMaterial({
        color: 0x111216,
        transparent: true,
        alphaTest: 0.02,
        depthWrite: true,
        side: THREE.FrontSide,
      });

      const reflectMat = new THREE.MeshBasicMaterial({
        color: 0x050608,
        transparent: true,
        depthWrite: false,
        opacity: 0,
        side: THREE.FrontSide,
      });

      const cardMesh = new THREE.Mesh(geom, cardMat);
      cardMesh.position.y = 0.20;
      cardMesh.userData = { index: i, cert };
      group.add(cardMesh);
      this.cardMeshes.push(cardMesh);
      this.cardMaterials.push(cardMat);

      // Reflection mesh: placed directly under the bottom edge of the card, fading downwards
      const reflectMesh = new THREE.Mesh(geom, reflectMat);
      reflectMesh.position.y = -1.05;
      reflectMesh.scale.y = 1; // Native orientation matches 2D flipped canvas texture
      group.add(reflectMesh);
      this.reflectMeshes.push(reflectMesh);
      this.reflectMaterials.push(reflectMat);

      this.scene.add(group);
      this.cardGroups.push(group);

      // Load image and render cleanly on 2D canvas (Zero shader artifacts!)
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = cert.image;
      img.onload = () => {
        // Main card texture
        const mainCanvas = createCardCanvas(img, false);
        const mainTex = new THREE.CanvasTexture(mainCanvas);
        mainTex.generateMipmaps = true;
        mainTex.minFilter = THREE.LinearMipmapLinearFilter;
        mainTex.magFilter = THREE.LinearFilter;
        cardMat.map = mainTex;
        cardMat.color.setHex(0xffffff);
        cardMat.opacity = 1;
        cardMat.needsUpdate = true;

        // Reflection texture
        const reflectCanvas = createCardCanvas(img, true);
        const reflectTex = new THREE.CanvasTexture(reflectCanvas);
        reflectTex.generateMipmaps = true;
        reflectTex.minFilter = THREE.LinearMipmapLinearFilter;
        reflectTex.magFilter = THREE.LinearFilter;
        reflectMat.map = reflectTex;
        reflectMat.color.setHex(0xffffff);
        reflectMat.opacity = 0.65;
        reflectMat.needsUpdate = true;
      };
    });
  }

  buildLabels() {
    this.labelsLayer.replaceChildren();
    CERTS.forEach((cert, i) => {
      const el = document.createElement('div');
      el.className = 'concave-3d-label';
      el.id = 'c-label-' + i;
      el.style.position = 'absolute';
      el.style.left = '0';
      el.style.top = '0';
      el.style.width = '260px';
      el.style.textAlign = 'center';
      el.style.pointerEvents = 'none';
      el.style.willChange = 'transform, opacity';
      el.style.zIndex = '30';
      el.style.transition = 'opacity 0.2s ease';
      el.style.display = 'none'; // Initially hidden until projected into place by tick()

      const titleDiv = document.createElement('div');
      titleDiv.className = 'c-title';
      titleDiv.style.cssText = "font-family:'Inter Tight',-apple-system,BlinkMacSystemFont,sans-serif;font-size:15px;font-weight:600;color:#ffffff;letter-spacing:-0.015em;line-height:1.25;text-shadow:0 2px 10px rgba(0,0,0,0.95);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 8px;";
      titleDiv.textContent = cert.title;

      const subDiv = document.createElement('div');
      subDiv.className = 'c-sub';
      subDiv.style.cssText = "font-family:'Inter Tight',-apple-system,BlinkMacSystemFont,sans-serif;font-size:12.5px;font-weight:400;color:#9ca3af;letter-spacing:0.01em;line-height:1.35;margin-top:3px;text-shadow:0 2px 8px rgba(0,0,0,0.95);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 8px;";
      subDiv.textContent = cert.subtitle;

      el.appendChild(titleDiv);
      el.appendChild(subDiv);

      this.labelsLayer.appendChild(el);
      this.labelElements.push(el);
    });
  }

  buildDots() {
    const dotsRow = document.getElementById('carousel-dots-row');
    if (!dotsRow) return;
    dotsRow.replaceChildren();
    CERTS.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
      dot.id = 'c-dot-' + i;
      dot.setAttribute('title', `Go to certificate ${i + 1}`);
      dot.addEventListener('click', () => {
        if ((window as any).jumpCarouselTo) {
          (window as any).jumpCarouselTo(i);
        } else {
          this.jumpTo(i);
        }
      });
      dotsRow.appendChild(dot);
    });
  }

  onResize() {
    const w = Math.max(320, this.container.clientWidth || this.canvas.clientWidth || window.innerWidth);
    const h = Math.max(400, this.container.clientHeight || this.canvas.clientHeight || 560);
    this.camera.aspect = w / h;
    if (w < 640) {
      this.camera.fov = 48;
      this.camera.position.z = 4.85;
    } else if (w < 1024) {
      this.camera.fov = 40;
      this.camera.position.z = 4.55;
    } else {
      this.camera.fov = 36;
      this.camera.position.z = 4.35;
    }
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  setupEvents() {
    window.addEventListener('resize', this.onResize, { passive: true });
    window.addEventListener('load', this.onResize, { passive: true });
    if (document.fonts) {
      document.fonts.ready.then(() => this.onResize());
    }

    // Pause on hover
    this.container.addEventListener('pointerenter', () => {
      this.pauseAutoSpin(10000);
    });

    // Pointer Drag
    this.canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      this.isDragging = true;
      this.dragStartX = e.clientX;
      this.dragStartProgress = this.targetProgress;
      this.lastDragX = e.clientX;
      this.lastDragTime = performance.now();
      this.dragVelocity = 0;
      this.canvas.style.cursor = 'grabbing';
      this.pauseAutoSpin(10000);
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.isDragging) {
        // Hover pointer cursor detection
        const rect = this.canvas.getBoundingClientRect();
        this.mouseCoords.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouseCoords.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        this.raycaster.setFromCamera(this.mouseCoords, this.camera);
        const intersects = this.raycaster.intersectObjects(this.cardMeshes);
        this.canvas.style.cursor = intersects.length > 0 ? 'pointer' : 'grab';
        return;
      }

      const dx = e.clientX - this.dragStartX;
      const maxIdx = CERTS.length - 1;
      const raw = this.dragStartProgress - (dx / 320);
      this.targetProgress = Math.max(-0.25, Math.min(maxIdx + 0.25, raw));

      const now = performance.now();
      const dt = Math.max(1, now - this.lastDragTime);
      this.dragVelocity = (e.clientX - this.lastDragX) / dt;
      this.lastDragX = e.clientX;
      this.lastDragTime = now;
    });

    const endDrag = (e: PointerEvent) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      this.canvas.style.cursor = 'grab';

      // Click detection without drag
      const totalDist = Math.abs(e.clientX - this.dragStartX);
      if (totalDist < 6) {
        this.handleClick(e);
      } else {
        const maxIdx = CERTS.length - 1;
        this.targetProgress -= this.dragVelocity * 0.22;
        this.targetProgress = Math.max(0, Math.min(maxIdx, Math.round(this.targetProgress)));
      }
      this.pauseAutoSpin(8000);
    };

    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    // Mouse Parallax
    this.container.addEventListener('mousemove', (e) => {
      const rect = this.container.getBoundingClientRect();
      const rx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const ry = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      this.mouse.targetX = Math.max(-1, Math.min(1, rx));
      this.mouse.targetY = Math.max(-1, Math.min(1, ry));
    });

    this.container.addEventListener('mouseleave', () => {
      this.mouse.targetX = 0;
      this.mouse.targetY = 0;
    });

    // Mouse Wheel Navigation
    let wheelCooldown = 0;
    this.container.addEventListener('wheel', (e) => {
      // By default, wheel scrolls the webpage normally and smoothly without any trapping!
      if ((window as any).currentCertScrollMode !== 'certs' || (window as any).currentGalleryMode === 'dolly') {
        return;
      }

      const isDown = e.deltaY > 0 || e.deltaX > 0;
      const isUp = e.deltaY < 0 || e.deltaX < 0;
      const maxIdx = CERTS.length - 1;
      const currentIdx = Math.round(this.targetProgress);

      // Auto-release to normal page scroll at boundaries
      if (isDown && currentIdx >= maxIdx) {
        if ((window as any).setCertScrollMode) {
          (window as any).setCertScrollMode('site');
        }
        return;
      }

      if (isUp && currentIdx <= 0) {
        if ((window as any).setCertScrollMode) {
          (window as any).setCertScrollMode('site');
        }
        return;
      }

      e.preventDefault();
      const now = performance.now();
      if (now - wheelCooldown < 150) return;

      if (Math.abs(e.deltaY) > 4 || Math.abs(e.deltaX) > 4) {
        this.pauseAutoSpin(10000);
        const dir = isDown ? 1 : -1;
        this.navigate(dir);
        wheelCooldown = now;
      }
    }, { passive: false });
  }

  handleClick(e: MouseEvent) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouseCoords.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouseCoords.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouseCoords, this.camera);
    const intersects = this.raycaster.intersectObjects(this.cardMeshes);

    if (intersects.length > 0) {
      const clickedMesh = intersects[0].object as THREE.Mesh;
      const idx = clickedMesh.userData.index;
      const currentActiveIdx = Math.max(0, Math.min(CERTS.length - 1, Math.round(this.progress)));

      if (idx === currentActiveIdx) {
        if ((window as any).openCertLightbox) {
          (window as any).openCertLightbox(idx);
        } else if ((window as any).open3DCertModal) {
          (window as any).open3DCertModal(idx);
        }
      } else {
        this.jumpTo(idx);
      }
    }
  }

  pauseAutoSpin(duration = 7000) {
    this.autoSpin = false;
    clearTimeout(this.autoSpinTimer);
    this.autoSpinTimer = setTimeout(() => {
      this.autoSpin = false;
    }, duration);
  }

  navigate(dir: number) {
    this.pauseAutoSpin(8000);
    const count = CERTS.length;
    const current = Math.round(this.targetProgress);
    let next = current + dir;
    if (next < 0) next = count - 1;
    if (next >= count) next = 0;
    this.targetProgress = next;
  }

  jumpTo(index: number) {
    this.pauseAutoSpin(8000);
    const maxIdx = CERTS.length - 1;
    this.targetProgress = Math.max(0, Math.min(maxIdx, index));
  }

  tick() {
    if (!this.isVisible || (window as any).currentGalleryMode === 'dolly' || this.canvas.style.display === 'none') {
      return;
    }
    this.animId = requestAnimationFrame(this.tick);

    if (this.autoSpin) {
      this.targetProgress += 0.0008;
    }

    this.progress += (this.targetProgress - this.progress) * 0.085;
    this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.08;
    this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.08;

    // Subtle camera parallax
    this.camera.position.x = this.mouse.x * 0.22;
    this.camera.position.y = 0.20 - this.mouse.y * 0.12;
    this.camera.lookAt(0, -0.05, 0);

    const count = CERTS.length;
    const canvasW = this.canvas.clientWidth || this.container.clientWidth || window.innerWidth;
    const canvasH = this.canvas.clientHeight || this.container.clientHeight || 560;

    if (this.canvas.width === 0 || this.canvas.height === 0 || canvasW < 10) {
      this.onResize();
    }

    const activeIdx = Math.max(0, Math.min(count - 1, Math.round(this.progress)));

    // Only update HUD & DOM if active index actually changed (avoids 60fps DOM thrashing)
    if (activeIdx !== this.lastActiveIdx) {
      this.lastActiveIdx = activeIdx;
      const activeCert = CERTS[activeIdx];

      if (this.elIdx) this.elIdx.textContent = `${String(activeIdx + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;
      if (this.elTitle && activeCert) this.elTitle.textContent = activeCert.title.toUpperCase();

      if (this.prevArrow) this.prevArrow.style.opacity = activeIdx === 0 ? '0.35' : '1';
      if (this.nextArrow) this.nextArrow.style.opacity = activeIdx === count - 1 ? '0.35' : '1';

      if (this.dots.length > 0) {
        for (let d = 0; d < this.dots.length; d++) {
          this.dots[d].classList.toggle('active', d === activeIdx);
        }
      }
    }

    // Update each card on the concave amphitheater cylinder (linear without circular wrapping)
    for (let i = 0; i < count; i++) {
      const group = this.cardGroups[i];
      const cardMat = this.cardMaterials[i];
      const reflectMat = this.reflectMaterials[i];
      const label = this.labelElements[i];

      const offset = i - this.progress;
      const absOffset = Math.abs(offset);

      // Only show the 3 cards in the cinema view (Left, Center, Right)
      if (absOffset > 1.45) {
        group.visible = false;
        if (label) label.style.display = 'none';
        continue;
      }

      group.visible = true;

      // Concave amphitheater cylinder geometry
      const theta = offset * this.angleStep;
      const x = this.carouselRadius * Math.sin(theta);
      // Center card sits recessed at Z = -0.22; side cards curve forward toward viewer in Z
      const z = -this.carouselRadius * Math.cos(theta) + this.carouselRadius - 0.22;

      group.position.set(x, 0, z);
      // Inward rotation: turns cards toward center viewer
      group.rotation.y = -theta;

      // Smooth opacity falloff
      const opacity = Math.min(1.0, Math.max(0, 1 - (absOffset - 0.95) / 0.45));
      if (cardMat.map) cardMat.opacity = opacity;
      if (reflectMat.map) reflectMat.opacity = opacity * 0.65;

      // Project label directly underneath card
      if (label) {
        if (absOffset > 1.15) {
          label.style.display = 'none';
        } else {
          label.style.display = 'block';
          // Project from dark floor level beneath card
          this.tempVec.set(x, -0.72, z);
          this.tempVec.project(this.camera);

          const screenX = (this.tempVec.x * 0.5 + 0.5) * canvasW;
          const screenY = (-this.tempVec.y * 0.5 + 0.5) * canvasH;

          if (!isNaN(screenX) && !isNaN(screenY) && screenX > 0 && screenY > 0) {
            label.style.transform = `translate3d(${screenX.toFixed(1)}px, ${screenY.toFixed(1)}px, 0) translate(-50%, 0)`;
          }

          // Highlight center card label
          const isCenter = absOffset < 0.45;
          label.style.opacity = (isCenter ? 1.0 : Math.max(0.2, 0.72 - (absOffset - 0.45) * 0.7)).toFixed(3);

          const titleEl = label.querySelector('.c-title') as HTMLElement;
          const subEl = label.querySelector('.c-sub') as HTMLElement;
          if (titleEl && subEl) {
            titleEl.style.color = isCenter ? '#ffffff' : '#d4d4d8';
            titleEl.style.fontSize = isCenter ? '15.5px' : '13.5px';
            subEl.style.color = isCenter ? '#9ca3af' : '#71717a';
          }
        }
      }
    }

    this.renderer.render(this.scene, this.camera);
  }
}

// -------------------------------------------------------------
// Auto-Init on DOM Ready
// -------------------------------------------------------------
let carouselInstance: ConcaveCarouselScene | null = null;

function initConcaveCarousel() {
  const container = document.getElementById('carousel-stage');
  const canvas = document.getElementById('concave-carousel-canvas') as HTMLCanvasElement;
  const labelsLayer = document.getElementById('concave-labels-layer');

  if (!container || !canvas || !labelsLayer) return;

  carouselInstance = new ConcaveCarouselScene(container, canvas, labelsLayer);
  (window as any).__carouselInstance = carouselInstance;

  // Hook global functions for buttons & filters
  (window as any).navigateCarousel = (dir: number) => {
    const dolly = (window as any).__dollyGallery;
    const mode = (window as any).currentGalleryMode || 'dolly';
    if (mode === 'dolly' && dolly) {
      dolly.navigate(dir);
    } else if (carouselInstance) {
      carouselInstance.navigate(dir);
    }
  };

  (window as any).jumpCarouselTo = (index: number) => {
    const dolly = (window as any).__dollyGallery;
    const mode = (window as any).currentGalleryMode || 'dolly';
    if (mode === 'dolly' && dolly) {
      dolly.jumpTo(index);
    } else if (carouselInstance) {
      carouselInstance.jumpTo(index);
    }
  };

  (window as any).openActiveCarouselCard = () => {
    const dolly = (window as any).__dollyGallery;
    const mode = (window as any).currentGalleryMode || 'dolly';
    let activeIdx = 0;
    if (mode === 'dolly' && dolly) {
      activeIdx = Math.max(0, Math.min(CERTS.length - 1, Math.round(dolly.progress)));
    } else if (carouselInstance) {
      activeIdx = Math.max(0, Math.min(CERTS.length - 1, Math.round(carouselInstance.progress)));
    }
    if ((window as any).openCertLightbox) {
      (window as any).openCertLightbox(activeIdx);
    } else if ((window as any).open3DCertModal) {
      (window as any).open3DCertModal(activeIdx);
    }
  };

  (window as any).filterCarouselCat = (category: string) => {
    document.querySelectorAll('.cert-btn[data-cat]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-cat') === category);
    });

    const dolly = (window as any).__dollyGallery;
    const mode = (window as any).currentGalleryMode || 'dolly';

    if (category === 'all') {
      document.querySelectorAll('.carousel-dot').forEach((p: any) => p.style.opacity = '1');
      return;
    }

    let firstMatch = -1;
    CERTS.forEach((c, idx) => {
      const dot = document.getElementById('c-dot-' + idx) || document.getElementById('dolly-dot-' + idx);
      const matches = (c.category === category);
      if (dot) dot.style.opacity = matches ? '1' : '0.25';
      if (matches && firstMatch === -1) firstMatch = idx;
    });

    if (firstMatch !== -1) {
      if (mode === 'dolly' && dolly) {
        dolly.jumpTo(firstMatch);
      } else if (carouselInstance) {
        carouselInstance.jumpTo(firstMatch);
      }
    }
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initConcaveCarousel);
} else {
  initConcaveCarousel();
}
