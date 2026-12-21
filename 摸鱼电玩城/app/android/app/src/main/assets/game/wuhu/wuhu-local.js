/* 五虎将水果机 — 纯离线本地后端
 * 劫持 /api/game/* 与 /api/daily，全部逻辑在本地完成，存档到 localStorage。
 * 货币：CREDIT 直接等于摸鱼币余额（moyu_wallet_state_v1.balance），赢分经收分写回钱包。
 */
(function () {
  "use strict";
  var LS = window.localStorage;
  function jget(k, fb) { try { var v = LS.getItem(k); return v === null ? fb : v; } catch (e) { return fb; } }
  function jset(k, v) { try { LS.setItem(k, v); } catch (e) {} }
  function jparse(s, fb) { try { return JSON.parse(s); } catch (e) { return fb; } }
  function clamp(v, max) { return Math.min(max == null ? 9999999 : max, Math.max(0, Math.floor(Number(v) || 0))); }
  function ri(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[ri(a.length)]; }

  // ---- 摸鱼币钱包联动 ----
  var WSTATE = "moyu_wallet_state_v1";
  function wallet() {
    var o = jparse(jget(WSTATE, ""), null);
    if (!o || typeof o.balance !== "number" || !isFinite(o.balance) || o.balance < 0) {
      o = o || {};
      o.balance = 2000;
      o.revision = 1;
      jset(WSTATE, JSON.stringify(o));
    }
    return o;
  }
  function setWalletBalance(n) {
    n = clamp(n);
    var o = wallet();
    o.balance = n;
    o.revision = (Number(o.revision) || 0) + 1;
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
        if (cs && typeof cs.balance === "number") {
          cs.balance = n; all.moyu_solo_v1 = JSON.stringify(cs);
          jset("moyu_local_cloud_v1", JSON.stringify(all));
        }
      }
    } catch (e) {}
  }

  // ---- 游戏存档 ----
  var SSTATE = "moyu_wuhu_state_v1";
  // 即玩模式：URL ?instant=1 -> 2000 币开局，退出不保存，不写钱包
  var INSTANT = /[?&]instant=1(?:&|$)/.test(window.location.search);
  var memState = null;
  var BET_IDS = ["bar", "seven2", "star", "bigMelon", "bell", "papaya", "orange", "apple"];
  function emptyWagers() { var o = {}; BET_IDS.forEach(function (b) { o[b] = 0; }); return o; }
  // 目标返还率档位（对齐原站机台 targetReturnPercent）：默认 100%
  var DEFAULT_RETURN_RATE = 1.0;
  var FLAG_GAMES = [
    { id: "yellow", label: "黄旗彩金", awards: [30, 60, 120, 300, 800] },
    { id: "green", label: "绿灯彩金", awards: [30, 60, 120, 300, 800] },
    { id: "red", label: "红旗彩金", awards: [30, 60, 120, 300, 800] },
    { id: "white", label: "白旗彩金", awards: [30, 60, 120, 300, 800] }
  ];
  function fresh() {
    return {
      v: 1,
      credit: INSTANT ? 2000 : wallet().balance,
      bonus: 0,
      wagers: emptyWagers(),
      lastWagers: emptyWagers(),
      jackpotGame: null,
      jackpot: 2000,
      spins: 0,
      totalWon: 0,
      lastDaily: 0,
      returnRate: DEFAULT_RETURN_RATE, // 目标返还率（如 0.7 / 1.0 / 1.5 / 2.5）
      wagered: 0,                       // 累计下注（用于反馈收敛）
      paid: 0,                          // 累计派彩（用于反馈收敛）
      lastStopKey: "",                  // 上一次停格图案（防连续同图案）
      at: Date.now()
    };
  }
  function state() {
    if (INSTANT) {
      if (!memState) memState = fresh();
      return memState;
    }
    var s = jparse(jget(SSTATE, ""), null);
    if (!s || typeof s !== "object") { s = fresh(); jset(SSTATE, JSON.stringify(s)); return s; }
    // 补全
    if (typeof s.credit !== "number") s.credit = wallet().balance;
    if (typeof s.bonus !== "number") s.bonus = 0;
    if (!s.wagers) s.wagers = emptyWagers();
    if (!s.lastWagers) s.lastWagers = emptyWagers();
    if (typeof s.jackpot !== "number") s.jackpot = 2000;
    if (typeof s.spins !== "number") s.spins = 0;
    if (typeof s.totalWon !== "number") s.totalWon = 0;
    if (typeof s.lastDaily !== "number") s.lastDaily = 0;
    if (typeof s.returnRate !== "number") s.returnRate = DEFAULT_RETURN_RATE;
    if (typeof s.wagered !== "number") s.wagered = 0;
    if (typeof s.paid !== "number") s.paid = 0;
    if (typeof s.lastStopKey !== "string") s.lastStopKey = "";
    BET_IDS.forEach(function (b) { if (typeof s.wagers[b] !== "number") s.wagers[b] = 0; });
    return s;
  }
  function save(s) { s.at = Date.now(); if (!INSTANT) jset(SSTATE, JSON.stringify(s)); }
  // 同步 credit -> 钱包
  function syncWallet(s) {
    if (!INSTANT) setWalletBalance(s.credit);
    try { window.dispatchEvent(new CustomEvent("wuhu:balance", { detail: s.credit })); } catch (e) {}
  }

  // ---- 24 格盘面：bet / multi / 类型 ----
  // 索引对应 game.js cells 顺序
  var CELLS = [
    { bet: "orange", multi: 10 }, { jp: "green" }, { bet: "bar", multi: 50 },
    { jp: "cash" }, { bet: "bar", multi: 100 }, { jp: "red" }, { bet: "papaya", multi: 15 },
    { bet: "bigMelon", multi: 20 }, { bet: "bigMelon", multi: 2 }, { jp: "red" },
    { bet: "apple", multi: 5 }, { bet: "orange", multi: 10 }, { bet: "orange", multi: 2 },
    { bet: "bell", multi: 20 }, { bet: "seven2", multi: 2 }, { jp: "white" },
    { bet: "seven2", multi: 40 }, { bet: "papaya", multi: 2 }, { bet: "papaya", multi: 15 },
    { bet: "star", multi: 30 }, { bet: "star", multi: 2 }, { jp: "yellow" },
    { bet: "bell", multi: 20 }, { bet: "bell", multi: 2 }
  ];
  var N = CELLS.length; // 24

  // ---- 返还率驱动的加权选格 ----
  // 目标返还率 R 越高，命中押注格/大奖格的概率越高；
  // 维护累计下注 wagered 与累计派彩 paid，用实际返还率做负反馈，让长期返还率贴近 R。
  function clampRate(v) { return Math.min(3, Math.max(0.1, Number(v) || DEFAULT_RETURN_RATE)); }
  // 每格归属的"图案 key"：同一图案的多个格子共享，用于防连续同图案
  function cellKey(c) { return c.jp ? ("jp:" + c.jp) : ("bet:" + c.bet); }
  function pickWeightedCell(s, used, totalBet) {
    var R = clampRate(s.returnRate);
    var actual = s.wagered > 0 ? (s.paid / s.wagered) : R;
    // 欠玩家(actual<R) -> luck>1 提高命中；多给(actual>R) -> luck<1 收紧
    var luck = clamp(R / Math.max(actual, 0.01), 0.02, 6);
    var lastKey = s.lastStopKey || "";

    var weights = new Array(N);
    var sum = 0;
    for (var i = 0; i < N; i++) {
      var c = CELLS[i];
      var w;
      if (c.jp) {
        // 特殊格：彩金/四色旗。大奖概率随返还率与 luck 提升，但基础很低
        // 彩金是累积奖池（玩家历史投入），不计入返还率，故概率压到极低仅作惊喜
        var specialBase = (c.jp === "cash") ? 0.02 : 0.12; // 彩金 << 旗
        w = specialBase * R * luck;
      } else {
        var bet = used[c.bet] || 0;
        if (bet > 0) {
          // 押注格：押注数用 log2 压制（99注≈6.6，避免满注把命中权重放大到压不住），
          // 与倍率的 0.55 次幂成反比（高倍率更难中）
          w = ((Math.log(bet + 1) / Math.LN2) / Math.pow(c.multi, 0.55)) * luck;
        } else {
          // 未押注普通格：固定基础权重（跑灯经过但不中奖）
          w = 1.2;
        }
      }
      // 防连续同图案：把上一次停的图案权重压到 12%，避免连续几把都停同一个（如橘子）
      if (lastKey && cellKey(c) === lastKey) w = w * 0.12;
      weights[i] = w;
      sum += w;
    }
    var r = Math.random() * sum;
    for (var j = 0; j < N; j++) {
      r -= weights[j];
      if (r <= 0) return j;
    }
    return N - 1;
  }

  function snapshot(s) {
    return {
      credit: s.credit, bonus: s.bonus, wagers: s.wagers, lastWagers: s.lastWagers,
      jackpotGame: s.jackpotGame, maxBet: 99,
      returnRate: clampRate(s.returnRate),
      actualReturn: s.wagered > 0 ? Math.round(s.paid / s.wagered * 1000) / 10 : 0
    };
  }

  // ---- 开奖引擎 ----
  function doSpin(s) {
    var used = {}; BET_IDS.forEach(function (b) { used[b] = s.wagers[b] || 0; });
    var totalBet = 0; BET_IDS.forEach(function (b) { totalBet += used[b]; });
    s.lastWagers = JSON.parse(JSON.stringify(used));

    var target = pickWeightedCell(s, used, totalBet);
    var rounds = 4 + ri(2); // 4~5 圈
    var cell = CELLS[target];
    var res = {
      target: target, rounds: rounds, usedWagers: used, lastWagers: s.lastWagers,
      credit: s.credit, bonus: 0, win: 0, type: "regular",
      announcementId: "", templePrayerBonusPercent: 0, templePrayerRemainingSpins: 0
    };

    if (cell.jp) {
      if (cell.jp === "cash") {
        // 彩金：赢当前彩金池（保底几十）
        var prize = Math.max(50, s.jackpot);
        res.type = "cash";
        res.win = prize;
        res.bonus = prize;
        s.bonus += prize;
        s.totalWon += prize;
        s.jackpot = 1000 + ri(500); // 彩金池重置
        res.label = "彩金";
      } else {
        // 四色旗 -> 红旗连灯玩法（红/黄/绿/白旗都走连灯，按原版 type=redFlag）
        var flagLabel = { yellow: "黄旗", green: "绿灯", red: "红旗", white: "白旗" }[cell.jp] || "彩旗";
        var tCount = 4 + ri(3); // 4~6 个连灯目标
        var targets = [], wins = [];
        for (var i = 0; i < tCount; i++) {
          var t = ri(N);
          targets.push(t);
          // 部分灯给分，分数按格子倍率*押注或小额
          var wc = CELLS[t];
          if (wc && wc.bet && used[wc.bet] > 0 && Math.random() < 0.7) {
            wins.push(used[wc.bet] * wc.multi);
          } else {
            wins.push(Math.random() < 0.5 ? 2 + ri(20) : 0);
          }
        }
        var sum = wins.reduce(function (a, b) { return a + b; }, 0);
        res.type = "redFlag";
        res.flagColor = cell.jp;
        res.flagLabel = flagLabel;
        res.label = flagLabel;
        res.redTargets = targets;
        res.redWins = wins;
        res.redLabels = targets.map(function (t) { return CELLS[t].jp ? "彩旗" : "图案"; });
        res.win = sum;
        res.bonus = sum;
        s.bonus += sum;
        s.totalWon += sum;
      }
    } else {
      // 普通图案：命中押注则按倍率赢分
      var wager = used[cell.bet] || 0;
      var win = wager > 0 ? wager * cell.multi : 0;
      res.win = win;
      res.bonus = win;
      res.label = cell.bet;
      if (win > 0) { s.bonus += win; s.totalWon += win; }
    }

    // 记录本次停格图案，供下一把防连续使用（普通格用图案 key；特殊格不参与，以免干扰彩金/旗连灯）
    s.lastStopKey = cell.jp ? "" : cellKey(cell);
    // 注已在 bet/bet-all 时扣除，spin 不再重复扣款
    s.spins += 1;
    // 返还率反馈：指数衰减累计下注与派彩（近期约 50 把权重）
    // 彩金(cash)是累积奖池兑付，不属于本局庄家派彩，不计入 paid，避免返还率被大奖扭曲
    var feedbackPay = (res.type === "cash") ? 0 : (res.win || 0);
    s.wagered = (s.wagered || 0) * 0.98 + totalBet;
    s.paid = (s.paid || 0) * 0.98 + feedbackPay;
    // 赢分进 bonus，credit 由 collect 结算写回钱包
    res.credit = s.credit;
    res.returnRate = clampRate(s.returnRate);
    res.actualReturn = s.wagered > 0 ? Math.round(s.paid / s.wagered * 1000) / 10 : 0;
    save(s);
    syncWallet(s);
    return res;
  }

  function doGuess(s, kind) {
    if (s.bonus <= 0) return { credit: s.credit, bonus: s.bonus, error: "没有可猜的分数" };
    // 中间数字 2/3/4/5：小=2或3，大=4或5。随机停格，按大小判定输赢。
    var roll = 2 + ri(4);            // 2,3,4,5
    var target = roll - 2;           // 对应 centerBonusNumbers 索引 0..3
    var isBig = (kind === "big");
    var win = isBig ? (roll >= 4) : (roll <= 3);
    var amt = Math.min(10, s.bonus);
    if (win) { s.bonus += amt; s.totalWon += amt; }
    else { s.bonus = clamp(s.bonus - amt); }
    save(s);
    return {
      credit: s.credit, bonus: s.bonus,
      win: win ? 1 : 0, award: win ? amt : 0,
      roll: roll, target: target, rounds: 4 + ri(2)
    };
  }

  // ---- API 路由 ----
  function api(path, body) {
    body = body || {};
    var s = state();
    var credit = function () { return { credit: s.credit, bonus: s.bonus }; };

    if (path === "/api/daily") {
      if (INSTANT) return { error: "即玩模式无每日奖励", credit: s.credit, bonus: s.bonus };
      var now = Date.now();
      if (now - (s.lastDaily || 0) < 86400000) {
        return { message: "今日奖励已领取", credit: s.credit, bonus: s.bonus, wagers: s.wagers, lastWagers: s.lastWagers };
      }
      s.lastDaily = now;
      s.credit = clamp(s.credit + 500);
      save(s); syncWallet(s);
      var snap = snapshot(s); snap.message = "每日奖励 +500";
      return snap;
    }

    switch (path) {
      case "/api/game/bet":
        if (BET_IDS.indexOf(body.id) < 0) return { error: "未知图标" };
        if (s.credit < 1) return { error: "积分不足" };
        s.credit -= 1;
        s.wagers[body.id] = (s.wagers[body.id] || 0) + 1;
        save(s); syncWallet(s);
        return snapshot(s);

      case "/api/game/bet-all":
        var amt = clamp(body.amount, 99);
        if (amt <= 0) return { error: "注数无效" };
        var need = amt * BET_IDS.length;
        if (s.credit < need) return { error: "积分不足" };
        s.credit -= need;
        BET_IDS.forEach(function (b) { s.wagers[b] = clamp((s.wagers[b] || 0) + amt, 99); });
        save(s); syncWallet(s);
        var snapAll = snapshot(s); snapAll.message = "全部图标各加 " + amt + " 注";
        return snapAll;

      case "/api/game/clear-bets":
        // 撤注：把所有图标的注数清零，并退回押注分（每注 1 分）
        var refund = 0;
        BET_IDS.forEach(function (b) { refund += (s.wagers[b] || 0); });
        BET_IDS.forEach(function (b) { s.wagers[b] = 0; });
        s.credit = clamp(s.credit + refund);
        save(s); syncWallet(s);
        var snapClear = snapshot(s);
        snapClear.message = "已清空下注，退回 " + refund + " 分";
        return snapClear;

      case "/api/game/deposit":
      case "/api/game/withdraw":
        // CREDIT 即摸鱼币，无需上分/下分转换
        var snapD = snapshot(s);
        snapD.message = "当前使用摸鱼币直接游玩";
        return snapD;

      case "/api/game/collect":
        var mv = Math.min(10, s.bonus);
        s.bonus = clamp(s.bonus - mv);
        s.credit = clamp(s.credit + mv);
        save(s); syncWallet(s);
        return snapshot(s);

      case "/api/game/collect-all":
        // 一键把 BONUS-WIN 全部转入 CREDIT（摸鱼币）
        var mvAll = Math.floor(s.bonus);
        if (mvAll > 0) {
          s.bonus = clamp(s.bonus - mvAll);
          s.credit = clamp(s.credit + mvAll);
        }
        save(s); syncWallet(s);
        var snapAll = snapshot(s);
        snapAll.collected = mvAll;
        return snapAll;

      case "/api/game/move-to-bonus":
        var mv2 = Math.min(10, s.credit);
        s.credit = clamp(s.credit - mv2);
        s.bonus = clamp(s.bonus + mv2);
        save(s); syncWallet(s);
        return snapshot(s);

      case "/api/game/guess":
        return Object.assign(snapshot(s), doGuess(s, body.kind));

      case "/api/game/spin":
        if (totalWagerCount(s) <= 0) return { error: "先选择图标下注" };
        return doSpin(s);

      case "/api/game/jackpot":
        // 彩金游戏：随机停在 awards 某项
        if (!s.jackpotGame) return { error: "彩金数据已失效" };
        var awards = s.jackpotGame.awards || [30, 60, 120, 300, 800];
        var target = ri(awards.length);
        var award = awards[target];
        s.bonus = clamp(s.bonus + award);
        s.totalWon += award;
        save(s);
        return { target: target, rounds: 4 + ri(2), award: award, credit: s.credit, bonus: s.bonus };

      case "/api/game/set-rate":
        // 切换机台返还率档位（0.1~3.0）；累计盘口清零以便新档位快速收敛
        var rr = clampRate(body.rate);
        s.returnRate = rr;
        s.wagered = 0;
        s.paid = 0;
        save(s);
        var snapR = snapshot(s);
        snapR.message = "返还率已切换为 " + Math.round(rr * 100) + "%";
        return snapR;

      case "/api/game/announce":
        return { ok: true };

      default:
        return { error: "未知操作" };
    }
  }

  function totalWagerCount(s) {
    var t = 0; BET_IDS.forEach(function (b) { t += s.wagers[b] || 0; }); return t;
  }

  // ---- 拦截 fetch ----
  var origFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    if (url.indexOf("/api/game/") >= 0 || url === "/api/daily" || url.indexOf("/api/daily") >= 0) {
      var body = {};
      try { body = JSON.parse((init && init.body) || "{}"); } catch (e) {}
      var result;
      try { result = api(url.split("?")[0], body); }
      catch (e) { result = { error: String(e && e.message || e) }; }
      var ok = !result.error;
      return Promise.resolve(new Response(JSON.stringify(result), {
        status: ok ? 200 : 400,
        headers: { "Content-Type": "application/json" }
      }));
    }
    // 本地静态资源（step.wav 等）交给原始 fetch
    return origFetch(input, init);
  };

  // 幂等请求头（game.js 调用）
  if (typeof window.fruitIdempotencyHeaders !== "function") {
    window.fruitIdempotencyHeaders = function (headers) { return headers || {}; };
  }

  // ---- 初始化：派发初始状态给 game.js ----
  function boot() {
    var s = state();
    window.dispatchEvent(new CustomEvent("fruit:jackpot-pool", { detail: s.jackpot }));
    window.dispatchEvent(new CustomEvent("fruit:game-state", { detail: snapshot(s) }));
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  // 暴露给页面（余额显示等）
  window.WUHU = {
    getState: function () { return state(); },
    setReturnRate: function (rate) { return api("/api/game/set-rate", { rate: rate }); },
    reset: function () { LS.removeItem(SSTATE); boot(); }
  };
})();
