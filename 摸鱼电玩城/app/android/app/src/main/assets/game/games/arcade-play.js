/* 电玩城玩法弹窗与动画：水果轮 / 叠叠乐 / 开心30S / 老板巡逻 / 全盘撒币 / 加班灯光秀 / 连投条
 * 依据在线原版规则实现，所有结算走本地已移植的新版权重抽盘算法，纯离线。 */

var SYMS = ['coffee', 'paper', 'phone', 'headphones', 'tea', 'gamepad', 'pillow', 'clock'];
var WHEEL_SYMS = ['🍒', '🧻', '📱', '🎧', '🧋', '🎮', '🛏️', '⏰'];
var STACK_MULTS = [1, 3, 6, 10, 20, 30];
var FRUIT_SLOTS = [
  'coffee', 'paper', 'phone', 'headphones', 'tea', 'gamepad', 'pillow', 'clock',
  'OUT', 'coffee', 'paper', 'phone', 'headphones', 'tea', 'gamepad', 'pillow', 'clock',
  'OUT', 'fish', 'fish'
];

function el(tag, cls, html) {
  var d = document.createElement(tag);
  if (cls) d.className = cls;
  if (html !== undefined) d.innerHTML = html;
  return d;
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function fmt(n) { return Math.floor(n || 0).toLocaleString('zh-CN'); }

export function initPlay(ctx) {
  var cab = document.getElementById('cab');
  var gridBox = document.getElementById('grid3x3');
  var spinBtn = document.getElementById('spin-btn');
  var fx = el('div', 'ap-fx');
  var autoBar = el('div', 'ap-auto-bar');
  autoBar.hidden = true;
  autoBar.innerHTML =
    '<div class="ap-auto-row"><span class="ap-auto-tag">自动投币</span><b id="ap-auto-left">剩余 0 枚</b>' +
    '<button type="button" id="ap-auto-fast" class="fast">加速</button>' +
    '<button type="button" id="ap-auto-stop">停投</button></div>' +
    '<div class="ap-auto-track"><i id="ap-auto-fill"></i></div>';
  var picker = el('div', 'ap-picker');
  picker.id = 'ap-picker';
  picker.hidden = true;
  picker.innerHTML = '<h4>选择连投数量</h4><div class="ap-picks">' +
    [10, 30, 60, 100, 200, 0].map(function (n) {
      return '<button type="button" data-n="' + n + '">' + (n ? n + ' 枚' : '无限连投') + '</button>';
    }).join('') + '</div><button type="button" class="ap-cancel">取消</button>';
  var mask = el('div', 'ap-mask');
  mask.hidden = true;
  var dialog = el('div', 'ap-dialog');
  mask.appendChild(dialog);
  document.body.appendChild(fx);
  document.body.appendChild(autoBar);
  document.body.appendChild(picker);
  document.body.appendChild(mask);

  var overtimeTimer = null;
  var openKind = null;
  var cleanup = null;
  var keyHandler = null;

  function onKey(ev) { if (keyHandler) keyHandler(ev); }
  function closeDialog() {
    if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
    if (keyHandler) { window.removeEventListener('keydown', onKey); keyHandler = null; }
    mask.hidden = true;
    dialog.innerHTML = '';
    openKind = null;
  }
  function waitClose(kinds) {
    return new Promise(function (resolve) {
      var iv = setInterval(function () {
        if (mask.hidden || kinds.indexOf(openKind) < 0) { clearInterval(iv); resolve(); }
      }, 120);
    });
  }
  function openDialog(kind, html) {
    closeDialog();
    openKind = kind;
    dialog.innerHTML = html;
    mask.hidden = false;
    return dialog;
  }
  mask.addEventListener('click', function (e) {
    if (e.target === mask && openKind === 'pause') closeDialog();
  });

  /* ---------- 撒币粒子 / 加班灯光秀 ---------- */
  function coinRain(count, dur) {
    var n = Math.min(70, Math.max(0, count || 0));
    var frag = document.createDocumentFragment();
    for (var i = 0; i < n; i++) {
      var p = el('i');
      p.style.left = (Math.random() * 100).toFixed(1) + '%';
      p.style.setProperty('--dx', ((Math.random() - .5) * 160).toFixed(0) + 'px');
      p.style.setProperty('--rot', (360 + Math.random() * 1080).toFixed(0) + 'deg');
      p.style.setProperty('--dur', ((dur || 1.6) * (.7 + Math.random() * .6)).toFixed(2) + 's');
      p.style.setProperty('--delay', (Math.random() * .55).toFixed(2) + 's');
      frag.appendChild(p);
    }
    var items = Array.from(frag.children);
    fx.appendChild(frag);
    setTimeout(function () { items.forEach(function (x) { x.remove(); }); }, (dur || 1.6) * 1500 + 600);
  }
  function burst(count) {
    var n = Math.min(36, count || 0), frag = document.createDocumentFragment();
    for (var i = 0; i < n; i++) {
      var b = el('i', 'ap-burst');
      var a = Math.random() * Math.PI * 2, r = 60 + Math.random() * 190;
      b.style.setProperty('--bx', (Math.cos(a) * r).toFixed(0) + 'px');
      b.style.setProperty('--by', (Math.sin(a) * r - 40).toFixed(0) + 'px');
      b.style.setProperty('--delay', (Math.random() * .16).toFixed(2) + 's');
      frag.appendChild(b);
    }
    var items = Array.from(frag.children);
    fx.appendChild(frag);
    setTimeout(function () { items.forEach(function (x) { x.remove(); }); }, 1300);
  }
  function overtime(ms, level) {
    cab.classList.add('ap-overtime');
    if (level >= 2) {
      cab.classList.add('ap-ritual');
      setTimeout(function () { cab.classList.remove('ap-ritual'); }, ms || 10000);
      ctx.sound.play('fullBoard');
      setTimeout(function () { ctx.sound.play('shower'); }, 220);
      setTimeout(function () { coinRain(32, 1.7); burst(24); }, 360);
      setTimeout(function () { coinRain(28, 1.5); }, 900);
      if (ctx.celebrate) ctx.celebrate(2);
    } else if (ctx.celebrate) ctx.celebrate(1);
    ctx.sound.play('confetti');
    clearTimeout(overtimeTimer);
    overtimeTimer = setTimeout(function () { cab.classList.remove('ap-overtime'); }, ms || 10000);
  }

  /* ---------- 九宫格连续减速滚筒 + 双杆摆动 ---------- */
  function spinReels(grid, wins) {
    return new Promise(function (resolve) {
      if (!gridBox || !grid || grid.length !== 9) { resolve(); return; }
      var cells = gridBox.querySelectorAll('.cell');
      cab.classList.remove('ap-overtime');
      cab.classList.add('ap-overtime'); // SPIN 时灯光全亮
      spinBtn.classList.add('spinning');
      var armL = document.querySelector('.arm-l'), armR = document.querySelector('.arm-r');
      if (armL) { armL.classList.remove('swing-l'); void armL.offsetWidth; armL.classList.add('swing-l'); }
      if (armR) { armR.classList.remove('swing-r'); armR.classList.add('swing-r'); }

      var N = 14, done = 0;
      function symSrc(nm) { return './sym-' + (nm === 'happy30' ? 'fish' : nm) + '.webp'; }
      for (var c = 0; c < 3; c++) (function (col) {
        var dur = 420 + col * 200;
        var strips = [];
        for (var r = 0; r < 3; r++) {
          var cell = cells[r * 3 + col];
          var h = cell.clientHeight || 64;
          var strip = el('div', 'reel-strip');
          var seq = [];
          for (var k = 0; k < N - 1; k++) seq.push(SYMS[Math.floor(Math.random() * SYMS.length)]);
          seq.push(grid[r * 3 + col]);
          strip.innerHTML = seq.map(function (nm) {
            return '<div class="reel-item"><img src="' + symSrc(nm) + '" alt=""></div>';
          }).join('');
          Array.prototype.forEach.call(strip.children, function (it) { it.style.height = h + 'px'; });
          cell.classList.add('reel-spinning');
          cell.appendChild(strip);
          strips.push({ cell: cell, strip: strip, h: h, idx: r * 3 + col });
        }
        var t0 = performance.now();
        function step(now) {
          var p = Math.min(1, (now - t0) / dur);
          var e = 1 - Math.pow(1 - p, 4); // 连续滚动、逐渐减速
          var y = -e * (N - 1) * strips[0].h;
          strips.forEach(function (s) { s.strip.style.transform = 'translateY(' + y.toFixed(1) + 'px)'; });
          if (p < 1) { requestAnimationFrame(step); return; }
          strips.forEach(function (s) {
            var img = s.cell.querySelector('img');
            if (img) img.src = symSrc(grid[s.idx]);
            s.strip.remove();
            s.cell.classList.remove('reel-spinning');
            s.cell.classList.remove('reel-stop');
            void s.cell.offsetWidth;
            s.cell.classList.add('reel-stop');
          });
          ctx.sound.play('tap');
          if (++done === 3) finish();
        }
        requestAnimationFrame(step);
      })(c);
      function finish() {
        cab.classList.remove('ap-overtime');
        spinBtn.classList.remove('spinning');
        gridBox.classList.remove('reel-row-0', 'reel-row-1', 'reel-row-2');
        (wins || []).forEach(function (i) {
          var cell = cells[i];
          if (!cell) return;
          cell.classList.add('win');
          cell.classList.remove('flash');
          void cell.offsetWidth;
          cell.classList.add('flash');
        });
        resolve();
      }
    });
  }

  /* ---------- 横幅式结算 ---------- */
  function banner(title, sub, coins, rain) {
    openDialog('banner',
      '<div class="ap-banner"><h3>' + title + '</h3>' +
      (sub ? '<p>' + sub + '</p>' : '') +
      (coins ? '<div class="ap-score">' + fmt(coins) + '<small>枚</small></div>' : '') +
      '</div><div class="ap-body"><button type="button" class="ap-cta" id="ap-banner-ok">收下</button></div>');
    coinRain(rain || 24, 1.5);
    burst(Math.min(26, Math.floor((rain || 24) / 2)));
    ctx.sound.play('confetti');
    if ((rain || 0) >= 60) {
      ctx.sound.play('shower');
      setTimeout(function () { coinRain(26, 1.6); }, 420);
      setTimeout(function () { coinRain(22, 1.4); }, 880);
      burst(20);
    } else if ((rain || 0) >= 40) ctx.sound.play('bigWin');
    return new Promise(function (resolve) {
      function done() { closeDialog(); resolve(); }
      document.getElementById('ap-banner-ok').onclick = done;
      var timer = setTimeout(done, 2400);
      cleanup = function () { clearTimeout(timer); };
    });
  }

  /* ---------- 水果轮（20 格转盘 / OUT 保留累计分 / 1 分 = 1 枚金币） ---------- */
  function fruitWheel(scores) {
    var round = 0, total = 0, angle = 0, over = false;
    var slots = FRUIT_SLOTS.slice();
    function render() {
      openDialog('fruit',
        '<div class="ap-head"><h3>水果轮</h3>' + (round ? '<span class="ap-round">第 ' + round + ' 轮</span>' : '') + '</div>' +
        '<p class="ap-note">前三轮不会遇到 OUT。转到 OUT 时保留累计分，每分发一枚金币。</p>' +
        '<div class="ap-body"><div class="ap-wheel-wrap"><div class="ap-wheel-pointer"></div>' +
        '<div class="ap-wheel" id="ap-wheel"></div><div class="ap-wheel-hub" id="ap-wheel-hub">' + fmt(total) + '</div></div>' +
        '<div style="margin-top:10px"><span class="ap-score">' + fmt(total) + '<small>分</small></span></div>' +
        '<button type="button" class="ap-cta" id="ap-fruit-go">' +
        (over ? '落币 ' + fmt(total) + ' 枚' : (round ? '免费转一轮' : '点击免费转')) + '</button></div>');
      var w = document.getElementById('ap-wheel');
      w.innerHTML = slots.map(function (s, i) {
        var icon = s === 'OUT' ? 'OUT' : WHEEL_SYMS[SYMS.indexOf(s)] || '★';
        return '<div class="ap-sector' + (s === 'OUT' ? ' out' : '') + '" style="transform:rotate(' + (i * 18) + 'deg)">' +
          '<span style="--a:' + (i * 18) + 'deg">' + icon + '</span></div>';
      }).join('');
      w.style.transition = 'none';
      w.style.transform = 'rotate(' + angle + 'deg)';
      void w.offsetWidth;
      w.style.transition = 'transform 3.1s cubic-bezier(.12,.82,.16,1)';
      document.getElementById('ap-fruit-go').onclick = spinOnce;
    }
    function spinOnce() {
      if (over) { closeDialog(); ctx.addCoins(total); if (ctx.onPlay) ctx.onPlay('fruit', total); ctx.sound.play('coins'); coinRain(Math.min(45, total)); return; }
      var btn = document.getElementById('ap-fruit-go');
      if (!btn || btn.disabled) return;
      btn.disabled = true;
      btn.textContent = '转动中…';
      round++;
      // 官方 fruit 接口返回 steps（20~39），指针落 steps % 20；前三轮规避 OUT
      var steps = 20 + Math.floor(Math.random() * 20);
      var idx = steps % 20;
      var isOut = slots[idx] === 'OUT';
      if (round <= 3 && isOut) { idx = (idx + 3) % 20; isOut = false; }
      else if (round > 3 && !isOut && Math.random() < Math.min(.42, .08 + round * .04 + total / 2600)) { isOut = true; }
      angle += 360 * 5 - idx * 18;
      document.getElementById('ap-wheel').style.transform = 'rotate(' + angle + 'deg)';
      ctx.sound.play('push');
      setTimeout(function () {
        if (isOut) {
          over = true;
          ctx.sound.play('stamp');
          btn.disabled = false;
          btn.textContent = '落币 ' + fmt(total) + ' 枚';
          document.getElementById('ap-wheel-hub').textContent = 'OUT';
        } else {
          var si = SYMS.indexOf(slots[idx]);
          var gain = Math.round((scores && scores[si]) || 60);
          total += gain;
          ctx.sound.play('coins');
          burst(6);
          btn.disabled = false;
          btn.textContent = '免费转一轮';
          document.getElementById('ap-wheel-hub').textContent = fmt(total);
          document.querySelector('.ap-dialog .ap-score').innerHTML = fmt(total) + '<small>分</small>';
        }
      }, 3150);
    }
    render();
    keyHandler = function (e) {
      if (e.code === 'Space' && !mask.hidden && openKind === 'fruit') { e.preventDefault(); spinOnce(); }
    };
    window.addEventListener('keydown', onKey);
    return waitClose(['fruit']);
  }

  /* ---------- 叠叠乐（6 枚免费投 / 同列倍率 1,3,6,10,20,30） ---------- */
  function stackGame() {
    var remaining = 6, counts = [0, 0, 0, 0, 0, 0], total = 0, done = false;
    function render(initial) {
      openDialog('stack',
        '<div class="ap-head"><h3>叠叠乐</h3><span class="ap-round">免费投 6 枚</span></div>' +
        '<p class="ap-note">按免费投或空格键投币，每列叠加 1～6 枚，只算最终倍率，6 枚落齐后合计。</p>' +
        '<div class="ap-body"><div class="ap-stack-left">剩余 <b id="ap-stack-left">' + remaining + '</b> 枚</div>' +
        '<div class="ap-stack-cols" id="ap-stack-cols">' + counts.map(function (n, i) {
          return '<div class="ap-stack-col" data-col="' + i + '">' +
            Array.from({ length: n }, function () { return '<i class="ap-stack-coin"></i>'; }).join('') +
            '<span class="ap-mult">×' + STACK_MULTS[Math.max(0, n - 1)] + '</span></div>';
        }).join('') + '</div>' +
        '<span class="ap-score" id="ap-stack-total">' + fmt(total) + '<small>枚</small></span>' +
        '<button type="button" class="ap-cta" id="ap-stack-go"' + (done ? ' disabled' : '') + '>' +
        (done ? '已结算' : '免费投一枚') + '</button></div>');
      document.getElementById('ap-stack-go').onclick = dropOne;
    }
    function dropOne() {
      if (done || remaining <= 0) return;
      remaining--;
      var col = Math.floor(Math.random() * 6);
      counts[col]++;
      ctx.sound.play('insert');
      var cols = document.querySelectorAll('#ap-stack-cols .ap-stack-col');
      var c = cols[col];
      c.insertBefore(el('i', 'ap-stack-coin'), c.querySelector('.ap-mult'));
      c.querySelector('.ap-mult').textContent = '×' + STACK_MULTS[counts[col] - 1];
      c.classList.add('hit');
      setTimeout(function () { c.classList.remove('hit'); }, 420);
      document.getElementById('ap-stack-left').textContent = remaining;
      document.getElementById('ap-stack-go').textContent = remaining ? '免费投一枚' : '落齐计分…';
      if (remaining === 0) {
        done = true;
        setTimeout(function () {
          total = counts.reduce(function (a, n) { return a + (n ? STACK_MULTS[n - 1] : 0); }, 0);
          var t = document.getElementById('ap-stack-total');
          if (t) t.innerHTML = fmt(total) + '<small>枚</small>';
          var b = document.getElementById('ap-stack-go');
          if (b) { b.disabled = false; b.textContent = '收下 ' + fmt(total) + ' 枚'; b.onclick = function () { closeDialog(); ctx.addCoins(total); if (ctx.onPlay) ctx.onPlay('stack', total); ctx.sound.play('coins'); coinRain(Math.min(45, total)); }; }
          ctx.sound.play('confetti');
        }, 500);
      }
    }
    render();
    keyHandler = function (e) {
      if (e.code === 'Space' && !mask.hidden && openKind === 'stack') { e.preventDefault(); dropOne(); }
    };
    window.addEventListener('keydown', onKey);
    return waitClose(['stack']);
  }

  /* ---------- 开心30S（30 秒免费投 / 每次穿盾 +50 / 到时统一结算） ---------- */
  function happy30() {
    var end = Date.now() + 30000, hits = 0, holding = null, finished = false;
    function render() {
      openDialog('happy',
        '<div class="ap-head"><h3>开心30S</h3></div>' +
        '<p class="ap-note">按住「免费投」或空格键连投，每次穿过 SPIN 累计 50 枚金币，到时统一结算。</p>' +
        '<div class="ap-body"><div class="ap-happy-timer" id="ap-happy-timer"><div class="ap-happy-inner">' +
        '<b id="ap-happy-sec">30</b><span>秒</span></div></div>' +
        '<div class="ap-happy-hits">穿盾 <b id="ap-happy-hits">0</b> 次 · 应发 <b id="ap-happy-coins">0</b> 枚</div>' +
        '<button type="button" class="ap-cta" id="ap-happy-go">免费投</button></div>');
      document.getElementById('ap-happy-go').onclick = function () { hit(); };
      var go = document.getElementById('ap-happy-go');
      go.addEventListener('pointerdown', function () { holding = setInterval(hit, 140); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
        go.addEventListener(ev, function () { clearInterval(holding); holding = null; });
      });
    }
    function hit() {
      if (finished || Date.now() >= end) return;
      hits++;
      ctx.sound.play('insert');
      var h = document.getElementById('ap-happy-hits'), c = document.getElementById('ap-happy-coins');
      if (h) h.textContent = hits;
      if (c) c.textContent = hits * 50;
      burst(2);
    }
    function tick() {
      if (finished) return;
      var left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      var ring = document.getElementById('ap-happy-timer'), sec = document.getElementById('ap-happy-sec');
      if (sec) sec.textContent = left;
      if (ring) ring.style.setProperty('--p', (left / 30 * 100).toFixed(1) + '%');
      if (left === 0) {
        finished = true;
        clearInterval(holding);
        var coins = hits * 50;
        if (ctx.onPlay) ctx.onPlay('happy', hits);
        ctx.sound.play('confetti');
        coinRain(Math.min(60, Math.ceil(coins / 4)), 1.8);
        openDialog('happyResult',
          '<div class="ap-banner"><h3>开心30S 结算</h3><p>穿盾 ' + hits + ' 次，应发 ' + fmt(coins) + ' 枚金币</p>' +
          '<div class="ap-score">' + fmt(coins) + '<small>枚</small></div></div>' +
          '<div class="ap-body"><button type="button" class="ap-cta" id="ap-happy-ok">收下</button></div>');
        document.getElementById('ap-happy-ok').onclick = function () {
          closeDialog(); ctx.addCoins(coins);
        };
      }
    }
    render();
    keyHandler = function (e) {
      if (e.code === 'Space' && !mask.hidden && openKind === 'happy') { e.preventDefault(); hit(); }
      else if (e.code === 'Space' && !mask.hidden && openKind === 'happyResult') { e.preventDefault(); document.getElementById('ap-happy-ok').click(); }
    };
    window.addEventListener('keydown', onKey);
    var iv = setInterval(tick, 100);
    cleanup = function () { clearInterval(iv); clearInterval(holding); };
    return waitClose(['happy', 'happyResult']);
  }

  /* ---------- 老板查岗（巡逻拿走台面币 / 0.5% 清台 / 余额清零撒 100 枚救助金） ---------- */
  function bossPatrol() {
    var bal = ctx.getBalance();
    var rescue = bal <= 0;
    var sweep = !rescue && Math.random() < .005;
    var percent = Math.min(12, 2 + Math.floor(Math.max(0, ctx.getSpent() || 0) / 1000));
    var take = rescue ? 0 : (sweep ? bal : Math.min(60, Math.ceil(bal * percent / 100)));
    var msg = rescue ? '这个月干得不错，给你点奖金！' : '又在摸鱼？扣工资！';
    var detail = rescue ? '撒出 100 枚 · 推下到账' : (take === 0 ? '扑了个空！' : (sweep ? '清台 ' : '拿走台面 ') + take + ' 枚');
    return new Promise(function (resolve) {
      openDialog('boss',
        '<div class="ap-head"><h3>老板巡逻</h3></div>' +
        '<div class="ap-boss-stage"><div class="ap-boss-bubble">' + msg + '</div>' +
        '<div class="ap-boss-sprite" role="img" aria-label="巡逻的老板"></div>' +
        '<div class="ap-boss-take" id="ap-boss-take" hidden></div></div>' +
        '<div class="ap-body"><button type="button" class="ap-cta" id="ap-boss-ok" disabled>结算中…</button></div>');
      ctx.sound.play('cargoOffice');
      setTimeout(function () {
        var t = document.getElementById('ap-boss-take');
        if (t) { t.hidden = false; t.textContent = detail; }
        var ok = document.getElementById('ap-boss-ok');
        if (ok) { ok.disabled = false; ok.textContent = '知道了'; ok.onclick = function () {
          if (ctx.onPlay) ctx.onPlay('boss', take);
          if (rescue) { ctx.addCoins(100); coinRain(24); ctx.sound.play('coins'); }
          else if (take > 0) { ctx.takeCoins(take); ctx.sound.play('stamp'); }
          closeDialog(); resolve();
        }; }
      }, 1500);
    });
  }

  /* ---------- 结算队列：直给奖 + 四类玩法弹窗 ---------- */
  async function showPayout(info) {
    var pay = info.pay || {}, total = info.total || 0, jpWin = info.jpWin || 0;
    var bonus = info.bonus || pay.bonus || null;
    if (pay.fullBoard || pay.gp) {
      overtime(10000, 2);
      await banner(pay.gp ? '一推到底 · 黄金鱼全盘' : '一推到底', '领走当前公共奖池', total, 65);
      return;
    }
    var jpIdx = (pay.jackpotIndices || [])[0];
    if (jpIdx === 3 || (jpIdx !== undefined && jpWin >= 2000)) {
      await banner(jpIdx === 3 ? 'ALL 全盘奖' : 'JP 大奖', '黄金鱼横排三连', total, 46);
      overtime(10000, 2);
      return;
    }
    if (jpIdx !== undefined) {
      var jpName = ['JP2', 'JP1', 'JP3', 'ALL'][jpIdx] || 'JP';
      await banner(jpName, '黄金鱼横排三连', total, 30);
      return;
    }
    if (pay.happy30) { await happy30(); return; }
    if (bonus === 'fruit') { await fruitWheel(ctx.scores); return; }
    if (bonus === 'stack') { await stackGame(); return; }
    if (pay.boss) { await bossPatrol(); return; }
    if (total >= 300) {
      await banner((pay.winningLines && pay.winningLines.length > 1) ? '多线连中' : '连线成功', null, total, Math.min(40, Math.ceil(total / 20)));
      return;
    }
    if (total > 0) coinRain(Math.min(18, Math.ceil(total / 6)), 1.1);
  }

  /* ---------- 连投条与数量选择 ---------- */
  function showPicker(onPick) {
    picker.hidden = false;
    picker.querySelectorAll('.ap-picks button').forEach(function (b) {
      b.onclick = function () { picker.hidden = true; onPick(Number(b.dataset.n)); };
    });
    picker.querySelector('.ap-cancel').onclick = function () { picker.hidden = true; onPick(-1); };
  }
  function hidePicker() { picker.hidden = true; }
  function setAutoBar(state) {
    if (!state || !state.active) { autoBar.hidden = true; return; }
    autoBar.hidden = false;
    var tag = autoBar.querySelector('.ap-auto-tag');
    var left = document.getElementById('ap-auto-left');
    var fill = document.getElementById('ap-auto-fill');
    tag.classList.toggle('paused', !!state.paused);
    tag.textContent = state.paused ? '派奖暂停' : '自动投币';
    left.textContent = state.count === Infinity ? '无限连投' : ('剩余 ' + state.count + ' 枚');
    fill.style.width = state.count === Infinity ? '100%' : (Math.max(0, Math.min(100, state.count / (state.total || state.count || 1) * 100)) + '%');
    var fast = document.getElementById('ap-auto-fast');
    fast.classList.toggle('on', !!state.fast);
    fast.textContent = state.fast ? '原速' : '加速';
    document.getElementById('ap-auto-stop').onclick = function () { if (state.onStop) state.onStop(); };
    fast.onclick = function () { if (state.onFast) state.onFast(); };
  }

  /* ---------- 中奖暂停选择 ---------- */
  function showPauseChoice(title) {
    openDialog('pause',
      '<div class="ap-banner"><h3>' + title + ' · 连投暂停</h3><p>请选择继续自动投币，或由玩家接手</p></div>' +
      '<div class="ap-body"><div class="ap-actions">' +
      '<button type="button" class="ap-cta" id="ap-pause-continue">继续连投</button>' +
      '<button type="button" class="ap-cta alt" id="ap-pause-takeover">玩家接手</button></div></div>');
    ctx.sound.play('bell');
    return new Promise(function (resolve) {
      document.getElementById('ap-pause-continue').onclick = function () { closeDialog(); resolve('continue'); };
      document.getElementById('ap-pause-takeover').onclick = function () { closeDialog(); resolve('takeover'); };
    });
  }

  return {
    spinReels: spinReels, showPayout: showPayout, banner: banner,
    coinRain: coinRain, burst: burst, overtime: overtime,
    showPicker: showPicker, hidePicker: hidePicker, setAutoBar: setAutoBar,
    showPauseChoice: showPauseChoice, closeDialog: closeDialog,
    get isDialogOpen() { return !mask.hidden; }
  };
}
