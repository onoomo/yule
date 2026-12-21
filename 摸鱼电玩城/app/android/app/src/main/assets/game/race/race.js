/* 摸鱼赛马 — Canvas 赛马跑道动画引擎
 * 名次由场次种子决定：champion 第一，其余按种子洗牌，保证确定性。
 * 卡通马、赛道、看台均为本项目自绘（非搬运原版绘制代码）。
 */
(function () {
  "use strict";

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function buildOrder(seq, champion, n) {
    var rng = mulberry32((seq | 0) ^ 0x2b1c9e4f);
    var rest = [];
    for (var i = 0; i < n; i++) if (i !== champion) rest.push(i);
    for (var j = rest.length - 1; j > 0; j--) {
      var k = Math.floor(rng() * (j + 1));
      var tmp = rest[j]; rest[j] = rest[k]; rest[k] = tmp;
    }
    return [champion].concat(rest);
  }

  var canvas, ctx, W = 0, H = 0, dpr = 1;
  var horses = [], order = [], rankOf = {};
  var running = false, startAt = 0, duration = 12000, raf = 0;
  var onFinish = null, finished = false, lastResult = null;
  var selHorse = -1;

  function resize() {
    if (!canvas) return;
    dpr = window.devicePixelRatio || 1;
    var rect = canvas.getBoundingClientRect();
    W = Math.max(300, rect.width); H = Math.max(220, rect.height);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function init(cv, horseDefs) {
    canvas = cv; ctx = cv.getContext("2d"); horses = horseDefs || [];
    resize(); window.addEventListener("resize", resize); drawIdle();
  }
  function setHorses(defs) { horses = defs || []; }
  function setSelected(id) { selHorse = id; if (!running && !finished) drawIdle(); }

  function easeOut(t) { return 1 - Math.pow(1 - t, 2.2); }
  function horseProgress(rank, t) {
    var base = 0.80 + (horses.length - rank) * 0.017;
    return Math.min(1, base * easeOut(Math.min(1, t * 1.04)));
  }

  // 画一匹卡通马（侧面奔跑），cx,cy 为身体中心，scale 缩放
  function drawHorse(c, h, cx, cy, scale, phase, selected) {
    var s = scale;
    c.save();
    c.translate(cx, cy);
    c.scale(s, s);
    var body = h.color, dark = h.dark || h.color, light = h.light || "#fff";

    // 影子
    c.fillStyle = "rgba(0,0,0,.28)";
    c.beginPath(); c.ellipse(0, 20, 30, 6, 0, 0, Math.PI * 2); c.fill();

    var gallop = Math.sin(phase) * 5;
    // 后腿 / 前腿
    c.lineCap = "round";
    c.strokeStyle = dark; c.lineWidth = 6;
    c.beginPath(); c.moveTo(-14, 6); c.lineTo(-20 - gallop, 20); c.stroke();
    c.beginPath(); c.moveTo(14, 6); c.lineTo(20 + gallop, 20); c.stroke();
    c.strokeStyle = body; c.lineWidth = 5;
    c.beginPath(); c.moveTo(-8, 7); c.lineTo(-10 + gallop, 21); c.stroke();
    c.beginPath(); c.moveTo(8, 7); c.lineTo(12 - gallop, 21); c.stroke();

    // 身体
    c.fillStyle = body;
    c.beginPath(); c.ellipse(0, 0, 26, 15, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#2a1a12"; c.lineWidth = 1.5; c.stroke();

    // 鬃毛
    c.fillStyle = dark;
    c.beginPath();
    c.moveTo(14, -10); c.quadraticCurveTo(24, -18, 30, -12);
    c.quadraticCurveTo(26, -8, 20, -6); c.quadraticCurveTo(26, -4, 28, 0);
    c.quadraticCurveTo(18, -4, 14, -2); c.closePath(); c.fill();

    // 尾巴
    c.strokeStyle = dark; c.lineWidth = 5;
    c.beginPath(); c.moveTo(-25, -2); c.quadraticCurveTo(-36, 2 + gallop * 0.4, -34, 16); c.stroke();

    // 头
    c.fillStyle = body;
    c.beginPath(); c.ellipse(24, -10, 11, 9, -0.3, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#2a1a12"; c.lineWidth = 1.2; c.stroke();
    // 口鼻
    c.fillStyle = light;
    c.beginPath(); c.ellipse(33, -6, 6, 5, 0, 0, Math.PI * 2); c.fill();
    // 耳朵
    c.fillStyle = dark;
    c.beginPath(); c.moveTo(20, -18); c.lineTo(22, -26); c.lineTo(26, -18); c.closePath(); c.fill();
    // 眼睛
    c.fillStyle = "#1a1008";
    c.beginPath(); c.arc(27, -12, 1.9, 0, Math.PI * 2); c.fill();

    // 号码牌
    c.fillStyle = "#fff"; c.strokeStyle = "#c9a24a"; c.lineWidth = 1.5;
    c.beginPath(); c.roundRect(-8, -6, 16, 14, 3); c.fill(); c.stroke();
    c.fillStyle = "#b03020"; c.font = "900 11px Arial"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(String(h.id + 1), 0, 1);

    if (selected) {
      c.strokeStyle = "#ffe08a"; c.lineWidth = 2;
      c.beginPath(); c.roundRect(-30, -24, 60, 48, 8); c.stroke();
    }
    c.restore();
  }

  function drawIdle() {
    // 待机时也画出十匹马（起跑位），贴近原版赛场观感
    draw(0);
  }

  function draw(progress) {
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    // 天空/看台/赛道背景
    var sky = ctx.createLinearGradient(0, 0, 0, H * 0.3);
    sky.addColorStop(0, "#bfe6ff"); sky.addColorStop(1, "#8fd0f0");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H * 0.3);
    // 看台彩旗
    var colors = ["#e5484d", "#ffc53d", "#30a46c", "#3e9dd8", "#e93f8c"];
    for (var f = 0; f < 16; f++) {
      ctx.fillStyle = colors[f % colors.length];
      ctx.fillRect(f * (W / 16), H * 0.06, 6, 10);
    }
    // 看台
    ctx.fillStyle = "#cfe3d0"; ctx.fillRect(0, H * 0.16, W, H * 0.16);
    ctx.fillStyle = "#7ec8a0"; ctx.fillRect(0, H * 0.3, W, H * 0.7);
    // 两行赛道
    var lanes = 2, perLane = 5;
    var laneTop = H * 0.34, laneH = (H * 0.64) / lanes;
    for (var L = 0; L < lanes; L++) {
      ctx.fillStyle = L % 2 ? "#57a878" : "#5fb182";
      ctx.fillRect(0, laneTop + L * laneH, W, laneH);
      ctx.strokeStyle = "#ffffff55"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, laneTop + L * laneH); ctx.lineTo(W, laneTop + L * laneH); ctx.stroke();
    }
    // 终点线
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.setLineDash([8, 7]);
    ctx.beginPath(); ctx.moveTo(W - 18, laneTop); ctx.lineTo(W - 18, H); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#ffd45e"; ctx.font = "900 11px Arial"; ctx.textAlign = "center";
    ctx.fillText("FINISH", W - 18, laneTop - 4);

    var startX = 34, endX = W - 40, span = endX - startX;
    for (var i = 0; i < horses.length; i++) {
      var h = horses[i];
      var lane = Math.floor(i / perLane), col = i % perLane;
      var y = laneTop + lane * laneH + laneH * 0.52;
      var rank = rankOf[i] != null ? rankOf[i] : i;
      // 待机时按列均匀排开（每行5匹），比赛时按名次推进
      var p = (running || finished) ? horseProgress(rank, progress) : (0.06 + col * (0.9 / perLane));
      var x = startX + span * p;
      if (rank === 0 && (running || finished)) {
        ctx.fillStyle = "#ffef5a33";
        ctx.fillRect(0, laneTop + lane * laneH + 2, W, laneH - 4);
      }
      drawHorse(ctx, h, x, y, Math.min(1, laneH / 92), progress * 12 + i, selHorse === i);
    }
  }

  function loop(ts) {
    if (!running) return;
    var elapsed = ts - startAt;
    var progress = Math.min(1, elapsed / duration);
    draw(progress);
    if (progress >= 1) {
      running = false; finished = true;
      var result = { seq: lastResult.seq, champion: lastResult.champion, order: order.slice() };
      if (typeof onFinish === "function") onFinish(result);
      return;
    }
    raf = requestAnimationFrame(loop);
  }

  function startRace(seq, champion, durMs, done) {
    cancelAnimationFrame(raf);
    order = buildOrder(seq, champion, horses.length);
    rankOf = {};
    for (var r = 0; r < order.length; r++) rankOf[order[r]] = r;
    lastResult = { seq: seq, champion: champion };
    onFinish = done || null;
    duration = durMs || 12000;
    running = true; finished = false;
    startAt = performance.now();
    raf = requestAnimationFrame(loop);
  }
  function stop() { cancelAnimationFrame(raf); running = false; }

  window.RaceGame = {
    init: init, setHorses: setHorses, startRace: startRace,
    stop: stop, drawIdle: drawIdle, buildOrder: buildOrder, setSelected: setSelected
  };
})();
