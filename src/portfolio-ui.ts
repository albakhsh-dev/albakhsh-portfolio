// --------------------------------------------------------------------------
// PORTFOLIO UI CONTROLLER (CSP-SAFE EXTERNAL MODULE)
// Replaces inline <script> blocks and inline DOM event handlers so strict
// `script-src 'self'; script-src-attr 'none'` CSP can be enforced.
// --------------------------------------------------------------------------

export interface PortfolioCertificate {
  readonly number: string;
  readonly name: string;
  readonly cvv: string;
  readonly date: string;
  readonly issuer: string;
  readonly mentor: string;
  readonly title: string;
  readonly subtitle: string;
  readonly badge: string;
  readonly image: string;
  readonly category: string;
  readonly skills: readonly string[];
  readonly desc: string;
}

const CERTIFICATES_RAW: PortfolioCertificate[] = [
  {
    number: 'CERT-2026-0419-01',
    name: 'ALBAKHSH KHAN',
    cvv: 'PYTHON',
    date: '04/26',
    issuer: 'AI FOR TECHIES',
    mentor: 'ADITYA KACHAVE',
    title: 'Python Using AI Workshop',
    subtitle: 'AI for Techies · Aditya Kachave',
    badge: 'Verified Credential',
    image: '/assets/certificates/01-python-workshop.webp',
    category: 'workshops',
    skills: ['Python', 'Interactive Visualizations', 'AI Code Debugging', 'Rapid Scripting'],
    desc: 'Mastered high-velocity algorithmic scripting in Python leveraging AI accelerators. Constructed interactive visualization workflows in minutes and automated real-time code debugging cycles.',
  },
  {
    number: 'CERT-2026-0510-02',
    name: 'ALBAKHSH KHAN',
    cvv: 'CHATGPT',
    date: '05/26',
    issuer: 'BE10X EXECUTIVE',
    mentor: 'A. GOENKA & A. KACHAVE (IIT KGP)',
    title: 'AI Tools & ChatGPT Workshop',
    subtitle: 'be10x · 10x Productivity Architecture',
    badge: 'Executive Workshop',
    image: '/assets/certificates/02-ai-tools-workshop.webp',
    category: 'workshops',
    skills: ['Prompt Engineering', 'Presentations in 5 min', 'Data Analysis in 30 min', '10-min Code & Debug'],
    desc: 'Scaled operational productivity by an order of magnitude. Formulated prompt engineering patterns that collapsed traditional multi-hour analytical workflows into sub-30 minute iterations.',
  },
  {
    number: 'CERT-2026-0611-03',
    name: 'ALBAKHSH KHAN',
    cvv: 'GENAI',
    date: '06/26',
    issuer: 'BE10X ACCELERATOR',
    mentor: 'A. GOENKA & A. KACHAVE (IIT KGP)',
    title: 'Certified AI Foundations & Tools Specialist',
    subtitle: 'be10x · ISO & DPIIT Recognized',
    badge: 'Certificate of Mastery',
    image: '/assets/certificates/03-ai-foundations.webp',
    category: 'workshops',
    skills: ['The AI Generalist Mindset', 'GenAI Ecosystem Deep Dive', 'AI Research Tools', '10x Productivity Systems'],
    desc: 'Developed the foundational cognitive framework of an AI Generalist. Mastered the generative ecosystem, advanced reasoning architectures, and research augmentation workflows.',
  },
  {
    number: 'CERT-2026-0611-04',
    name: 'ALBAKHSH KHAN',
    cvv: 'PRODUCT',
    date: '06/26',
    issuer: 'BE10X ACCELERATOR',
    mentor: 'A. GOENKA & A. KACHAVE (IIT KGP)',
    title: 'Phase 1.2: Build Products & Launch an AI Business',
    subtitle: 'be10x · GenAI Concepts & Monetization',
    badge: 'Certificate of Mastery',
    image: '/assets/certificates/04-build-products-business.webp',
    category: 'products',
    skills: ['GenAI Concepts', 'Product Building', 'AI Monetization', 'LinkedIn Growth Architecture'],
    desc: 'Commercializing generative technology: rapid MVP release cycles, AI monetization models, and organic distribution loops.',
  },
  {
    number: 'CERT-2026-0611-05',
    name: 'ALBAKHSH KHAN',
    cvv: 'N8N-MCP',
    date: '06/26',
    issuer: 'BE10X ACCELERATOR',
    mentor: 'A. GOENKA & A. KACHAVE (IIT KGP)',
    title: 'Phase 1.3: AI Agents & Automation Systems',
    subtitle: 'be10x · n8n, Multi-Agent & Real-Time MCP',
    badge: 'Certificate of Mastery',
    image: '/assets/certificates/05-ai-agents-automation.webp',
    category: 'agents',
    skills: ['n8n Workflow Automation', 'Build Your Own AI Employee', 'Smart Voice Agents & MCP', 'Customer Support Agent with RAG'],
    desc: 'Deep implementation of autonomous multi-agent systems using n8n, custom Tool Callers (MCP), real-time Voice AI interfaces, and Retrieval-Augmented Generation (RAG) knowledge retrieval.',
  },
  {
    number: 'CERT-2026-0703-06',
    name: 'ALBAKHSH KHAN',
    cvv: 'TECH101',
    date: '07/26',
    issuer: 'BE10X ACCELERATOR',
    mentor: 'A. GOENKA & A. KACHAVE (IIT KGP)',
    title: 'Certified AI Product Development Professional',
    subtitle: 'be10x · Venture Creation & Tech 101',
    badge: 'Certificate of Mastery',
    image: '/assets/certificates/06-product-dev-pro.webp',
    category: 'products',
    skills: ['Make Money using AI', 'LinkedIn Optimization with AI', 'Product Building & Tech 101'],
    desc: 'Certified mastery in translating emergent generative intelligence into commercially viable software products with robust backend architecture and defensible moats.',
  },
  {
    number: 'CERT-2026-0729-07',
    name: 'ALBAKHSH KHAN',
    cvv: 'DATA-AI',
    date: '07/26',
    issuer: 'BE10X ACCELERATOR',
    mentor: 'A. GOENKA & A. KACHAVE (IIT KGP)',
    title: 'Certified AI-Powered Data Analytics Specialist',
    subtitle: 'be10x · Advanced Excel & Storytelling',
    badge: 'Certificate of Mastery',
    image: '/assets/certificates/07-data-analytics-specialist.webp',
    category: 'analytics',
    skills: ['AI-Driven Data Intelligence', 'Automated Analytics Pipelines', 'AI-Powered Decks & Storytelling'],
    desc: 'Bridged raw data lakes into executive decision matrices. Automated analytics pipelines, converted complex telemetry into actionable intelligence, and synthesized automated narrative decks.',
  },
  {
    number: 'CERT-2026-0729-08',
    name: 'ALBAKHSH KHAN',
    cvv: 'ATS-JOB',
    date: '07/26',
    issuer: 'BE10X ACCELERATOR',
    mentor: 'A. GOENKA & A. KACHAVE (IIT KGP)',
    title: 'Career Readiness Using AI',
    subtitle: 'be10x · Professional Positioning',
    badge: 'Certificate of Mastery',
    image: '/assets/certificates/08-career-readiness.webp',
    category: 'products',
    skills: ['ATS-Friendly Resume Writing', 'Interview Prep Using AI', 'Agentic Job Hunting Pipeline'],
    desc: 'Engineered automated agentic pipelines to monitor hiring platforms, tailor hyper-contextualized resumes with verified ATS compliance, and simulate rigorous technical interview scenarios.',
  },
  {
    number: 'CERT-2026-0729-09',
    name: 'ALBAKHSH KHAN',
    cvv: 'LEAD-AI',
    date: '07/26',
    issuer: 'BE10X ACCELERATOR',
    mentor: 'A. GOENKA & A. KACHAVE (IIT KGP)',
    title: 'Certified in AI Strategy, Branding & Leadership',
    subtitle: 'be10x · Enterprise AI Culture & Media',
    badge: 'Certificate of Mastery',
    image: '/assets/certificates/09-strategy-branding-leadership.webp',
    category: 'products',
    skills: ['AI Powered Image & Video Generation', 'AI in Business Communication', 'Team Leadership'],
    desc: 'Executive leadership in deploying AI culture across distributed teams. Integrated high-fidelity visual and video generation pipelines for branding, enterprise messaging, and product storytelling.',
  },
  {
    number: 'CERT-2026-0729-10',
    name: 'ALBAKHSH KHAN',
    cvv: 'CAPSTONE',
    date: '07/26',
    issuer: 'BE10X ACCELERATOR',
    mentor: 'A. GOENKA & A. KACHAVE (IIT KGP)',
    title: 'Capstone Project — AI Mastery',
    subtitle: 'be10x · Flagship Multi-Agent System',
    badge: 'Flagship Deployment',
    image: '/assets/certificates/10-capstone-project.webp',
    category: 'agents',
    skills: ['Real-World Problem Framing', 'AI System Design', 'Workflow Automation (n8n)', 'End-to-End Solution Deployment'],
    desc: 'Culminating flagship capstone. Formulated an industrial friction problem, engineered a multi-agent orchestration architecture with dynamic tool routing, deployed an automated n8n execution pipeline, and delivered a production solution with live telemetry.',
  },
];

export const CERTIFICATES: readonly PortfolioCertificate[] = Object.freeze(
  CERTIFICATES_RAW.map((cert) =>
    Object.freeze({
      ...cert,
      skills: Object.freeze([...cert.skills]),
    })
  )
);

const SAFE_ASSET_PATH_RE = /^\/assets\/[a-zA-Z0-9/_-]+\.(png|jpe?g|webp)$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const WHATSAPP_TARGET = 'https://wa.me/918437415396';
const SUBMIT_COOLDOWN_MS = 3000;

function sanitizeLocalAssetPath(assetPath: string): string {
  if (typeof assetPath !== 'string') return '';
  const trimmed = assetPath.trim();
  return SAFE_ASSET_PATH_RE.test(trimmed) ? trimmed : '';
}

function sanitizeTextInput(raw: string, maxLen: number, allowNewlines = false): string {
  if (typeof raw !== 'string') return '';
  const withoutControls = allowNewlines
    ? raw.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    : raw.replace(/[\x00-\x1F\x7F]/g, ' ');
  return withoutControls.trim().slice(0, maxLen);
}

// Expose frozen certificate list & gallery mode for sibling gallery modules
(window as any).CERTIFICATES = CERTIFICATES;
(window as any).currentGalleryMode = 'dolly';

(window as any).switchGalleryMode = function switchGalleryMode(mode: string) {
  (window as any).currentGalleryMode = mode;
  const dollyStage = document.getElementById('dolly-gallery-stage');
  const concaveCanvas = document.getElementById('concave-carousel-canvas');
  const concaveLabels = document.getElementById('concave-labels-layer');
  const btnDolly = document.getElementById('mode-btn-dolly');
  const btnConcave = document.getElementById('mode-btn-concave');

  if (mode === 'dolly') {
    if (dollyStage) dollyStage.style.display = 'block';
    if (concaveCanvas) concaveCanvas.style.display = 'none';
    if (concaveLabels) concaveLabels.style.display = 'none';
    if (btnDolly) {
      btnDolly.classList.add('active');
      btnDolly.style.borderColor = 'rgba(226,232,245,0.45)';
      btnDolly.style.color = '#f4f1ea';
    }
    if (btnConcave) {
      btnConcave.classList.remove('active');
      btnConcave.style.borderColor = '';
      btnConcave.style.color = '';
    }
    if ((window as any).__dollyGallery) {
      (window as any).__dollyGallery.wakeUp();
    }
  } else {
    if (dollyStage) dollyStage.style.display = 'none';
    if (concaveCanvas) concaveCanvas.style.display = 'block';
    if (concaveLabels) concaveLabels.style.display = 'block';
    if (btnDolly) {
      btnDolly.classList.remove('active');
      btnDolly.style.borderColor = '';
      btnDolly.style.color = '';
    }
    if (btnConcave) {
      btnConcave.classList.add('active');
      btnConcave.style.borderColor = 'rgba(226,232,245,0.45)';
      btnConcave.style.color = '#f4f1ea';
    }
    if ((window as any).__carouselInstance) {
      (window as any).__carouselInstance.onResize();
      (window as any).__carouselInstance.tick();
    }
  }
};

let active3DCertIndex = 0;
let isCardFlipped = false;
let flipRotation = 0;
let targetFlipRotation = 0;
const modalMouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
let modalAnimId = 0;
let lightboxCertIndex = 0;
let lastLightboxTriggerTime = 0;
let lastFormSubmitTime = 0;

function getModalElements() {
  return {
    modalOverlay: document.getElementById('modal-overlay'),
    modal3DCard: document.getElementById('modal-3d-card'),
    cardShine: document.getElementById('card-shine'),
  };
}

function populateModalData(idx: number) {
  const data = CERTIFICATES[idx];
  if (!data) return;

  const safeImage = sanitizeLocalAssetPath(data.image);
  const frontImg = document.getElementById('card-front-img') as HTMLImageElement | null;
  if (frontImg && safeImage) frontImg.src = safeImage;

  const frontBadge = document.getElementById('card-front-badge');
  if (frontBadge) frontBadge.textContent = data.badge.toUpperCase();

  const backBlurBg = document.getElementById('card-back-blur-bg');
  if (backBlurBg && safeImage) {
    backBlurBg.style.backgroundImage = `url("${safeImage}")`;
  }

  const backNum = document.getElementById('card-back-number');
  if (backNum) backNum.textContent = data.number;

  const backHolder = document.getElementById('card-back-holder');
  if (backHolder) backHolder.textContent = data.name;

  const backIssuer = document.getElementById('card-back-issuer');
  if (backIssuer) backIssuer.textContent = data.issuer;

  const backCvv = document.getElementById('card-back-cvv');
  if (backCvv) backCvv.textContent = 'CVV: ' + data.cvv;

  const paddedIdx = String(idx + 1).padStart(2, '0');
  const metaEl = document.getElementById('modal-card-meta');
  if (metaEl) {
    metaEl.textContent = `[ CREDENTIAL ${paddedIdx} / ${CERTIFICATES.length} ] · ${data.issuer} · MENTORS: ${data.mentor}`;
  }

  const titleEl = document.getElementById('modal-card-title');
  if (titleEl) titleEl.textContent = data.title;

  const descEl = document.getElementById('modal-card-desc');
  if (descEl) descEl.textContent = data.desc;

  const skillsBox = document.getElementById('modal-card-skills');
  if (skillsBox) {
    const badges = data.skills.map((skill) => {
      const badge = document.createElement('span');
      badge.className = 'cert-badge';
      badge.textContent = skill;
      return badge;
    });
    skillsBox.replaceChildren(...badges);
  }
}

function updateModal3DLoop() {
  const { modalOverlay, modal3DCard, cardShine } = getModalElements();
  if (!modalOverlay || !modalOverlay.classList.contains('open')) return;

  modalMouse.x += (modalMouse.targetX - modalMouse.x) * 0.08;
  modalMouse.y += (modalMouse.targetY - modalMouse.y) * 0.08;
  flipRotation += (targetFlipRotation - flipRotation) * 0.12;

  const tiltX = -modalMouse.y * 14;
  const tiltY = modalMouse.x * 16;
  const totalY = flipRotation + tiltY;

  if (modal3DCard) {
    modal3DCard.style.transform = `rotateY(${totalY.toFixed(2)}deg) rotateX(${tiltX.toFixed(2)}deg) rotateZ(-2deg)`;
  }

  if (cardShine) {
    const shineX = ((modalMouse.x + 1) / 2) * 100;
    const shineY = ((-modalMouse.y + 1) / 2) * 100;
    cardShine.style.background = `radial-gradient(circle at ${shineX}% ${shineY}%, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 60%)`;
  }

  modalAnimId = requestAnimationFrame(updateModal3DLoop);
}

function open3DCertModal(index: number) {
  const { modalOverlay } = getModalElements();
  if (!modalOverlay) return;

  active3DCertIndex = (index + CERTIFICATES.length) % CERTIFICATES.length;
  isCardFlipped = false;
  flipRotation = 0;
  targetFlipRotation = 0;
  populateModalData(active3DCertIndex);
  modalOverlay.classList.add('open');

  document.body.style.overflow = 'hidden';
  document.documentElement.style.overflow = 'hidden';

  cancelAnimationFrame(modalAnimId);
  modalAnimId = requestAnimationFrame(updateModal3DLoop);
}

function close3DCertModal() {
  const { modalOverlay } = getModalElements();
  if (modalOverlay) modalOverlay.classList.remove('open');

  const lb = document.getElementById('fullscreen-cert-lightbox');
  if (lb) lb.classList.remove('active');

  (window as any).__certLightboxOpen = false;
  if ((window as any).__dollyGallery) {
    (window as any).__dollyGallery.wakeUp();
  }

  document.body.style.overflow = '';
  document.documentElement.style.overflow = '';
  cancelAnimationFrame(modalAnimId);
}

function updateLightboxContent(instant = true) {
  const data = CERTIFICATES[lightboxCertIndex];
  if (!data) return;

  const safeImage = sanitizeLocalAssetPath(data.image);
  const img = document.getElementById('lightbox-img') as HTMLImageElement | null;
  if (img && safeImage) img.src = safeImage;

  const caption = document.getElementById('lightbox-caption');
  if (caption) {
    const num = String(lightboxCertIndex + 1).padStart(2, '0');
    caption.textContent = `[ CREDENTIAL ${num} / ${CERTIFICATES.length} ] · ${data.title} · ${data.issuer}`;
  }

  const idxEl = document.getElementById('c-status-idx');
  if (idxEl) {
    const num = String(lightboxCertIndex + 1).padStart(2, '0');
    idxEl.textContent = `${num} / ${String(CERTIFICATES.length).padStart(2, '0')}`;
  }

  if ((window as any).__dollyGallery) {
    (window as any).__dollyGallery.jumpTo(lightboxCertIndex, instant);
  }
}

function openCertLightbox(idx?: number | null) {
  const now = Date.now();
  if (now - lastLightboxTriggerTime < 250) return;
  lastLightboxTriggerTime = now;

  lightboxCertIndex = idx !== undefined && idx !== null ? idx : active3DCertIndex;
  lightboxCertIndex = (lightboxCertIndex + CERTIFICATES.length) % CERTIFICATES.length;
  (window as any).__certLightboxOpen = true;

  updateLightboxContent(true);

  const lb = document.getElementById('fullscreen-cert-lightbox');
  if (lb) {
    lb.style.display = 'flex';
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        lb.classList.add('active');
      });
    });
  }

  document.body.style.overflow = 'hidden';
  document.documentElement.style.overflow = 'hidden';
}

function closeCertLightbox(returnAllTheWayToSite = true) {
  const lb = document.getElementById('fullscreen-cert-lightbox');
  if (lb) {
    lb.classList.remove('active');
    setTimeout(() => {
      if (!lb.classList.contains('active')) {
        lb.style.display = 'none';
      }
    }, 280);
  }
  (window as any).__certLightboxOpen = false;

  if ((window as any).__dollyGallery) {
    (window as any).__dollyGallery.wakeUp();
  }

  if (returnAllTheWayToSite) {
    const { modalOverlay } = getModalElements();
    if (modalOverlay) modalOverlay.classList.remove('open');
    cancelAnimationFrame(modalAnimId);
  }

  document.body.style.overflow = '';
  document.documentElement.style.overflow = '';
}

function handleLightboxClick(e: MouseEvent) {
  const target = e.target as HTMLElement | null;
  const frame = document.getElementById('lightbox-card-frame');
  if (frame && target && (frame === target || frame.contains(target))) {
    return;
  }
  if (target?.closest?.('.lightbox-nav-btn, .lightbox-close-btn')) {
    return;
  }
  closeCertLightbox(true);
}

function nextLightboxCert() {
  lightboxCertIndex = (lightboxCertIndex + 1) % CERTIFICATES.length;
  updateLightboxContent(true);
  const { modalOverlay } = getModalElements();
  if (modalOverlay?.classList.contains('open')) {
    active3DCertIndex = lightboxCertIndex;
    populateModalData(active3DCertIndex);
  }
}

function prevLightboxCert() {
  lightboxCertIndex = (lightboxCertIndex - 1 + CERTIFICATES.length) % CERTIFICATES.length;
  updateLightboxContent(true);
  const { modalOverlay } = getModalElements();
  if (modalOverlay?.classList.contains('open')) {
    active3DCertIndex = lightboxCertIndex;
    populateModalData(active3DCertIndex);
  }
}

function toggleCardFlip() {
  isCardFlipped = !isCardFlipped;
  targetFlipRotation = isCardFlipped ? 180 : 0;
}

function prev3DCert() {
  active3DCertIndex = (active3DCertIndex - 1 + CERTIFICATES.length) % CERTIFICATES.length;
  populateModalData(active3DCertIndex);
}

function next3DCert() {
  active3DCertIndex = (active3DCertIndex + 1) % CERTIFICATES.length;
  populateModalData(active3DCertIndex);
}

interface ThoughtArticle {
  readonly id: string;
  readonly tag: string;
  readonly readTime: string;
  readonly date: string;
  readonly title: string;
  readonly summary: string;
  readonly sections: readonly { heading: string; body: string }[];
}

const THOUGHT_ARTICLES: readonly ThoughtArticle[] = Object.freeze([
  {
    id: '60fps-animations',
    tag: 'PERFORMANCE',
    readTime: '6 MIN READ',
    date: 'NOVEMBER 2026',
    title: 'How I Optimized My Portfolio for 60FPS Animations',
    summary:
      'How IntersectionObserver gating, GPU-only transforms, and WebGL shader particle budgets eliminated main-thread jank across 3,800 interactive 3D silver nodes.',
    sections: [
      {
        heading: '1. Compositor-Only Transforms & Zero Layout Thrashing',
        body: 'Every scroll-triggered reveal and 3D card tilt animates strictly transform (translate3d / rotateX / rotateY) and opacity. Avoid animating box-shadow widths, top/left offsets, or blur filters inside requestAnimationFrame loops.',
      },
      {
        heading: '2. Viewport & Tab Visibility Gating',
        body: 'Offscreen canvases and WebGL loops drain battery and tank Lighthouse Total Blocking Time. Using IntersectionObserver to sleep idle 2D canvases and pausing WebGL rendering on document.hidden keeps CPU usage near zero when idle.',
      },
      {
        heading: '3. Moving Particle Physics to GLSL Shaders',
        body: 'Instead of updating 3,800 JavaScript objects every frame, all morph interpolation, simplex noise drift, click shockwaves, and mouse repulsion run inside the vertex shader on the GPU in a single draw call.',
      },
    ],
  },
  {
    id: 'nextjs-fullstack',
    tag: 'ARCHITECTURE',
    readTime: '8 MIN READ',
    date: 'OCTOBER 2026',
    title: 'Why I Choose Next.js for Full-Stack Applications',
    summary:
      'Evaluating React Server Components, typed API Route Handlers, edge caching, and unified TypeScript schemas for shipping scalable production web apps.',
    sections: [
      {
        heading: '1. End-to-End Type Safety & Unified Deployment',
        body: 'Sharing TypeScript contracts between PostgreSQL/MongoDB data layers, API routes, and React client hooks removes an entire class of integration bugs and speeds up feature iteration.',
      },
      {
        heading: '2. Granular Rendering Per Route',
        body: 'Static marketing pages ship zero unnecessary client JavaScript, while dynamic dashboards stream data via Server Components and hydrate only the interactive islands.',
      },
      {
        heading: '3. Seamless Edge & Serverless Scaling',
        body: 'Built-in image optimization (WebP/AVIF), middleware auth checks, and API Route handlers let solo developers and lean teams scale cleanly from MVP to high concurrency.',
      },
    ],
  },
  {
    id: 'mcp-n8n-agents',
    tag: 'AI SYSTEMS',
    readTime: '7 MIN READ',
    date: 'SEPTEMBER 2026',
    title: 'Designing Low-Latency Multi-Agent Pipelines with MCP & n8n',
    summary:
      'Practical patterns for deterministic Model Context Protocol (MCP) tool schemas, asynchronous n8n webhook queues, and real-time telemetry.',
    sections: [
      {
        heading: '1. Strict Tool Contracts Over Free-Form Prompts',
        body: 'Defining typed JSON schemas through MCP turns probabilistic LLM outputs into verifiable, auditable tool invocations with clear boundary validation.',
      },
      {
        heading: '2. Resilient Webhook Queues with Retry Buffers',
        body: 'Decoupling ingestion webhooks from downstream RAG lookups and external API mutations in n8n prevents cascading timeouts under burst traffic.',
      },
      {
        heading: '3. Live Execution Telemetry',
        body: 'Tracking per-node latency, token cost, and error branches in real time turns opaque agent workflows into observable production infrastructure.',
      },
    ],
  },
]);

type PortfolioTheme = 'dark' | 'light';
const THEME_STORAGE_KEY = 'albakhsh_portfolio_theme';

function applyPortfolioTheme(theme: PortfolioTheme, persist = true) {
  const normalized: PortfolioTheme = theme === 'light' ? 'light' : 'dark';
  if (normalized === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }

  document.querySelectorAll<HTMLButtonElement>('.theme-btn[data-theme-choice]').forEach((btn) => {
    const isMatch = btn.getAttribute('data-theme-choice') === normalized;
    btn.classList.toggle('active', isMatch);
    btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
  });

  if (persist) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, normalized);
    } catch {}
  }

  window.dispatchEvent(new CustomEvent('portfolio:themechange', { detail: { theme: normalized } }));
}

function initThemeSwitcher() {
  let initial: PortfolioTheme = 'dark';
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') initial = saved;
  } catch {}

  applyPortfolioTheme(initial, false);

  document.querySelectorAll<HTMLButtonElement>('.theme-btn[data-theme-choice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const choice = btn.getAttribute('data-theme-choice') === 'light' ? 'light' : 'dark';
      applyPortfolioTheme(choice, true);
    });
  });
}

function openArticleModal(articleId: string) {
  const article = THOUGHT_ARTICLES.find((a) => a.id === articleId);
  const modal = document.getElementById('article-modal-overlay');
  if (!article || !modal) return;

  const metaEl = document.getElementById('article-modal-meta');
  const titleEl = document.getElementById('article-modal-title');
  const summaryEl = document.getElementById('article-modal-summary');
  const bodyEl = document.getElementById('article-modal-body');

  if (metaEl) metaEl.textContent = `${article.tag} · ${article.readTime} · ${article.date}`;
  if (titleEl) titleEl.textContent = article.title;
  if (summaryEl) summaryEl.textContent = article.summary;

  if (bodyEl) {
    const nodes = article.sections.map((sec) => {
      const wrap = document.createElement('div');
      wrap.className = 'article-section-block';
      const h = document.createElement('h4');
      h.textContent = sec.heading;
      const p = document.createElement('p');
      p.textContent = sec.body;
      wrap.appendChild(h);
      wrap.appendChild(p);
      return wrap;
    });
    bodyEl.replaceChildren(...nodes);
  }

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  document.documentElement.style.overflow = 'hidden';
}

function closeArticleModal() {
  const modal = document.getElementById('article-modal-overlay');
  if (!modal || !modal.classList.contains('open')) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  document.documentElement.style.overflow = '';
}

function setContactStatus(message: string, kind: 'error' | 'success') {
  const statusEl = document.getElementById('contact-form-status');
  if (!statusEl) return;
  statusEl.textContent = message;
  statusEl.className = `contact-form-status ${kind}`;
}

function handleWhatsAppFormSubmit(e?: Event, mode: 'whatsapp' | 'email' = 'whatsapp') {
  if (e) e.preventDefault();

  const now = Date.now();
  if (now - lastFormSubmitTime < SUBMIT_COOLDOWN_MS) return;

  const nameInput = document.getElementById('contact-name') as HTMLInputElement | null;
  const emailInput = document.getElementById('contact-email') as HTMLInputElement | null;
  const scopeInput = document.getElementById('contact-scope') as HTMLTextAreaElement | null;
  if (!nameInput || !emailInput || !scopeInput) return;

  nameInput.setCustomValidity('');
  emailInput.setCustomValidity('');
  scopeInput.setCustomValidity('');

  const name = sanitizeTextInput(nameInput.value, 80, false);
  const email = sanitizeTextInput(emailInput.value, 120, false);
  const scope = sanitizeTextInput(scopeInput.value, 1000, true);

  if (name.length < 2) {
    const msg = 'Please enter your full name (at least 2 characters).';
    nameInput.setCustomValidity(msg);
    setContactStatus(msg, 'error');
    nameInput.reportValidity();
    return;
  }
  if (!EMAIL_RE.test(email)) {
    const msg = 'Please enter a valid email address (e.g. alex@company.com).';
    emailInput.setCustomValidity(msg);
    setContactStatus(msg, 'error');
    emailInput.reportValidity();
    return;
  }
  if (scope.length < 10) {
    const msg = 'Please share a brief project overview (at least 10 characters).';
    scopeInput.setCustomValidity(msg);
    setContactStatus(msg, 'error');
    scopeInput.reportValidity();
    return;
  }

  lastFormSubmitTime = now;

  const message =
    `Hello Al Bakhsh,\n\n` +
    `I visited your portfolio and would like to explore working with you.\n\n` +
    `Name: ${name}\n` +
    `Email: ${email}\n\n` +
    `Project Overview:\n${scope}\n\n` +
    `Please let me know a convenient time to connect.`;

  if (mode === 'email') {
    const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
    const body = encodeURIComponent(message);
    window.location.href = `mailto:na876072@gmail.com?subject=${subject}&body=${body}`;
    setContactStatus('Validated! Opening your email client with your message.', 'success');
    return;
  }

  const url = `${WHATSAPP_TARGET}?text=${encodeURIComponent(message)}`;
  if (!url.startsWith(`${WHATSAPP_TARGET}?text=`) || url.length > 2048) {
    const msg = 'Message is too long for direct WhatsApp link. Please shorten slightly.';
    scopeInput.setCustomValidity(msg);
    setContactStatus(msg, 'error');
    scopeInput.reportValidity();
    return;
  }

  setContactStatus('Validated! Opening WhatsApp to send your inquiry.', 'success');
  const win = window.open(url, '_blank', 'noopener,noreferrer');
  if (win) win.opener = null;
}

// Keep window bindings needed by sibling gallery engines (dolly-gallery.ts / concave-carousel.ts)
(window as any).open3DCertModal = open3DCertModal;
(window as any).close3DCertModal = close3DCertModal;
(window as any).openCertLightbox = openCertLightbox;
(window as any).closeCertLightbox = closeCertLightbox;
(window as any).handleLightboxClick = handleLightboxClick;
(window as any).updateLightboxContent = updateLightboxContent;
(window as any).nextLightboxCert = nextLightboxCert;
(window as any).prevLightboxCert = prevLightboxCert;
(window as any).toggleCardFlip = toggleCardFlip;
(window as any).prev3DCert = prev3DCert;
(window as any).next3DCert = next3DCert;
(window as any).handleWhatsAppFormSubmit = handleWhatsAppFormSubmit;

function bindPortfolioEventListeners() {
  // 1. Category filter buttons
  document.querySelectorAll<HTMLButtonElement>('.cert-btn[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-cat');
      if (cat && typeof (window as any).filterCarouselCat === 'function') {
        (window as any).filterCarouselCat(cat);
      }
    });
  });

  // 2. Contact form (WhatsApp & Email submit modes + live status clear)
  const contactForm = document.getElementById('contact-form') as HTMLFormElement | null;
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => handleWhatsAppFormSubmit(e, 'whatsapp'));
    contactForm.querySelectorAll('input, textarea').forEach((field) => {
      field.addEventListener('input', () => {
        const statusEl = document.getElementById('contact-form-status');
        if (statusEl && statusEl.textContent) {
          statusEl.textContent = '';
          statusEl.className = 'contact-form-status';
        }
      });
    });
  }
  document.getElementById('contact-email-submit-btn')?.addEventListener('click', (e) => {
    handleWhatsAppFormSubmit(e, 'email');
  });

  // 2b. Theme Switcher & Latest Thoughts Article Modal
  initThemeSwitcher();

  document.querySelectorAll<HTMLButtonElement>('.thought-read-btn[data-article-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-article-id');
      if (id) openArticleModal(id);
    });
  });

  document.getElementById('article-modal-close')?.addEventListener('click', closeArticleModal);
  document.getElementById('article-modal-overlay')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeArticleModal();
  });

  // 3. 3D Certificate Inspector modal controls & gestures
  const { modalOverlay, modal3DCard } = getModalElements();

  document.getElementById('modal-close-btn')?.addEventListener('click', close3DCertModal);
  document.getElementById('modal-back-btn')?.addEventListener('click', close3DCertModal);
  document.getElementById('modal-prev-btn')?.addEventListener('click', prev3DCert);
  document.getElementById('modal-flip-btn')?.addEventListener('click', toggleCardFlip);
  document.getElementById('modal-next-btn')?.addEventListener('click', next3DCert);
  document.getElementById('modal-card-hires')?.addEventListener('click', () => {
    openCertLightbox(active3DCertIndex);
  });

  if (modal3DCard) {
    modal3DCard.addEventListener('click', toggleCardFlip);
  }

  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      const target = e.target as HTMLElement | null;
      if (modal3DCard && target && (modal3DCard === target || modal3DCard.contains(target))) {
        return;
      }
      const infoPanel = document.querySelector('.modal-info-panel');
      if (infoPanel && target && infoPanel.contains(target)) {
        if (target.closest?.('button, a, input, select, textarea, .modal-nav-btn')) {
          return;
        }
      }
      close3DCertModal();
    });

    let modalWheelCooldown = 0;
    modalOverlay.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        e.stopPropagation();
        const now = performance.now();
        if (now - modalWheelCooldown < 160) return;
        if (Math.abs(e.deltaY) > 6 || Math.abs(e.deltaX) > 6) {
          if (e.deltaY > 0 || e.deltaX > 0) next3DCert();
          else prev3DCert();
          modalWheelCooldown = now;
        }
      },
      { passive: false }
    );

    let modalTouchStartX = 0;
    let modalTouchStartY = 0;
    modalOverlay.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length === 1) {
          modalTouchStartX = e.touches[0].clientX;
          modalTouchStartY = e.touches[0].clientY;
        }
      },
      { passive: true }
    );

    modalOverlay.addEventListener(
      'touchend',
      (e) => {
        if (e.changedTouches.length === 1) {
          const dx = e.changedTouches[0].clientX - modalTouchStartX;
          const dy = e.changedTouches[0].clientY - modalTouchStartY;
          if (Math.abs(dx) > 35) {
            if (dx < 0) next3DCert();
            else prev3DCert();
          } else if (Math.abs(dy) > 35) {
            if (dy < 0) next3DCert();
            else prev3DCert();
          }
        }
      },
      { passive: true }
    );

    modalOverlay.addEventListener(
      'mousemove',
      (e) => {
        if (!modal3DCard) return;
        const cardRect = modal3DCard.getBoundingClientRect();
        const cardCenterX = cardRect.left + cardRect.width / 2;
        const cardCenterY = cardRect.top + cardRect.height / 2;
        const rx = (e.clientX - cardCenterX) / (window.innerWidth * 0.45);
        const ry = (e.clientY - cardCenterY) / (window.innerHeight * 0.45);
        modalMouse.targetX = Math.max(-1, Math.min(1, rx));
        modalMouse.targetY = Math.max(-1, Math.min(1, ry));
      },
      { passive: true }
    );
  }

  // 4. Fullscreen High-Res Certificate Lightbox bindings
  const lightboxEl = document.getElementById('fullscreen-cert-lightbox');
  lightboxEl?.addEventListener('click', handleLightboxClick);

  document.getElementById('lightbox-close-btn')?.addEventListener('click', () => {
    closeCertLightbox(true);
  });
  document.getElementById('lightbox-prev-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    prevLightboxCert();
  });
  document.getElementById('lightbox-next-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    nextLightboxCert();
  });
  document.getElementById('lightbox-card-frame')?.addEventListener('click', (e) => {
    e.stopPropagation();
  });

  // 5. Global keyboard shortcuts for Modal & Lightbox
  document.addEventListener('keydown', (e) => {
    const lb = document.getElementById('fullscreen-cert-lightbox');
    const isLbOpen = Boolean(lb && lb.classList.contains('active'));

    if (e.key === 'Escape') {
      closeArticleModal();
      if (isLbOpen) {
        closeCertLightbox(true);
      } else {
        close3DCertModal();
      }
    }

    if (isLbOpen) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextLightboxCert();
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') prevLightboxCert();
      return;
    }

    if (modalOverlay?.classList.contains('open')) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next3DCert();
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') prev3DCert();
      if (e.key === ' ') {
        e.preventDefault();
        toggleCardFlip();
      }
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bindPortfolioEventListeners);
} else {
  bindPortfolioEventListeners();
}
