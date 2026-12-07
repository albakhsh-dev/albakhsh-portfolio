import * as THREE from 'three';
import gsap from 'gsap';

// ============================================================================
// SILVER DOTS QUANTUM SINGULARITY ENGINE
// High-end executive & AI developer portfolio 3D particle system (3,800 silver nodes)
// Real-time spherical 3D normal mapping, cold metallic silver chrome highlights,
// unique procedural geometric choreography at EVERY section, fluid scatter-and-reassemble
// scroll transitions, interactive mouse gravity & click shockwave ripples.
// ============================================================================

export class LiquidChromeHero {
  private canvas: HTMLCanvasElement;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;

  // Particle System (3,800 Silver Metallic Nodes)
  private readonly particleCount = 3800;
  private pointsMesh!: THREE.Points;
  private pointsGeo!: THREE.BufferGeometry;
  private pointsMaterial!: THREE.ShaderMaterial;

  // Morph Target Buffers (7 Distinct Section Geometries)
  private morphStates: Float32Array[] = [];
  private sourcePosArray!: Float32Array;
  private targetPosArray!: Float32Array;

  // Animation & Timeline
  private clock = new THREE.Clock();
  private timeline!: gsap.core.Timeline;
  private isOpeningComplete = false;
  private animId?: number;

  // Global section scroll coordinates & animation modes
  public currentSection = 'ai-hero';
  public currentMode = 0;
  public targetMode = 0;
  public modeProgress = 1.0;
  public scatterProgress = 0.0;
  private hasTriggeredReassemblyRipple = false;

  private targetPos = { x: 0, y: 0.25, z: 0 };
  private currentPos = { x: 0, y: 0.25, z: 0 };
  private targetScale = 0.85;
  private currentScale = 0.85;
  private targetOpacity = 1.0;
  private currentOpacity = 1.0;

  // Dynamic orientation & rotation momentum per section
  private baseRot = { x: 0, y: 0, z: 0 };
  private targetBaseRot = { x: 0, y: 0, z: 0 };
  private accumRot = { x: 0, y: 0, z: 0 };
  private currentRotSpeed = { x: 0.06, y: 0.18, z: 0.0 };
  private targetRotSpeed = { x: 0.06, y: 0.18, z: 0.0 };

  // Mouse interaction & fluid shockwave state
  private mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
  private mouseNDC = new THREE.Vector2(99, 99);
  private targetMouseNDC = new THREE.Vector2(99, 99);
  private hoverActive = 0;
  private targetHoverActive = 0;
  private ripple = { strength: 0 };
  private isLightTheme = false;
  private isPageHidden = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;

    this.initScene();
    this.generateMorphShapes();
    this.createSilverPointsSystem();
    this.setupEvents();
    this.initCinematicSequence();
    this.animate();
  }

  // --------------------------------------------------------------------------
  // 1. THREE.JS SCENE SETUP
  // --------------------------------------------------------------------------
  private initScene() {
    const width = this.canvas.parentElement?.clientWidth || window.innerWidth;
    const height = this.canvas.parentElement?.clientHeight || window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.35;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    this.camera.position.set(0, 0.15, 9.2);
    this.camera.lookAt(0, 0, 0);
  }

  // --------------------------------------------------------------------------
  // 2. MATHEMATICAL GENERATORS FOR 7 DISTINCT SECTION SHAPES
  // --------------------------------------------------------------------------
  private generateMorphShapes() {
    const count = this.particleCount;

    // Mode 0: Synapse Hero — Celestial Armillary Sphere & Gyroscopic Dual-Rings
    // Open center design frames typography and CTAs without any obstruction
    const m0 = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      if (i < 1400) {
        // Ambient Galactic Halo (Softly distributed across hero depth, keeping the center clear)
        const u = Math.random();
        const r = 2.4 + Math.sqrt(u) * 3.4; // 2.4 to 5.8
        const theta = Math.random() * Math.PI * 2;
        const phi = (Math.random() - 0.5) * Math.PI * 0.7; // slight flattening
        m0[i3] = r * Math.cos(theta) * Math.cos(phi);
        m0[i3 + 1] = r * Math.sin(phi) * 0.75 + (Math.random() - 0.5) * 0.2;
        m0[i3 + 2] = r * Math.sin(theta) * Math.cos(phi);
      } else if (i < 2200) {
        // Equatorial Celestial Ring (Radius ~3.6)
        const angle = ((i - 1400) / 800) * Math.PI * 2;
        const r = 3.6 + (Math.random() - 0.5) * 0.25;
        m0[i3] = r * Math.cos(angle);
        m0[i3 + 1] = (Math.random() - 0.5) * 0.2;
        m0[i3 + 2] = r * Math.sin(angle);
      } else if (i < 3000) {
        // Tilted Gyro Ring 1 (+38 deg tilt, Radius ~4.2)
        const angle = ((i - 2200) / 800) * Math.PI * 2;
        const r = 4.2 + (Math.random() - 0.5) * 0.28;
        const x = r * Math.cos(angle);
        const y = r * Math.sin(angle);
        m0[i3] = x * 0.788;
        m0[i3 + 1] = y;
        m0[i3 + 2] = x * 0.615;
      } else {
        // Tilted Gyro Ring 2 (-38 deg tilt, Radius ~4.6)
        const angle = ((i - 3000) / 800) * Math.PI * 2;
        const r = 4.6 + (Math.random() - 0.5) * 0.3;
        const x = r * Math.cos(angle);
        const y = r * Math.sin(angle);
        m0[i3] = -x * 0.788;
        m0[i3 + 1] = y;
        m0[i3 + 2] = x * 0.615;
      }
    }
    this.morphStates[0] = m0;

    // Mode 1: About — Silver Double-Helix / DNA Synapse Column
    // Expansive, organic helical flow floating gracefully beside the bio text
    const m1 = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const t = (i / count) * 2 - 1; // -1 to 1
      const y = t * 2.1; // Compact vertical span so it never extends beyond About
      const rot = y * 2.8;
      const r = 1.45;

      if (i < 1500) {
        // Strand A
        m1[i3] = r * Math.cos(rot) + (Math.random() - 0.5) * 0.28;
        m1[i3 + 1] = y + (Math.random() - 0.5) * 0.12;
        m1[i3 + 2] = r * Math.sin(rot) + (Math.random() - 0.5) * 0.28;
      } else if (i < 3000) {
        // Strand B (180 deg offset)
        m1[i3] = r * Math.cos(rot + Math.PI) + (Math.random() - 0.5) * 0.28;
        m1[i3 + 1] = y + (Math.random() - 0.5) * 0.12;
        m1[i3 + 2] = r * Math.sin(rot + Math.PI) + (Math.random() - 0.5) * 0.28;
      } else {
        // Cross-linking Synaptic Bridges & Ambient Nodes
        const bridgeT = (Math.random() - 0.5) * 2;
        m1[i3] = r * Math.cos(rot) * bridgeT + (Math.random() - 0.5) * 0.2;
        m1[i3 + 1] = y + (Math.random() - 0.5) * 0.15;
        m1[i3 + 2] = r * Math.sin(rot) * bridgeT + (Math.random() - 0.5) * 0.2;
      }
    }
    this.morphStates[1] = m1;

    // Mode 2: Certificates — Cosmic Accretion Liquid Ring / Celestial Halo
    // Sits deep in background framing the 3D Concave Carousel Wall
    const m2 = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const u = Math.random();
      const r = 2.2 + Math.sqrt(u) * 4.4; // 2.2 to 6.6
      const theta = Math.random() * Math.PI * 2;
      const spiral = theta + r * 0.65;
      const ripple = Math.sin(r * 3.5) * 0.18;

      m2[i3] = r * Math.cos(spiral) + (Math.random() - 0.5) * 0.2;
      m2[i3 + 1] = ripple + (Math.random() - 0.5) * 0.12;
      m2[i3 + 2] = r * Math.sin(spiral) + (Math.random() - 0.5) * 0.2;
    }
    this.morphStates[2] = m2;

    // Mode 3: Skills — 3D Torus Knot & Polyhedron Neural Matrix
    const m3 = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      if (i < 2600) {
        // (p=2, q=3) 3D Trefoil Torus Knot made of silver dots
        const t = (i / 2600) * Math.PI * 2;
        const tubeR = 0.24;
        const tubeA = (i * 1.61803398875) * Math.PI * 2;
        const p = 2;
        const q = 3;
        const r = 1.9 + 0.72 * Math.cos(q * t);
        const cx = r * Math.cos(p * t);
        const cy = 0.92 * Math.sin(q * t);
        const cz = r * Math.sin(p * t);
        m3[i3] = cx + Math.cos(tubeA) * tubeR;
        m3[i3 + 1] = cy + Math.sin(tubeA) * tubeR;
        m3[i3 + 2] = cz + Math.sin(tubeA + t) * tubeR;
      } else {
        const rad = 0.6 + Math.random() * 1.1;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        m3[i3] = rad * Math.sin(phi) * Math.cos(theta);
        m3[i3 + 1] = rad * Math.sin(phi) * Math.sin(theta);
        m3[i3 + 2] = rad * Math.cos(phi);
      }
    }
    this.morphStates[3] = m3;

    // Mode 4: Capstone — Laminar Streamline Flow / Cybernetic Wave
    const m4 = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const x = (Math.random() - 0.5) * 8.2;
      const lane = (i % 7) - 3;
      const yWave = Math.sin(x * 1.2 + lane * 0.7) * 0.55 + lane * 0.22;
      const zWave = Math.cos(x * 1.0 + lane * 0.5) * 0.45;

      m4[i3] = x;
      m4[i3 + 1] = yWave + (Math.random() - 0.5) * 0.15;
      m4[i3 + 2] = zWave + (Math.random() - 0.5) * 0.15;
    }
    this.morphStates[4] = m4;

    // Mode 5: Timeline — Chrono Möbius Infinity Ribbon (Figure-8)
    const m5 = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const u = (i / count) * Math.PI * 4;
      const v = (Math.random() - 0.5) * 1.1;
      const x = (2.6 + v * Math.cos(u / 2)) * Math.cos(u);
      const y = Math.sin(u * 2.0) * 0.85 + v * Math.sin(u / 2);
      const z = (2.6 + v * Math.cos(u / 2)) * Math.sin(u);

      m5[i3] = x;
      m5[i3 + 1] = y;
      m5[i3 + 2] = z;
    }
    this.morphStates[5] = m5;

    // Mode 6: Thoughts — 3D Geodesic Orbital Lattice
    const m6 = new Float32Array(count * 3);
    const icoVerts = [
      new THREE.Vector3(1, 1, 0), new THREE.Vector3(-1, 1, 0), new THREE.Vector3(1, -1, 0), new THREE.Vector3(-1, -1, 0),
      new THREE.Vector3(1, 0, 1), new THREE.Vector3(-1, 0, 1), new THREE.Vector3(1, 0, -1), new THREE.Vector3(-1, 0, -1),
      new THREE.Vector3(0, 1, 1), new THREE.Vector3(0, -1, 1), new THREE.Vector3(0, 1, -1), new THREE.Vector3(0, -1, -1),
    ];
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      if (i < 2600) {
        const vA = icoVerts[i % icoVerts.length];
        const vB = icoVerts[(i * 7 + 1) % icoVerts.length];
        const alpha = Math.random();
        const pt = new THREE.Vector3().lerpVectors(vA, vB, alpha).multiplyScalar(2.4);
        m6[i3] = pt.x + (Math.random() - 0.5) * 0.16;
        m6[i3 + 1] = pt.y + (Math.random() - 0.5) * 0.16;
        m6[i3 + 2] = pt.z + (Math.random() - 0.5) * 0.16;
      } else {
        const ang = ((i - 2600) / (count - 2600)) * Math.PI * 2;
        const rad = 3.2 + (Math.random() - 0.5) * 0.25;
        m6[i3] = rad * Math.cos(ang);
        m6[i3 + 1] = Math.sin(ang * 3) * 0.4;
        m6[i3 + 2] = rad * Math.sin(ang);
      }
    }
    this.morphStates[6] = m6;

    // Mode 7: Contact — Gravitational Singularity Vortex / Transmission Portal
    const m7 = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const u = Math.random();
      const r = 0.45 + Math.sqrt(u) * 3.6;
      const theta = (2.8 / (r + 0.3)) + Math.random() * Math.PI * 2;
      const y = -Math.exp(-r * 1.1) * 1.45;

      m7[i3] = r * Math.cos(theta);
      m7[i3 + 1] = y + (Math.random() - 0.5) * 0.12;
      m7[i3 + 2] = r * Math.sin(theta);
    }
    this.morphStates[7] = m7;
  }

  // --------------------------------------------------------------------------
  // 3. SILVER POINTS SYSTEM & CUSTOM 3D SPHERICAL SHADER
  // --------------------------------------------------------------------------
  private createSilverPointsSystem() {
    const count = this.particleCount;

    this.sourcePosArray = new Float32Array(this.morphStates[0]);
    this.targetPosArray = new Float32Array(this.morphStates[0]);

    const sizes = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      // Elegant silver starlight micro-dots: 1.1px to 2.4px base size
      sizes[i] = 1.1 + Math.random() * 1.3;

      // 86% Pure cold polished silver/chrome, 10% brilliant platinum highlight, 4% electric-blue quantum node
      const rand = Math.random();
      if (rand < 0.86) {
        colors[i3] = 0.82 + Math.random() * 0.12;     // R
        colors[i3 + 1] = 0.86 + Math.random() * 0.10; // G
        colors[i3 + 2] = 0.94 + Math.random() * 0.05; // B (cold silver metallic)
      } else if (rand < 0.96) {
        colors[i3] = 1.0;
        colors[i3 + 1] = 1.0;
        colors[i3 + 2] = 1.0; // Platinum mirror glint
      } else {
        colors[i3] = 0.0;
        colors[i3 + 1] = 0.94;
        colors[i3 + 2] = 1.0; // Electric cyan
      }
    }

    this.pointsGeo = new THREE.BufferGeometry();
    this.pointsGeo.setAttribute('position', new THREE.BufferAttribute(this.sourcePosArray, 3));
    this.pointsGeo.setAttribute('aTargetPos', new THREE.BufferAttribute(this.targetPosArray, 3));
    this.pointsGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    this.pointsGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

    this.pointsMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uModeProgress: { value: 1.0 },
        uScatter: { value: 0.0 },
        uRippleStrength: { value: 0.0 },
        uScale: { value: 0.85 },
        uOpacity: { value: 1.0 },
        uElectricBlue: { value: new THREE.Color('#00f0ff') },
        uMouseNDC: { value: new THREE.Vector2(99, 99) },
        uAspect: { value: window.innerWidth / Math.max(1, window.innerHeight) },
        uHoverActive: { value: 0.0 },
        uThemeLight: { value: 0.0 },
      },
      vertexShader: `
        uniform float uTime;
        uniform float uModeProgress;
        uniform float uScatter;
        uniform float uRippleStrength;
        uniform float uScale;
        uniform vec2 uMouseNDC;
        uniform float uAspect;
        uniform float uHoverActive;

        attribute vec3 aTargetPos;
        attribute float aSize;
        attribute vec3 aColor;

        varying vec3 vColor;
        varying float vScatter;
        varying vec3 vWorldPos;

        // 3D Simplex noise
        vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x, 289.0);}
        vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}

        float snoise(vec3 v){
          const vec2 C = vec2(1.0/6.0, 1.0/3.0);
          const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
          vec3 i  = floor(v + dot(v, C.yyy));
          vec3 x0 = v - i + dot(i, C.xxx);
          vec3 g = step(x0.yzx, x0.xyz);
          vec3 l = 1.0 - g;
          vec3 i1 = min(g.xyz, l.zxy);
          vec3 i2 = max(g.xyz, l.zxy);
          vec3 x1 = x0 - i1 + C.xxx;
          vec3 x2 = x0 - i2 + C.yyy;
          vec3 x3 = x0 - D.yyy;
          i = mod(i, 289.0);
          vec4 p = permute(permute(permute(
                     i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
                   + i.y + vec4(0.0, i1.y, i2.y, 1.0 ))
                   + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));
          float n_ = 0.142857142857;
          vec3 ns = n_ * D.wyz - D.xzx;
          vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
          vec4 x_ = floor(j * ns.z);
          vec4 y_ = floor(j - 7.0 * x_);
          vec4 x = x_ * ns.x + ns.yyyy;
          vec4 y = y_ * ns.x + ns.yyyy;
          vec4 h = 1.0 - abs(x) - abs(y);
          vec4 b0 = vec4(x.xy, y.xy);
          vec4 b1 = vec4(x.zw, y.zw);
          vec4 s0 = floor(b0)*2.0 + 1.0;
          vec4 s1 = floor(b1)*2.0 + 1.0;
          vec4 sh = -step(h, vec4(0.0));
          vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
          vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
          vec3 p0 = vec3(a0.xy, h.x);
          vec3 p1 = vec3(a0.zw, h.y);
          vec3 p2 = vec3(a1.xy, h.z);
          vec3 p3 = vec3(a1.zw, h.w);
          vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
          p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
          vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
          m = m * m;
          return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
        }

        void main() {
          float s = smoothstep(0.0, 1.0, uModeProgress);
          vec3 pos = mix(position, aTargetPos, s);

          // Liquid Metal Scatter & Magnetic Reassembly Dynamics
          if (uScatter > 0.001) {
            vec3 nCoord = pos * 1.8 + vec3(uTime * 1.4, -uTime * 1.1, uTime * 1.2);
            vec3 curl = vec3(
              snoise(nCoord),
              snoise(nCoord + vec3(31.4, 15.9, 26.5)),
              snoise(nCoord + vec3(53.5, 89.7, 12.3))
            );
            vec3 rad = normalize(pos + curl * 0.35);
            float swirl = uScatter * 2.2 * (0.8 + 0.3 * snoise(pos * 0.9));
            float cS = cos(swirl); float sS = sin(swirl);
            rad.xz = mat2(cS, -sS, sS, cS) * rad.xz;

            float cluster = pow(abs(snoise(pos * 2.2 + uTime * 0.5)), 1.8);
            float scatterDist = (0.55 + cluster * 1.6) * uScatter * 1.5;
            pos += rad * scatterDist;
          }

          // Harmonic subtle idle breathing & levitation
          pos.y += sin(uTime * 1.4 + pos.x * 1.8) * 0.035;
          pos.x += cos(uTime * 1.1 + pos.z * 1.8) * 0.025;

          // Interactive Click Shockwave Ripple
          if (uRippleStrength > 0.005) {
            float dist = length(pos);
            float ripple = sin(dist * 5.0 - uTime * 4.5) * exp(-dist * 0.45) * uRippleStrength * 0.4;
            pos += normalize(pos + vec3(0.001)) * ripple;
          }

          pos *= uScale;

          // Accurate View-Space Transformation
          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);

          // Antigravity Mouse Cursor Repulsion (gently pushes particles away from cursor)
          if (uHoverActive > 0.005) {
            vec4 probeClip = projectionMatrix * mvPosition;
            vec2 probeNDC = probeClip.xy / max(0.001, probeClip.w);
            vec2 delta = (probeNDC - uMouseNDC) * vec2(uAspect, 1.0);
            float distMouse = length(delta);
            float repelRadius = 0.36;
            if (distMouse < repelRadius) {
              float falloff = pow(1.0 - distMouse / repelRadius, 2.0);
              vec2 pushDir = distMouse > 0.0005 ? (delta / distMouse) : vec2(0.0, 1.0);
              mvPosition.xy += pushDir * falloff * 1.15 * uHoverActive;
              mvPosition.z += falloff * 0.45 * uHoverActive;
            }
          }

          vWorldPos = (modelMatrix * vec4(pos, 1.0)).xyz;
          vColor = aColor;
          vScatter = uScatter;

          gl_Position = projectionMatrix * mvPosition;

          // Realistic view-space distance attenuation (points render crisp at ~2.5px - 5.5px)
          float depthDist = max(1.0, -mvPosition.z);
          float pointScale = 1.0 + 0.10 * sin(uTime * 2.2 + pos.y * 2.5);
          gl_PointSize = (aSize * pointScale) * (18.0 / depthDist);
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        uniform vec3 uElectricBlue;
        uniform float uThemeLight;

        varying vec3 vColor;
        varying float vScatter;
        varying vec3 vWorldPos;

        void main() {
          vec2 coord = gl_PointCoord - vec2(0.5);
          float dist = length(coord);
          if (dist > 0.5) discard;

          // 3D Spherical Normal Mapping for realistic metallic spheres
          float z = sqrt(max(0.0, 0.25 - dist * dist));
          vec3 N = normalize(vec3(coord.x, -coord.y, z));

          // Pure cold silver directional specular lighting
          vec3 keyLight = normalize(vec3(1.2, 1.8, 2.5));
          float NdotL = max(dot(N, keyLight), 0.0);
          vec3 viewDir = vec3(0.0, 0.0, 1.0);
          vec3 halfVec = normalize(keyLight + viewDir);
          float spec = pow(max(dot(N, halfVec), 0.0), 28.0);

          float rim = pow(dist * 2.0, 3.0);
          float alpha = smoothstep(0.5, 0.25, dist) * uOpacity;

          if (uThemeLight > 0.5) {
            // Swiss Architectural Paper Theme: Soft Translucent Graphite + Cobalt-Rimmed 3D Spheres
            vec3 graphiteCore = mix(vec3(0.24, 0.23, 0.21), vec3(0.46, 0.44, 0.40), NdotL * 0.65);
            vec3 sheen = vec3(0.75, 0.78, 0.86) * spec * 0.55;
            vec3 cobaltRim = vec3(0.145, 0.306, 0.859) * rim * (0.35 + vScatter * 0.45);
            vec3 lightColor = graphiteCore + sheen + cobaltRim;
            gl_FragColor = vec4(lightColor, alpha * (0.38 + vScatter * 0.22));
          } else {
            // Obsidian Dark Theme: Metallic Silver Dots
            vec3 baseColor = vColor;
            vec3 silver = baseColor * (0.35 + 0.65 * NdotL);
            vec3 highlight = vec3(1.0, 1.0, 1.0) * spec * 1.8;
            vec3 cyanGlow = uElectricBlue * rim * (0.35 + vScatter * 0.45);
            vec3 finalColor = silver + highlight + cyanGlow;
            gl_FragColor = vec4(finalColor, alpha * 0.92);
          }
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.pointsMesh = new THREE.Points(this.pointsGeo, this.pointsMaterial);
    this.pointsMesh.position.set(0, 0.25, 0);
    this.scene.add(this.pointsMesh);
  }

  // --------------------------------------------------------------------------
  // 4. ELEGANT IN-HERO OPENING SEQUENCE (0s – 1.2s, NO BLOCKING CURTAIN)
  // --------------------------------------------------------------------------
  private initCinematicSequence() {
    this.timeline = gsap.timeline({
      onComplete: () => {
        this.isOpeningComplete = true;
      },
    });

    // Silver dots smoothly materialize and coalesce into Mode 0 in the hero background
    this.timeline
      .set(this.pointsMaterial.uniforms.uOpacity, { value: 0.0 })
      .set(this.pointsMaterial.uniforms.uScale, { value: 0.35 })
      .set(this.pointsMaterial.uniforms.uScatter, { value: 0.45 })
      .set(this.camera.position, { x: 0, y: 0.15, z: 10.6 })
      .to(this.pointsMaterial.uniforms.uOpacity, { value: 1.0, duration: 0.7, ease: 'power2.out' }, 0.05)
      .to(this.pointsMaterial.uniforms.uScale, { value: 0.85, duration: 1.1, ease: 'back.out(1.1)' }, 0.1)
      .to(this.pointsMaterial.uniforms.uScatter, { value: 0.0, duration: 1.0, ease: 'power2.inOut' }, 0.1)
      .to(this.camera.position, { z: 9.2, duration: 1.1, ease: 'power2.out' }, 0.1)
      .add(() => {
        this.isOpeningComplete = true;
        this.onScroll();
      }, 1.15);
  }

  // --------------------------------------------------------------------------
  // 5. INTERACTIVE IDLE STATE & EVENT HANDLERS (OPTIMIZED)
  // --------------------------------------------------------------------------
  private cachedSectionOffsets: { id: string; offsetTop: number; idx: number }[] = [];
  private scrollTicking = false;

  private cacheOffsets() {
    const sections = ['ai-hero', 'about', 'certificates', 'skills', 'capstone', 'timeline', 'thoughts', 'contact'];
    this.cachedSectionOffsets = [];
    for (let i = 0; i < sections.length; i++) {
      const el = document.getElementById(sections[i]);
      if (el) {
        this.cachedSectionOffsets.push({
          id: sections[i],
          offsetTop: el.getBoundingClientRect().top + window.scrollY,
          idx: i
        });
      }
    }
  }

  private setupEvents() {
    window.addEventListener('mousemove', (e) => {
      const rx = (e.clientX / window.innerWidth - 0.5) * 2.0;
      const ry = (e.clientY / window.innerHeight - 0.5) * 2.0;
      this.mouse.targetX = rx * 0.45;
      this.mouse.targetY = ry * 0.35;
      this.targetMouseNDC.set(rx, -ry);
      this.targetHoverActive = 1.0;
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      this.targetHoverActive = 0.0;
    });

    window.addEventListener('click', () => {
      this.triggerLiquidRipple();
    });

    document.addEventListener('visibilitychange', () => {
      this.isPageHidden = document.hidden;
      if (!this.isPageHidden) {
        this.clock.getDelta();
      }
    });

    window.addEventListener('portfolio:themechange', (e: Event) => {
      const detail = (e as CustomEvent<{ theme?: string }>).detail;
      this.setTheme(detail?.theme === 'light' ? 'light' : 'dark');
    });

    const initialTheme = document.documentElement.getAttribute('data-theme');
    if (initialTheme === 'light') {
      this.setTheme('light');
    }

    const scheduleScroll = () => {
      if (!this.scrollTicking) {
        this.scrollTicking = true;
        requestAnimationFrame(() => {
          this.scrollTicking = false;
          this.onScroll();
        });
      }
    };

    window.addEventListener('scroll', scheduleScroll, { passive: true });
    window.addEventListener('resize', () => {
      this.cacheOffsets();
      this.onResize();
    }, { passive: true });

    this.cacheOffsets();
    this.onScroll();
  }

  public onScroll() {
    if (this.cachedSectionOffsets.length === 0) {
      this.cacheOffsets();
    }

    const midY = window.scrollY + window.innerHeight * 0.45;
    const isMobile = window.innerWidth < 768;

    let active = 'ai-hero';
    let activeIdx = 0;
    for (let i = 0; i < this.cachedSectionOffsets.length; i++) {
      if (midY >= this.cachedSectionOffsets[i].offsetTop) {
        active = this.cachedSectionOffsets[i].id;
        activeIdx = this.cachedSectionOffsets[i].idx;
      }
    }
    this.currentSection = active;

    // Trigger seamless GPU shader vertex morphing & scatter-reassemble between distinct silver dots geometries
    if (activeIdx !== this.targetMode) {
      const posAttr = this.pointsGeo.getAttribute('position') as THREE.BufferAttribute;
      const targetAttr = this.pointsGeo.getAttribute('aTargetPos') as THREE.BufferAttribute;

      // If mid-transition, compute current interpolated position for continuous fluid morph
      if (this.modeProgress < 1.0) {
        const s = 0.5 - 0.5 * Math.cos(this.modeProgress * Math.PI);
        for (let j = 0; j < this.particleCount * 3; j++) {
          this.sourcePosArray[j] = this.sourcePosArray[j] + (this.targetPosArray[j] - this.sourcePosArray[j]) * s;
        }
      } else {
        this.sourcePosArray.set(this.morphStates[this.targetMode]);
      }
      posAttr.needsUpdate = true;

      // Update target buffer to new target
      this.targetPosArray.set(this.morphStates[activeIdx]);
      targetAttr.needsUpdate = true;

      this.currentMode = this.targetMode;
      this.targetMode = activeIdx;
      this.modeProgress = 0.0;
      this.hasTriggeredReassemblyRipple = false;

      if (this.pointsMaterial && this.pointsMaterial.uniforms) {
        this.pointsMaterial.uniforms.uModeProgress.value = 0.0;
        this.pointsMaterial.uniforms.uScatter.value = 0.0;
      }
    }

    switch (active) {
      case 'ai-hero':
        // Mode 0: Celestial Armillary Sphere & Gyroscopic Dual-Rings
        this.targetPos.x = 0;
        this.targetPos.y = 0.25;
        this.targetPos.z = 0;
        this.targetScale = 0.85;
        this.targetOpacity = 1.0;
        this.targetBaseRot.x = 0.0;
        this.targetBaseRot.y = 0.0;
        this.targetBaseRot.z = 0.0;
        this.targetRotSpeed.x = 0.06;
        this.targetRotSpeed.y = 0.18;
        this.targetRotSpeed.z = 0.0;
        break;

      case 'about':
        // Mode 1: Silver Double-Helix / DNA Synapse Column (Standing gracefully beside bio text)
        this.targetPos.x = isMobile ? 0 : 1.15;
        this.targetPos.y = isMobile ? 0.2 : 0.22;
        this.targetPos.z = isMobile ? -1.0 : -0.2;
        this.targetScale = isMobile ? 0.65 : 0.70;
        this.targetOpacity = 0.88;
        this.targetBaseRot.x = 0.15;
        this.targetBaseRot.y = 0.0;
        this.targetBaseRot.z = 0.1;
        this.targetRotSpeed.x = 0.12;
        this.targetRotSpeed.y = 0.55; // Elegant continuous helical twist
        this.targetRotSpeed.z = 0.06;
        break;

      case 'certificates':
        // Mode 2: Cosmic Accretion Liquid Ring / Celestial Halo (Deep background framing 3D carousel wall)
        this.targetPos.x = 0;
        this.targetPos.y = -0.15;
        this.targetPos.z = -5.0;
        this.targetScale = 0.65;
        this.targetOpacity = 0.38;
        this.targetBaseRot.x = 1.15; // Tilted like Saturn's rings
        this.targetBaseRot.y = 0.0;
        this.targetBaseRot.z = 0.25;
        this.targetRotSpeed.x = 0.04;
        this.targetRotSpeed.y = 0.28;
        this.targetRotSpeed.z = 0.02;
        break;

      case 'skills':
        // Mode 3: Bio-Polyhedron Matrix / Neural Constellation (Deep ambient network behind cards)
        this.targetPos.x = isMobile ? 0 : 0.0;
        this.targetPos.y = 0.15;
        this.targetPos.z = -2.5;
        this.targetScale = isMobile ? 0.65 : 0.75;
        this.targetOpacity = 0.40;
        this.targetBaseRot.x = 0.25;
        this.targetBaseRot.y = 0.0;
        this.targetBaseRot.z = 0.2;
        this.targetRotSpeed.x = 0.22;
        this.targetRotSpeed.y = 0.28;
        this.targetRotSpeed.z = 0.18;
        break;

      case 'capstone':
        // Mode 4: Laminar Streamline Flow / Cybernetic Wave (Traveling pulses along X)
        this.targetPos.x = 0;
        this.targetPos.y = 0.20;
        this.targetPos.z = -1.0;
        this.targetScale = 0.82;
        this.targetOpacity = 0.45;
        this.targetBaseRot.x = 0.3;
        this.targetBaseRot.y = 0.75;
        this.targetBaseRot.z = 0.05;
        this.targetRotSpeed.x = 0.08;
        this.targetRotSpeed.y = 0.16;
        this.targetRotSpeed.z = 0.38;
        break;

      case 'timeline':
        // Mode 5: Chrono Möbius Infinity Ribbon (Endless loop precession)
        this.targetPos.x = isMobile ? 0 : 1.4;
        this.targetPos.y = 0.10;
        this.targetPos.z = -0.2;
        this.targetScale = isMobile ? 0.62 : 0.68;
        this.targetOpacity = 0.50;
        this.targetBaseRot.x = 0.45;
        this.targetBaseRot.y = 0.0;
        this.targetBaseRot.z = 0.5;
        this.targetRotSpeed.x = 0.22;
        this.targetRotSpeed.y = 0.25;
        this.targetRotSpeed.z = 0.20;
        break;

      case 'thoughts':
        // Mode 6: 3D Geodesic Orbital Lattice (Behind Latest Thoughts cards)
        this.targetPos.x = isMobile ? 0 : -0.4;
        this.targetPos.y = 0.05;
        this.targetPos.z = -2.2;
        this.targetScale = isMobile ? 0.62 : 0.72;
        this.targetOpacity = 0.42;
        this.targetBaseRot.x = 0.35;
        this.targetBaseRot.y = 0.2;
        this.targetBaseRot.z = 0.25;
        this.targetRotSpeed.x = 0.16;
        this.targetRotSpeed.y = 0.34;
        this.targetRotSpeed.z = 0.14;
        break;

      case 'contact':
        // Mode 7: Gravitational Singularity Vortex / Transmission Portal (Behind frosted card)
        this.targetPos.x = 0;
        this.targetPos.y = -0.10;
        this.targetPos.z = -2.0;
        this.targetScale = 0.85;
        this.targetOpacity = 0.40;
        this.targetBaseRot.x = 0.72;
        this.targetBaseRot.y = 0.0;
        this.targetBaseRot.z = 0.0;
        this.targetRotSpeed.x = 0.12;
        this.targetRotSpeed.y = 0.75; // Centripetal vortex swirl
        this.targetRotSpeed.z = 0.0;
        break;
    }
  }

  public setTheme(theme: 'dark' | 'light') {
    this.isLightTheme = theme === 'light';
    if (!this.pointsMaterial) return;
    this.pointsMaterial.uniforms.uThemeLight.value = this.isLightTheme ? 1.0 : 0.0;
    this.pointsMaterial.blending = this.isLightTheme ? THREE.NormalBlending : THREE.AdditiveBlending;
    this.pointsMaterial.needsUpdate = true;
  }

  public triggerLiquidRipple(strength = 1.0) {
    this.ripple.strength = strength;
    gsap.to(this.ripple, {
      strength: 0,
      duration: 1.8,
      ease: 'power2.out',
      onUpdate: () => {
        if (this.pointsMaterial) {
          this.pointsMaterial.uniforms.uRippleStrength.value = this.ripple.strength;
        }
      },
    });
  }

  private onResize() {
    const width = window.innerWidth;
    const height = Math.max(1, window.innerHeight);

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    if (this.pointsMaterial?.uniforms?.uAspect) {
      this.pointsMaterial.uniforms.uAspect.value = width / height;
    }
  }

  public skipToHero() {
    if (this.isOpeningComplete) return;
    this.isOpeningComplete = true;

    if (this.timeline) {
      this.timeline.kill();
    }

    this.pointsMaterial.uniforms.uScale.value = 0.85;
    this.pointsMaterial.uniforms.uOpacity.value = 1.0;
    this.pointsMaterial.uniforms.uScatter.value = 0.0;
    this.pointsMaterial.uniforms.uModeProgress.value = 1.0;
    this.scatterProgress = 0.0;

    this.camera.position.set(0, 0.15, 9.2);
    this.onScroll();
  }

  // --------------------------------------------------------------------------
  // 6. REAL-TIME ANIMATION LOOP (60+ FPS)
  // --------------------------------------------------------------------------
  private animate = () => {
    this.animId = requestAnimationFrame(this.animate);
    if (this.isPageHidden) return;

    const delta = Math.min(0.05, this.clock.getDelta());
    const elapsedTime = this.clock.getElapsedTime();

    this.pointsMaterial.uniforms.uTime.value = elapsedTime;

    // Smooth mouse cursor repulsion uniforms
    this.mouseNDC.lerp(this.targetMouseNDC, 0.14);
    this.hoverActive += (this.targetHoverActive - this.hoverActive) * 0.1;
    this.pointsMaterial.uniforms.uMouseNDC.value.copy(this.mouseNDC);
    this.pointsMaterial.uniforms.uHoverActive.value = this.hoverActive;

    // Advance mode progress and compute organic scatter & magnetic reassembly curve
    let scatter = 0.0;
    if (this.modeProgress < 1.0) {
      // Transition over ~0.85s for natural fluid scatter & reassembly
      this.modeProgress = Math.min(1.0, this.modeProgress + delta * 1.18);
      this.pointsMaterial.uniforms.uModeProgress.value = this.modeProgress;

      const p = this.modeProgress;
      const rawScatter = Math.sin(p * Math.PI);
      scatter = Math.pow(rawScatter, 1.25);

      // Magnetic snap-in impact ripple when silver droplets slam back together into the new form
      if (p >= 0.75 && !this.hasTriggeredReassemblyRipple) {
        this.hasTriggeredReassemblyRipple = true;
        this.triggerLiquidRipple(0.6);
      }
    }
    this.scatterProgress = scatter;
    this.pointsMaterial.uniforms.uScatter.value = scatter;

    // Smooth mouse parallax damping
    this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.06;
    this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.06;

    const lerp = 0.065;
    this.currentPos.x += (this.targetPos.x - this.currentPos.x) * lerp;
    this.currentPos.y += (this.targetPos.y - this.currentPos.y) * lerp;
    this.currentPos.z += (this.targetPos.z - this.currentPos.z) * lerp;

    this.currentScale += (this.targetScale - this.currentScale) * lerp;
    this.pointsMaterial.uniforms.uScale.value = this.currentScale;

    this.currentOpacity += (this.targetOpacity - this.currentOpacity) * lerp;
    this.pointsMaterial.uniforms.uOpacity.value = this.currentOpacity;

    const levitation = Math.sin(elapsedTime * 1.3) * 0.07;
    this.pointsMesh.position.set(
      this.currentPos.x,
      this.currentPos.y + levitation,
      this.currentPos.z
    );

    // Section-specific dynamic rotation momentum & angle interpolation
    const rotLerp = 0.06;
    this.currentRotSpeed.x += (this.targetRotSpeed.x - this.currentRotSpeed.x) * rotLerp;
    this.currentRotSpeed.y += (this.targetRotSpeed.y - this.currentRotSpeed.y) * rotLerp;
    this.currentRotSpeed.z += (this.targetRotSpeed.z - this.currentRotSpeed.z) * rotLerp;

    this.baseRot.x += (this.targetBaseRot.x - this.baseRot.x) * rotLerp;
    this.baseRot.y += (this.targetBaseRot.y - this.baseRot.y) * rotLerp;
    this.baseRot.z += (this.targetBaseRot.z - this.baseRot.z) * rotLerp;

    // Centrifugal spin acceleration during fluid scatter
    const spinBoost = scatter * 1.6;
    this.accumRot.x += delta * (this.currentRotSpeed.x + spinBoost * 0.3);
    this.accumRot.y += delta * (this.currentRotSpeed.y + spinBoost);
    this.accumRot.z += delta * (this.currentRotSpeed.z + spinBoost * 0.2);

    this.pointsMesh.rotation.x = this.baseRot.x + Math.sin(this.accumRot.x) * 0.22 - this.mouse.y;
    this.pointsMesh.rotation.y = this.baseRot.y + this.accumRot.y + this.mouse.x;
    this.pointsMesh.rotation.z = this.baseRot.z + Math.cos(this.accumRot.z) * 0.18;

    this.renderer.render(this.scene, this.camera);
  };

  public destroy() {
    if (this.animId) cancelAnimationFrame(this.animId);
    window.removeEventListener('resize', this.onResize);
    this.renderer.dispose();
  }
}

// ----------------------------------------------------------------------------
// Auto-initialize when DOM is ready
// ----------------------------------------------------------------------------
function initLiquidChrome() {
  let canvas = document.getElementById('liquid-chrome-canvas') as HTMLCanvasElement;
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'liquid-chrome-canvas';
    canvas.style.position = 'fixed';
    canvas.style.inset = '0';
    canvas.style.width = '100vw';
    canvas.style.height = '100vh';
    canvas.style.zIndex = '1';
    canvas.style.pointerEvents = 'none';
    document.body.prepend(canvas);
  }

  (window as any).__liquidChromeHero = new LiquidChromeHero(canvas);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLiquidChrome);
} else {
  initLiquidChrome();
}
