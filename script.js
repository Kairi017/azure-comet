/* ============================================================
   Azure Comet 2027 — Random Reward Unboxing
   Mega-cooked premium edition
   ============================================================ */

(() => {
  'use strict';

  // ------------------------------------------------------------------
  // Config / rewards
  // ------------------------------------------------------------------
  const REWARDS = [
    { name: 'Cosmic Key',    amount: 5,  color: '#00f2ff', icon: '🔑', rarity: 'common',    glow: '#00f2ff44' },
    { name: 'Casino Key',    amount: 10, color: '#ff00cc', icon: '🎰', rarity: 'rare',      glow: '#ff00cc44' },
    { name: 'Quad Key',      amount: 8,  color: '#00ff88', icon: '♦️',  rarity: 'rare',      glow: '#00ff8844' },
    { name: 'Advance Key',   amount: 10, color: '#ffd700', icon: '⚡',  rarity: 'epic',      glow: '#ffd70044' },
    { name: 'Wonder Key',    amount: 5,  color: '#7b2cbf', icon: '✨',  rarity: 'legendary', glow: '#7b2cbf44' },
  ];

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  // DOM refs
  const audioInit    = $('#audio-init');
  const startBtn     = $('#startBtn');
  const stage        = $('#stage');
  const canvas       = $('#galaxy');
  const ctx          = canvas.getContext('2d');
  const present      = $('#present');
  const reveal       = $('#reveal');
  const rewardCard   = $('#rewardCard');
  const rewardIcon   = $('#rewardIcon');
  const rewardTitle  = $('#rewardTitle');
  const rewardAmount = $('#rewardAmount');
  const rewardLabel  = $('#rewardLabel');
  const rewardRarity = $('#rewardRarity');
  const rewardGlow   = $('#rewardGlow');
  const reopenBtn    = $('#reopenBtn');
  const confettiEl   = $('#confetti');
  const hint         = $('#hint');
  const badge        = $('#badge');
  const lid          = $('#lid');
  const lidInner     = $('#lidInner');
  const bow          = $('#bow');
  const presentSparkle= $('#presentSparkle');

  let width, height, dpr;
  let stars = [];
  let comets = [];
  let particles = [];
  let nebulaBlobs = [];
  let mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

  let isOpened = false;
  let audioCtx = null;
  let audioStarted = false;
  let currentReward = null;

  // ------------------------------------------------------------------
  // Audio system (Web Audio API)
  // ------------------------------------------------------------------
  function initAudio() {
    if (audioStarted) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    audioCtx = new Ctx();
    audioStarted = true;
    playSound('init');
  }

  function playSound(type) {
    if (!audioCtx) return;
    const t = audioCtx.currentTime;

    if (type === 'init') {
      // Soft chime
      [440, 554, 659, 880].forEach((f, i) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.12, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(t); o.stop(t + 0.8);
      });
    } else if (type === 'whoosh') {
      // Present lid opening whoosh
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(200, t);
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, t);
      osc.frequency.exponentialRampToValueAtTime(4000, t + 0.35);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc.connect(filter); filter.connect(gain); gain.connect(audioCtx.destination);
      osc.start(t); osc.stop(t + 0.35);
    } else if (type === 'chime') {
      // Reward reveal chime
      [523, 659, 784, 1047].forEach((f, i) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(f, t + i * 0.06);
        g.gain.setValueAtTime(0.1, t + i * 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.06 + 1);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(t + i * 0.06); o.stop(t + i * 0.06 + 1);
      });
    } else if (type === 'pop') {
      // Small click pop
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(800, t);
      o.frequency.exponentialRampToValueAtTime(200, t + 0.1);
      g.gain.setValueAtTime(0.06, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(t); o.stop(t + 0.1);
    } else if (type === 'explode') {
      // Confetti explosion boom
      const bufferSize = audioCtx.sampleRate * 0.4;
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = audioCtx.createBufferSource();
      noise.buffer = buffer;
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.15, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
      noise.connect(g); g.connect(audioCtx.destination);
      noise.start(t);
    }
  }

  // ------------------------------------------------------------------
  // Resize
  // ------------------------------------------------------------------
  function resize() {
    dpr = window.devicePixelRatio || 1;
    width = canvas.width = window.innerWidth * dpr;
    height = canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initStars();
    initNebula();
  }

  window.addEventListener('resize', resize);

  // ------------------------------------------------------------------
  // Nebula blobs (animated background color)
  // ------------------------------------------------------------------
  function initNebula() {
    nebulaBlobs = [
      { x: 150, y: 180, r: 450, dx: 0.22, dy: 0.16, color: 'rgba(0, 242, 255, 0.06)' },
      { x: 820, y: 560, r: 380, dx: -0.18, dy: 0.24, color: 'rgba(255, 0, 204, 0.05)' },
      { x: 450, y: 720, r: 520, dx: 0.14, dy: -0.12, color: 'rgba(123, 44, 191, 0.04)' },
      { x: 900, y: 250, r: 300, dx: -0.2, dy: 0.18, color: 'rgba(0, 255, 136, 0.03)' },
    ];
  }

  function drawNebula() {
    nebulaBlobs.forEach(b => {
      b.x += b.dx;
      b.y += b.dy;
      if (b.x < -b.r || b.x > width / dpr + b.r) b.dx *= -1;
      if (b.y < -b.r || b.y > height / dpr + b.r) b.dy *= -1;
      const g = ctx.createRadialGradient(b.x * dpr, b.y * dpr, 0, b.x * dpr, b.y * dpr, b.r * dpr);
      g.addColorStop(0, b.color);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width / dpr, height / dpr);
    });
  }

  // ------------------------------------------------------------------
  // Starfield with parallax + twinkle
  // ------------------------------------------------------------------
  function initStars() {
    stars = [];
    const starCount = Math.min(460, Math.floor((window.innerWidth * window.innerHeight) / 6500));
    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: Math.random() * 1.5 + 0.4,
        alpha: Math.random() * 0.7 + 0.2,
        speed: Math.random() * 0.06 + 0.01,
        phase: Math.random() * Math.PI * 2,
        layer: Math.random() < 0.7 ? 1 : Math.random() < 0.9 ? 2 : 3,
        color: Math.random() > 0.93 ? '#ffd700' : Math.random() > 0.82 ? '#7b2cbf' : '#e4eaf8'
      });
    }
  }

  function drawStars() {
    ctx.save();
    stars.forEach(s => {
      // Parallax: deeper layers move less with mouse
      const mx = (mouse.targetX - window.innerWidth / 2) * (0.04 * s.layer);
      const my = (mouse.targetY - window.innerHeight / 2) * (0.04 * s.layer);
      const px = s.x + mx;
      const py = s.y + my;

      const pulse = Math.sin(Date.now() * 0.002 * s.speed + s.phase) * 0.4 + 0.6;
      ctx.globalAlpha = s.alpha * pulse;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(px * dpr, py * dpr, s.r * dpr, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  // ------------------------------------------------------------------
  // Comet fireworks
  // ------------------------------------------------------------------
  function spawnComet() {
    const startX = Math.random() * window.innerWidth;
    const startY = window.innerHeight + 40;
    const targetX = startX + (Math.random() - 0.5) * 500;
    const targetY = window.innerHeight * (0.25 + Math.random() * 0.35);

    comets.push({
      x: startX, y: startY,
      tx: targetX, ty: targetY,
      progress: 0,
      speed: 0.0012 + Math.random() * 0.001,
      color: Math.random() > 0.3 ? '#00f2ff' : '#ff00cc',
      size: Math.random() * 3 + 1.5,
      trail: [],
      exploded: false
    });
  }

  function updateComets(dt) {
    for (let i = comets.length - 1; i >= 0; i--) {
      const c = comets[i];
      c.progress += c.speed * dt;
      const ease = Math.min(c.progress * 1.6, 1);
      c.x = c.x + (c.tx - c.x) * ease * 0.15;
      c.y = c.y + (c.ty - c.y) * ease * 0.15;

      c.trail.push({ x: c.x, y: c.y, alpha: 1 });
      if (c.trail.length > 22) c.trail.shift();

      if (!c.exploded && c.progress >= 0.88) {
        c.exploded = true;
        playSound('explode');
        explode(c.x, c.y, c.color, 16 + Math.floor(Math.random() * 14));
      }

      if (c.progress > 1.4) comets.splice(i, 1);
    }

    if (Math.random() < 0.014 * dt) spawnComet();
  }

  function drawComets() {
    ctx.save();
    comets.forEach(c => {
      c.trail.forEach((t, idx) => {
        const a = (idx / c.trail.length) * 0.35;
        ctx.globalAlpha = a;
        ctx.fillStyle = c.color;
        ctx.beginPath();
        ctx.arc(t.x * dpr, t.y * dpr, (c.size * 0.55 * (idx / c.trail.length)) * dpr, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = c.color;
      ctx.shadowColor = c.color;
      ctx.shadowBlur = 16 * dpr;
      ctx.beginPath();
      ctx.arc(c.x * dpr, c.y * dpr, c.size * dpr, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    });
    ctx.restore();
  }

  // ------------------------------------------------------------------
  // Particles (confetti + explosions)
  // ------------------------------------------------------------------
  function explode(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 6 + 1.5;
      particles.push({
        x: x * dpr, y: y * dpr,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.014 + Math.random() * 0.02,
        size: Math.random() * 3.5 + 1.5,
        color: color || '#ffd700',
        type: 'pixel',
        gravity: 0
      });
    }
  }

  function confettiBurst(cx, cy, color) {
    const colors = color ? [color, '#ffffff', '#ffd700', '#00f2ff', '#ff00cc'] :
      ['#ffd700', '#00f2ff', '#ff00cc', '#00ff88', '#7b2cbf', '#ffffff'];
    for (let i = 0; i < 75; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 11 + 3;
      particles.push({
        x: cx * dpr, y: cy * dpr,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        life: 1,
        decay: 0.007 + Math.random() * 0.016,
        size: Math.random() * 5 + 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        type: Math.random() > 0.5 ? 'rect' : 'circle',
        gravity: 0.18
      });
    }
  }

  function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt * 0.14;
      p.y += p.vy * dt * 0.14;
      if (p.gravity) p.vy += p.gravity * dt * 0.1;
      p.life -= p.decay * dt * 0.12;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  function drawParticles() {
    ctx.save();
    particles.forEach(p => {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      if (p.type === 'rect') {
        ctx.fillRect((p.x - p.size / 2) * dpr, (p.y - p.size / 2) * dpr, p.size * dpr, p.size * dpr);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * dpr, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.restore();
  }

  // ------------------------------------------------------------------
  // Animation loop
  // ------------------------------------------------------------------
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(now - last, 40);
    last = now;

    // Smooth mouse target
    mouse.x += (mouse.targetX - mouse.x) * 0.1;
    mouse.y += (mouse.targetY - mouse.y) * 0.1;

    ctx.fillStyle = '#02040a';
    ctx.fillRect(0, 0, width / dpr, height / dpr);

    drawNebula();
    drawStars();
    updateComets(dt);
    drawComets();
    updateParticles(dt);
    drawParticles();

    requestAnimationFrame(loop);
  }

  // ------------------------------------------------------------------
  // Present open logic
  // ------------------------------------------------------------------
  function pickReward() {
    const idx = Math.floor(Math.random() * REWARDS.length);
    return REWARDS[idx];
  }

  function applyRewardStyle(reward) {
    rewardTitle.style.color = reward.color;
    rewardTitle.style.textShadow = `0 0 24px ${reward.color}80, 0 0 48px ${reward.color}44`;
    rewardAmount.style.color = reward.color;
    rewardLabel.style.color = '#cbd5e1';
    rewardRarity.textContent = reward.rarity.toUpperCase();
    rewardRarity.style.color = reward.color;
    rewardGlow.style.background = `radial-gradient(circle at 50% 50%, ${reward.glow}, transparent 70%)`;
  }

  function openPresent() {
    if (isOpened) return;
    isOpened = true;
    initAudio();

    present.classList.add('opened');
    hint.style.opacity = '0';
    playSound('whoosh');

    setTimeout(() => {
      currentReward = pickReward();
      playSound('chime');

      // Burst confetti from present area
      const rect = present.getBoundingClientRect();
      confettiBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, currentReward.color);

      reveal.hidden = false;
      applyRewardStyle(currentReward);

      rewardIcon.textContent = currentReward.icon;
      rewardTitle.textContent = 'Your 2027 Reward';
      rewardAmount.textContent = currentReward.amount;
      rewardLabel.textContent = currentReward.name.toUpperCase();

      reveal.classList.add('visible');
      setTimeout(() => { rewardCard.style.opacity = '1'; rewardCard.style.transform = 'translateY(0)'; }, 50);
    }, 520);
  }

  function resetPresent() {
    isOpened = false;
    present.classList.remove('opened');
    reveal.hidden = true;
    reveal.classList.remove('visible');
    rewardCard.style.opacity = '0';
    rewardCard.style.transform = 'translateY(20px)';
    hint.style.opacity = '1';
    particles = particles.filter(p => p.life <= 0);
    confettiBurst(window.innerWidth / 2, window.innerHeight / 2, '#ffd700');
  }

  // ------------------------------------------------------------------
  // Event listeners
  // ------------------------------------------------------------------
  window.addEventListener('mousemove', (e) => {
    mouse.targetX = e.clientX;
    mouse.targetY = e.clientY;
  });

  window.addEventListener('pointermove', (e) => {
    mouse.targetX = e.clientX;
    mouse.targetY = e.clientY;
  });

  startBtn.addEventListener('click', () => {
    initAudio();
    audioInit.style.opacity = '0';
    audioInit.style.transition = 'opacity 0.5s ease';
    setTimeout(() => { audioInit.hidden = true; stage.classList.add('visible'); }, 500);
  });

  present.addEventListener('click', openPresent);
  present.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openPresent();
    }
  });

  // Sparkle trail on present hover
  present.addEventListener('mousemove', (e) => {
    const rect = present.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    presentSparkle.style.opacity = '0.35';
    presentSparkle.style.background = `radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,0.5), transparent 40%)`;
  });
  present.addEventListener('mouseleave', () => {
    presentSparkle.style.opacity = '0';
  });

  reopenBtn.addEventListener('click', () => {
    playSound('pop');
    confettiBurst(window.innerWidth / 2, window.innerHeight / 2 - 60);
    setTimeout(resetPresent, 450);
  });

  // ------------------------------------------------------------------
  // Boot
  // ------------------------------------------------------------------
  resize();
  loop(performance.now());

  // Initial comet burst
  setTimeout(() => {
    for (let i = 0; i < 5; i++) setTimeout(spawnComet, i * 350);
  }, 700);

})();
