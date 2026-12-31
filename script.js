/* ============================================================
   Azure Comet 2026 — Random Reward Unboxing
   Script: galaxy canvas, comet fireworks, present open, rewards
   ============================================================ */

(() => {
  'use strict';

  // ------------------------------------------------------------------
  // Config / rewards
  // ------------------------------------------------------------------
  const REWARDS = [
    { name: 'Cosmic Key',    amount: 5,  color: '#00f2ff', icon: '🔑', rarity: 'common' },
    { name: 'Casino Key',    amount: 10, color: '#ff00cc', icon: '🎰', rarity: 'rare'   },
    { name: 'Quad Key',      amount: 8,  color: '#00ff88', icon: '♦️',  rarity: 'rare'   },
    { name: 'Advance Key',   amount: 10, color: '#ffd700', icon: '⚡',  rarity: 'epic'   },
    { name: 'Wonder Key',    amount: 5,  color: '#7b2cbf', icon: '✨',  rarity: 'legend' },
  ];

  const $ = (sel) => document.querySelector(sel);

  const canvas    = $('#galaxy');
  const ctx       = canvas.getContext('2d');
  const present   = $('#present');
  const reveal    = $('#reveal');
  const rewardCard= $('#rewardCard');
  const rewardIcon= $('#rewardIcon');
  const rewardTitle= $('#rewardTitle');
  const rewardAmount= $('#rewardAmount');
  const rewardLabel= $('#rewardLabel');
  const reopenBtn = $('#reopenBtn');
  const confettiEl= $('#confetti');
  const hint      = $('#hint');

  let width, height, dpr;
  let stars = [];
  let comets = [];
  let particles = []; // for confetti & explosions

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
  }

  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', resize);

  // ------------------------------------------------------------------
  // Starfield background
  // ------------------------------------------------------------------
  function initStars() {
    stars = [];
    const starCount = Math.min(420, Math.floor((window.innerWidth * window.innerHeight) / 7000));
    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: Math.random() * 1.4 + 0.4,
        alpha: Math.random() * 0.7 + 0.2,
        speed: Math.random() * 0.05 + 0.01,
        phase: Math.random() * Math.PI * 2,
        color: Math.random() > 0.92 ? '#ffd700' : Math.random() > 0.8 ? '#7b2cbf' : '#e4eaf8'
      });
    }
  }

  function drawStars() {
    ctx.save();
    stars.forEach((s, i) => {
      const pulse = Math.sin(Date.now() * 0.002 * s.speed + s.phase) * 0.4 + 0.6;
      ctx.globalAlpha = s.alpha * pulse;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  // ------------------------------------------------------------------
  // Comet fireworks
  // ------------------------------------------------------------------
  function spawnComet() {
    const side = Math.random() < 0.5 ? 'top' : 'side';
    let startX, startY, targetX, targetY;

    if (side === 'top') {
      startX = Math.random() * window.innerWidth;
      startY = -40;
      targetX = startX + (Math.random() - 0.5) * 400;
      targetY = window.innerHeight * (0.35 + Math.random() * 0.45);
    } else {
      startX = Math.random() < 0.5 ? -40 : window.innerWidth + 40;
      startY = Math.random() * window.innerHeight * 0.6;
      targetX = window.innerWidth / 2 + (Math.random() - 0.5) * 400;
      targetY = window.innerHeight * (0.3 + Math.random() * 0.5);
    }

    comets.push({
      x: startX, y: startY,
      tx: targetX, ty: targetY,
      progress: 0,
      speed: 0.0014 + Math.random() * 0.001,
      color: Math.random() > 0.3 ? '#00f2ff' : '#ff00cc',
      size: Math.random() * 2.5 + 1.5,
      trail: [],
      exploded: false
    });
  }

  function updateComets(dt) {
    for (let i = comets.length - 1; i >= 0; i--) {
      const c = comets[i];
      c.progress += c.speed * dt;
      c.x = c.x + (c.tx - c.x) * Math.min(c.progress * 2, 1);
      c.y = c.y + (c.ty - c.y) * Math.min(c.progress * 2, 1);

      c.trail.push({ x: c.x, y: c.y, alpha: 1 });
      if (c.trail.length > 18) c.trail.shift();

      // Explode near target
      if (!c.exploded && c.progress >= 0.92) {
        c.exploded = true;
        explode(c.x, c.y, c.color, 14 + Math.floor(Math.random() * 12));
      }

      if (c.progress > 1.3) comets.splice(i, 1);
    }

    // Spawn new comets at intervals
    if (Math.random() < 0.018 * dt) spawnComet();
  }

  function drawComets() {
    ctx.save();
    comets.forEach(c => {
      // trail
      c.trail.forEach((t, idx) => {
        const a = (idx / c.trail.length) * 0.35;
        ctx.globalAlpha = a;
        ctx.fillStyle = c.color;
        ctx.beginPath();
        ctx.arc(t.x, t.y, c.size * 0.5 * (idx / c.trail.length), 0, Math.PI * 2);
        ctx.fill();
      });
      // head glow
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = c.color;
      ctx.shadowColor = c.color;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    });
    ctx.restore();
  }

  // ------------------------------------------------------------------
  // Explosion / confetti particles
  // ------------------------------------------------------------------
  function explode(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 5 + 1;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.015 + Math.random() * 0.025,
        size: Math.random() * 3 + 1,
        color: color || '#ffd700',
        type: 'pixel'
      });
    }
  }

  function confettiBurst(x, y) {
    const colors = ['#ffd700', '#00f2ff', '#ff00cc', '#00ff88', '#7b2cbf', '#ffffff'];
    for (let i = 0; i < 70; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 10 + 2;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        life: 1,
        decay: 0.008 + Math.random() * 0.018,
        size: Math.random() * 4 + 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        type: Math.random() > 0.5 ? 'rect' : 'circle',
        gravity: 0.15
      });
    }
  }

  function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt * 0.15;
      p.y += p.vy * dt * 0.15;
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
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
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

    // Clear with slight trail for comets
    ctx.fillStyle = '#02040a';
    ctx.fillRect(0, 0, width / dpr, height / dpr);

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
  let isOpened = false;
  let currentReward = null;

  function pickReward() {
    // Equal chance among all five keys
    const idx = Math.floor(Math.random() * REWARDS.length);
    return REWARDS[idx];
  }

  function openPresent() {
    if (isOpened) return;
    isOpened = true;
    present.classList.add('opened');
    hint.style.opacity = '0';

    // Slight delay so lid opens before reveal
    setTimeout(() => {
      currentReward = pickReward();
      reveal.hidden = false;
      confettiBurst(window.innerWidth / 2, window.innerHeight / 2 + 60);

      rewardIcon.textContent = currentReward.icon;
      rewardTitle.textContent = 'Your 2026 Reward';
      rewardAmount.textContent = currentReward.amount;
      rewardLabel.textContent = currentReward.name.toUpperCase();

      // Color the amount / title to rarity
      rewardAmount.style.color = currentReward.color;
      rewardTitle.style.color = currentReward.color;
      rewardTitle.style.textShadow = `0 0 20px ${currentReward.color}80`;

      reveal.classList.remove('reveal'); // reset
      void reveal.offsetWidth;
      reveal.classList.add('reveal');
    }, 560);
  }

  function resetPresent() {
    isOpened = false;
    present.classList.remove('opened');
    reveal.hidden = true;
    hint.style.opacity = '1';
    rewardTitle.style.color = '';
    rewardTitle.style.textShadow = '';
    rewardAmount.style.color = '';
    particles = particles.filter(p => p.life <= 0); // clear lingering confetti
  }

  // Click / keyboard to open
  present.addEventListener('click', openPresent);
  present.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openPresent();
    }
  });

  reopenBtn.addEventListener('click', () => {
    confettiBurst(window.innerWidth / 2, window.innerHeight / 2 - 40);
    setTimeout(resetPresent, 400);
  });

  // ------------------------------------------------------------------
  // Boot
  // ------------------------------------------------------------------
  resize();
  loop(performance.now());

  // Nice entrance: spawn an initial comet burst
  setTimeout(() => {
    for (let i = 0; i < 4; i++) setTimeout(spawnComet, i * 400);
  }, 600);

})();
