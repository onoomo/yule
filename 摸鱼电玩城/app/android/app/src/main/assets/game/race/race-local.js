/* 摸鱼赛马 — 纯离线本地后端
 * 赛程/下注/奖池/分奖/滚存全部在本地完成，存档到 localStorage。
 * 货币：摸鱼币余额（moyu_wallet_state_v1.balance）。
 * 赛程以本地时间整点/半点为准，提前 5 分钟封盘；冠军由场次种子决定，
 * 同一场次在任意设备得到相同结果（模拟全服同步）。其他玩家为确定性机器人。
 */
(function () {
  "use strict";
  var LS = window.localStorage;
  function jget(k, fb) { try { var v = LS.getItem(k); return v === null ? fb : v; } catch (e) { return fb; } }
  function jset(k, v) { try { LS.setItem(k, v); } catch (e) {} }
  function jparse(s, fb) { try { return JSON.parse(s); } catch (e) { return fb; } }
  function clamp(v, max) { return Math.min(max == null ? 9999999 : max, Math.max(0, Math.floor(Number(v) || 0))); }
  function ri(n) { return Math.floor(Math.random() * n); }

  // ---- 摸鱼币钱包联动 ----
  var WSTATE = "moyu_wallet_state_v1";
  function wallet() {
    var o = jparse(jget(WSTATE, ""), null);
    if (!o || typeof o.balance !== "number" || !isFinite(o.balance) || o.balance < 0) {
      o = o || {}; o.balance = 2000; o.revision = 1; jset(WSTATE, JSON.stringify(o));
    }
    return o;
  }
  function setWalletBalance(n) {
    n = clamp(n);
    var o = wallet(); o.balance = n; o.revision = (Number(o.revision) || 0) + 1;
    try {
      if (typeof o.solo === "string") {
        var s = JSON.parse(o.solo);
        if (s && typeof s.balance === "number") { s.balance = n; o.solo = JSON.stringify(s); }
      }
    } catch (e) {}
    jset(WSTATE, JSON.stringify(o));
    // 云存档同步
    try {
      var all = JSON.parse(jget("moyu_local_cloud_v1", "null"));
      if (all && typeof all.moyu_solo_v1 === "string") {
        var cs = JSON.parse(all.moyu_solo_v1);
        if (cs && typeof cs.balance === "number") { cs.balance = n; all.moyu_solo_v1 = JSON.stringify(cs); jset("moyu_local_cloud_v1", JSON.stringify(all)); }
      }
    } catch (e) {}
  }

  // ---- 赛马存档 ----
  var SSTATE = "moyu_race_state_v1";
  var INSTANT = /[?&]instant=1(?:&|$)/.test(window.location.search);
  var memState = null;
  function emptyState() {
    return { carry: 0, bets: {}, tickets: [], lastSeq: 0, instCredit: 2000 };
  }
  function load() {
    if (INSTANT) { if (!memState) memState = emptyState(); return memState; }
    var o = jparse(jget(SSTATE, ""), null);
    if (!o || typeof o !== "object") o = emptyState();
    if (typeof o.carry !== "number") o.carry = 0;
    if (!o.bets || typeof o.bets !== "object") o.bets = {};
    if (!Array.isArray(o.tickets)) o.tickets = [];
    if (typeof o.lastSeq !== "number") o.lastSeq = 0;
    return o;
  }
  function save(s) { if (INSTANT) return; jset(SSTATE, JSON.stringify(s)); }

  // ---- 赛程 ----
  // 完全照搬原版时间判定 M(now)（派大猩Pro 原作，作者授权搬运）：
  //   周期 1,800,000ms(30分)；开赛后 95 秒(75秒比赛+20秒缓冲)内仍算本场，否则算下一场；
  //   封盘 = start-300,000ms(提前5分)；结束 = start+75,000ms。
  var ROUND_MS = 30 * 60 * 1000;   // 18e5：每场间隔 30 分钟
  var LOCK_BEFORE = 5 * 60 * 1000; // 3e5：提前 5 分钟封盘
  var RACE_MS = 75000;             // 75e3：比赛约 75 秒
  var GRACE_MS = 95000;            // 75e3+2e4：开赛后 95 秒仍归属本场
  // 原版 M(s)：返回 {phase, start, close, end, next}
  function schedule(now) {
    var e = Math.floor(now / ROUND_MS) * ROUND_MS;
    var start = now < e + GRACE_MS ? e : e + ROUND_MS;
    var close = start - LOCK_BEFORE;
    var end = start + RACE_MS;
    var phase = now < close ? "open" : (now < start ? "locked" : (now < end ? "running" : "result"));
    return { phase: phase, start: start, close: close, end: end, next: start + ROUND_MS };
  }
  function roundInfo() {
    var now = Date.now();
    var sc = schedule(now);
    // 场次编号用赛程起点，保证同一场任意时刻 seq 唯一
    var seq = Math.floor(sc.start / ROUND_MS);
    // 原版 phase 映射回本地命名：open→betting, running→racing, result→finished
    var phase = sc.phase === "open" ? "betting" : sc.phase === "running" ? "racing" : sc.phase === "result" ? "finished" : "locked";
    var remain;
    if (sc.phase === "open") remain = sc.close - now;
    else if (sc.phase === "locked") remain = sc.start - now;
    else if (sc.phase === "running") remain = sc.end - now;
    else remain = 0;
    return { seq: seq, start: sc.start, lockAt: sc.close, endAt: sc.end, phase: phase,
      remainMs: remain,
      nextStart: sc.next };
  }

  // ---- 十匹赛马（本项目原创命名与配色）----
  var HORSES = [
    { id: 0, name: "赤焰", color: "#cb6033", dark: "#873226", light: "#ffb87a", badge: "赤" },
    { id: 1, name: "闪电", color: "#e9ecf6", dark: "#acb4d5", light: "#ffbca9", badge: "闪" },
    { id: 2, name: "青竹", color: "#434366", dark: "#292944", light: "#9888a0", badge: "青" },
    { id: 3, name: "追风", color: "#e99b3b", dark: "#bb6333", light: "#ffce81", badge: "追" },
    { id: 4, name: "星河", color: "#8c4638", dark: "#602f30", light: "#de8961", badge: "星" },
    { id: 5, name: "紫电", color: "#ffdb99", dark: "#eea44b", light: "#ffb777", badge: "紫" },
    { id: 6, name: "桃酥", color: "#93809d", dark: "#645575", light: "#d8a6ad", badge: "桃" },
    { id: 7, name: "乌云", color: "#b9552b", dark: "#8a382c", light: "#fa9868", badge: "乌" },
    { id: 8, name: "薄荷", color: "#fff1d0", dark: "#c49e73", light: "#e99275", badge: "薄" },
    { id: 9, name: "栗子", color: "#ac5b42", dark: "#873e38", light: "#f1a679", badge: "栗" }
  ];

  // ---- 确定性随机（按场次种子，模拟全服同步）----
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // 为某场次生成赛程数据（机器人下注 + 冠军），结果由 seq 唯一确定
  function roundData(seq) {
    var rng = mulberry32((seq | 0) ^ 0x5f3a1c7d);
    var champion = Math.floor(rng() * HORSES.length);
    var bots = [];
    var n = 18 + Math.floor(rng() * 16); // 18~33 个虚拟玩家
    for (var i = 0; i < n; i++) {
      var h = Math.floor(rng() * HORSES.length);
      var amt = 1 + Math.floor(rng() * 24);
      bots.push({ horse: h, amount: amt });
    }
    // 冠军马追加几笔较大注，让奖池更真实
    var bigs = 2 + Math.floor(rng() * 3);
    for (var j = 0; j < bigs; j++) bots.push({ horse: champion, amount: 20 + Math.floor(rng() * 60) });
    return { champion: champion, bots: bots };
  }

  // 玩家本场赛票
  function getBet(s, seq) {
    var b = s.bets[seq];
    return b ? b : null;
  }
  // 每场累计限额 = 首次下注前可用余额的 10%（向下取整）
  function betCap(s, seq) {
    var b = s.bets[seq];
    if (b && b.cap > 0) return b.cap;
    return Math.floor(balance(s) * 0.1);
  }
  function balance(s) {
    if (INSTANT) { s.instCredit = typeof s.instCredit === "number" ? s.instCredit : 2000; return s.instCredit; }
    return wallet().balance;
  }
  function setBalance(s, n) {
    n = clamp(n);
    if (INSTANT) { s.instCredit = n; save(s); }
    else setWalletBalance(n);
  }

  // 下注：选一匹马（0-9），金额正整数；封盘前可追加同匹，不能改选
  function placeBet(s, horse, amount) {
    var r = roundInfo();
    if (r.phase !== "betting") return { ok: false, msg: "本场已封盘，不能下注" };
    if (!(horse >= 0 && horse < HORSES.length)) return { ok: false, msg: "请先选择一匹马" };
    amount = Math.floor(Number(amount) || 0);
    if (amount < 1) return { ok: false, msg: "请输入正整数金额" };
    var b = s.bets[r.seq];
    if (b && b.horse !== horse) return { ok: false, msg: "每场只能押一匹马，不能改选" };
    var cap = betCap(s, r.seq);
    var used = b ? b.amount : 0;
    if (used + amount > cap) return { ok: false, msg: "本场最多可投 " + cap + " 枚", cap: cap };
    if (amount > balance(s)) return { ok: false, msg: "可用余额不足" };
    if (!b) { b = { horse: horse, amount: 0, cap: cap, at: Date.now() }; s.bets[r.seq] = b; }
    b.amount += amount;
    setBalance(s, balance(s) - amount);
    save(s);
    return { ok: true, bet: b, cap: cap };
  }

  // 奖池概况：某场次的下注总额、抽水、可分、冠军马投注
  function potInfo(s, seq) {
    var rd = roundData(seq);
    var b = s.bets[seq];
    var all = rd.bots.slice();
    if (b) all.push({ horse: b.horse, amount: b.amount, me: true });
    var total = 0, champTotal = 0, myOnChamp = 0, betTotal = 0;
    for (var i = 0; i < all.length; i++) {
      total += all[i].amount;
      if (all[i].horse === rd.champion) {
        champTotal += all[i].amount;
        if (all[i].me) myOnChamp = all[i].amount;
      }
      if (all[i].me) betTotal = all[i].amount;
    }
    var fee = Math.floor(total * 0.30); // 平台抽 30%
    var carry = (s.carry || 0);
    var distributable = total - fee + carry;
    // 每匹马的投注人数与金额（供界面展示）
    var perHorse = [];
    for (var h = 0; h < HORSES.length; h++) perHorse.push({ people: 0, coins: 0 });
    for (var k = 0; k < all.length; k++) {
      perHorse[all[k].horse].people += 1;
      perHorse[all[k].horse].coins += all[k].amount;
    }
    return {
      champion: rd.champion, total: total, fee: fee, carry: carry,
      distributable: distributable, champTotal: champTotal,
      myBet: betTotal, myOnChamp: myOnChamp, players: all.length,
      perHorse: perHorse
    };
  }

  // 结算某场次：把玩家奖金写回钱包，更新滚存，写入赛票历史
  function settleRound(s, seq) {
    if (s.lastSeq >= seq) return null; // 已结算
    var info = potInfo(s, seq);
    var payout = 0;
    if (info.myOnChamp > 0 && info.champTotal > 0) {
      payout = Math.floor(info.myOnChamp / info.champTotal * info.distributable);
    }
    // 尾数滚存：可分 - 玩家奖金 - 机器人赢家奖金（机器人分得部分视作发给虚拟玩家）
    var botWin = 0;
    var rd = roundData(seq);
    for (var i = 0; i < rd.bots.length; i++) {
      if (rd.bots[i].horse === rd.champion) {
        botWin += Math.floor(rd.bots[i].amount / info.champTotal * info.distributable);
      }
    }
    var newCarry = Math.max(0, info.distributable - payout - botWin);
    s.carry = newCarry;
    s.lastSeq = seq;
    if (payout > 0) setBalance(s, balance(s) + payout);
    var ticket = {
      seq: seq, time: Date.now(), horse: (s.bets[seq] ? s.bets[seq].horse : -1),
      bet: info.myBet, champion: info.champion, payout: payout,
      hit: payout > 0
    };
    s.tickets.unshift(ticket);
    if (s.tickets.length > 24) s.tickets.length = 24;
    save(s);
    return ticket;
  }

  function reset() { var s = emptyState(); save(s); return s; }

  // 原版 me(a,b)：占比格式化（<0.01% / >99.99% / 百分比两位小数）
  function me(a, b) {
    if (a === b) return "100%";
    var r = a / b;
    if (r < 0.0001) return "<0.01%";
    if (r > 0.9999) return ">99.99%";
    return (r * 100).toFixed(2) + "%";
  }

  window.RACE = {
    HORSES: HORSES,
    ROUND_MS: ROUND_MS, LOCK_BEFORE: LOCK_BEFORE, RACE_MS: RACE_MS, GRACE_MS: GRACE_MS,
    isInstant: function () { return INSTANT; },
    wallet: wallet, balance: function (s) { return balance(s); },
    load: load, save: save, reset: reset,
    schedule: schedule, roundInfo: roundInfo, roundData: roundData,
    getBet: getBet, betCap: betCap, placeBet: placeBet,
    potInfo: potInfo, settleRound: settleRound, me: me
  };
})();
