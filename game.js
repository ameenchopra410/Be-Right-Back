(function () {
  'use strict';
  var W = 360;                       // logical world width
  var $ = function (id) { return document.getElementById(id); };
  var game = $('game'), cv = $('c'), ctx = cv.getContext('2d', { alpha: false });
  var elScore = $('score'), elCoins = $('coins'), pauseBtn = $('pauseBtn'), magEl = $('mag'), magBar = $('magbar'), cd = $('cd');
  var ovStart = $('ovStart'), ovPause = $('ovPause'), ovOver = $('ovOver'), finScore = $('finScore'), finCoins = $('finCoins');

  var DPR = 1, S = 1, H = 640, rectL = 0, rectW = W;
  var bgCv = null, spr = {};
  var state = 'menu', raf = 0, last = 0, cdTimer = 0;

  /* ---------- game state ---------- */
  var bal = { x: W / 2, y: 460, tx: W / 2, tilt: 0 };
  var walls = [], coins = [], magnet = null, clouds = [];
  var t = 0, dist = 0, coinCount = 0, score = 0, shownScore = -1, shownCoins = -1;
  var sinceWall = 0, rowSp = 150, isOpen = false, magT = 0, nextMag = 30, magDue = false, bob = 0;
  var keyL = false, keyR = false;

  /* ---------- helpers ---------- */
  function rr(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function sprite(w, h, fn) {
    var c = document.createElement('canvas'); c.width = Math.ceil(w * S); c.height = Math.ceil(h * S);
    var g = c.getContext('2d'); g.scale(S, S); fn(g); return c;
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* ---------- sprites ---------- */
  function buildSprites() {
    // Be Right Back Cafe balloon: sage + cream stripes, BRB badge, basket with cake mascot
    spr.balloon = sprite(70, 102, function (c) {
      var p = new Path2D();
      p.arc(35, 33, 31, 0, Math.PI * 2);
      p.moveTo(9, 50); p.lineTo(27, 71); p.lineTo(43, 71); p.lineTo(61, 50); p.closePath();
      c.save(); c.clip(p);
      var cols = ['#86a083', '#f4ead7', '#4e684b', '#f4ead7', '#86a083'];
      for (var i = 0; i < 5; i++) { c.fillStyle = cols[i]; c.fillRect(4 + i * 12.4, 0, 12.6, 80); }
      var g = c.createRadialGradient(24, 20, 2, 35, 33, 40);
      g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(0,0,0,.14)');
      c.fillStyle = g; c.fillRect(0, 0, 70, 80);
      c.restore();
      c.lineWidth = 1.6; c.strokeStyle = '#34482f'; c.stroke(p);
      // badge
      c.fillStyle = '#f7f1e4'; c.beginPath(); c.arc(35, 30, 12, 0, Math.PI * 2); c.fill();
      c.lineWidth = 1.4; c.strokeStyle = '#34482f'; c.stroke();
      c.fillStyle = '#34482f'; c.font = '800 10px Inter, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('BRB', 35, 31);
      // ropes
      c.strokeStyle = '#6b4a2a'; c.lineWidth = 1.3; c.beginPath();
      c.moveTo(27, 70); c.lineTo(28, 86); c.moveTo(43, 70); c.lineTo(42, 86); c.moveTo(35, 71); c.lineTo(35, 86); c.stroke();
      // cake mascot peeking out
      c.fillStyle = '#fadba8'; c.beginPath(); c.moveTo(29, 87); c.lineTo(41, 87); c.lineTo(38, 78); c.quadraticCurveTo(35, 74, 32, 78); c.closePath(); c.fill();
      c.fillStyle = '#c9776b'; c.beginPath(); c.arc(35, 77, 2.6, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#222'; c.fillRect(32.2, 82, 1.4, 1.4); c.fillRect(36.4, 82, 1.4, 1.4);
      // basket
      c.fillStyle = '#b98a56'; rr(c, 26, 86, 18, 14, 3); c.fill();
      c.strokeStyle = '#8a5f35'; c.lineWidth = 1; c.beginPath();
      c.moveTo(26, 91); c.lineTo(44, 91); c.moveTo(26, 95.5); c.lineTo(44, 95.5);
      c.moveTo(32, 86); c.lineTo(32, 100); c.moveTo(38, 86); c.lineTo(38, 100); c.stroke();
      c.fillStyle = '#8a5f35'; rr(c, 24, 84.5, 22, 4, 2); c.fill();
    });
    spr.coin = sprite(28, 28, function (c) {
      c.fillStyle = '#d99a00'; c.beginPath(); c.arc(14, 14, 12, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(14, 14, 9.5, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#d99a00'; c.lineWidth = 1.5; c.beginPath(); c.arc(14, 14, 6, 0, Math.PI * 2); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(10.5, 9.5, 3, 1.8, -0.7, 0, Math.PI * 2); c.fill();
    });
    spr.magnet = sprite(40, 40, function (c) {
      c.lineCap = 'butt'; c.lineWidth = 9; c.strokeStyle = '#e5262b';
      c.beginPath(); c.moveTo(9, 36); c.lineTo(9, 18); c.arc(20, 18, 11, Math.PI, 0); c.lineTo(31, 36); c.stroke();
      c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(9, 36); c.lineTo(9, 28); c.moveTo(31, 36); c.lineTo(31, 28); c.stroke();
    });
    var kinds = [[90, 40], [120, 48], [76, 34]];
    spr.cloud = kinds.map(function (k) {
      return sprite(k[0], k[1], function (c) {
        var w = k[0], h = k[1];
        c.fillStyle = 'rgba(255,255,255,.92)';
        c.beginPath(); c.arc(w * .28, h * .62, h * .34, 0, 6.3); c.arc(w * .5, h * .46, h * .44, 0, 6.3);
        c.arc(w * .72, h * .62, h * .34, 0, 6.3); c.rect(w * .28, h * .62 - 1, w * .44, h * .34); c.fill();
      });
    });
    kinds.forEach(function (k, i) { spr.cloud[i].lw = k[0]; spr.cloud[i].lh = k[1]; });
  }
  function buildBg() {
    bgCv = document.createElement('canvas'); bgCv.width = cv.width; bgCv.height = cv.height;
    var g = bgCv.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, bgCv.height);
    gr.addColorStop(0, '#2a7be4'); gr.addColorStop(1, '#8fd0ff');
    g.fillStyle = gr; g.fillRect(0, 0, bgCv.width, bgCv.height);
  }
  function seedClouds() {
    clouds.length = 0;
    for (var i = 0; i < 7; i++) clouds.push({ x: rnd(-40, W), y: rnd(-60, H), k: i % 3, sc: rnd(.7, 1.3), sp: rnd(.15, .4), dx: rnd(-6, 6) });
  }

  /* ---------- sizing ---------- */
  function resize() {
    var r = game.getBoundingClientRect();
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.max(1, Math.round(r.width * DPR)); cv.height = Math.max(1, Math.round(r.height * DPR));
    rectL = r.left; rectW = r.width || W;
    S = cv.width / W; H = cv.height / S;
    bal.y = H * 0.7;
    buildSprites(); buildBg();
    if (!clouds.length) seedClouds();
    if (state !== 'play' && state !== 'countdown') draw();
  }

  /* ---------- game flow ---------- */
  function reset() {
    walls.length = 0; coins.length = 0; magnet = null; rowSp = 150;
    t = 0; dist = 0; coinCount = 0; score = 0; sinceWall = 120; magT = 0; nextMag = 30; magDue = false;
    bal.x = bal.tx = W / 2; bal.tilt = 0;
    magEl.hidden = true; updateHud(true);
  }
  function updateHud(force) {
    if (force || score !== shownScore) { shownScore = score; elScore.textContent = score; }
    if (force || coinCount !== shownCoins) { shownCoins = coinCount; elCoins.textContent = coinCount; }
  }
  function startCountdown(done) {
    state = 'countdown'; pauseBtn.hidden = true; cd.hidden = false;
    var n = 3;
    (function tick() {
      if (n === 0) { cd.hidden = true; state = 'play'; pauseBtn.hidden = false; last = performance.now(); return; }
      cd.textContent = n; cd.classList.remove('pop'); void cd.offsetWidth; cd.classList.add('pop');
      n--; cdTimer = setTimeout(tick, 800);
    })();
    startLoop();
  }
  function pause() {
    if (state !== 'play') return;
    state = 'paused'; pauseBtn.hidden = true; ovPause.hidden = false; stopLoop();
  }
  function gameOver() {
    state = 'over'; pauseBtn.hidden = true; magEl.hidden = true; stopLoop(); draw();
    finScore.textContent = score; finCoins.textContent = coinCount; ovOver.hidden = false;
    try { if (navigator.vibrate) navigator.vibrate(70); } catch (e) {}
  }
  function startLoop() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function stopLoop() { if (raf) cancelAnimationFrame(raf); raf = 0; }

  /* ---------- spawning ---------- */
  function scatterCoins(sp) {            // single coins all over the free band above the new row
    var top = -14 - sp + 22, bot = -40 - 22, n = 0, tries = 0, x, y, ok, i;
    var first = coins.length;
    while (n < 9 && tries < 90) {
      tries++; x = rnd(22, W - 22); y = rnd(top, bot); ok = true;
      for (i = coins.length - 1; i >= first; i--) { var dx = coins[i].x - x, dy = coins[i].y - y; if (dx * dx + dy * dy < 34 * 34) { ok = false; break; } }
      if (ok) { coins.push({ x: x, y: y }); n++; }
    }
  }
  function spawnRow() {
    var diff = Math.min(t / 60, 1), gw = 175 - diff * 65, ty = (Math.random() * 5) | 0, r, cx, a, b;
    if (ty === 0) { cx = rnd(10 + gw / 2, W - 10 - gw / 2); r = [[-20, cx - gw / 2 + 20], [cx + gw / 2, W - cx - gw / 2 + 20]]; }
    else if (ty === 1) { a = rnd(.45, .68) * W; r = [[-20, a + 20]]; }
    else if (ty === 2) { a = rnd(.45, .68) * W; r = [[W - a, a + 20]]; }
    else if (ty === 3) { a = rnd(90, 140); b = rnd(75, W - 75 - a); r = [[b, a]]; }
    else { a = rnd(55, 100); b = rnd(55, 100); r = [[rnd(0, 25), a], [W - b - rnd(0, 25), b]]; }
    walls.push({ y: -40, h: 26, r: r });
    rowSp = rnd(150, 190) - diff * 20;
    var cy = -27 - rowSp / 2;
    if (magDue) { magDue = false; magnet = { x: rnd(110, W - 110), y: cy }; }
    scatterCoins(rowSp);
  }

  /* ---------- update ---------- */
  function circRect(cx, cy, r, x, y, w, h) {
    var nx = cx < x ? x : (cx > x + w ? x + w : cx), ny = cy < y ? y : (cy > y + h ? y + h : cy);
    var dx = cx - nx, dy = cy - ny; return dx * dx + dy * dy < r * r;
  }
  function update(dt) {
    t += dt;
    var speed = 165 + Math.min(t * 2.6, 220), dy = speed * dt;
    dist += dy;
    if (keyL) bal.tx -= 380 * dt; if (keyR) bal.tx += 380 * dt;
    bal.tx = Math.max(34, Math.min(W - 34, bal.tx));
    var px = bal.x;
    bal.x += (bal.tx - bal.x) * (1 - Math.exp(-13 * dt));
    var vx = (bal.x - px) / Math.max(dt, 0.001);
    bal.tilt += (Math.max(-0.28, Math.min(0.28, vx * 0.0011)) - bal.tilt) * (1 - Math.exp(-10 * dt));

    sinceWall += dy;
    if (sinceWall >= rowSp) { sinceWall -= rowSp; spawnRow(); }
    if (t >= nextMag) { nextMag += 30; magDue = true; }

    var i, w, c;
    for (i = walls.length - 1; i >= 0; i--) {
      w = walls[i]; w.y += dy;
      if (w.y > H + 40) { walls[i] = walls[walls.length - 1]; walls.pop(); continue; }
      if (w.y > bal.y - 60 && w.y < bal.y + 90) {
        for (var k = 0; k < w.r.length; k++) {
          var q = w.r[k];
          if (circRect(bal.x, bal.y, 25, q[0], w.y, q[1], w.h) || circRect(bal.x, bal.y + 52, 9, q[0], w.y, q[1], w.h)) { gameOver(); return; }
        }
      }
    }
    var pull = magT > 0;
    for (i = coins.length - 1; i >= 0; i--) {
      c = coins[i]; c.y += dy;
      var ddx = bal.x - c.x, ddy = bal.y + 10 - c.y, d2 = ddx * ddx + ddy * ddy;
      if (pull && d2 < 230 * 230 && c.y > -20) {
        var d = Math.sqrt(d2) || 1, v = 650 * dt; c.x += ddx / d * v; c.y += ddy / d * v;
      }
      if (d2 < 38 * 38) { coins[i] = coins[coins.length - 1]; coins.pop(); coinCount++; continue; }
      if (c.y > H + 30) { coins[i] = coins[coins.length - 1]; coins.pop(); }
    }
    if (magnet) {
      magnet.y += dy;
      var mx = bal.x - magnet.x, my = bal.y + 10 - magnet.y;
      if (mx * mx + my * my < 44 * 44) { magnet = null; magT = 8; magEl.hidden = false; }
      else if (magnet.y > H + 40) magnet = null;
    }
    if (magT > 0) { magT -= dt; if (magT <= 0) { magT = 0; magEl.hidden = true; } else magBar.style.transform = 'scaleX(' + (magT / 8) + ')'; }
    score = Math.floor(dist / 12) + coinCount * 10;
    updateHud(false);
  }

  /* ---------- draw ---------- */
  function drawClouds(dt, speed) {
    for (var i = 0; i < clouds.length; i++) {
      var c = clouds[i];
      c.y += speed * c.sp * dt; c.x += c.dx * dt;
      var s = spr.cloud[c.k], w = s.lw * c.sc, h = s.lh * c.sc;
      if (c.y > H + 10) { c.y = -h - rnd(0, 60); c.x = rnd(-40, W - 30); }
      ctx.drawImage(s, c.x, c.y, w, h);
    }
  }
  function drawWall(w) {
    for (var k = 0; k < w.r.length; k++) {
      var x = w.r[k][0], wd = w.r[k][1], y = w.y, h = w.h;
      ctx.fillStyle = '#5f7b5c'; rr(ctx, x, y, wd, h, 11); ctx.fill();
      ctx.fillStyle = '#86a083'; ctx.fillRect(x + 12, y + 3, Math.max(0, wd - 24), 4);
      ctx.fillStyle = '#f4ead7';
      if (x > 0) { rr(ctx, x, y + 2, 13, h - 4, 6); ctx.fill(); }
      if (x + wd < W) { rr(ctx, x + wd - 13, y + 2, 13, h - 4, 6); ctx.fill(); }
    }
  }
  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(bgCv, 0, 0);
    ctx.setTransform(S, 0, 0, S, 0, 0);
    var i;
    for (i = 0; i < clouds.length; i++) { var c = clouds[i], s = spr.cloud[c.k]; ctx.drawImage(s, c.x, c.y, s.lw * c.sc, s.lh * c.sc); }
    for (i = 0; i < walls.length; i++) drawWall(walls[i]);
    for (i = 0; i < coins.length; i++) ctx.drawImage(spr.coin, coins[i].x - 14, coins[i].y - 14, 28, 28);
    if (magnet) ctx.drawImage(spr.magnet, magnet.x - 20, magnet.y - 20, 40, 40);
    var by = bal.y + Math.sin(bob) * 3;
    ctx.save(); ctx.translate(bal.x, by - 33); ctx.rotate(bal.tilt);
    ctx.drawImage(spr.balloon, -35, 0, 70, 102); ctx.restore();
    if (magT > 0) { ctx.strokeStyle = 'rgba(255,210,58,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(bal.x, bal.y + 10, 230, 0, 6.2832); ctx.stroke(); }
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    var dt = Math.min((now - last) / 1000, 0.05); last = now;
    bob += dt * 2.2;
    if (state === 'play') {
      // clouds move with world speed
      var sp = 165 + Math.min(t * 2.6, 220);
      update(dt);
      if (state !== 'play') return;
      for (var i = 0; i < clouds.length; i++) { var c = clouds[i]; c.y += sp * c.sp * dt; c.x += c.dx * dt; var s = spr.cloud[c.k]; if (c.y > H + 10) { c.y = -s.lh * c.sc - rnd(0, 60); c.x = rnd(-40, W - 30); } }
    } else {
      for (var j = 0; j < clouds.length; j++) { var k = clouds[j]; k.y += 40 * k.sp * dt; var q = spr.cloud[k.k]; if (k.y > H + 10) { k.y = -q.lh * k.sc; k.x = rnd(-40, W - 30); } }
    }
    draw();
  }

  /* ---------- input ---------- */
  var off = 0, pDown = false;
  function toX(e) { var r = game.getBoundingClientRect(); return (e.clientX - r.left) / r.width * W; }
  game.addEventListener('pointerdown', function (e) {
    if (e.target.closest('button, a')) return;
    pDown = true; off = e.pointerType === 'mouse' ? 0 : bal.x - toX(e);
    bal.tx = toX(e) + off;
    try { game.setPointerCapture(e.pointerId); } catch (x) {}
  });
  game.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'mouse') bal.tx = toX(e);
    else if (pDown) bal.tx = toX(e) + off;
  });
  function up() { pDown = false; }
  game.addEventListener('pointerup', up); game.addEventListener('pointercancel', up);
  window.addEventListener('keydown', function (e) {
    if (!isOpen) return;
    if (e.key.indexOf('Arrow') === 0 || e.key === ' ') e.preventDefault();
    if (e.key === 'ArrowLeft' || e.key === 'a') keyL = true;
    else if (e.key === 'ArrowRight' || e.key === 'd') keyR = true;
    else if ((e.key === 'Escape' || e.key === 'p') && state === 'play') pause();
  });
  window.addEventListener('keyup', function (e) {
    if (e.key === 'ArrowLeft' || e.key === 'a') keyL = false;
    else if (e.key === 'ArrowRight' || e.key === 'd') keyR = false;
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { if (state === 'countdown') { clearTimeout(cdTimer); cd.hidden = true; state = 'play'; pause(); } else if (state === 'play') pause(); else stopLoop(); }
    else if (isOpen && (state === 'menu' || state === 'countdown')) startLoop();
  });
  window.addEventListener('resize', resize);

  $('btnPlay').addEventListener('click', function () { ovStart.hidden = true; reset(); startCountdown(); });
  $('btnContinue').addEventListener('click', function () { ovPause.hidden = true; startCountdown(); });
  $('btnAgain').addEventListener('click', function () { ovOver.hidden = true; reset(); startCountdown(); });
  pauseBtn.addEventListener('click', pause);

  magBar.style.transformOrigin = 'left'; magBar.style.willChange = 'transform';
  resize(); reset();
  document.addEventListener('gameopen', function () { isOpen = true; resize(); if (state === 'menu' || state === 'countdown') startLoop(); });
  document.addEventListener('gameclose', function () {
    isOpen = false;
    if (state === 'countdown') { clearTimeout(cdTimer); cd.hidden = true; state = 'play'; }
    if (state === 'play') pause();
    stopLoop();
  });
})();
