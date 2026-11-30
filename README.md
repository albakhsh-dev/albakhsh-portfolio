# Al Bakhsh Khan — Full-Stack Developer & AI Systems Portfolio

Sleek, 60FPS WebGL portfolio for **Al Bakhsh Khan** — Full-Stack Developer & AI Systems Engineer. Built with Vite, TypeScript, Three.js custom GLSL shaders, Lenis smooth scroll, and strict Content Security Policy (CSP) hardening.

---

## Highlights

- **Interactive 3D Silver / Black Dots Engine (`LiquidChromeHero`)**: 3,800 GPU-rendered spherical particles with real-time mouse cursor repulsion, click shockwaves, and section-specific 3D choreography (Armillary Sphere, Double-Helix DNA, Accretion Ring, 3D Trefoil Torus Knot, Cybernetic Wave, Möbius Ribbon, Geodesic Lattice, and Singularity Vortex).
- **Obsidian Dark & Platinum White Theme Switcher**: Seamlessly switches between Obsidian Dark (3D metallic silver dots) and Platinum White (3D crisp black obsidian dots), synchronized across WebGL shaders, `ShatterTypeEngine`, `ArcCursorEngine`, and 2D canvases.
- **Categorized Engineering Skills**: Clean 3-card grid covering **Frontend**, **Backend & Databases**, and **Tools & DevOps**.
- **10 Verified Certifications 3D Showroom**: Category-filtered Dolly 3D depth-flow gallery with WebP lazy-loaded credentials, interactive scrubber, 3D volumetric flip card inspector, and fullscreen lightbox.
- **Latest Thoughts (Mini-Blog)**: Technical articles with an accessible keyboard-navigable reader modal.
- **Validated Contact & Socials**: Client-side input validation with direct WhatsApp and Email submission, plus GitHub, LinkedIn, Twitter/X, and resume PDF download.

---

## Tech Stack

- **Build & Runtime**: Vite 6 + TypeScript + React 19
- **3D & Shaders**: Three.js (`THREE.ShaderMaterial` GLSL vertex/fragment shaders)
- **Motion & Scroll**: Lenis + GSAP + GPU-composited IntersectionObserver reveals
- **Security**: Strict CSP (`script-src 'self'; script-src-attr 'none'`), sanitized inputs, and security headers in `vercel.json` / `vite.config.ts`

---

## Local Development

1. **Install dependencies**:
   ```bash
   npm ci
   ```

2. **Start development server**:
   ```bash
   npm run dev
   ```

3. **Build for production**:
   ```bash
   npm run build
   ```
