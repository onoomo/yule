/* local-tickets.js — 摸鱼彩票 / 摸鱼刮刮乐 离线后端
 * 复刻原版 ticket-counter 的 state / buy / scratch / reveal / claim 协议与算奖算法，
 * 全部状态持久化到 localStorage，纯离线可玩。 */
(function () {
  "use strict";
  var KEY = "moyu_tickets_v1";
  var ME = 864e5; // 一天
  var CYCLE = 120000; // 离线体验开奖周期：2 分钟一期（原版每日 21:00）
  var LS = window.localStorage;
  var WKEY = "moyu_wallet_state_v1", CKEY = "moyu_local_cloud_v1";
  function jget(fb) { try { var v = LS.getItem(KEY); return v ? JSON.parse(v) : fb; } catch (e) { return fb; } }
  function jset(o) { try { LS.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function jparse(s) { try { return s ? JSON.parse(s) : null; } catch (e) { return null; } }
  /* ---------- 与大厅共享同一份摸鱼币钱包 ----------
   * 大厅权威余额：moyu_wallet_state_v1.solo.balance（wallet/read -> walletItems），
   * 顶栏与 SDK 云存档：moyu_local_cloud_v1.moyu_solo_v1.balance。
   * 每次操作前从大厅读取最新余额，扣款/派奖后立即写回上述全部位置，
   * 保证彩票、刮刮乐、推币机、矿场及大厅顶栏始终显示同一个数。 */
  function walletBal() {
    var w = jparse(LS.getItem(WKEY));
    if (w && typeof w === "object") {
      var s = jparse(typeof w.solo === "string" ? w.solo : null);
      if (s && typeof s.balance === "number" && isFinite(s.balance)) return Math.max(0, Math.floor(s.balance));
      if (typeof w.balance === "number" && isFinite(w.balance)) return Math.max(0, Math.floor(w.balance));
    }
    var c = jparse(LS.getItem(CKEY));
    if (c && typeof c === "object") {
      var cs = jparse(typeof c.moyu_solo_v1 === "string" ? c.moyu_solo_v1 : null);
      if (cs && typeof cs.balance === "number" && isFinite(cs.balance)) return Math.max(0, Math.floor(cs.balance));
    }
    return 2000; // 大厅初始余额
  }
  function walletSet(nb) {
    nb = Math.max(0, Math.floor(nb));
    var w = jparse(LS.getItem(WKEY));
    if (w && typeof w === "object") {
      w.balance = nb;
      if (typeof w.solo === "string") {
        var s = jparse(w.solo);
        if (s && typeof s === "object") { s.balance = nb; w.solo = JSON.stringify(s); }
      }
      try { LS.setItem(WKEY, JSON.stringify(w)); } catch (e) {}
    }
    var c = jparse(LS.getItem(CKEY)) || {};
    var cs = typeof c.moyu_solo_v1 === "string" ? jparse(c.moyu_solo_v1) : null;
    if (!cs || typeof cs !== "object") {
      cs = { v: 2, slot: (w && w.slot) || "local", revision: (w && Number(w.revision)) || 1,
        balance: nb, spent: 0, rewardClaimed: true, accessGranted: true };
    } else cs.balance = nb;
    c.moyu_solo_v1 = JSON.stringify(cs);
    try { LS.setItem(CKEY, JSON.stringify(c)); } catch (e) {}
  }
  function rid(n) { var a = new Uint8Array(n || 16); try { crypto.getRandomValues(a); } catch (e) { for (var i = 0; i < a.length; i++) a[i] = Math.random() * 256 | 0; } return Array.from(a, function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }
  function ri(n) { return Math.floor(Math.random() * n); }
  function pick(arr) { return arr[ri(arr.length)]; }
  // 七位全中概率严格 1 / 604,800：从 0~9 无放回抽 7 个不重复数字（10×9×8×7×6×5×4 种等概率排列）
  function sslots() {
    var a = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    for (var i = 9; i > 0; i--) { var j = ri(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a.slice(0, 7);
  }

  // ===== 刮刮乐算法（与原版 _t 一致，v5 票面） =====
  var Ye = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  var zn = [1, 2, 5, 10, 50], fe = [0, 1e3, 2e3, 5e3, 1e4, 2e4, 5e4, 25e4], oe = [0, 1, 2, 5];
  var Ct = Object.freeze({ pearl: 20, seaCat: 120, fish: 0, shell: 0 });
  function In(t) {
    var e = Array.from({ length: 9 }, function (a, i) { return i; }).filter(function (a) { return t & 1 << a; });
    if (t === 511) return { hits: e, lines: [], singles: [], full: true, factor: 50 };
    var s = Ye.filter(function (a) { return a.every(function (i) { return t & 1 << i; }); });
    var n = e.filter(function (a) { return !s.some(function (i) { return i.includes(a); }); });
    return { hits: e, lines: s, singles: n, full: false, factor: s.length * 6 + n.length };
  }
  function Hn(t, e) {
    var s = t === 10 ? "cat" : "seaCat";
    var n = e.reduce(function (f, l, u) { return l === s ? f | 1 << u : f; }, 0);
    var r = In(n); return { prize: r.factor * t, hits: r.hits, lines: r.lines, singles: r.singles, full: r.full };
  }
  function Rn(o) {
    var t = o.cells, e = o.targets, s = o.amounts, n = t.includes("goldRabbit"), a = [], i = 0;
    t.forEach(function (f, l) { var u = f === "rabbit" ? 100 : e.includes(f) ? 50 : n ? s[l] : 0; if (u) { a.push(l); i += u; } });
    return { hits: a, prize: Math.min(i, 1e5), gold: n };
  }
  function qn(t) {
    var e = [], s = 0;
    t.forEach(function (n, a) { if (!Object.hasOwn(Ct, n)) throw new RangeError("未知海底图案"); if (Ct[n]) e.push(a); s += Ct[n]; });
    return { prize: s, hits: e };
  }
  function Pn(t, o) {
    var e = o.cells, s = o.amounts, n = [], a = 0;
    if (t === 100) {
      for (var i = 0; i < 4; i++) { var f = n.length; for (var l = i * 3; l < i * 3 + 3; l++) if (e[l] === "rocket") n.push(l); a += s[i] * oe[n.length - f]; }
    } else if (t === 1e3) {
      var c = 0;
      e.forEach(function (g, l) { if (g === "pearl") c++; if (g === "pearl" || g === "dragon") n.push(l); });
      if (!c) return { prize: 0, hits: [] };
      a = fe[Math.min(c, 7)] * (e.includes("dragon") ? 2 : 1);
    } else throw new RangeError("未知刮刮乐面额");
    return { prize: a, hits: n };
  }
  function calc(price, nums) {
    if (nums.v === 5) {
      var s = { 10: 9, 20: 12, 50: 12, 100: 12, 1e3: 15 }[price];
      if (!s || !Array.isArray(nums.cells) || nums.cells.length !== s) throw new RangeError("刮奖格数与面额不符");
      if (price === 20) return qn(nums.cells);
    } else throw new RangeError("未知票面版本");
    return price === 10 || price === 20 ? Hn(price, nums.cells) : price === 50 ? Rn(nums) : Pn(price, nums);
  }
  // 按奖表权重抽目标奖金，再构造能命中该奖金的票面（保证票面高亮与结算一致）
  var Vn = { 10: ["fish", "bell", "star", "cat", "yarn", "crown"], 20: ["fish", "shell", "pearl", "seaCat", "star", "crown"], 50: ["fish", "lotus", "cloud", "pearl", "goldRabbit", "bell"], 100: ["rocket", "planet", "moon", "star", "fish", "crown"], 1e3: ["dragon", "pearl", "cloud", "fish", "lotus", "crown"] };
  var jn = [[50, 1e3], [36, 50], [30, 75], [24, 100], [19, 150], [18, 300], [14, 350], [13, 600], [12, 2e3], [9, 1200], [8, 3e3], [7, 5e3], [6, 18e3], [5, 4e3], [4, 9e3], [3, 24e3], [2, 80625], [1, 301550], [0, 549e3]];
  var Zn = [[1e5, 1], [5e4, 2], [2e4, 6], [1e4, 12], [8e3, 20], [5e3, 30], [3e3, 80], [2e3, 200], [1500, 300], [1e3, 550], [600, 1e3], [500, 2200], [400, 2400], [300, 8e3], [250, 9500], [200, 2e4], [150, 35e3], [100, 116801], [50, 254898], [0, 549e3]];
  var Tn = { 100: [[2e5, 1], [1e5, 2], [5e4, 7], [1e4, 40], [5e3, 150], [2e3, 800], [1e3, 6e3], [500, 3e4], [300, 4e4], [200, 131e3], [100, 243e3], [0, 549e3]], 1e3: [[5e5, 4], [25e4, 16], [1e5, 40], [5e4, 140], [4e4, 200], [2e4, 600], [1e4, 6e3], [5e3, 24e3], [4e3, 3e4], [2e3, 143e3], [1e3, 247e3], [0, 549e3]] };
  var ODDS = { 10: jn.map(function (x) { return [x[0] * 10, x[1]]; }), 20: jn.map(function (x) { return [x[0] * 20, x[1]]; }), 50: Zn, 100: Tn[100], 1e3: Tn[1e3] };
  function drawOdds(table) {
    var tot = table.reduce(function (s, x) { return s + x[1]; }, 0), r = Math.random() * tot;
    for (var i = 0; i < table.length; i++) { r -= table[i][1]; if (r < 0) return table[i][0]; }
    return 0;
  }
  // 严格出票：直接按界面奖表权重抽目标奖金，再构造能被前端算奖算法精确复算为该值的票面
  function others(t, ex) { var a = Vn[t].filter(function (x) { return x !== ex; }); return a.length ? a : Vn[t]; }
  function rndOther(t, ex) { return pick(others(t, ex)); }
  // 10 币档：In(mask).factor -> 具体 mask 预表（遍历 0..511，覆盖奖表全部 19 个目标）
  var FACTOR_MASK = {};
  (function () { for (var n = 0; n < 512; n++) { var f = In(n).factor; if (FACTOR_MASK[f] === undefined) FACTOR_MASK[f] = n; } })();
  // 100 币档：默认行奖 [100,500,200,2000] 下全部可达组合（枚举 4^4 种每行火箭数）
  var DEFAULT100 = [100, 500, 200, 2000], COMBOS100 = {};
  (function () {
    for (var a = 0; a < 4; a++) for (var b = 0; b < 4; b++) for (var c = 0; c < 4; c++) for (var d = 0; d < 4; d++) {
      var p = DEFAULT100[0] * oe[a] + DEFAULT100[1] * oe[b] + DEFAULT100[2] * oe[c] + DEFAULT100[3] * oe[d];
      if (COMBOS100[p] === undefined) COMBOS100[p] = [a, b, c, d];
    }
  })();
  function genNums(price) {
    var target = drawOdds(ODDS[price]);
    var nums = { v: 5, targets: [], cells: [], amounts: [] };
    if (price === 10) {
      var mask = FACTOR_MASK[target / 10];
      if (mask === undefined) throw new RangeError("10 档不可达目标: " + target);
      nums.cells = Array.from({ length: 9 }, function (_, i) { return (mask & 1 << i) ? "cat" : rndOther(10, "cat"); });
    } else if (price === 20) {
      var T = target / 20, s = Math.floor(T / 6), p = T - 6 * s, cells = [];
      for (var i = 0; i < s; i++) cells.push("seaCat");
      for (var j = 0; j < p; j++) cells.push("pearl");
      while (cells.length < 12) cells.push(pick(["fish", "shell"]));
      nums.cells = cells;
    } else if (price === 50) {
      var tg = Array.from({ length: 3 }, function () { return String(10 + ri(90)).padStart(2, "0"); });
      for (var g = tg.length; g < 3; g++) tg.push(String(10 + ri(90)).padStart(2, "0"));
      nums.targets = tg.slice(0, 3);
      var fill = ["fish", "lotus", "cloud", "pearl", "bell"];
      if (target >= 1500) {
        // 金兔全盘：12 格金额和 = 目标（上限 10 万），不含 rabbit 以避免叠加计分
        var amts = Array(12).fill(50), rest = target - 600;
        for (var a2 = 0; a2 < 12 && rest > 0; a2++) { var add = Math.min(rest, 8300); amts[a2] += add; rest -= add; }
        nums.amounts = amts;
        nums.cells = Array.from({ length: 12 }, function () { return pick(fill); });
        nums.cells[ri(12)] = "goldRabbit";
      } else {
        nums.amounts = Array(12).fill(50);
        var r = Math.floor(target / 100), h = (target - 100 * r) / 50;
        var c2 = Array.from({ length: 12 }, function () { return pick(fill); });
        for (var b = 0; b < r; b++) c2[b] = "rabbit";
        for (var k = 0; k < h; k++) c2[r + k] = tg[0];
        nums.cells = c2;
      }
    } else if (price === 100) {
      var combo = COMBOS100[target];
      if (combo) {
        nums.amounts = DEFAULT100.slice();
        var c3 = [];
        for (var row = 0; row < 4; row++) for (var cc = 0; cc < 3; cc++) c3.push(cc < combo[row] ? "rocket" : rndOther(100, "rocket"));
        nums.cells = c3;
      } else {
        // 大奖 5万/10万/20万：4 行全 3 火箭并按原始行奖比例放大金额，5×Σamounts = target
        var sum = target / 5;
        var a0 = Math.round(sum * 100 / 2800), a1 = Math.round(sum * 500 / 2800), a2 = Math.round(sum * 200 / 2800);
        nums.amounts = [a0, a1, a2, sum - a0 - a1 - a2];
        nums.cells = Array(12).fill("rocket");
      }
    } else if (price === 1e3) {
      var pc = 0, dragon = false;
      for (var p1 = 1; p1 <= 7; p1++) for (var dg = 0; dg <= 1; dg++) if (fe[p1] * (dg ? 2 : 1) === target) { pc = p1; dragon = !!dg; }
      var fill3 = ["cloud", "fish", "lotus", "crown"];
      var c4 = Array.from({ length: 15 }, function () { return pick(fill3); });
      for (var p2 = 0; p2 < pc; p2++) c4[p2] = "pearl";
      if (dragon) c4[14] = "dragon";
      nums.cells = c4;
    }
    // 票面与结算 100% 一致
    nums.prize = calc(price, nums).prize;
    if (nums.prize !== target) throw new RangeError("票面复算与目标不符: " + target + " -> " + nums.prize);
    return nums;
  }

  // ===== 状态管理 =====
  function nowDue(now) { var d = new Date(now + 8 * 36e5); d.setUTCHours(21, 0, 0, 0); var t = d.getTime() - 8 * 36e5; if (t <= now) t += ME; return t; }
  function fresh() {
    var now = Date.now(), due = now + CYCLE;
    return { balance: walletBal(), due: due, firstDue: due - CYCLE, pool: 50000, sold: 0, history: [], entries: [], announcements: { lottery: [], scratch: [] }, version: 1 };
  }
  var st = jget(null);
  if (!st || typeof st !== "object" || typeof st.balance !== "number") st = fresh();
  if (!st.announcements) st.announcements = { lottery: [], scratch: [] };
  if (!Array.isArray(st.history)) st.history = [];
  if (!Array.isArray(st.entries)) st.entries = [];
  function save() { jset(st); }
  // 每次读写前对齐大厅钱包；写入后立即同步回大厅钱包与顶栏云存档
  function syncBalance() {
    var w = walletBal();
    if (st.balance !== w) { st.balance = w; save(); walletSet(w); }
    return st.balance;
  }
  function commitBalance() { walletSet(st.balance); save(); }

  // 开奖：到期后按界面规则结算本期所有彩票票，推进期号
  // 规则：票款全部进入奖池；普通奖按位置每红位 20/蓝位 40 并扣 10% 手续费；
  //       基础大奖为计奖奖池的 50%；独中（全中注数 1 人）从第 2 注起每注再分可用余额的 2%（20 注封顶 38%）；
  //       大奖先扣 10% 手续费再按注数分配，零头按余数从大到小补齐、同余数先购者优先；结余滚入下期。
  function drawIfDue() {
    var now = Date.now(), changed = false, guard = 0;
    while (st.due <= now && guard++ < 30) {
      var due = st.due, balls = sslots();
      var mine = st.entries.filter(function (e) { return e.version === 2 && e.due === due; });
      var pool = st.pool + st.sold * 20; // 计奖奖池 = 上期滚入 + 本期票款
      var winUnits = 0, ordinaryGross = 0, ordinaryFee = 0;
      mine.forEach(function (e) {
        var red = e.nums.slice(0, 6).filter(function (d, i) { return d === balls[i]; }).length;
        var blue = e.nums[6] === balls[6] ? 1 : 0;
        e.tier = red + blue;
        if (e.tier === 7) winUnits += e.units;
        else if (e.tier > 0) {
          var g = (red * 20 + blue * 40) * e.units, f = Math.ceil(g / 10);
          ordinaryGross += g; ordinaryFee += f;
          e.fee = f; e.prize = g - f; e.closed = false;
        } else { e.prize = 0; e.fee = 0; e.closed = true; }
      });
      var base = Math.floor(pool * 0.5), bonus = 0, jackpotFee = 0;
      if (winUnits > 0) {
        // 可用余额 = 计奖奖池 - 基础大奖 - 全部普通奖，最低 0
        var avail = Math.max(0, pool - base - ordinaryGross);
        var rate = Math.min(38, Math.max(0, winUnits - 1) * 2); // le(u) = max(0,u-1)*2，20 注 = 38%
        bonus = Math.floor(avail * rate / 100);
        var gross = base + bonus;
        jackpotFee = Math.ceil(gross / 10);
        var net = gross - jackpotFee;
        var winEntries = mine.filter(function (e) { return e.tier === 7; });
        var order = [];
        winEntries.forEach(function (e) { for (var u = 0; u < e.units; u++) order.push(e); }); // 先购者优先
        var per = Math.floor(net / winUnits), rem = net - per * winUnits;
        var extra = {};
        for (var t = 0; t < rem; t++) extra[order[t].id] = (extra[order[t].id] || 0) + 1;
        winEntries.forEach(function (e) {
          var share = per * e.units + (extra[e.id] || 0);
          e.prize = share;
          e.fee = Math.ceil(gross * e.units / winUnits / 10);
          e.closed = false;
        });
      }
      var ordinaryNet = ordinaryGross - ordinaryFee, jackpotNet = winUnits ? base + bonus - jackpotFee : 0;
      var advance = 0, payout = ordinaryNet + jackpotNet, carry = Math.max(0, pool - payout); // 手续费与零钱留在奖池滚入下期
      if (ordinaryGross > pool - base) advance = ordinaryGross - (pool - base); // 普通奖不足由平台补足
      st.history.push({
        due: due, balls: balls, seed: rid(16), sold: st.sold, pool: pool, winningUnits: winUnits,
        jackpot: winUnits ? base + bonus : 0, bonus: bonus, ordinary: ordinaryGross,
        fees: ordinaryFee + jackpotFee, advance: advance, carry: carry
      });
      if (st.history.length > 40) st.history.shift();
      st.pool = carry;
      st.due = due + CYCLE;
      st.firstDue = st.firstDue || due;
      st.sold = 0;
      changed = true;
    }
    if (changed) save();
  }
  function snapshot() {
    return {
      balance: st.balance, now: Date.now(), due: st.due, firstDue: st.firstDue,
      pool: st.pool + st.sold * 20, sold: st.sold, history: st.history,
      entries: st.entries, announcements: st.announcements,
      prices: [10, 20, 50, 100, 1e3]
    };
  }
  function fail(msg, status) { var e = new Error(msg); e.status = status || 400; throw e; }
  function announce(game, name, prize) {
    var a = st.announcements[game] || (st.announcements[game] = []);
    a.unshift({ name: name, prize: prize });
    if (a.length > 8) a.pop();
  }

  window.moyuTickets = {
    request: async function (q) {
      q = q || { action: "state" };
      drawIfDue();
      syncBalance();
      if (q.action === "state") return snapshot();
      if (q.action === "buy") {
        var count = Math.max(1, Math.min(20, +q.count || 1));
        if (!Array.isArray(q.pick) || q.pick.length !== 7 || new Set(q.pick).size !== 7 || !q.pick.every(function (x) { return Number.isInteger(x) && x >= 0 && x <= 9; })) fail("选号无效", 400);
        if (q.due !== st.due) { drawIfDue(); if (q.due !== st.due) fail("本期已截止，请重新选号", 400); }
        var mine = st.entries.filter(function (e) { return e.version === 2 && e.due === st.due; });
        var units = mine.reduce(function (s, e) { return s + e.units; }, 0);
        if (units + count > 20) fail("每期最多 20 注", 400);
        var cost = count * 20;
        if (st.balance - cost < 500) fail("余额不足，购票后须保留 500 摸鱼币", 400);
        st.balance -= cost; st.sold += count;
        st.entries.push({ id: q.id || rid(), due: st.due, version: 2, nums: q.pick.slice(), units: count, prize: 0, fee: 0, tier: null, closed: false });
        commitBalance();
        return snapshot();
      }
      if (q.action === "claim") {
        var total = 0;
        st.entries.forEach(function (e) { if (e.version === 2 && e.prize && !e.closed) { total += e.prize; e.closed = true; } });
        if (!total) fail("暂无可领取奖金", 400);
        st.balance += total; commitBalance();
        return snapshot();
      }
      if (q.action === "scratch") {
        var price = +q.price;
        if (![10, 20, 50, 100, 1e3].includes(price)) fail("未知刮刮乐面额", 400);
        if (st.balance - price < 500) fail("余额不足，购买后须保留 500 摸鱼币", 400);
        st.balance -= price;
        var nums = genNums(price);
        st.entries.push({ id: q.id || rid(), price: price, nums: nums, closed: false, prize: 0 });
        commitBalance();
        return snapshot();
      }
      if (q.action === "reveal") {
        var entry = st.entries.find(function (e) { return e.id === q.id && !e.due; });
        if (!entry) fail("票据不存在", 404);
        if (!entry.closed) {
          var prize = calc(entry.price, entry.nums).prize;
          entry.prize = prize; entry.closed = true;
          st.balance += prize;
          if (prize >= entry.price * 10) announce("scratch", { 10: "摸鱼大吉", 20: "深海摸鱼", 50: "锦鲤送福", 100: "星际摸鱼", 1e3: "金龙献瑞" }[entry.price], prize);
          commitBalance();
        }
        return snapshot();
      }
      fail("未知操作", 400);
    }
  };
})();
