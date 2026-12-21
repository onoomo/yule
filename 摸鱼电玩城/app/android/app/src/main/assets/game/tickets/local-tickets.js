/* local-tickets.js — 摸鱼彩票 / 摸鱼刮刮乐 离线后端
 * 复刻原版 ticket-counter 的 state / buy / scratch / reveal / claim 协议与算奖算法，
 * 全部状态持久化到 localStorage，纯离线可玩。 */
(function () {
  "use strict";
  var KEY = "moyu_tickets_v1";
  var ME = 864e5; // 一天
  var CYCLE = 120000; // 离线体验开奖周期：2 分钟一期（原版每日 21:00）
  var LS = window.localStorage;
  function jget(fb) { try { var v = LS.getItem(KEY); return v ? JSON.parse(v) : fb; } catch (e) { return fb; } }
  function jset(o) { try { LS.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function rid(n) { var a = new Uint8Array(n || 16); try { crypto.getRandomValues(a); } catch (e) { for (var i = 0; i < a.length; i++) a[i] = Math.random() * 256 | 0; } return Array.from(a, function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }
  function ri(n) { return Math.floor(Math.random() * n); }
  function pick(arr) { return arr[ri(arr.length)]; }
  function sslots() { return Array.from({ length: 7 }, function () { return ri(10); }); }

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
  // 可达奖金集合（用于把奖表目标裁剪到票面能精确构造的范围）
  function reachable(price) {
    if (price === 10 || price === 20) {
      var set = {};
      for (var c = 0; c <= 9; c++) for (var s = 0; s + c <= 9; s++) set[(c * 6 + s) * price] = 1;
      return Object.keys(set).map(Number);
    }
    if (price === 50) {
      var s2 = {};
      for (var r = 0; r <= 12; r++) for (var h = 0; r + h <= 12; h++) s2[r * 100 + h * 50] = 1;
      return Object.keys(s2).map(Number);
    }
    if (price === 100) {
      var ra = [100, 500, 200, 2000], s3 = {};
      (function rec(i, sum) { if (i === 4) { s3[sum] = 1; return; } [0, 1, 2, 5].forEach(function (m) { rec(i + 1, sum + ra[i] * m); }); })(0, 0);
      return Object.keys(s3).map(Number);
    }
    var s4 = {};
    for (var pc = 0; pc <= 5; pc++) for (var dg = 0; dg <= 1; dg++) s4[pc ? fe[pc] * (dg ? 2 : 1) : 0] = 1;
    return Object.keys(s4).map(Number);
  }
  function nearest(arr, target) {
    var best = arr[0];
    for (var i = 1; i < arr.length; i++) if (Math.abs(arr[i] - target) < Math.abs(best - target)) best = arr[i];
    return best;
  }
  function genNums(price) {
    // 先按官方奖表抽目标，裁剪到票面可达奖金；再构造能被前端 _t 精确复算的票面
    var target = nearest(reachable(price), drawOdds(ODDS[price]));
    var nums = { v: 5, targets: [], cells: [], amounts: [] };
    var others = Vn[price];
    function rndOther(ex) { var a = others.filter(function (x) { return x !== ex; }); return pick(a.length ? a : others); }
    if (price === 10 || price === 20) {
      var want = target / price, mask = 0;
      if (want === 50) mask = 511;
      else {
        var left = want, lines = Ye.slice();
        while (left >= 6 && lines.length) {
          var ok = -1;
          for (var li = 0; li < lines.length; li++) if (lines[li].every(function (i) { return !(mask & 1 << i); })) { ok = li; break; }
          if (ok < 0) break;
          lines.splice(ok, 1)[0].forEach(function (i) { mask |= 1 << i; }); left -= 6;
        }
        var free = Array.from({ length: 9 }, function (_, i) { return i; }).filter(function (i) { return !(mask & 1 << i); });
        while (left > 0 && free.length) { var fi = ri(free.length); mask |= 1 << free.splice(fi, 1)[0]; left--; }
      }
      var cells9 = Array.from({ length: 9 }, function (_, i) { return (mask & 1 << i) ? (price === 10 ? "cat" : "seaCat") : rndOther(price === 10 ? "cat" : "seaCat"); });
      if (price === 10) nums.cells = cells9;
      else { // 20 档：pearl=20, seaCat=120，合法图案仅 fish/shell/seaCat/pearl
        var cats = Math.floor(target / 120), pearls = Math.round((target - cats * 120) / 20);
        if (cats + pearls > 12 || cats * 120 + pearls * 20 !== target) { cats = 0; pearls = target / 20; }
        nums.cells = Array.from({ length: 12 }, function () { return pick(["fish", "shell"]); });
        for (var i = 0; i < cats; i++) nums.cells[i] = "seaCat";
        for (var j = cats; j < cats + pearls; j++) nums.cells[j] = "pearl";
      }
    } else if (price === 50) {
      var amts = [];
      for (var k = 0; k < 12; k++) amts.push(pick([50, 100, 200, 500, 1000, 2000]));
      var tg = [String(10 + ri(90)).padStart(2, "0"), String(10 + ri(90)).padStart(2, "0"), String(10 + ri(90)).padStart(2, "0")];
      nums.targets = tg; nums.amounts = amts;
      var cells = Array.from({ length: 12 }, function () { return rndOther("goldRabbit"); });
      if (target >= 1000) {
        // 金兔全盘：12 格金额和 = 目标（上限 10 万）
        amts = Array(12).fill(50); var rest = target - 600;
        for (var a = 0; a < 12 && rest > 0; a++) { var add = Math.min(rest, 8300); amts[a] += add; rest -= add; }
        nums.amounts = amts;
        nums.cells = Array(12).fill("rabbit"); nums.cells[ri(12)] = "goldRabbit";
      } else {
        var rcount = Math.floor(target / 100), hcount = (target - rcount * 100) / 50;
        for (var b = 0; b < rcount; b++) cells[b] = "rabbit";
        for (var c2 = 0; c2 < hcount; c2++) cells[rcount + c2] = tg[Math.min(2, c2)];
        nums.cells = cells;
      }
    } else if (price === 100) {
      var ra = [100, 500, 200, 2000], left2 = target, cells4 = [], amts4 = [];
      for (var r = 0; r < 4; r++) {
        amts4.push(ra[r]);
        var cnt = 0;
        if (left2 >= ra[r] * 5) { cnt = 3; left2 -= ra[r] * 5; }
        else if (left2 >= ra[r] * 2) { cnt = 2; left2 -= ra[r] * 2; }
        else if (left2 >= ra[r]) { cnt = 1; left2 -= ra[r]; }
        var row = [rndOther("rocket"), rndOther("rocket"), rndOther("rocket")];
        for (var cc = 0; cc < cnt; cc++) row[cc] = "rocket";
        cells4 = cells4.concat(row);
      }
      nums.cells = cells4; nums.amounts = amts4;
    } else if (price === 1e3) {
      var pc = 0, dragon = false;
      for (var p1 = 1; p1 <= 5; p1++) for (var dg = 0; dg <= 1; dg++) if (fe[p1] * (dg ? 2 : 1) === target) { pc = p1; dragon = !!dg; }
      var cells5 = Array.from({ length: 15 }, function () { return rndOther("pearl"); });
      for (var p2 = 0; p2 < pc; p2++) cells5[p2] = "pearl";
      if (dragon) cells5[14] = "dragon";
      nums.cells = cells5;
    }
    // 最终以算法实算为准，保证票面与结算 100% 一致
    nums.prize = calc(price, nums).prize;
    return nums;
  }

  // ===== 状态管理 =====
  function nowDue(now) { var d = new Date(now + 8 * 36e5); d.setUTCHours(21, 0, 0, 0); var t = d.getTime() - 8 * 36e5; if (t <= now) t += ME; return t; }
  function fresh() {
    var now = Date.now(), due = now + CYCLE;
    return { balance: 20000, due: due, firstDue: due - CYCLE, pool: 50000, sold: 0, history: [], entries: [], announcements: { lottery: [], scratch: [] }, version: 1 };
  }
  var st = jget(null);
  if (!st || typeof st !== "object" || typeof st.balance !== "number") st = fresh();
  if (!st.announcements) st.announcements = { lottery: [], scratch: [] };
  if (!Array.isArray(st.history)) st.history = [];
  if (!Array.isArray(st.entries)) st.entries = [];
  function save() { jset(st); }

  // 开奖：到期后结算本期所有彩票票，推进期号
  function drawIfDue() {
    var now = Date.now(), changed = false, guard = 0;
    while (st.due <= now && guard++ < 30) {
      var due = st.due, balls = sslots();
      var mine = st.entries.filter(function (e) { return e.version === 2 && e.due === due; });
      var winners = 0;
      mine.forEach(function (e) {
        var red = e.nums.slice(0, 6).filter(function (d, i) { return d === balls[i]; }).length;
        var blue = e.nums[6] === balls[6] ? 1 : 0;
        e.tier = red + blue;
        if (e.tier === 7) {
          winners++;
          var share = Math.floor(st.pool * 0.5 / e.units);
          e.prize = Math.ceil(share * 0.9); e.fee = Math.ceil(share / 10); e.closed = false;
        } else if (e.tier > 0) {
          var gross = (red * 20 + blue * 40) * e.units;
          e.fee = Math.ceil(gross / 10); e.prize = gross - e.fee; e.closed = false;
        } else { e.prize = 0; e.fee = 0; e.closed = true; }
      });
      st.history.push({ due: due, balls: balls, seed: rid(16), sold: st.sold, pool: st.pool, winningUnits: winners, jackpot: winners ? Math.floor(st.pool * 0.5) : 0, bonus: 0, ordinary: 0, fees: 0, advance: 0, carry: st.pool });
      if (st.history.length > 40) st.history.shift();
      st.due = due + CYCLE;
      st.firstDue = st.firstDue || due;
      st.sold = 0;
      changed = true;
    }
    if (changed) save();
  }
  function snapshot() {
    drawIfDue();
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
        save();
        return snapshot();
      }
      if (q.action === "claim") {
        var total = 0;
        st.entries.forEach(function (e) { if (e.version === 2 && e.prize && !e.closed) { total += e.prize; e.closed = true; } });
        if (!total) fail("暂无可领取奖金", 400);
        st.balance += total; save();
        return snapshot();
      }
      if (q.action === "scratch") {
        var price = +q.price;
        if (![10, 20, 50, 100, 1e3].includes(price)) fail("未知刮刮乐面额", 400);
        if (st.balance - price < 500) fail("余额不足，购买后须保留 500 摸鱼币", 400);
        st.balance -= price;
        var nums = genNums(price);
        st.entries.push({ id: q.id || rid(), price: price, nums: nums, closed: false, prize: 0 });
        save();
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
          save();
        }
        return snapshot();
      }
      fail("未知操作", 400);
    }
  };
})();
