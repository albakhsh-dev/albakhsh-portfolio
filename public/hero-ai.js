/* ============================================================
   ALBAKHSH KHAN — AI Hero Animations
   Particle Background · n8n Workflow · Agent Terminal · Skills Constellation
   ============================================================ */

/* ── A. PARTICLE BACKGROUND ───────────────────────────────── */
(function(){
  const canvas = document.getElementById('hero-canvas');
  if(!canvas || window.getComputedStyle(canvas).display === 'none') return;
  const ctx = canvas.getContext('2d');
  let W, H, particles = [];

  function resize(){
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const COUNT = 90;
  for(let i = 0; i < COUNT; i++){
    particles.push({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - .5) * .35,
      vy: (Math.random() - .5) * .35,
      r: Math.random() * 1.6 + .4,
      a: Math.random() * .55 + .08
    });
  }

  function drawParticles(){
    ctx.clearRect(0,0,W,H);
    for(let p of particles){
      p.x += p.vx; p.y += p.vy;
      if(p.x < 0) p.x = W; if(p.x > W) p.x = 0;
      if(p.y < 0) p.y = H; if(p.y > H) p.y = 0;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
      ctx.fillStyle = 'rgba(244,241,234,' + p.a + ')';
      ctx.fill();
    }
    for(let i = 0; i < particles.length; i++){
      for(let j = i+1; j < particles.length; j++){
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx*dx+dy*dy);
        if(dist < 110){
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = 'rgba(0,240,255,' + (.07*(1-dist/110)) + ')';
          ctx.lineWidth = .5;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(drawParticles);
  }
  drawParticles();
})();

/* ── B. n8n WORKFLOW VISUALISER (Zero-Overlap Obsidian Silver/Cyan DAG) ── */
(function(){
  const container = document.getElementById('n8n-canvas');
  if(!container) return;

  const nodes = [
    { id:'trigger', label:'Webhook',   icon:'⚡', x:12, y:50 },
    { id:'ai',      label:'AI Agent',  icon:'◈',  x:37, y:50 },
    { id:'mcp',     label:'MCP Tools', icon:'⚙',  x:63, y:29 },
    { id:'rag',     label:'RAG DB',    icon:'⛁',  x:63, y:71 },
    { id:'done',    label:'Verified',  icon:'✓',  x:88, y:50 },
  ];

  const edges = [
    ['trigger','ai'],
    ['ai','mcp'],
    ['ai','rag'],
    ['mcp','done'],
    ['rag','done']
  ];

  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible';
  container.style.position='relative';
  container.appendChild(svg);

  const nodeEls = {};

  nodes.forEach(function(n){
    const el = document.createElement('div');
    el.className = 'n8n-node';
    el.id = 'n8n-' + n.id;
    el.style.left = n.x + '%';
    el.style.top = n.y + '%';
    el.style.transform = 'translate(-50%,-50%)';

    const icon = document.createElement('div');
    icon.className = 'n8n-icon';
    icon.textContent = n.icon;
    el.appendChild(icon);
    el.appendChild(document.createTextNode(n.label));

    container.appendChild(el);
    nodeEls[n.id] = el;
  });

  function drawEdges(){
    svg.replaceChildren();
    const rect = container.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const s = Math.min(1, Math.max(0.76, rect.width / 338));
    Object.keys(nodeEls).forEach(function(id){
      nodeEls[id].style.transform = 'translate(-50%,-50%) scale(' + s.toFixed(3) + ')';
    });

    edges.forEach(function(pair){
      const fromEl = nodeEls[pair[0]];
      const toEl = nodeEls[pair[1]];
      if(!fromEl || !toEl) return;
      const fRect = fromEl.getBoundingClientRect();
      const tRect = toEl.getBoundingClientRect();
      const x1 = fRect.left - rect.left + fRect.width/2;
      const y1 = fRect.top  - rect.top  + fRect.height/2;
      const x2 = tRect.left - rect.left + tRect.width/2;
      const y2 = tRect.top  - rect.top  + tRect.height/2;
      const mx = (x1+x2)/2;
      const d = 'M'+x1+','+y1+' C'+mx+','+y1+' '+mx+','+y2+' '+x2+','+y2;

      const path = document.createElementNS('http://www.w3.org/2000/svg','path');
      path.setAttribute('d', d);
      path.setAttribute('fill','none');
      path.setAttribute('stroke','rgba(168,192,224,0.28)');
      path.setAttribute('stroke-width','1.1');
      svg.appendChild(path);

      const circle = document.createElementNS('http://www.w3.org/2000/svg','circle');
      circle.setAttribute('r','2.4');
      circle.setAttribute('fill','#00f0ff');
      circle.style.opacity='.9';
      svg.appendChild(circle);

      const dur = (1.8 + Math.random()*0.9).toFixed(2);
      const delay = (Math.random()*1.4).toFixed(2);
      const motionPath = document.createElementNS('http://www.w3.org/2000/svg','animateMotion');
      motionPath.setAttribute('dur', dur+'s');
      motionPath.setAttribute('begin', delay+'s');
      motionPath.setAttribute('repeatCount','indefinite');
      motionPath.setAttribute('path', d);
      circle.appendChild(motionPath);
    });
  }

  const sequence = ['trigger','ai','mcp','rag','done'];
  let seqIdx = 1;
  function highlightNext(){
    sequence.forEach(function(id){ if(nodeEls[id]) nodeEls[id].classList.remove('active'); });
    const id = sequence[seqIdx];
    if(nodeEls[id]) nodeEls[id].classList.add('active');
    seqIdx = (seqIdx+1) % sequence.length;
  }

  if (nodeEls['ai']) nodeEls['ai'].classList.add('active');
  setTimeout(function(){ drawEdges(); }, 250);
  setInterval(highlightNext, 1100);
  window.addEventListener('resize', function(){ setTimeout(drawEdges, 100); });
})();

/* ── C. AI AGENT TERMINAL RUNTIME TRACE ──────────────────── */
(function(){
  const terminal = document.getElementById('agent-terminal');
  if(!terminal) return;

  const batches = [
    [
      { type:'sys',   tag:'[TASK]', text:'Build autonomous AI pipeline' },
      { type:'think', tag:'[PLAN]', text:'Routing MCP & RAG context' },
      { type:'act',   tag:'[EXEC]', text:'Webhook synced · 0 errors' },
      { type:'res',   tag:'[DONE]', text:'Deployed ready (142ms)' },
    ],
    [
      { type:'sys',   tag:'[TASK]', text:'Orchestrate enterprise workflow' },
      { type:'think', tag:'[PLAN]', text:'Querying vector knowledge store' },
      { type:'act',   tag:'[EXEC]', text:'Tool: n8n_deploy({ nodes: 5 })' },
      { type:'res',   tag:'[DONE]', text:'Verified telemetry active (98ms)' },
    ]
  ];

  const cursor = document.createElement('span');
  cursor.className = 'term-cursor';

  function renderBatch(batch, animateLast){
    terminal.replaceChildren();
    batch.forEach(function(line, idx){
      const row = document.createElement('div');
      row.className = 'term-line ' + line.type;

      const tag = document.createElement('span');
      tag.className = 'term-tag';
      tag.textContent = line.tag;
      row.appendChild(tag);

      const body = document.createElement('span');
      row.appendChild(body);
      terminal.appendChild(row);

      if (!animateLast || idx < batch.length - 1) {
        body.textContent = line.text;
        if (idx === batch.length - 1) row.appendChild(cursor);
      } else {
        let c = 0;
        row.appendChild(cursor);
        function step(){
          if (c < line.text.length) {
            body.textContent = line.text.slice(0, c + 1);
            c++;
            setTimeout(step, 26);
          }
        }
        step();
      }
    });
  }

  let batchIdx = 0;
  renderBatch(batches[0], false);
  setInterval(function(){
    batchIdx = (batchIdx + 1) % batches.length;
    renderBatch(batches[batchIdx], true);
  }, 4600);
})();

/* ── D. SKILLS CONSTELLATION (Canvas 2D — Zero Clipping) ──── */
(function(){
  const canvas = document.getElementById('skills-canvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');

  const skills = [
    { label:'MCP' },
    { label:'RAG Systems' },
    { label:'Voice AI' },
    { label:'Python' },
    { label:'n8n' },
    { label:'Agents' },
    { label:'Prompts' },
    { label:'GenAI' },
    { label:'AI Products' },
    { label:'Automation' },
  ];

  let nodes = [], t = 0;

  function resize(){
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = canvas.offsetWidth;
    const H = canvas.offsetHeight;
    if (!W || !H) return;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = W/2, cy = H/2;
    const rx = Math.min(W * 0.24, 82);
    const ry = Math.min(H * 0.34, 51);
    nodes = skills.map(function(s, i){
      const angle = (i / skills.length) * Math.PI * 2 - Math.PI/2;
      return Object.assign({}, s, {
        x: cx + rx * Math.cos(angle),
        y: cy + ry * Math.sin(angle),
        r: 3.2,
        active: false,
        pulse: 0,
        angle: angle,
        idx: i
      });
    });
  }
  resize();
  draw();
  window.addEventListener('resize', function(){ resize(); draw(); });

  let activeIdx = 0;
  setInterval(function(){
    nodes.forEach(function(n){ n.active = false; });
    if(nodes[activeIdx]){ nodes[activeIdx].active = true; nodes[activeIdx].pulse = 1; }
    activeIdx = (activeIdx + 1) % nodes.length;
  }, 900);

  function draw(){
    const W = canvas.offsetWidth, H = canvas.offsetHeight;
    if (!W || !H) return;
    ctx.clearRect(0, 0, W, H);
    t += .0045;

    const cx = W/2, cy = H/2;
    const rx = Math.min(W * 0.24, 82);
    const ry = Math.min(H * 0.34, 51);

    nodes.forEach(function(n){
      const angle = n.angle + t * .12;
      n.x = cx + rx * Math.cos(angle);
      n.y = cy + ry * Math.sin(angle);
      n.cos = Math.cos(angle);
      n.sin = Math.sin(angle);
      if(n.pulse > 0) n.pulse -= .022;
    });

    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const accentColor = isLight ? '#0284c7' : '#00f0ff';

    // Subtle silver/cyan (or charcoal/sky in light mode) spokes
    nodes.forEach(function(n){
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(n.x, n.y);
      ctx.strokeStyle = n.active
        ? (isLight ? 'rgba(2, 132, 199, 0.72)' : 'rgba(0, 240, 255, 0.55)')
        : (isLight ? 'rgba(15, 23, 42, 0.16)' : 'rgba(226, 232, 245, 0.14)');
      ctx.lineWidth = n.active ? 1.2 : 0.7;
      ctx.stroke();
    });

    // Orbit nodes + zero-clipping radial labels
    nodes.forEach(function(n){
      const pulsed = n.pulse > 0;
      const r = n.r + (pulsed ? n.pulse * 2.2 : 0);

      if(n.active || pulsed){
        const grad = ctx.createRadialGradient(n.x,n.y,0,n.x,n.y,r*4.2);
        grad.addColorStop(0, isLight ? 'rgba(2, 132, 199, 0.28)' : 'rgba(0, 240, 255, 0.38)');
        grad.addColorStop(1, isLight ? 'rgba(2, 132, 199, 0)' : 'rgba(0, 240, 255, 0)');
        ctx.beginPath(); ctx.arc(n.x, n.y, r*4.2, 0, Math.PI*2);
        ctx.fillStyle = grad; ctx.fill();
      }

      ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI*2);
      ctx.fillStyle = n.active ? accentColor : (isLight ? '#090d16' : '#0f1422');
      ctx.fill();
      ctx.strokeStyle = n.active ? (isLight ? '#0369a1' : '#8be9ff') : (isLight ? 'rgba(15, 23, 42, 0.5)' : 'rgba(226, 232, 245, 0.55)');
      ctx.lineWidth = 1.1;
      ctx.stroke();

      ctx.fillStyle = n.active ? (isLight ? '#090d16' : '#f4f1ea') : (isLight ? 'rgba(15, 23, 42, 0.78)' : 'rgba(226, 232, 245, 0.78)');
      ctx.font = (n.active ? '600' : '400') + ' 9px "IBM Plex Mono", monospace';

      let lx = n.x;
      let ly = n.y;
      if (Math.abs(n.cos) < 0.25) {
        ctx.textAlign = 'center';
        ctx.textBaseline = n.sin < 0 ? 'bottom' : 'top';
        ly = n.y + (n.sin < 0 ? -(r + 5) : (r + 5));
      } else {
        ctx.textBaseline = 'middle';
        const isLeft = n.cos < 0;
        ctx.textAlign = isLeft ? 'right' : 'left';
        lx = n.x + (isLeft ? -(r + 7) : (r + 7));
        const textW = ctx.measureText(n.label).width;
        if (isLeft && lx - textW < 6) lx = 6 + textW;
        if (!isLeft && lx + textW > W - 6) lx = W - 6 - textW;
      }
      ctx.fillText(n.label, lx, ly);
    });

    // Glowing Platinum Hub Core (or Black Hub Core in light mode)
    const hubGrad = ctx.createRadialGradient(cx,cy,0,cx,cy,20);
    hubGrad.addColorStop(0, isLight ? 'rgba(15, 23, 42, 0.25)' : 'rgba(226, 232, 245, 0.45)');
    hubGrad.addColorStop(0.5, isLight ? 'rgba(2, 132, 199, 0.14)' : 'rgba(0, 240, 255, 0.14)');
    hubGrad.addColorStop(1, isLight ? 'rgba(15, 23, 42, 0)' : 'rgba(226, 232, 245, 0)');
    ctx.beginPath(); ctx.arc(cx,cy,20,0,Math.PI*2);
    ctx.fillStyle = hubGrad; ctx.fill();

    ctx.beginPath(); ctx.arc(cx,cy,5.5,0,Math.PI*2);
    ctx.fillStyle = isLight ? '#090d16' : '#f8fafc'; ctx.fill();
  }

  let isConstellationVisible = false;
  let constellationAnimId = 0;

  function constellationLoop(){
    if (!isConstellationVisible) return;
    draw();
    constellationAnimId = requestAnimationFrame(constellationLoop);
  }

  const constellationObs = new IntersectionObserver(function(entries){
    isConstellationVisible = entries[0].isIntersecting;
    if (isConstellationVisible) {
      cancelAnimationFrame(constellationAnimId);
      constellationAnimId = requestAnimationFrame(constellationLoop);
    }
  }, { rootMargin: '80px 0px 80px 0px' });

  constellationObs.observe(canvas);
  window.addEventListener('portfolio:themechange', function(){ draw(); });
})();

/* ── E. VOLUMETRIC SMOKE EMERGENCE ENGINE (ONE-TIME ENTRANCE) ── */
(function(){
  const line1El = document.getElementById('vapor-line-1');
  const line2El = document.getElementById('vapor-line-2');
  const canvas = document.getElementById('vapor-mist-canvas');
  const container = document.getElementById('vapor-hero-container');
  if(!line1El || !line2El || !canvas || !container) return;

  const textLine1 = 'ALBAKHSH';
  const textLine2 = 'KHAN';

  // Build character spans with initial veiled/smoke state
  function buildCharSpans(el, text, isGradient){
    el.replaceChildren();
    const wrapper = isGradient ? document.createElement('em') : el;
    if(isGradient) el.appendChild(wrapper);

    const chars = [];
    for(let i = 0; i < text.length; i++){
      const span = document.createElement('span');
      span.className = 'smoke-char';
      span.textContent = text[i];
      wrapper.appendChild(span);
      chars.push(span);
    }
    return chars;
  }

  const chars1 = buildCharSpans(line1El, textLine1, false);
  const chars2 = buildCharSpans(line2El, textLine2, true);
  const allChars = chars1.concat(chars2);

  // Setup Canvas
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0;
  function resizeCanvas(){
    W = canvas.width = container.offsetWidth + 280;
    H = canvas.height = container.offsetHeight + 200;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Volumetric Smoke Particle Simulation
  const particles = [];
  const SMOKE_COLORS = [
    'rgba(244, 241, 234, 0.45)', // Ethereal White Smoke
    'rgba(210, 225, 235, 0.35)', // Fog Mist
    'rgba(0, 240, 255, 0.25)',   // Cyan Luminescent Wisp
    'rgba(204, 255, 0, 0.18)',   // Lime Luminescent Wisp
    'rgba(140, 140, 145, 0.30)'  // Ash Smoke
  ];

  function spawnSmokeCloud(x, y, count, upwardSpeed, spread, minRadius, maxRadius){
    for(let i = 0; i < count; i++){
      const col = SMOKE_COLORS[Math.floor(Math.random() * SMOKE_COLORS.length)];
      const maxLife = 55 + Math.random() * 45;
      const r = minRadius + Math.random() * (maxRadius - minRadius);
      particles.push({
        x: x + (Math.random() - 0.5) * spread,
        y: y + (Math.random() - 0.5) * (spread * 0.4),
        vx: (Math.random() - 0.5) * 1.2,
        vy: -Math.random() * upwardSpeed - 0.25,
        r: r,
        growth: 0.4 + Math.random() * 0.5,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.03,
        alpha: 0.25 + Math.random() * 0.22,
        color: col,
        life: maxLife,
        maxLife: maxLife
      });
    }
  }

  // Interactive mouse smoke swirl
  container.addEventListener('mousemove', function(e){
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    spawnSmokeCloud(mx, my, 2, 0.8, 25, 15, 30);
  });

  // Render loop
  function renderSmoke(){
    ctx.clearRect(0, 0, W, H);

    for(let i = particles.length - 1; i >= 0; i--){
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.r += p.growth;
      p.rot += p.rotSpeed;
      p.life--;

      const prog = p.life / p.maxLife;
      // Smooth bell curve opacity: billows in, then fades softly away
      const currentAlpha = p.alpha * Math.sin(prog * Math.PI);

      if(p.life <= 0 || currentAlpha <= 0.005){
        particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, currentAlpha);

      // Layered volumetric smoke puff
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, p.r);
      grad.addColorStop(0, p.color);
      grad.addColorStop(0.45, p.color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    requestAnimationFrame(renderSmoke);
  }
  renderSmoke();

  // ONE-TIME SEQUENCE:
  // 1. Initial dense smoke rolls across the name area
  // 2. Letters emerge through the smoke one by one
  // 3. Smoke dissipates, leaving the name permanently crisp and solid!
  function triggerSmokeEntrance(){
    const centerX = W / 2;
    const centerY = H / 2;

    // Step 1: Initial billowing smoke clouds roll in
    for(let i = 0; i < 48; i++){
      const offsetX = (Math.random() - 0.5) * (W * 0.6);
      const offsetY = (Math.random() - 0.5) * 60;
      spawnSmokeCloud(centerX + offsetX, centerY + offsetY, 1, 0.4, 40, 35, 75);
    }

    // Step 2: Characters emerge sequentially from the smoke
    const STAGGER_MS = 75;
    const START_DELAY_MS = 450;

    allChars.forEach(function(charSpan, idx){
      setTimeout(function(){
        // Spawn small dissipation puffs around the emerging letter
        const rect = charSpan.getBoundingClientRect();
        const cRect = canvas.getBoundingClientRect();
        const lx = rect.left - cRect.left + rect.width / 2;
        const ly = rect.top - cRect.top + rect.height / 2;
        spawnSmokeCloud(lx, ly, 3, 0.6, 20, 18, 38);

        // Letter cuts cleanly through smoke into solid focus
        charSpan.classList.add('emerged');
      }, START_DELAY_MS + idx * STAGGER_MS);
    });

    // Step 3: Gentle parting smoke wisps as the clouds clear
    setTimeout(function(){
      for(let i = 0; i < 16; i++){
        const offsetX = (Math.random() - 0.5) * (W * 0.5);
        spawnSmokeCloud(centerX + offsetX, centerY - 20, 1, 0.7, 50, 25, 55);
      }
    }, START_DELAY_MS + allChars.length * STAGGER_MS * 0.6);
  }

  // Trigger one time on page visit / refresh
  setTimeout(triggerSmokeEntrance, 300);
})();


