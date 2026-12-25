/* 电玩城主画面动态表现：3D 堆叠硬币托盘 + 钉板/推板/亮灯出口物理落币 + 跑马灯与雨刷
 * 纯 Canvas 2D 实现，不加载外部 3D 引擎，保持离线直达与图1布局不变。 */

var SILVER = ['#5d6c7e', '#d6e4f2', '#9db2c6', '#f5faff', '#ffffff', '#7d93a8', '#3f4c5c'];
var SYMS = ['coffee', 'paper', 'phone', 'headphones', 'tea', 'gamepad', 'pillow', 'clock'];

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function rnd(a, b) { return a + Math.random() * (b - a); }

export function initArcadeFx(ctx) {
  var cab = document.getElementById('cab');
  var screen = document.querySelector('.screen');
  var tray = document.querySelector('.tray');
  if (!cab || !screen || !tray) return null;

  var glass = document.createElement('div');
  glass.className = 'cab-glass';
  var dropCv = document.createElement('canvas');
  dropCv.className = 'drop-canvas';
  var wiper = document.createElement('div');
  wiper.className = 'wiper-blade';
  screen.insertBefore(glass, screen.firstChild);
  screen.appendChild(dropCv);
  screen.appendChild(wiper);

  var trayCv = document.createElement('canvas');
  trayCv.className = 'tray-canvas';
  tray.insertBefore(trayCv, tray.firstChild);

  var dctx = dropCv.getContext('2d');
  var tctx = trayCv.getContext('2d');
  var dpr = Math.min(2, window.devicePixelRatio || 1);
  var sw = 0, sh = 0, tw = 0, th = 0;
  var palette = SILVER;
  var pegs = [], coins = [], trail = [], sparks = [];
  var chuteGlow = 0, pushBoost = 0, splash = 0, lastSfx = {}, wiping = false;
  var lastFrame = 0, running = true;

  function coinPalette() {
    var p = ctx && ctx.coinPalette ? ctx.coinPalette() : null;
    return Array.isArray(p) && p.length >= 7 ? p : SILVER;
  }

  function sizeCanvas(cv, c, w, h) {
    cv.width = Math.max(1, Math.round(w * dpr));
    cv.height = Math.max(1, Math.round(h * dpr));
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function buildTrayCoins() {
    var cap = clamp(Math.round(tw * th / 108), 220, 440);
    coins = [];
    for (var i = 0; i < cap; i++) {
      var upper = i < cap * 0.23;
      var r = rnd(6.0, 9.3);
      coins.push({
        bx: rnd(-6, tw + 6),
        by: upper ? rnd(2, th * 0.38) : rnd(th * 0.47, th + 4),
        r: r,
        sq: rnd(0.34, 0.50),
        tilt: rnd(-0.26, 0.26),
        tone: rnd(0.82, 1.14),
        phase: rnd(0, Math.PI * 2),
        upper: upper,
        dx: 0, dy: 0
      });
    }
    coins.sort(function (a, b) { return a.by - b.by; });
  }

  function buildPegs() {
    pegs = [];
    for (var row = 0; row < 5; row++) {
      var n = 4 + row;
      var span = sw * (0.26 + row * 0.085);
      var y = sh * (0.055 + row * 0.036);
      for (var i = 0; i < n; i++) {
        pegs.push({
          x: sw / 2 + (i - (n - 1) / 2) * (span / Math.max(1, n - 1)),
          y: y,
          r: 3.1
        });
      }
    }
  }

  function resize() {
    sw = screen.clientWidth; sh = screen.clientHeight;
    tw = tray.clientWidth; th = tray.clientHeight;
    if (sw < 10 || sh < 10 || tw < 10 || th < 10) return;
    sizeCanvas(dropCv, dctx, sw, sh);
    sizeCanvas(trayCv, tctx, tw, th);
    buildPegs();
    if (!coins.length) buildTrayCoins();
    else coins.forEach(function (c) { c.bx = clamp(c.bx, -6, tw + 6); c.by = clamp(c.by, 0, th + 4); });
  }

  var SFX_GAP = {ball:72, tap:68, feeder:230, rollOut:230, insert:180, coins:260, shower:600, cascade:600};
  function sfx(name, scale) {
    var now = performance.now();
    var gap = SFX_GAP[name] || 170;
    if (now - (lastSfx[name] || 0) < gap) return;
    lastSfx[name] = now;
    if (ctx && ctx.sound) {
      if (ctx.sound.clip) ctx.sound.clip(name, scale || 0.6);
      else ctx.sound.play(name);
    }
  }

  function spawnCoin(x, y, vx, vy, r) {
    if (trail.length > 64) trail.shift();
    trail.push({
      x: x, y: y, vx: vx || 0, vy: vy || 0,
      r: r || rnd(5.5, 7.6), rot: rnd(0, Math.PI * 2), vrot: rnd(-0.22, 0.22),
      life: 0, tone: rnd(0.86, 1.12)
    });
  }

  function spawnFromTop(n, spread) {
    n = clamp(Math.round(n), 1, 22);
    for (var i = 0; i < n; i++) {
      spawnCoin(
        sw / 2 + rnd(-(spread || 14), spread || 14),
        rnd(-22, -2),
        rnd(-1.1, 1.1),
        rnd(0.4, 2.0)
      );
    }
  }

  function drawTrayCoins(t) {
    tctx.clearRect(0, 0, tw, th);
    var push = Math.sin(t / (pushBoost > 0 ? 380 : 1150)) * (pushBoost > 0 ? 3.2 : 1.4);
    var c = palette;
    for (var i = 0; i < coins.length; i++) {
      var k = coins[i];
      var x = k.bx + (k.upper ? push * 0.35 : push * 0.9) + k.dx;
      var y = k.by + Math.sin(t / 680 + k.phase) * (splash > 0 ? 1.5 : 0.45) + k.dy;
      var rx = k.r, ry = k.r * k.sq;
      var shine = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t / 520 + k.phase));
      if (splash > 0) shine += 0.25 * splash;

      // 厚度底座
      tctx.beginPath();
      tctx.ellipse(x, y + 2.4, rx, ry, k.tilt, 0, Math.PI * 2);
      tctx.fillStyle = c[0];
      tctx.fill();

      // 顶面渐变（3D 光影随 tone 变化）
      var g = tctx.createRadialGradient(x - rx * 0.32, y - ry * 0.55, 0.5, x, y, rx * 1.05);
      g.addColorStop(0, c[4]);
      g.addColorStop(0.42, c[3]);
      g.addColorStop(0.78, c[1]);
      g.addColorStop(1, c[0]);
      tctx.beginPath();
      tctx.ellipse(x, y, rx, ry, k.tilt, 0, Math.PI * 2);
      tctx.fillStyle = g;
      tctx.fill();
      tctx.lineWidth = 0.9;
      tctx.strokeStyle = c[6] || c[0];
      tctx.stroke();

      // 内圈与压纹
      tctx.beginPath();
      tctx.ellipse(x, y - 0.2, rx * 0.72, ry * 0.72, k.tilt, 0, Math.PI * 2);
      tctx.lineWidth = 0.8;
      tctx.strokeStyle = c[2];
      tctx.stroke();
      tctx.beginPath();
      for (var s = 0; s < 5; s++) {
        var a = -Math.PI / 2 + s * Math.PI * 2 / 5;
        var px = x + Math.cos(a) * rx * 0.36, py = y - 0.2 + Math.sin(a) * ry * 0.36;
        if (s === 0) tctx.moveTo(px, py); else tctx.lineTo(px, py);
      }
      tctx.closePath();
      tctx.fillStyle = c[3];
      tctx.globalAlpha = 0.62 * k.tone;
      tctx.fill();
      tctx.globalAlpha = 1;

      // 高光弧
      tctx.beginPath();
      tctx.ellipse(x - rx * 0.18, y - ry * 0.18, rx * 0.48, ry * 0.34, k.tilt, Math.PI * 1.05, Math.PI * 1.85);
      tctx.strokeStyle = c[4];
      tctx.globalAlpha = clamp(shine, 0, 0.85);
      tctx.lineWidth = 1.3;
      tctx.stroke();
      tctx.globalAlpha = 1;
    }
  }

  function drawDrop(t) {
    dctx.clearRect(0, 0, sw, sh);
    var c = palette;
    var pusherY = sh * 0.935;
    var pusherShift = Math.sin(t / (pushBoost > 0 ? 340 : 760)) * sw * (pushBoost > 0 ? 0.035 : 0.018);
    var chuteY = sh * 0.982;

    // 钉板（三排金属钉，带高光）
    for (var p = 0; p < pegs.length; p++) {
      var pg = pegs[p];
      dctx.beginPath();
      dctx.arc(pg.x, pg.y, pg.r, 0, Math.PI * 2);
      dctx.fillStyle = '#0b1a38';
      dctx.fill();
      dctx.beginPath();
      dctx.arc(pg.x - 0.5, pg.y - 0.6, pg.r * 0.72, 0, Math.PI * 2);
      dctx.fillStyle = '#b7dcff';
      dctx.fill();
      dctx.beginPath();
      dctx.arc(pg.x - 1.1, pg.y - 1.2, pg.r * 0.28, 0, Math.PI * 2);
      dctx.fillStyle = '#ffffff';
      dctx.fill();
    }

    // 推板金属条
    dctx.save();
    dctx.translate(pusherShift, 0);
    var pg2 = dctx.createLinearGradient(0, pusherY - 4, 0, pusherY + 6);
    pg2.addColorStop(0, '#e8f6ff');
    pg2.addColorStop(0.45, '#7fb5e6');
    pg2.addColorStop(1, '#1b3768');
    dctx.fillStyle = pg2;
    dctx.fillRect(-sw * 0.08, pusherY, sw * 1.16, 6);
    dctx.fillStyle = '#ffffff55';
    dctx.fillRect(-sw * 0.08, pusherY, sw * 1.16, 1.5);
    dctx.restore();

    // 底部左右亮灯出口
    var glow = clamp(chuteGlow, 0, 1);
    [0.14, 0.86].forEach(function (fx) {
      var cx = sw * fx, cw = sw * 0.16;
      dctx.save();
      dctx.shadowColor = glow > 0.05 ? '#ffe27b' : '#45e6f5';
      dctx.shadowBlur = 6 + glow * 24;
      dctx.fillStyle = glow > 0.05
        ? 'rgba(255,' + Math.round(200 + glow * 50) + ',' + Math.round(90 + glow * 90) + ',' + (0.4 + glow * 0.55) + ')'
        : 'rgba(69,230,245,0.22)';
      dctx.fillRect(cx - cw / 2, chuteY - 6, cw, 12);
      dctx.strokeStyle = glow > 0.05 ? '#fff6c0' : '#8cecff';
      dctx.lineWidth = 1.4;
      dctx.strokeRect(cx - cw / 2, chuteY - 6, cw, 12);
      dctx.restore();
    });

    // 粒子火花（出口中奖时）
    for (var s = sparks.length - 1; s >= 0; s--) {
      var sp = sparks[s];
      sp.x += sp.vx; sp.y += sp.vy; sp.vy += 0.18; sp.life--;
      if (sp.life <= 0) { sparks.splice(s, 1); continue; }
      dctx.beginPath();
      dctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      dctx.fillStyle = c[4];
      dctx.globalAlpha = clamp(sp.life / 26, 0, 1);
      dctx.fill();
      dctx.globalAlpha = 1;
    }

    // 落币物理步进与绘制
    for (var i = trail.length - 1; i >= 0; i--) {
      var k = trail[i];
      k.vy += 0.34;
      k.vx *= 0.994; k.vy *= 0.996;
      k.x += k.vx; k.y += k.vy; k.rot += k.vrot;
      k.life++;

      // 钉板碰撞
      for (var j = 0; j < pegs.length; j++) {
        var pg3 = pegs[j];
        var dx = k.x - pg3.x, dy = k.y - pg3.y;
        var dist = Math.sqrt(dx * dx + dy * dy) || 0.001;
        var min = k.r + pg3.r;
        if (dist < min) {
          var nx = dx / dist, ny = dy / dist;
          k.x = pg3.x + nx * min; k.y = pg3.y + ny * min;
          var dot = k.vx * nx + k.vy * ny;
          k.vx -= 1.52 * dot * nx;
          k.vy -= 1.52 * dot * ny;
          k.vx += rnd(-0.35, 0.35);
          k.vrot = rnd(-0.28, 0.28);
          if (k.life > 6) sfx((Math.floor(k.life + j) % 3 === 0) ? 'ball' : 'tap',
                              clamp(0.35 + Math.abs(dot) / 11, 0.35, 0.85));
        }
      }

      // 左右壁反弹
      if (k.x < k.r) { k.x = k.r; k.vx = Math.abs(k.vx) * 0.55; }
      if (k.x > sw - k.r) { k.x = sw - k.r; k.vx = -Math.abs(k.vx) * 0.55; }

      // 推板碰撞 → 推向出口
      if (k.y + k.r >= pusherY && k.y - k.r < pusherY + 9) {
        k.y = pusherY - k.r;
        k.vy = -Math.abs(k.vy) * 0.28 - 0.4;
        k.vx += (pusherShift >= 0 ? 0.42 : -0.42) * (pushBoost > 0 ? 1.7 : 1);
        k.vx += (k.x < sw / 2 ? -0.16 : 0.16);
        sfx('feeder', 0.45);
      }

      // 进入出口
      if (k.y >= chuteY - 5 && (Math.abs(k.x - sw * 0.14) < sw * 0.095 || Math.abs(k.x - sw * 0.86) < sw * 0.095)) {
        chuteGlow = Math.max(chuteGlow, 0.65);
        sfx('insert', 0.62);
        sfx('rollOut', 0.42);
        trail.splice(i, 1);
        continue;
      }
      if (k.y > sh + 18 || k.life > 260) { trail.splice(i, 1); continue; }

      // 立体硬币绘制（侧面 + 顶面 + 高光）
      dctx.save();
      dctx.translate(k.x, k.y);
      dctx.rotate(k.rot * 0.22);
      var sx = Math.max(0.32, Math.abs(Math.cos(k.rot)));
      dctx.beginPath();
      dctx.ellipse(0, 2.2, k.r, k.r * 0.68 * sx, 0, 0, Math.PI * 2);
      dctx.fillStyle = c[0];
      dctx.fill();
      var cg = dctx.createRadialGradient(-k.r * 0.3, -k.r * 0.3, 0.5, 0, 0, k.r);
      cg.addColorStop(0, c[4]);
      cg.addColorStop(0.5, c[3]);
      cg.addColorStop(1, c[1]);
      dctx.beginPath();
      dctx.ellipse(0, 0, k.r, k.r * 0.68 * sx, 0, 0, Math.PI * 2);
      dctx.fillStyle = cg;
      dctx.fill();
      dctx.lineWidth = 1;
      dctx.strokeStyle = c[6] || c[0];
      dctx.stroke();
      dctx.restore();
    }
  }

  function frame(t) {
    if (!running) return;
    if (t - lastFrame >= 30) {
      lastFrame = t;
      chuteGlow *= 0.94;
      if (pushBoost > 0) pushBoost = Math.max(0, pushBoost - 32);
      if (splash > 0) splash = Math.max(0, splash - 0.025);
      for (var i = 0; i < coins.length; i++) {
        coins[i].dx *= 0.92; coins[i].dy *= 0.92;
      }
      drawTrayCoins(t);
      drawDrop(t);
    }
    requestAnimationFrame(frame);
  }

  function floatText(text, x, y) {
    var d = document.createElement('div');
    d.className = 'fx-float';
    d.textContent = text;
    d.style.left = x + 'px';
    d.style.top = y + 'px';
    document.body.appendChild(d);
    setTimeout(function () { d.remove(); }, 1300);
  }

  function jpHit(idx) {
    var el = document.querySelectorAll('.jp')[idx === 0 ? 1 : idx === 1 ? 0 : idx === 2 ? 2 : 3];
    if (!el) return;
    el.classList.remove('hit');
    void el.offsetWidth;
    el.classList.add('hit');
    setTimeout(function () { el.classList.remove('hit'); }, 2200);
  }

  function nudge() {
    cab.classList.remove('ap-nudge');
    void cab.offsetWidth;
    cab.classList.add('ap-nudge');
    setTimeout(function () { cab.classList.remove('ap-nudge'); }, 260);
  }

  var ro = null;
  if (window.ResizeObserver) {
    ro = new ResizeObserver(resize);
    ro.observe(screen); ro.observe(tray);
  } else window.addEventListener('resize', resize);

  /* 轻微机身视差与环境聚光，保持图1视角与按钮命中不变 */
  var tiltOn = !window.matchMedia || !window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (tiltOn) {
    cab.addEventListener('pointermove', function (e) {
      var r = cab.getBoundingClientRect();
      var nx = clamp((e.clientX - r.left) / r.width - 0.5, -0.5, 0.5);
      var ny = clamp((e.clientY - r.top) / r.height - 0.5, -0.5, 0.5);
      cab.style.setProperty('--tilt-x', (nx * 1.8).toFixed(2) + 'deg');
      cab.style.setProperty('--tilt-y', (-ny * 1.4).toFixed(2) + 'deg');
      cab.style.setProperty('--light-x', (50 + nx * 60).toFixed(1) + '%');
      cab.style.setProperty('--light-y', (28 + ny * 50).toFixed(1) + '%');
    });
    cab.addEventListener('pointerleave', function () {
      cab.style.setProperty('--tilt-x', '0deg');
      cab.style.setProperty('--tilt-y', '0deg');
      cab.style.setProperty('--light-x', '50%');
      cab.style.setProperty('--light-y', '28%');
    });
  }

  palette = coinPalette();
  resize();
  requestAnimationFrame(frame);

  return {
    resize: resize,
    insert: function (n) { spawnFromTop(Math.min(18, Math.max(2, (n || 1) * 2.5)), 12); },
    spin: function () {
      spawnFromTop(14, 18);
      pushBoost = 1600;
      nudge();
    },
    payout: function (total) {
      var lv = total >= 1000 ? 2 : 1;
      this.celebrate(lv);
      var r = screen.getBoundingClientRect();
      if (total > 0) floatText('+' + Math.floor(total).toLocaleString('zh-CN'), r.left + r.width * 0.5, r.top + r.height * 0.78);
    },
    celebrate: function (level) {
      var lv = level >= 2 ? 2 : 1;
      chuteGlow = lv === 2 ? 1.4 : 1;
      pushBoost = lv === 2 ? 2200 : 1400;
      splash = lv === 2 ? 1.4 : 1;
      spawnFromTop(lv === 2 ? 20 : 12, 30);
      [0.14, 0.86].forEach(function (fx) {
        for (var i = 0; i < (lv === 2 ? 18 : 10); i++) {
          sparks.push({
            x: sw * fx + rnd(-sw * 0.08, sw * 0.08), y: sh * 0.975,
            vx: rnd(-3.2, 3.2), vy: rnd(-6.4, -2.0),
            r: rnd(1.6, 3.8), life: 30
          });
        }
      });
      for (var i2 = 0; i2 < coins.length; i2++) {
        coins[i2].dx += rnd(-9, 9); coins[i2].dy += rnd(-6, 2);
      }
      sfx('shower', 0.75);
      sfx('cascade', 0.6);
    },
    jpHit: jpHit,
    cashout: function () {
      // 下机：托盘币量下沉、出口暗下
      chuteGlow = 0;
      splash = 0.5;
      for (var i = 0; i < coins.length; i++) coins[i].dy += rnd(2, 8);
    },
    setWiping: function (on) { wiping = !!on; cab.classList.toggle('wiping', wiping); },
    setSkin: function () { palette = coinPalette(); },
    stop: function () { running = false; if (ro) ro.disconnect(); }
  };
}
