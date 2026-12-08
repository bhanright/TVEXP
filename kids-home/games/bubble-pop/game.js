/*
 * Bubble Pop: a first game for toddlers.
 *
 * Every button press pops a bubble, so even random presses win. Arrow keys
 * also move the star, which pops the bubble nearest to it. The Magic Remote
 * pointer pops whatever it clicks. Every 10 pops sets off a celebration.
 * There's no score to lose and no way to fail.
 */
(function () {
  'use strict';

  var W = 1920;
  var H = 1080;
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');

  var COLORS = ['#ff5d8f', '#ffb84d', '#ffe14d', '#5ce1a8', '#4dc3ff', '#a58bff', '#ff7ae0'];
  var MAX_BUBBLES = 9;
  var STARS_PER_PARTY = 10;

  var bubbles = [];
  var particles = [];
  var rings = [];
  var confetti = [];
  var star = { x: W / 2, y: H / 2, tx: W / 2, ty: H / 2, spin: 0 };
  var stars = 0;
  var partyUntil = 0;
  var spawnTimer = 0;
  var last = 0;

  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  function spawnBubble(x) {
    var r = rand(60, 120);
    bubbles.push({
      x: typeof x === 'number' ? x : rand(r + 40, W - r - 40),
      y: H + r,
      baseX: 0,
      r: r,
      speed: rand(110, 190),
      wobble: rand(0, Math.PI * 2),
      color: pick(COLORS)
    });
    var b = bubbles[bubbles.length - 1];
    b.baseX = b.x;
  }

  function nearestBubble(x, y) {
    var best = null;
    var bestDist = Infinity;
    // Prefer bubbles that are fully on screen; fall back to any visible one.
    var visible = bubbles.filter(function (b) { return b.y < H - b.r * 0.5; });
    if (!visible.length) visible = bubbles.filter(function (b) { return b.y < H + b.r * 0.5; });
    visible.forEach(function (b) {
      var d = Math.pow(b.x - x, 2) + Math.pow(b.y - y, 2);
      if (d < bestDist) { bestDist = d; best = b; }
    });
    return best;
  }

  function pop(b) {
    bubbles.splice(bubbles.indexOf(b), 1);
    Sound.pop(900 - b.r * 4);
    for (var i = 0; i < 14; i++) {
      var a = (Math.PI * 2 * i) / 14;
      var s = rand(250, 520);
      particles.push({ x: b.x, y: b.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.6, color: b.color, r: rand(8, 16) });
    }
    rings.push({ x: b.x, y: b.y, r: b.r, life: 0.35, color: b.color });
    star.tx = b.x;
    star.ty = b.y;

    stars += 1;
    if (stars >= STARS_PER_PARTY) {
      stars = 0;
      party();
    }
  }

  function party() {
    Sound.cheer();
    partyUntil = performance.now() + 2500;
    for (var i = 0; i < 90; i++) {
      confetti.push({
        x: rand(0, W), y: rand(-400, -20), vy: rand(250, 480), vx: rand(-60, 60),
        rot: rand(0, 6), vr: rand(-6, 6), color: pick(COLORS), life: 4
      });
    }
  }

  function popNearStar() {
    var b = nearestBubble(star.tx, star.ty);
    if (b) pop(b);
    else { spawnBubble(star.tx); Sound.move(); }
  }

  // ---------- Input ----------
  var STEP = 260;
  window.addEventListener('keydown', function (event) {
    if (event.keyCode === 461 || event.keyCode === 27) return; // kids-game.js handles Back
    if (event.repeat) return; // holding a button shouldn't machine-gun
    event.preventDefault();
    Sound.unlock();
    switch (event.keyCode) {
      case 37: star.tx = Math.max(80, star.tx - STEP); break;
      case 39: star.tx = Math.min(W - 80, star.tx + STEP); break;
      case 38: star.ty = Math.max(80, star.ty - STEP); break;
      case 40: star.ty = Math.min(H - 80, star.ty + STEP); break;
      default: break;
    }
    popNearStar();
  });

  function toCanvas(event) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (W / rect.width),
      y: (event.clientY - rect.top) * (H / rect.height)
    };
  }

  canvas.addEventListener('mousemove', function (event) {
    var p = toCanvas(event);
    star.tx = p.x;
    star.ty = p.y;
  });

  canvas.addEventListener('click', function (event) {
    Sound.unlock();
    var p = toCanvas(event);
    star.tx = p.x;
    star.ty = p.y;
    var b = nearestBubble(p.x, p.y);
    // Generous hit area: anything within the bubble plus 140px counts.
    if (b && Math.sqrt(Math.pow(b.x - p.x, 2) + Math.pow(b.y - p.y, 2)) < b.r + 140) pop(b);
    else Sound.move();
  });

  // ---------- Drawing ----------
  function drawBackground() {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#3a2a8c');
    g.addColorStop(1, '#1a6fb0');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  function drawBubble(b) {
    var g = ctx.createRadialGradient(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.1, b.x, b.y, b.r);
    g.addColorStop(0, 'rgba(255,255,255,0.9)');
    g.addColorStop(0.25, b.color);
    g.addColorStop(1, 'rgba(255,255,255,0.15)');
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.stroke();
  }

  function drawStarShape(x, y, outer, inner, rotation, fill) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var r = i % 2 === 0 ? outer : inner;
      var a = (Math.PI * i) / 5 - Math.PI / 2;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.restore();
  }

  function drawHud(now) {
    for (var i = 0; i < STARS_PER_PARTY; i++) {
      drawStarShape(W / 2 - 4.5 * 84 + i * 84, 70, 32, 14, 0, i < stars ? '#ffe14d' : 'rgba(255,255,255,0.18)');
    }
    if (now < partyUntil) {
      var t = 1 - (partyUntil - now) / 2500;
      var scale = 1 + Math.sin(t * Math.PI * 6) * 0.06;
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.scale(scale, scale);
      ctx.font = '800 220px "Nunito", "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 18;
      ctx.strokeStyle = '#2b1d6b';
      ctx.strokeText('Yay!', 0, 0);
      ctx.fillStyle = '#ffe14d';
      ctx.fillText('Yay!', 0, 0);
      ctx.restore();
    }
  }

  // ---------- Loop ----------
  function frame(now) {
    var dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;

    spawnTimer -= dt;
    var onScreen = bubbles.length;
    if (onScreen < MAX_BUBBLES && spawnTimer <= 0) {
      spawnBubble();
      spawnTimer = onScreen < 6 ? 0.25 : rand(0.7, 1.2);
    }

    bubbles.forEach(function (b) {
      b.y -= b.speed * dt;
      b.wobble += dt * 1.6;
      b.x = b.baseX + Math.sin(b.wobble) * 26;
    });
    bubbles = bubbles.filter(function (b) { return b.y > -b.r - 20; });

    particles.forEach(function (p) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 600 * dt; p.life -= dt;
    });
    particles = particles.filter(function (p) { return p.life > 0; });

    rings.forEach(function (r) { r.r += 500 * dt; r.life -= dt; });
    rings = rings.filter(function (r) { return r.life > 0; });

    confetti.forEach(function (c) {
      c.x += c.vx * dt; c.y += c.vy * dt; c.rot += c.vr * dt; c.life -= dt;
    });
    confetti = confetti.filter(function (c) { return c.life > 0 && c.y < H + 40; });

    star.x += (star.tx - star.x) * Math.min(1, dt * 12);
    star.y += (star.ty - star.y) * Math.min(1, dt * 12);
    star.spin += dt * 1.5;

    drawBackground();
    bubbles.forEach(drawBubble);

    rings.forEach(function (r) {
      ctx.globalAlpha = Math.max(0, r.life / 0.35);
      ctx.lineWidth = 8;
      ctx.strokeStyle = r.color;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
    });
    particles.forEach(function (p) {
      ctx.globalAlpha = Math.max(0, p.life / 0.6);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    confetti.forEach(function (c) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-14, -8, 28, 16);
      ctx.restore();
    });

    // The star the kids steer, with a soft glow.
    ctx.globalAlpha = 0.25;
    drawStarShape(star.x, star.y, 90, 40, star.spin, '#fff6a8');
    ctx.globalAlpha = 1;
    drawStarShape(star.x, star.y, 62, 28, star.spin, '#ffd84d');

    drawHud(now);
    window.requestAnimationFrame(frame);
  }

  for (var i = 0; i < 6; i++) {
    spawnBubble();
    bubbles[i].y = rand(H * 0.3, H * 0.9);
  }
  window.requestAnimationFrame(frame);
  window.focus();
})();
