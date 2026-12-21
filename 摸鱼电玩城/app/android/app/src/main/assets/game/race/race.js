/* 摸鱼赛马 — Canvas 赛马跑道动画引擎
 * 名次由场次种子决定：champion 第一，其余按种子洗牌，保证确定性。
 * 卡通马、骑师、看台、赛道均为本项目自绘（非搬运原版绘制代码）。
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
    var nextDpr = window.devicePixelRatio || 1;
    var rect = canvas.getBoundingClientRect();
    var nw = Math.max(300, rect.width), nh = Math.max(220, rect.height);
    var pxW = Math.round(nw * nextDpr), pxH = Math.round(nh * nextDpr);
    // 尺寸未变则跳过，避免重复清空画布
    if (canvas.width === pxW && canvas.height === pxH && dpr === nextDpr) return;
    dpr = nextDpr; W = nw; H = nh;
    canvas.width = pxW; canvas.height = pxH;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // 重设画布尺寸会清空内容，必须立即重绘（比赛进行中交给 loop 下一帧）
    if (!running) drawIdle();
  }
  function init(cv, horseDefs) {
    canvas = cv; ctx = cv.getContext("2d"); horses = horseDefs || [];
    resize(); window.addEventListener("resize", resize); drawIdle();
  }
  function setHorses(defs) { horses = defs || []; }
  function setSelected(id) { selHorse = id; if (!running && !finished) drawIdle(); }

  function easeOut(t) { return 1 - Math.pow(1 - t, 2.2); }
  function horseProgress(rank, t) {
    var base = 0.78 + (horses.length - rank) * 0.018;
    return Math.min(1, base * easeOut(Math.min(1, t * 1.04)));
  }

  // 骑师服配色（按马匹序号）
  var JOCKEY = ["#e5484d","#f0c419","#2f9e68","#3e9dd8","#8e4ec6",
                "#e93f8c","#f29ab2","#4b5563","#0d9488","#a8693f"];

  // 画一匹带骑师的卡通马（侧面奔跑），cx,cy 为身体中心，scale 缩放
  function drawHorse(c, h, cx, cy, scale, phase, selected) {
    var s = scale;
    c.save();
    c.translate(cx, cy);
    c.scale(s, s);
    var body = h.color, dark = h.dark || h.color, light = h.light || "#fff";
    var jersey = JOCKEY[h.id % JOCKEY.length];

    // 影子
    c.fillStyle = "rgba(0,0,0,.22)";
    c.beginPath(); c.ellipse(0, 22, 32, 6, 0, 0, Math.PI * 2); c.fill();

    var gallop = Math.sin(phase) * 6;
    // 远侧腿
    c.lineCap = "round";
    c.strokeStyle = dark; c.lineWidth = 6;
    c.beginPath(); c.moveTo(-14, 6); c.lineTo(-22 - gallop, 22); c.stroke();
    c.beginPath(); c.moveTo(14, 6); c.lineTo(22 + gallop * 0.6, 22); c.stroke();
    // 近侧腿
    c.strokeStyle = body; c.lineWidth = 6;
    c.beginPath(); c.moveTo(-8, 7); c.lineTo(-12 + gallop, 23); c.stroke();
    c.beginPath(); c.moveTo(9, 7); c.lineTo(14 - gallop, 23); c.stroke();
    // 蹄
    c.fillStyle = "#2a1a12";
    c.beginPath(); c.ellipse(-12 + gallop, 23, 4, 2.5, 0, 0, Math.PI*2); c.fill();
    c.beginPath(); c.ellipse(14 - gallop, 23, 4, 2.5, 0, 0, Math.PI*2); c.fill();

    // 身体
    c.fillStyle = body;
    c.beginPath(); c.ellipse(0, 0, 27, 16, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#3a2418"; c.lineWidth = 1.6; c.stroke();

    // 尾巴
    c.strokeStyle = dark; c.lineWidth = 6;
    c.beginPath(); c.moveTo(-26, -3); c.quadraticCurveTo(-40, 2 + gallop * 0.3, -36, 18); c.stroke();

    // 鬃毛
    c.fillStyle = dark;
    c.beginPath();
    c.moveTo(15, -11); c.quadraticCurveTo(26, -20, 32, -12);
    c.quadraticCurveTo(27, -9, 21, -7); c.quadraticCurveTo(27, -5, 29, 0);
    c.quadraticCurveTo(19, -5, 15, -3); c.closePath(); c.fill();

    // 马头
    c.fillStyle = body;
    c.beginPath(); c.ellipse(25, -12, 12, 9, -0.28, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#3a2418"; c.lineWidth = 1.3; c.stroke();
    // 口鼻
    c.fillStyle = light;
    c.beginPath(); c.ellipse(35, -8, 6, 5, 0, 0, Math.PI * 2); c.fill();
    // 耳朵
    c.fillStyle = dark;
    c.beginPath(); c.moveTo(21, -20); c.lineTo(23, -29); c.lineTo(27, -20); c.closePath(); c.fill();
    // 眼睛
    c.fillStyle = "#1a1008";
    c.beginPath(); c.arc(28, -14, 2, 0, Math.PI * 2); c.fill();

    // 缰绳
    c.strokeStyle = "#7a3b1e"; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(34, -11); c.quadraticCurveTo(12, -20, 2, -12); c.stroke();

    // 骑师
    // 腿（跨在马背上）
    c.strokeStyle = "#f5efe0"; c.lineWidth = 5;
    c.beginPath(); c.moveTo(2, -14); c.lineTo(-6, 4); c.stroke();
    c.beginPath(); c.moveTo(8, -14); c.lineTo(14, 4); c.stroke();
    // 身体（骑装）
    c.fillStyle = jersey;
    c.beginPath(); c.moveTo(-3, -18); c.lineTo(9, -18); c.lineTo(11, -32); c.lineTo(-1, -32); c.closePath(); c.fill();
    c.strokeStyle = "#2a1a12"; c.lineWidth = 1; c.stroke();
    // 手臂（前倾拉缰）
    c.strokeStyle = jersey; c.lineWidth = 4.5;
    c.beginPath(); c.moveTo(8, -29); c.lineTo(20, -18); c.stroke();
    // 头 + 头盔
    c.fillStyle = "#f2c9a0";
    c.beginPath(); c.arc(4, -37, 6, 0, Math.PI * 2); c.fill();
    c.fillStyle = jersey;
    c.beginPath(); c.arc(4, -39, 6.5, Math.PI, 0); c.fill();
    c.fillStyle = "#fff";
    c.beginPath(); c.arc(5, -37, 1.6, 0, Math.PI * 2); c.fill();

    // 号码牌（挂在马颈侧）
    c.fillStyle = "#fff"; c.strokeStyle = "#c9a24a"; c.lineWidth = 1.5;
    c.beginPath(); c.roundRect(-9, -7, 17, 15, 3); c.fill(); c.stroke();
    c.fillStyle = "#b03020"; c.font = "900 11px Arial"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(String(h.id + 1), -0.5, 1);

    if (selected) {
      c.strokeStyle = "#ffe14d"; c.lineWidth = 2.5;
      c.beginPath(); c.roundRect(-32, -50, 78, 78, 10); c.stroke();
    }
    c.restore();
  }

  // 马下方的号码牌 + 马名标签
  function drawTag(c, h, x, y, scale, selected) {
    var s = scale, label = (h.id + 1) + " " + h.name;
    c.save();
    c.font = "900 12px sans-serif";
    var tw = c.measureText(label).width + 34;
    var bx = x - tw / 2, by = y;
    c.fillStyle = selected ? "#fff3cf" : "#ffffffdd";
    c.strokeStyle = selected ? "#c0392b" : "#c9a24a";
    c.lineWidth = 1.5;
    c.beginPath(); c.roundRect(bx, by, tw, 21, 7); c.fill(); c.stroke();
    // 彩色角标
    c.fillStyle = h.color;
    c.beginPath(); c.roundRect(bx + 3, by + 3, 15, 15, 4); c.fill();
    c.fillStyle = "#fff"; c.font = "900 11px Arial"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(String(h.id + 1), bx + 10.5, by + 11);
    // 名字
    c.fillStyle = "#2a2010"; c.font = "900 12px sans-serif"; c.textAlign = "left"; c.textBaseline = "middle";
    c.fillText(h.name, bx + 22, by + 11);
    c.restore();
  }

  function drawIdle() { draw(0); }

  function draw(progress) {
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);

    // 天空
    var sky = ctx.createLinearGradient(0, 0, 0, H * 0.26);
    sky.addColorStop(0, "#a9e6ff"); sky.addColorStop(1, "#d8f3ff");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H * 0.26);
    // 白云
    ctx.fillStyle = "#ffffffcc";
    [[W*0.16,H*0.09,16],[W*0.22,H*0.07,11],[W*0.72,H*0.12,18],[W*0.79,H*0.1,12],[W*0.48,H*0.05,10]].forEach(function(b){
      ctx.beginPath(); ctx.arc(b[0],b[1],b[2],0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(b[0]+b[2]*0.8,b[1]+b[2]*0.3,b[2]*0.7,0,Math.PI*2); ctx.fill();
    });

    // 看台（浅绿）
    var standTop = H * 0.13, standH = H * 0.14;
    ctx.fillStyle = "#8fd0a4"; ctx.fillRect(0, standTop, W, standH);
    ctx.fillStyle = "#7cc393"; ctx.fillRect(0, standTop + standH - 4, W, 4);
    // 看台观众（小圆点）
    var cols = ["#e5484d","#ffc53d","#3e9dd8","#8e4ec6","#30a46c","#e93f8c"];
    for (var r = 0; r < 2; r++) {
      for (var p = 0; p < 24; p++) {
        ctx.fillStyle = cols[(p + r) % cols.length];
        ctx.beginPath(); ctx.arc(8 + p * (W - 16) / 24, standTop + 8 + r * 16, 4, 0, Math.PI*2); ctx.fill();
      }
    }
    // 彩旗
    var flags = ["#e5484d","#ffc53d","#30a46c","#3e9dd8","#e93f8c"];
    ctx.strokeStyle = "#ffffffaa"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, standTop - 6); ctx.lineTo(W, standTop - 6); ctx.stroke();
    for (var f = 0; f < 10; f++) {
      var fx = f * (W / 9);
      ctx.fillStyle = flags[f % flags.length];
      ctx.beginPath();
      ctx.moveTo(fx, standTop - 6); ctx.lineTo(fx + 14, standTop - 6); ctx.lineTo(fx + 7, standTop + 6); ctx.closePath();
      ctx.fill();
    }

    // 草地边缘 + 跑道
    var trackTop = H * 0.27;
    ctx.fillStyle = "#4fae72"; ctx.fillRect(0, trackTop - 3, W, H - trackTop + 3);
    var lanes = 2, perLane = 5;
    var laneH = (H - trackTop) / lanes;
    for (var L = 0; L < lanes; L++) {
      ctx.fillStyle = L % 2 ? "#d98f5a" : "#e09b66";
      ctx.fillRect(0, trackTop + L * laneH, W, laneH);
      // 跑道横纹
      ctx.fillStyle = "#ffffff10";
      for (var s = 0; s < 12; s++) ctx.fillRect(s * (W/12), trackTop + L*laneH, 2, laneH);
    }
    // 分道线
    ctx.strokeStyle = "#ffffffcc"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, trackTop + laneH); ctx.lineTo(W, trackTop + laneH); ctx.stroke();
    // 终点线（棋盘格）
    var fx2 = W - 16;
    for (var y = 0; y < H - trackTop; y += 8) {
      ctx.fillStyle = (Math.floor(y/8) % 2) ? "#fff" : "#2a2010";
      ctx.fillRect(fx2, trackTop + y, 8, 8);
    }

    var startX = 30, endX = W - 46, span = endX - startX;
    var horseScale = Math.min(1.05, laneH / 96);
    for (var i = 0; i < horses.length; i++) {
      var h = horses[i];
      var lane = Math.floor(i / perLane), col = i % perLane;
      var y = trackTop + lane * laneH + laneH * 0.48;
      var rank = rankOf[i] != null ? rankOf[i] : i;
      var p = (running || finished) ? horseProgress(rank, progress) : (0.04 + col * (0.92 / perLane));
      var x = startX + span * p;
      if (rank === 0 && (running || finished)) {
        ctx.fillStyle = "#ffef5a22";
        ctx.fillRect(0, trackTop + lane * laneH, W, laneH);
      }
      drawHorse(ctx, h, x, y, horseScale, progress * 12 + i, selHorse === i);
      drawTag(ctx, h, x, y + 30 * horseScale, horseScale, selHorse === i);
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
