/* ============================================================
   love-invitation — script.js
   Vanilla JS. No dependencies. No build step.
   ============================================================ */

(function () {
  "use strict";

  /* ===================== CANVAS PARTICLE SYSTEM ===================== */
  const canvas = document.getElementById('particles-canvas');
  const ctx = canvas.getContext('2d');
  let W, H, DPR;

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', resize);
  resize();

  function rand(a, b) { return a + Math.random() * (b - a); }

  /* ---------- ambient floating hearts ---------- */
  let floatHearts = [];
  function spawnFloatHeart() {
    floatHearts.push({
      x: rand(0, W),
      y: H + rand(0, 40),
      size: rand(14, 30),
      speed: rand(0.4, 1.1),
      drift: rand(-0.4, 0.4),
      sway: rand(0, Math.PI * 2),
      swaySpeed: rand(0.01, 0.03),
      opacity: rand(0.35, 0.8),
      rot: rand(-20, 20)
    });
  }
  for (let i = 0; i < 14; i++) {
    floatHearts.push({
      x: rand(0, W), y: rand(0, H), size: rand(14, 30),
      speed: rand(0.4, 1.1), drift: rand(-0.4, 0.4), sway: rand(0, Math.PI * 2),
      swaySpeed: rand(0.01, 0.03), opacity: rand(0.35, 0.8), rot: rand(-20, 20)
    });
  }

  /* ---------- sparkles ---------- */
  let sparkles = [];
  function spawnSparkle(x, y) {
    sparkles.push({
      x: x !== undefined ? x : rand(0, W),
      y: y !== undefined ? y : rand(0, H),
      size: rand(1.5, 3.5),
      life: 1,
      decay: rand(0.005, 0.015),
      twinkle: rand(0, Math.PI * 2)
    });
  }
  for (let i = 0; i < 35; i++) spawnSparkle();

  /* ---------- heart rain (explosion bursts + final infinite rain) ---------- */
  let rainHearts = [];
  let rainActive = false;
  let rainDensity = 0;

  function spawnRainHeart(burstX, burstY) {
    const colors = ['#ffffff', '#ffd8ea', '#ffc0da', '#ff7bb8', '#ff5fa2'];
    rainHearts.push({
      x: burstX !== undefined ? burstX : rand(0, W),
      y: burstY !== undefined ? burstY : -rand(10, 60),
      size: rand(10, 26),
      vy: rand(1.5, 3.8),
      vx: burstX !== undefined ? rand(-6, 6) : rand(-0.5, 0.5),
      rot: rand(0, 360),
      vr: rand(-3, 3),
      color: colors[Math.floor(rand(0, colors.length))],
      opacity: 1,
      isBurst: burstX !== undefined
    });
  }

  /* ---------- confetti ---------- */
  let confetti = [];
  function spawnConfetti(cx, cy) {
    const colors = ['#ffffff', '#ffd8ea', '#ffc0da', '#ff7bb8', '#ff5fa2', '#ff4d94'];
    for (let i = 0; i < 70; i++) {
      const angle = rand(0, Math.PI * 2);
      const speed = rand(3, 11);
      confetti.push({
        x: cx, y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        size: rand(5, 11),
        color: colors[Math.floor(rand(0, colors.length))],
        rot: rand(0, 360),
        vr: rand(-8, 8),
        gravity: 0.18,
        life: 1,
        decay: rand(0.008, 0.018),
        shape: Math.random() > 0.5 ? 'rect' : 'circle'
      });
    }
  }

  function drawHeartPath(c, x, y, size, rot) {
    c.save();
    c.translate(x, y);
    c.rotate(rot * Math.PI / 180);
    const s = size / 20;
    c.beginPath();
    c.moveTo(0, 6 * s);
    c.bezierCurveTo(-10 * s, -4 * s, -20 * s, 2 * s, 0, 16 * s);
    c.bezierCurveTo(20 * s, 2 * s, 10 * s, -4 * s, 0, 6 * s);
    c.closePath();
    c.restore();
  }

  let lastFloatSpawn = 0;
  let lastSparkleSpawn = 0;

  function animate(ts) {
    ctx.clearRect(0, 0, W, H);

    /* ambient floating hearts */
    for (let i = floatHearts.length - 1; i >= 0; i--) {
      const h = floatHearts[i];
      h.y -= h.speed;
      h.sway += h.swaySpeed;
      h.x += Math.sin(h.sway) * 0.5 + h.drift * 0.1;
      if (h.y < -40) {
        floatHearts.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = h.opacity;
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(255,255,255,0.8)';
      ctx.shadowBlur = 8;
      drawHeartPath(ctx, h.x, h.y, h.size, h.rot + Math.sin(h.sway) * 8);
      ctx.fill();
      ctx.restore();
    }
    if (ts - lastFloatSpawn > 600 && floatHearts.length < 22) {
      spawnFloatHeart();
      lastFloatSpawn = ts;
    }

    /* sparkles */
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const s = sparkles[i];
      s.twinkle += 0.05;
      const a = (Math.sin(s.twinkle) * 0.5 + 0.5) * 0.9;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    if (ts - lastSparkleSpawn > 300 && sparkles.length < 45) {
      spawnSparkle();
      lastSparkleSpawn = ts;
    }

    /* heart rain */
    if (rainActive || rainHearts.length) {
      if (rainActive && Math.random() < rainDensity) {
        spawnRainHeart();
      }
      for (let i = rainHearts.length - 1; i >= 0; i--) {
        const r = rainHearts[i];
        r.x += r.vx;
        r.y += r.vy;
        r.rot += r.vr;
        if (r.isBurst) { r.vy += 0.06; r.opacity -= 0.012; }
        if (r.y > H + 40 || r.opacity <= 0) {
          rainHearts.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = r.opacity;
        ctx.fillStyle = r.color;
        ctx.shadowColor = r.color;
        ctx.shadowBlur = 10;
        drawHeartPath(ctx, r.x, r.y, r.size, r.rot);
        ctx.fill();
        ctx.restore();
      }
    }

    /* confetti */
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.vy += c.gravity;
      c.x += c.vx;
      c.y += c.vy;
      c.rot += c.vr;
      c.life -= c.decay;
      if (c.life <= 0 || c.y > H + 30) {
        confetti.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(c.life, 0);
      ctx.fillStyle = c.color;
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot * Math.PI / 180);
      if (c.shape === 'rect') {
        ctx.fillRect(-c.size / 2, -c.size / 4, c.size, c.size / 2);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, c.size / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);

  function triggerHeartBurst(x, y, count) {
    for (let i = 0; i < count; i++) {
      spawnRainHeart(x + rand(-30, 30), y + rand(-30, 30));
    }
  }

  function vibrate(pattern) {
    if (navigator.vibrate) {
      try { navigator.vibrate(pattern); } catch (e) {}
    }
  }

  /* ===================== SCENE NAVIGATION ===================== */
  const scenes = Array.from(document.querySelectorAll('.scene'));
  let currentSceneIndex = 0;
  let transitioning = false;

  function goToScene(index, tapX, tapY) {
    if (transitioning) return;
    if (index >= scenes.length) return;
    transitioning = true;

    const dissolve = document.getElementById('dissolve');
    dissolve.style.setProperty('--dx', (tapX !== undefined ? (tapX / W * 100) : 50) + '%');
    dissolve.style.setProperty('--dy', (tapY !== undefined ? (tapY / H * 100) : 50) + '%');
    dissolve.classList.remove('run');
    void dissolve.offsetWidth;
    dissolve.classList.add('run');

    const current = scenes[currentSceneIndex];
    current.classList.add('leaving');

    setTimeout(() => {
      current.classList.remove('active', 'leaving');
      scenes[index].classList.add('active');
      currentSceneIndex = index;
      onSceneEnter(index);
      transitioning = false;
    }, 420);
  }

  /* ===================== DOUBLE TAP DETECTION ===================== */
  let lastTapTime = 0;
  let lastTapX = 0, lastTapY = 0;

  function handleTap(x, y) {
    const now = Date.now();
    const dt = now - lastTapTime;
    const dist = Math.hypot(x - lastTapX, y - lastTapY);

    if (dt < 380 && dist < 80) {
      lastTapTime = 0;
      onDoubleTap(x, y);
    } else {
      lastTapTime = now;
      lastTapX = x;
      lastTapY = y;
    }
  }

  const appEl = document.getElementById('app');

  appEl.addEventListener('click', function (e) {
    if (e.target.id === 'btnNo' || e.target.id === 'btnYes') return;
    handleTap(e.clientX, e.clientY);
  });

  appEl.addEventListener('touchend', function (e) {
    if (e.target.id === 'btnNo' || e.target.id === 'btnYes') return;
    if (e.changedTouches && e.changedTouches.length) {
      const t = e.changedTouches[0];
      handleTap(t.clientX, t.clientY);
    }
  }, { passive: true });

  function onDoubleTap(x, y) {
    const sceneNum = currentSceneIndex + 1;
    // scene 4 has no double-tap nav — handled by YES/NO buttons
    if (sceneNum === 4) return;
    spawnSparkle(x, y); spawnSparkle(x + 10, y - 10); spawnSparkle(x - 10, y + 10);
    goToScene(currentSceneIndex + 1, x, y);
  }

  /* ===================== TYPING EFFECT ===================== */
  function typeText(el, text, speed, callback) {
    el.innerHTML = '';
    let i = 0;
    const cursor = document.createElement('span');
    cursor.className = 'cursor';
    cursor.textContent = '|';
    function step() {
      if (i <= text.length) {
        el.textContent = text.slice(0, i);
        el.appendChild(cursor);
        i++;
        setTimeout(step, speed);
      } else {
        if (callback) callback();
      }
    }
    step();
  }

  function typeSequence(el, parts, speed, gap, onAllDone) {
    let idx = 0;
    function next() {
      if (idx >= parts.length) {
        if (onAllDone) onAllDone();
        return;
      }
      typeText(el, parts[idx], speed, () => {
        idx++;
        setTimeout(next, gap);
      });
    }
    next();
  }

  /* ===================== SCENE-SPECIFIC LOGIC ===================== */
  let scene2Done = false, scene3Done = false, scene6Done = false, scene7Done = false, scene8Done = false;

  function buildHeartLetters() {
    const container = document.getElementById('heartLetters');
    container.innerHTML = '';
    const letters = ['Ж', 'Б'];
    letters.forEach((ch, i) => {
      const span = document.createElement('span');
      span.className = 'letter-particle-span';
      span.textContent = ch;
      const dx = rand(-120, 120);
      const dy = rand(-120, 120);
      const rot = rand(-180, 180);
      span.style.setProperty('--dx', dx + 'px');
      span.style.setProperty('--dy', dy + 'px');
      span.style.setProperty('--rot', rot + 'deg');
      span.style.animationDelay = (i * 0.25) + 's';
      container.appendChild(span);
    });
  }

  function onSceneEnter(index) {
    const sceneNum = index + 1;

    if (sceneNum === 2 && !scene2Done) {
      scene2Done = true;
      buildHeartLetters();
    }

    if (sceneNum === 3 && !scene3Done) {
      scene3Done = true;
      const el = document.getElementById('typing3');
      const mini = document.getElementById('miniHearts3');
      typeSequence(el, [
        'У меня есть один маленький вопрос...',
        'Я приглашаю тебя погулять со мной 🌹'
      ], 38, 900, () => {
        mini.classList.add('show');
      });
    }

    if (sceneNum === 4) {
      resetNoButton();
    }

    if (sceneNum === 6 && !scene6Done) {
      scene6Done = true;
      const el = document.getElementById('typing6');
      typeSequence(el, [
        'Теперь у меня есть маленькая просьба...',
        'Очень маленькая 😌'
      ], 38, 900);
    }

    if (sceneNum === 7 && !scene7Done) {
      scene7Done = true;
      const el = document.getElementById('typing7');
      typeSequence(el, [
        'Напиши своему любимому человеку ❤️',
        'Он очень соскучился...',
        'И очень ждёт твоего сообщения 💌'
      ], 38, 900);
      startCupid();
    }

    if (sceneNum === 8 && !scene8Done) {
      scene8Done = true;
      rainActive = true;
      rainDensity = 0.55;
      appEl.insertAdjacentHTML('beforeend', '<div class="final-shine"></div>');
      vibrate([60, 40, 60]);
      setTimeout(() => {
        document.getElementById('destinyText').classList.add('show');
      }, 600);
      setTimeout(() => {
        const extra = document.getElementById('finalExtra');
        typeSequence(extra, [
          'Напиши ему прямо сейчас ❤️',
          'И назначьте вашу прогулку 🌹'
        ], 40, 1100);
        extra.classList.add('show');
      }, 2600);
    }
  }

  /* ===================== ESCAPING NO BUTTON ===================== */
  const btnNo = document.getElementById('btnNo');
  const btnRow = document.getElementById('btnRow');
  const btnYes = document.getElementById('btnYes');
  const phrases = ['Ну нееет 😔', 'Подумай ещё ❤️', 'Я надеюсь на да 🥺'];
  const emojis = ['🥺', '😳', '💨', '😅'];

  function resetNoButton() {
    btnNo.style.top = '50%';
    btnNo.style.left = '65%';
    btnNo.style.transform = 'translate(-50%,-50%) rotate(0deg)';
  }

  function moveNoButtonAway() {
    const rowRect = btnRow.getBoundingClientRect();
    const margin = 60;
    const newTop = rand(margin, rowRect.height - margin);
    const newLeft = rand(margin, rowRect.width - margin);
    const rot = rand(-25, 25);
    btnNo.style.top = newTop + 'px';
    btnNo.style.left = newLeft + 'px';
    btnNo.style.transform = 'translate(-50%,-50%) rotate(' + rot + 'deg)';
  }

  function escapeNo(clientX, clientY) {
    moveNoButtonAway();
    vibrate(15);

    const emoji = emojis[Math.floor(rand(0, emojis.length))];
    const pop = document.createElement('div');
    pop.className = 'no-emoji-pop';
    pop.textContent = emoji;
    pop.style.left = (clientX - 20) + 'px';
    pop.style.top = (clientY - 20) + 'px';
    appEl.appendChild(pop);
    setTimeout(() => pop.remove(), 950);

    const existingPhrase = document.querySelector('.no-phrase');
    if (existingPhrase) existingPhrase.remove();
    const phrase = document.createElement('div');
    phrase.className = 'no-phrase';
    phrase.textContent = phrases[Math.floor(rand(0, phrases.length))];
    btnRow.appendChild(phrase);
    setTimeout(() => phrase.remove(), 1650);
  }

  function noEscapeHandler(e) {
    e.preventDefault();
    e.stopPropagation();
    let clientX, clientY;
    if (e.changedTouches && e.changedTouches.length) {
      clientX = e.changedTouches[0].clientX;
      clientY = e.changedTouches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    escapeNo(clientX, clientY);
  }

  btnNo.addEventListener('touchstart', noEscapeHandler, { passive: false });
  btnNo.addEventListener('mouseenter', function (e) {
    if ('ontouchstart' in window) return;
    escapeNo(e.clientX, e.clientY);
  });
  btnNo.addEventListener('mousedown', function (e) {
    e.preventDefault();
    escapeNo(e.clientX, e.clientY);
  });
  btnNo.addEventListener('click', function (e) {
    e.preventDefault();
    e.stopPropagation();
  });

  btnYes.addEventListener('click', function (e) {
    e.stopPropagation();
    handleYesPressed(e.clientX, e.clientY);
  });
  btnYes.addEventListener('touchend', function (e) {
    e.stopPropagation();
    e.preventDefault();
    const t = e.changedTouches[0];
    handleYesPressed(t.clientX, t.clientY);
  }, { passive: false });

  let yesHandled = false;
  function handleYesPressed(x, y) {
    if (yesHandled) return;
    yesHandled = true;
    vibrate([40, 30, 40, 30, 80]);
    triggerHeartBurst(x, y, 36);
    spawnConfetti(x, y);
    spawnConfetti(W * 0.2, H * 0.3);
    spawnConfetti(W * 0.8, H * 0.3);

    setTimeout(() => {
      goToScene(4, x, y); // index 4 = scene 5
      setTimeout(() => {
        document.getElementById('yesSub2').classList.add('show');
      }, 1400);
    }, 550);
  }

  /* ===================== CUPID ===================== */
  let cupidStarted = false;
  function startCupid() {
    if (cupidStarted) return;
    cupidStarted = true;
    const cupid = document.createElement('div');
    cupid.className = 'cupid';
    cupid.textContent = '😇💘';
    appEl.appendChild(cupid);

    function shootArrow() {
      const rect = cupid.getBoundingClientRect();
      const arrow = document.createElement('div');
      arrow.className = 'arrow-emoji';
      arrow.textContent = '💘';
      arrow.style.left = (rect.left + rect.width / 2) + 'px';
      arrow.style.top = (rect.top + rect.height / 2) + 'px';
      appEl.appendChild(arrow);
      setTimeout(() => arrow.remove(), 1450);
    }
    shootArrow();
    setInterval(shootArrow, 2200);
  }

  /* ===================== INIT ===================== */
  onSceneEnter(0);

  /* prevent double-tap browser zoom on iOS Safari */
  document.addEventListener('dblclick', function (e) { e.preventDefault(); }, { passive: false });
  let lastTouchEnd = 0;
  document.addEventListener('touchend', function (e) {
    const now = Date.now();
    if (now - lastTouchEnd <= 300) {
      e.preventDefault();
    }
    lastTouchEnd = now;
  }, { passive: false });

})();
