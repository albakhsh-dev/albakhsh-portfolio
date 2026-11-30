# ALBAKHSH KHAN — 3D Neural Portfolio ("THE NEURAL JOURNEY")

Award-style, creative-developer 3D portfolio website for **Albakhsh Khan**, AI Generalist specialized in AI Agents, n8n Workflow Automation, AI Product Building, and AI Data Analytics.

---

## ⚡ Concept: "THE NEURAL JOURNEY"
The visitor scrolls through one continuous, seamless 3D universe. The camera flies along a smooth Catmull-Rom spline trajectory through deep void space filled with glowing nodes, constellations, and synaptic connection lines. The journey mirrors Albakhsh Khan's rapid acceleration from his foundational Python workshop (April 2026) to his comprehensive Capstone Project and AI leadership (July 2026).

---

## 🛠 Tech Stack

- **Framework**: React 19 + Vite 6 + TypeScript
- **3D Canvas & WebGL**: Three.js (`three`), `@react-three/fiber`, `@react-three/drei`
- **Post-Processing**: `@react-three/postprocessing` (Selective Bloom, Vignette, Chromatic Aberration)
- **Virtual Physics Scrolling**: Lenis (`lenis`) for zero-jitter smooth scrolling
- **Kinetic Overlays & Motion**: Framer Motion + GSAP
- **Custom Shaders**: GLSL vertex & fragment shaders for 5,000+ GPU curl noise particles & AI Core
- **Styling**: Tailwind CSS + Custom Dark Theme Tokens (`Space Grotesk`, `JetBrains Mono`)

---

## 🌌 The 8 Scenes (Scroll Order)

0. **00 / BOOT (Loader)**: Assembling geometric wireframe matrix + animated `00% → 100%` digital counter + texture pre-warming.
1. **01 / AI CORE (Hero)**: Dual-layer icosahedron AI core with glowing vertex nodes and mouse parallax + 5,000+ GPU curl noise particles + kinetic split typography: `"ALBAKHSH KHAN"`.
2. **02 / ABOUT (Identity & Synapse)**: Camera dives straight through the AI core into a holographic inner chamber with Albakhsh's crafted bio and 4 impact metrics.
3. **03 / CERTIFICATIONS (The Centerpiece)**: 10 certificates floating in an orbital 3D helix around the camera. Features hover tilt with glowing rim, click-to-center zoom with side verification drawer, and category filter chips.
4. **04 / SKILLS (Knowledge Graph)**: 13 glowing 3D nodes (AI Agents, n8n, MCP, RAG, Voice Agents, Python, Excel, Power BI, etc.) linked by luminous synaptic lines to their originating certificates.
5. **05 / CAPSTONE (Pipeline Architecture)**: 3D interactive 4-stage pipeline (*Problem Framing → AI System Design → Workflow Automation → Deployment*) with animated light pulses traveling downstream.
6. **06 / TIMELINE (Chronological Spline)**: Guided flight path with 4 waypoint markers (Apr 2026, May 2026, Jun 2026, Jul 2026).
7. **07 / CONTACT (Transmission Console)**: Grand wide-angle pullback revealing the entire neural galaxy, accompanied by a sleek cyber-editorial contact console and magnetic "Let's Build" CTA.

---

## 📁 Centralized Data Structure

Adding or modifying certificates is seamless. All 10 certificates are configured in a single typed file:
`src/data/certificates.ts`

Each certificate entry contains:
```ts
{
  id: 'cert-ai-agents-automation',
  title: 'Phase 1.3: AI Agents & Automation Systems',
  subtitle: 'Autonomous Systems, Voice Agents & MCP Integration',
  issuer: 'be10x',
  accreditations: ['ISO Certified', 'DPIIT #startupindia Recognized', 'IIT Kharagpur Mentors'],
  mentors: ['Aditya Goenka (IIT Kharagpur)', 'Aditya Kachave (IIT Kharagpur)'],
  date: 'June 11, 2026',
  category: 'agents',
  image: '/assets/certificates/05-ai-agents-automation.jpg',
  skills: ['n8n Workflow Automation', 'Build Your Own AI Employee', 'Smart Voice Agents', 'MCP', 'RAG'],
  summary: '...',
  verificationBadge: 'Certificate of Mastery',
  verified: true
}
```

---

## 🚀 Local Development

1. **Install dependencies**:
   ```bash
   npm install --legacy-peer-deps
   ```

2. **Start development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173) in your browser.

3. **Build for production**:
   ```bash
   npm run build
   ```
   Outputs optimized, minified production assets to the `dist/` directory.

---

## 🌐 Free One-Click Deployment

### Deploy on Vercel
1. Push your repository to GitHub.
2. Go to [Vercel Dashboard](https://vercel.com/new).
3. Import your repository.
4. Framework Preset: **Vite**
5. Build Command: `npm run build`
6. Output Directory: `dist`
7. Click **Deploy**.

### Deploy on Netlify
1. Go to [Netlify Dashboard](https://app.netlify.com/).
2. Select **Add new site** > **Import an existing project** (from GitHub).
3. Build Command: `npm run build`
4. Publish directory: `dist`
5. Click **Deploy site**.
