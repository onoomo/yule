/* 本地 toy-sdk 桩：用 localStorage 模拟 B 站玩具云存储，让游戏脱离宿主独立运行。 */
(function () {
  var PREFIX = "moyu_toy_cloud_";
  var LOG = false;
  function log() { if (LOG && console && console.log) console.log("[toy-local]", Array.prototype.slice.call(arguments)); }

  // 生成一个合法的 JWT（payload 带 sub），存档槽位由 sub 决定，这里固定即可。
  function b64url(str) {
    return btoa(unescape(encodeURIComponent(str))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  var SUB = "local-player-0001";
  function makeToken() {
    var header = b64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    var payload = b64url(JSON.stringify({ sub: SUB, exp: 4102444800, iat: 1700000000 }));
    return header + "." + payload + ".localsignature";
  }
  var TOKEN = makeToken();

  // ===== 与主界面共用摸鱼币钱包 =====
  // 主界面游戏存档在 moyu_local_cloud_v1 这个 JSON 的 moyu_solo_v1 字段里，
  // 顶栏余额也以它为准。这里直接读写同一份，保证在线版游戏用主界面的摸鱼币。
  var MAIN_CLOUD = "moyu_local_cloud_v1";
  function mainSolo() {
    try {
      var all = JSON.parse(localStorage.getItem(MAIN_CLOUD) || "{}");
      if (all && typeof all.moyu_solo_v1 === "string") return all.moyu_solo_v1;
    } catch (e) {}
    return null;
  }
  function setMainSolo(val) {
    try {
      var all = JSON.parse(localStorage.getItem(MAIN_CLOUD) || "{}");
      if (!all || typeof all !== "object") all = {};
      all.moyu_solo_v1 = val;
      localStorage.setItem(MAIN_CLOUD, JSON.stringify(all));
    } catch (e) {}
    // 同步 wallet_state_v1 的 solo，让主界面顶栏余额同步变化
    try {
      var ws = JSON.parse(localStorage.getItem("moyu_wallet_state_v1") || "null");
      if (ws && typeof ws === "object") {
        ws.solo = val;
        try { var sv = JSON.parse(val); if (sv && typeof sv.balance === "number") ws.balance = sv.balance; } catch (e) {}
        localStorage.setItem("moyu_wallet_state_v1", JSON.stringify(ws));
      }
    } catch (e) {}
  }
  function soloWithAccess(str) {
    try {
      var o = JSON.parse(str);
      o.rewardClaimed = true; o.accessGranted = true;
      return JSON.stringify(o);
    } catch (e) { return str; }
  }
  // 读取主界面共用钱包的摸鱼币余额
  function mainBalance() {
    var ms = mainSolo();
    if (ms) { try { var o = JSON.parse(ms); if (o && typeof o.balance === "number") return Math.floor(o.balance); } catch (e) {} }
    return null;
  }
  // 把游戏结束后的余额写回主界面共用钱包
  function syncMainBalance(bal) {
    if (typeof bal !== "number" || !isFinite(bal) || bal < 0) return;
    var ms = mainSolo();
    if (!ms) return;
    try {
      var o = JSON.parse(ms);
      if (o && typeof o.balance === "number") {
        o.balance = Math.floor(bal);
        setMainSolo(JSON.stringify(o));
      }
    } catch (e) {}
  }

  var storage = {
    get: function (e) {
      e = e || {};
      var keys = e.keys || [];
      var items = [];
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        var v = localStorage.getItem(PREFIX + k);
        // 摸鱼币钱包：优先读主界面共用存档
        if (k === "moyu_solo_v1") {
          var ms = mainSolo();
          if (ms) v = soloWithAccess(ms);
        }
        if (v === null) {
          // 预置默认存档
          if (k === "moyu_solo_v1") {
            v = JSON.stringify({ v: 2, slot: "0123456789abcdef0123456789abcdef", revision: 1, balance: 2000, spent: 0, rewardClaimed: true, accessGranted: true });
            localStorage.setItem(PREFIX + k, v);
          } else if (k === "moyu_meta_v1") {
            v = JSON.stringify({ v: 1, progress: {}, achieved: 0, grants: 0, days: 0 });
            localStorage.setItem(PREFIX + k, v);
          }
        }
        if (v !== null) items.push({ key: k, value: v });
      }
      log("storage.get", keys, "->", items.length);
      return Promise.resolve({ items: items });
    },
    set: function (e) {
      e = e || {};
      var items = e.items || [];
      for (var i = 0; i < items.length; i++) {
        var key = items[i].key, val = String(items[i].value);
        try { localStorage.setItem(PREFIX + key, val); } catch (err) {}
        if (key === "moyu_solo_v1") setMainSolo(val);
      }
      log("storage.set", items.map(function (x) { return x.key; }));
      return Promise.resolve();
    },
    remove: function (e) {
      e = e || {};
      var keys = e.keys || [];
      for (var i = 0; i < keys.length; i++) {
        try { localStorage.removeItem(PREFIX + keys[i]); } catch (err) {}
      }
      log("storage.remove", keys);
      return Promise.resolve();
    }
  };

  var sharedStorage = {
    get: function (e) { return Promise.resolve({ items: [] }); },
    set: function () { return Promise.resolve(); },
    remove: function () { return Promise.resolve(); }
  };

  var rank = {
    submit: function () { return Promise.resolve(null); },
    list: function () { return Promise.resolve([]); },
    info: function () { return Promise.resolve({ total: 0, list: [] }); },
    my: function () { return Promise.resolve(null); },
    clear: function () { return Promise.resolve(); }
  };

  var ABILITIES = [
    "getCloudStorage", "setCloudStorage", "removeCloudStorage",
    "getSharedStorage", "setSharedStorage", "removeSharedStorage",
    "getIdentityToken", "getUserProfile", "getUserProfile.level",
    "getAbilities", "reportAction", "navigate"
  ];

  var toy = {
    storage: storage,
    sharedStorage: sharedStorage,
    rank: rank,
    getAbilities: function () { return Promise.resolve({ abilities: ABILITIES }); },
    isSupport: function (name) {
      // 游戏会据此决定是否启用某功能；返回 true 让其走完整逻辑（本地桩都已覆盖）。
      if (LOG) log("isSupport", name);
      return Promise.resolve(true);
    },
    checkIdentity: function () { return Promise.resolve({ ok: true }); },
    getIdentityToken: function () { return Promise.resolve({ token: TOKEN }); },
    getUserProfile: function () {
      return Promise.resolve({ name: "摸鱼玩家", avatar: "", level: 1, isLogin: true });
    },
    reportAction: function () { return Promise.resolve(); },
    navigate: function () { return Promise.resolve(); },
    getCloudStorage: function (keys) { return storage.get({ keys: keys || [] }); },
    setCloudStorage: function (obj) {
      var items = Object.keys(obj || {}).map(function (k) { return { key: k, value: obj[k] }; });
      return storage.set({ items: items });
    },
    removeCloudStorage: function (keys) { return storage.remove({ keys: keys || [] }); },
    getContainerState: function () {
      return Promise.resolve({ safeArea: { top: 0, right: 0, bottom: 0, left: 0 }, deviceType: "phone" });
    },
    onContainerChange: function () { return function () {}; },
    onPageClose: function () { return function () {}; },
    getPlayerState: function () { return Promise.resolve({}); },
    onPlayerChange: function () { return function () {}; },
    checkInputSafety: function (e) { return Promise.resolve({ pass: true, text: e && e.text }); },
    getAuthorProfile: function () { return Promise.resolve({}); },
    getAuthorVideos: function () { return Promise.resolve([]); },
    getAuthorVideoRange: function () { return Promise.resolve([]); },
    getAuthorRelation: function () { return Promise.resolve({}); },
    getVideoUserActions: function () { return Promise.resolve({}); },
    getRankList: function () { return Promise.resolve([]); },
    getRankInfo: function () { return Promise.resolve({ total: 0, list: [] }); },
    getMyRank: function () { return Promise.resolve(null); },
    clearScore: function () { return Promise.resolve(); },
    submitScore: function () { return Promise.resolve(); },
    closeBrowser: function () {},
    exitFullscreen: function () { return Promise.resolve(); },
    getIdentityTokenSync: function () { return TOKEN; }
  };


  // 劫持 fetch：把发往原站的 API 请求用本地桩响应，避免 CORS 失败。
  var API_BASE = "https://bz.api.cd2.cn/sbmyj/play/";
  var FAKE_SESSION = "localsession0000000000000000000000000000000"; // 43 chars
  var FAKE_SEAT = "0123456789abcdef0123456789abcdef"; // 32 hex
  function jsonResponse(obj) {
    return Promise.resolve(new Response(JSON.stringify(obj), {
      status: 200, headers: { "Content-Type": "application/json" }
    }));
  }
  var localApi = {};
  window.__toyLocalApi = localApi;

  // ===== 各游戏本地后端（离线开奖） =====
  function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  function ones(n) { var a = []; for (var i = 0; i < n; i++) a.push(1); return a; }
  // 三档奖池（百币/千币/万币）持久化：门票进池、冠军独享领走后补回同档底金
  var WHEEL_POOLS_KEY = "moyu_wheel_pools_v1";
  function wheelPoolsLoad() {
    try {
      var raw = localStorage.getItem(WHEEL_POOLS_KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && o.pools && o.pools[100] != null && o.pools[1000] != null && o.pools[10000] != null) {
          return { pools: o.pools, poolRevision: o.poolRevision || 0 };
        }
      }
    } catch (e) {}
    return { pools: { 100: 100, 1000: 1000, 10000: 10000 }, poolRevision: 0 };
  }
  function wheelPoolsSave(pools, rev) {
    try { localStorage.setItem(WHEEL_POOLS_KEY, JSON.stringify({ pools: pools, poolRevision: rev })); } catch (e) {}
  }
  // 摸鱼金机器人也来玩转盘：按真实时间流逝，机器人陆续买票进三档奖池（持久化累积）
  var WHEEL_BOT_TICK_KEY = "moyu_wheel_bot_ticket_v1";
  function wheelBotTicketFlow() {
    try {
      var wp = wheelPoolsLoad();
      var now = Date.now();
      var raw = localStorage.getItem(WHEEL_BOT_TICK_KEY);
      var last = raw ? Number(raw) : 0;
      if (!last || last > now) last = now - 60000;
      var minutes = Math.floor((now - last) / 60000);
      if (minutes <= 0) return;
      // 每分钟 1~3 位机器人买票（离线补算，单次最多补 60 分钟）
      var TIERS = [100, 1000, 10000];
      var cnt = 0;
      for (var m = 0; m < Math.min(minutes, 60); m++) {
        var n = Math.floor(Math.random() * 3); // 每分钟 0~2 位
        for (var k = 0; k < n; k++) {
          // 偏好：百币档最热门，万币档稀少
          var roll = Math.random();
          var tier = roll < 0.7 ? 100 : (roll < 0.97 ? 1000 : 10000);
          wp.pools[tier] = (wp.pools[tier] || 0) + tier;
          wp.poolRevision = (wp.poolRevision || 0) + 1;
          cnt++;
        }
      }
      localStorage.setItem(WHEEL_BOT_TICK_KEY, String(now));
      if (cnt > 0) wheelPoolsSave(wp.pools, wp.poolRevision);
      if (wheelSt) { wheelSt.pools = wp.pools; wheelSt.poolRevision = wp.poolRevision; }
    } catch (e) {}
  }
  function wheelFreshState() {
    var idx = range(100);
    return { v: 2, game: 0, round: 0, fee: 1000, pool: 1000, until: 0,
      active: false, alive: idx.slice(), scores: ones(100), ranking: idx.slice(),
      last: null, winner: null, reward: 0 };
  }
  // 转盘即玩：本地状态机
  var wheelSt = null;
  function wheelResp() {
    var now = Date.now();
    return {
      seat: FAKE_SEAT, save: wheelSt.save,
      available: wheelSt.available, revision: wheelSt.revision, now: now,
      expiresAt: wheelSt.expiresAt, game: wheelSt.save.game,
      busy: false, expired: false,
      pool: wheelSt.save.pool, pools: wheelSt.pools, poolRevision: wheelSt.poolRevision
    };
  }
  localApi["instant/wheel"] = function (body) {
    body = body || {};
    wheelBotTicketFlow(); // 摸鱼金机器人买票进池（按经过时间补算）
    if (!wheelSt) {
      var wp = wheelPoolsLoad();
      wheelSt = {
        save: wheelFreshState(), available: (mainBalance() != null ? mainBalance() : 2000), revision: 1,
        expiresAt: Date.now() + 90000,
        pools: wp.pools, poolRevision: wp.poolRevision
      };
    }
    var act = body.action;
    if (act && act.type === "start") {
      var fee = act.fee || 1000;
      var st = wheelFreshState();
      st.game = (act.game || 0) + 1;
      st.fee = fee;
      st.pool = fee;
      st.active = true;
      st.round = 1;
      st.until = Date.now() + 90000;
      wheelSt.save = st;
      wheelSt.revision = (body.revision || 1) + 1;
      // 门票全额进当前档奖池（累积制：上局没人夺冠就一直滚大）
      wheelSt.pools[fee] = (wheelSt.pools[fee] || 0) + fee;
      wheelSt.poolRevision = (wheelSt.poolRevision || 0) + 1;
      wheelPoolsSave(wheelSt.pools, wheelSt.poolRevision);
      st.pool = wheelSt.pools[fee];
      wheelSt.expiresAt = Date.now() + 90000;
      dailyInc("wheel"); // 任务：下班转盘转 1 次
      // 入座扣门票（写入主钱包）
      wheelSt.available = Math.max(0, (mainBalance() != null ? mainBalance() : 2000) - fee);
      syncMainBalance(wheelSt.available);
      return wheelResp();
    }
    if (act && act.type === "pick") {
      var st = wheelSt.save;
      if (!st.alive || !st.alive.length) st.alive = range(100);
      if (!st.scores || st.scores.length !== 100) st.scores = ones(100);
      // 本轮开转：30 格 = 14 黑 + 14 红 + 2 绿
      var slot = Math.floor(Math.random() * 30);
      var color = slot === 0 || slot === 15 ? "green" : (slot % 2 ? "red" : "black");
      var alive = st.alive.slice();
      var scores = st.scores.slice();
      var eliminated = [];
      var roundNo = (st.round || 1) + 1;
      // 玩家结算（当轮生效）：押中 +所押分，押错 −所押分，绿格红黑都算错，不押保留
      var pc = act.color, ps = act.stake || 0;
      if (pc && pc !== "pass") {
        scores[0] = pc === color ? (scores[0] || 0) + ps : Math.max(0, (scores[0] || 0) - ps);
      }
      // NPC 结算：每个存活 NPC 本轮各自押红/黑（少数不押），按开出色块同样计分；押分随持有分数缩放
      var npcPickAll = (st.npcPicks || {});
      for (var a = 0; a < alive.length; a++) {
        var idx = alive[a];
        if (idx === 0) continue;
        var npcPick = Math.random() < 0.12 ? "pass" : (Math.random() < 0.5 ? "red" : "black");
        npcPickAll[roundNo + ":" + idx] = npcPick;
        if (npcPick === "pass") continue;
        var ns = Math.max(1, Math.round(((scores[idx] || 1) * (0.15 + Math.random() * 0.35))));
        scores[idx] = npcPick === color ? (scores[idx] || 0) + ns : Math.max(0, (scores[idx] || 0) - ns);
      }
      // 淘汰：积分归零离场（积分用完就离场规则）；玩家也遵守
      var next = alive.filter(function (i) {
        if ((scores[i] || 0) <= 0) { eliminated.push(i); return false; }
        return true;
      });
      // 保底：NPC 至少留 2 人继续（只救 NPC，玩家归零即离场）
      while (next.length < 2 && eliminated.length) {
        eliminated.sort(function (x, y) { return (scores[y] || 0) - (scores[x] || 0); });
        var back = -1;
        for (var bi = 0; bi < eliminated.length; bi++) if (eliminated[bi] !== 0) { back = eliminated.splice(bi, 1)[0]; break; }
        if (back < 0) break;
        scores[back] = 1;
        next.push(back);
      }
      var ranking = range(100).sort(function (x, y) { return (scores[y] || 0) - (scores[x] || 0); });
      st.ranking = ranking;
      st.alive = next;
      st.scores = scores;
      st.round = roundNo;
      st.npcPicks = npcPickAll;
      var finished = ((scores[0] || 0) <= 0 && next.indexOf(0) < 0) || roundNo >= 10 || next.length <= 1;
      st.active = !finished;
      st.last = {
        slot: slot, color: color, round: roundNo,
        alive: next.slice(), eliminated: eliminated.slice(), scores: scores.slice(),
        ranking: ranking.slice()
      };
      if (finished) {
        var champ = next.slice().sort(function (x, y) { return (scores[y] || 0) - (scores[x] || 0); })[0];
        st.winner = champ != null ? champ : null;
        st.reward = champ === 0 ? st.pool : 0;
        if (champ === 0) {
          // 冠军独享：领走该档全部奖池
          var bal = (mainBalance() != null ? mainBalance() : 0) + st.pool;
          syncMainBalance(bal);
          wheelSt.available = bal;
          // 系统随即补回一张同档门票的底金，奖池继续滚动
          wheelSt.pools[st.fee] = st.fee;
          wheelSt.poolRevision = (wheelSt.poolRevision || 0) + 1;
          wheelPoolsSave(wheelSt.pools, wheelSt.poolRevision);
          st.pool = wheelSt.pools[st.fee];
        }
      }
      wheelSt.revision = (body.revision || wheelSt.revision) + 1;
      wheelSt.expiresAt = Date.now() + 90000;
      return wheelResp();
    }
    if (act && act.type === "leave") {
      var resp = wheelResp();
      wheelSt = null;
      return resp;
    }
    return wheelResp();
  };
  var origFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    if (url.indexOf(API_BASE) === 0) {
      var ep = url.slice(API_BASE.length).split("?")[0];
      var body = {};
      try { body = JSON.parse((init && init.body) || "{}"); } catch (e) {}
      window.__lastBody = window.__lastBody||[]; window.__lastBody.push({ep:ep,body:body});
      if (ep === "session") {
        return jsonResponse({ session: FAKE_SESSION, expiresAt: Math.floor(Date.now() / 1000) + 86400 });
      }
      if (ep === "notice") {
        return jsonResponse({ notice: "", version: "local" });
      }
      if (ep === "open") {
        return jsonResponse({ seat: FAKE_SEAT });
      }
      if (typeof localApi[ep] === "function") {
        return jsonResponse(localApi[ep](body));
      }
      return jsonResponse({ ok: true });
    }
    return origFetch(input, init);
  };

  // ===== 带薪暴富机（slots）即玩本地后端 =====
  var slotSyms = ["pillow","gamepad","coffee","headphones","tea","phone","A","K","O","J","10","fish","boss"];
  var slotSt = null;
  // ===== 原版权威赔率表（基础奖值，按连到 3/4/5/6 列）=====
  // 来源：摸鱼电玩城 Toy 66018575907840 官方玩法说明「奖励表」
  var SLOT_PAY = {
    pillow:[30,40,50,80], gamepad:[20,25,30,50], coffee:[10,25,30,40],
    headphones:[8,15,20,30], tea:[6,10,12,15], phone:[6,10,12,15],
    A:[4,6,8,10], K:[4,6,8,10], O:[1,2,3,4], J:[1,2,3,4], "10":[1,2,3,4]
  };
  // 原版盘面权重：低价值图案(O/J/10)高频、高价值物品稀有，金鱼/老板为特殊符号
  var SLOT_BASE = { pillow:6, gamepad:7, coffee:8, headphones:9, tea:10,
                    phone:10, A:10, K:10, O:10, J:10, "10":10 };
  function randSym() {
    // 高价值图案(基础奖值>=10)权重×0.35，使 RTP≈98%（含 20 分兑 1 枚取整损失）
    if (!randSym.bag) {
      var baseW = {}, tot = 0;
      slotSyms.forEach(function (s) {
        if (s === "fish" || s === "boss") return;
        var w = SLOT_BASE[s] * (SLOT_PAY[s][0] >= 10 ? 0.35 : 1);
        baseW[s] = w; tot += w;
      });
      var scale = 0.96 / tot; // 96% 留给普通图案，3% 金鱼、1% 老板
      var bag = [];
      slotSyms.forEach(function (s) {
        var cnt;
        if (s === "fish") cnt = 12;   // 金鱼稀缺：免费转触发符号，权重降低避免频繁触发
        else if (s === "boss") cnt = 10;
        else cnt = Math.round(baseW[s] * scale * 1000);
        for (var i = 0; i < cnt; i++) bag.push(s);
      });
      randSym.bag = bag;
    }
    var bag = randSym.bag;
    return bag[Math.floor(Math.random() * bag.length)];
  }
  // 生成一个普通盘面（36 格符号）
  function randGrid() {
    var g = [];
    for (var i = 0; i < 36; i++) g.push(randSym());
    return g;
  }
  // ===== 原版长图案与框 =====
  // block: {start, size(2/3/4), frame(null|silver|gold)}
  // 长图案占据 start, start+6, start+12...（同列向下 size 格），无论多高只算 1 个图案。
  // 第 2~5 列（col 1~4）才可能出现长图案/框/老板。
  function makeBoard() {
    var g = randGrid(), blocks = [];
    var occupied = {}; // 已被长图案占用的格子索引
    // 每局 0~2 个长图案，其中一部分带银框、极少数带金框
    var n = Math.random() < 0.55 ? 1 : (Math.random() < 0.35 ? 2 : 0);
    for (var k = 0; k < n; k++) {
      var col = 1 + Math.floor(Math.random() * 4); // 第2~5列
      var size = 2 + Math.floor(Math.random() * 3); // 2~4 格
      var maxRow = 6 - size; // 起始行范围，保证不越界
      var row = Math.floor(Math.random() * (maxRow + 1));
      var start = row * 6 + col, ok = true;
      for (var r = 0; r < size; r++) if (occupied[start + r * 6]) { ok = false; break; }
      if (!ok) continue;
      // 选一个普通图案（非金鱼/老板）作为长图案符号，整条同符号
      var sym;
      do { sym = randSym(); } while (sym === "fish" || sym === "boss");
      var frame = null;
      var roll = Math.random();
      if (roll < 0.30) frame = "silver";       // 30% 银框
      else if (roll < 0.36) frame = "gold";    // 6% 金框
      for (var r2 = 0; r2 < size; r2++) { g[start + r2 * 6] = sym; occupied[start + r2 * 6] = true; }
      blocks.push({ start: start, size: size, frame: frame });
    }
    return { grid: g, blocks: blocks };
  }
  // 统计某列里某图案的"图案数"：长图案整条只算 1 个。
  // 老板(boss)可替代除金鱼外任何图案。
  function colPatternCount(grid, blocks, col, sym) {
    var count = 0, covered = {};
    // 长图案：若其顶部格在本列且符号匹配（或被老板替代视作任意），整条只 +1
    for (var i = 0; i < blocks.length; i++) {
      var b = blocks[i];
      if (b.start % 6 !== col) continue;
      var bs = grid[b.start];
      if (bs === sym || bs === "boss") { count += 1; for (var r = 0; r < b.size; r++) covered[b.start + r * 6] = 1; }
    }
    // 普通格
    for (var r2 = 0; r2 < 6; r2++) {
      var idx = r2 * 6 + col;
      if (covered[idx]) continue;
      var s = grid[idx];
      if (s === sym || s === "boss") count += 1;
    }
    return count;
  }
  // 统计盘面金鱼数（原版：集齐 4 条触发免费旋转，每多 1 条再送 2 次）
  function countFish(grid) {
    var n = 0;
    for (var i = 0; i < 36; i++) if (grid[i] === "fish") n++;
    return n;
  }
  // 原版免费转次数：4 条=12 次，5 条=14 次，6 条=16 次（chunk-XSJUW72S 的 n(e)=12+2*(e-4)）
  function freeSpinCount(fish) { return fish < 4 || fish > 6 ? 0 : 12 + 2 * (fish - 4); }
  function slotFresh() {
    var b0 = makeBoard();
    return {
      balance: (mainBalance() != null ? mainBalance() : 2000), pot: 50000, revision: 1, seat: FAKE_SEAT,
      stats: { spentCents: 0, wonCents: 0 },
      state: { grid: b0.grid, blocks: b0.blocks, bet: 20, free: 0, freeWin: 0, multiplier: 1, points: 0 }
    };
  }
  // 构造一帧合法盘面：游戏动画需要 grid/blocks/nextGrid/nextBlocks/from/lines/win/points/multiplier
  function slotFrame(grid, blocks, nextGrid, nextBlocks, from, win, lines, points, multiplier) {
    return {
      grid: grid.slice(), blocks: blocks.map(function(b){ return {start:b.start,size:b.size,frame:b.frame}; }),
      nextGrid: (nextGrid || grid).slice(),
      nextBlocks: (nextBlocks || blocks).map(function(b){ return {start:b.start,size:b.size,frame:b.frame}; }),
      from: from || grid.map(function(_, i) { return i; }),
      win: win, points: points || 0, multiplier: multiplier || 1, lines: lines || []
    };
  }
  // 对盘面做一次消除+升级+下落，返回下一帧；无中奖则返回 null。
  // 规则：普通图案先消除；带框长图案原位升级（银→金→百搭老板）；
  //       百搭老板替代除金鱼外任何图案；上方图案下落、空位从顶部补齐。
  function cascadeStep(grid, blocks, syms) {
    // 统计每列命中图案数（长图案只算 1 个，老板可替代）
    var markedLines = [], hitCells = {};
    var anyWin = false;
    syms.forEach(function (sym) {
      var cnt = [];
      for (var c = 0; c < 6; c++) cnt[c] = colPatternCount(grid, blocks, c, sym);
      if (!cnt[0]) return;
      var cols = 1;
      while (cols < 6 && cnt[cols] > 0) cols++;
      if (cols < 3) return;
      anyWin = true;
      var ways = 1;
      for (var c2 = 0; c2 < cols; c2++) ways *= cnt[c2];
      var idxs = [];
      for (var c3 = 0; c3 < cols; c3++) {
        for (var r = 0; r < 6; r++) {
          var idx = r * 6 + c3;
          // 命中该图案或老板，且不是被长图案覆盖的重复格
          if (grid[idx] === sym || grid[idx] === "boss") idxs.push(idx);
        }
      }
      markedLines.push({ sym: sym, cols: cols, ways: ways, indices: idxs });
      idxs.forEach(function (x) { hitCells[x] = 1; });
    });
    if (!anyWin) return null;
    return { markedLines: markedLines, hitCells: hitCells };
  }
  // 执行升级+下落，产出 nextGrid/nextBlocks/from
  function collapseBoard(grid, blocks, hitCells, fishBoost) {
    var nextBlocks = [];
    var upgrades = []; // {idx, toSym, frame}
    blocks.forEach(function (b) {
      var topHit = !!hitCells[b.start];
      if (!topHit) { nextBlocks.push({start:b.start,size:b.size,frame:b.frame}); return; }
      // 顶部命中：升级。银→金（同高随机金框图案）；金→百搭老板（每格变 1 个老板）
      if (b.frame === "silver") {
        var newSym; do { newSym = randSym(); } while (newSym === "fish" || newSym === "boss");
        for (var r = 0; r < b.size; r++) upgrades.push({ idx: b.start + r * 6, sym: newSym });
        nextBlocks.push({start:b.start,size:b.size,frame:"gold"});
      } else if (b.frame === "gold") {
        for (var r2 = 0; r2 < b.size; r2++) upgrades.push({ idx: b.start + r2 * 6, sym: "boss" });
        // 变老板后不再是长图案框
      } else {
        // 无框长图案被消除（不升级）
        for (var r3 = 0; r3 < b.size; r3++) upgrades.push({ idx: b.start + r3 * 6, sym: null });
      }
    });
    var ng = grid.slice();
    upgrades.forEach(function (u) { ng[u.idx] = u.sym; });
    // 普通格（非长图案、非升级）被消除的置 null
    for (var i = 0; i < 36; i++) {
      if (hitCells[i] && ng[i] !== "boss" && ng[i] !== "fish") {
        // 只有当它不在保留的长图案里才消除
        var keep = false;
        for (var j = 0; j < blocks.length; j++) {
          var b2 = blocks[j];
          if (b2.frame === "silver" && hitCells[b2.start]) {
            for (var r = 0; r < b2.size; r++) if (b2.start + r * 6 === i) keep = true;
          }
        }
        if (!keep) ng[i] = null;
      }
    }
    // 下落：每列把非 null 的符号沉底，空位从顶部用新随机符号补齐；from 记录来源
    var nextGrid = new Array(36), from = new Array(36), fishAdded = 0;
    for (var c = 0; c < 6; c++) {
      var colVals = [], colFrom = [];
      for (var r = 0; r < 6; r++) { colVals.push(ng[r * 6 + c]); colFrom.push(r * 6 + c); }
      var write = 5;
      for (var r2 = 5; r2 >= 0; r2--) {
        if (colVals[r2] !== null && colVals[r2] !== undefined) {
          nextGrid[write * 6 + c] = colVals[r2];
          from[write * 6 + c] = colFrom[r2];
          write--;
        }
      }
      while (write >= 0) {
        // 火焰补图：每轮消除最多补 1 条金鱼，避免无限叠加导致免费转死循环
        if (fishBoost > 0 && fishAdded < 1 && Math.random() < fishBoost) {
          nextGrid[write * 6 + c] = "fish"; fishAdded++;
        } else {
          nextGrid[write * 6 + c] = randSym();
        }
        from[write * 6 + c] = -1 - write; // 顶部补位，负数表示新符号
        write--;
      }
    }
    return { nextGrid: nextGrid, nextBlocks: nextBlocks, from: from };
  }
  localApi["instant/slots"] = function (body) {
    body = body || {};
    if (!slotSt) slotSt = slotFresh();
    // ===== 本次是否免费转：state.free>0 时前端强制用存档 bet 且不扣币 =====
    var isFree = (slotSt.state.free || 0) > 0;
    if (body.bet || isFree) {
      var bet = isFree ? slotSt.state.bet : body.bet;
      var cost = isFree ? 0 : bet;
      if (!isFree) dailyInc("slots"); // 任务：带薪暴富机玩 1 局（仅付费转计数）

      var grid, blocks, isGP = false;
      // ===== 全盘金鱼 GP：仅付费转，每投入 1 枚 2000 分之 1 独立机会 =====
      if (!isFree && Math.random() < bet / 2000) {
        isGP = true;
        grid = new Array(36);
        for (var g = 0; g < 36; g++) grid[g] = "fish";
        blocks = [];
      } else {
        var board = makeBoard();
        grid = board.grid; blocks = board.blocks;
      }
      // ===== 原版算法：从左往右连，同一图案连续出现≥3列即中奖 =====
      // 长图案整条只算 1 个图案；老板可替代除金鱼外任何图案；路数=每列命中数相乘
      // 带框长图案中奖后原位升级（银→金→百搭老板），普通图案消除下落，连消级联
      // 每路积分 = 基础奖值(按连到的列数) × 路数 × 平衡系数 × 倍率；每 20 分兑 1 枚
      var syms = ["pillow","gamepad","coffee","headphones","tea","phone","A","K","O","J","10"];
      var cascades = [], pointsEarned = 0, curGrid = grid, curBlocks = blocks;
      var step = 0, mult = isFree ? (slotSt.state.multiplier || 1) : 1;
      while (step < 12) {
        var res = cascadeStep(curGrid, curBlocks, syms);
        if (!res) break;
        var stepPts = 0;
        res.markedLines.forEach(function (ml) {
          // 赔率表值×路数×1.3 平衡系数（RTP≈94.6%），免费转再乘本轮倍率
          stepPts += SLOT_PAY[ml.sym][Math.min(ml.cols, 6) - 3] * 1.3 * ml.ways;
        });
        stepPts *= mult;
        pointsEarned += stepPts;
        var frameLines = res.markedLines.map(function (ml) {
          return { ways: ml.ways, indices: ml.indices };
        });
        // 火焰补图：盘面已有 2~3 条金鱼时，消除后有机会补出第 4 条（每轮最多补 1 条）
        var fishNow = countFish(curGrid);
        var fishBoost = (fishNow === 2 || fishNow === 3) ? 0.35 : 0;
        var col = collapseBoard(curGrid, curBlocks, res.hitCells, fishBoost);
        cascades.push(slotFrame(curGrid, curBlocks, col.nextGrid, col.nextBlocks, col.from, 0, frameLines, stepPts, Math.min(mult, 10)));
        curGrid = col.nextGrid;
        curBlocks = col.nextBlocks;
        mult = Math.min(mult + 1, 10); // 每消一轮倍率 +1，封顶 ×10（同轮多种图案只加 1）
        step++;
      }
      // 无中奖时也要有一帧，展示盘面（含长图案/框/金鱼）
      if (cascades.length === 0) {
        cascades.push(slotFrame(grid, blocks, grid, blocks, null, 0, [], 0, mult));
      }
      // 每 20 分兑 1 枚，余分累计到下转；把最后一帧 win 设为本次到账枚数供前端播报
      var prevPoints = slotSt.state.points || 0;
      var totalPoints = prevPoints + pointsEarned;
      var coins = Math.floor(totalPoints / 20);
      var remainPoints = totalPoints % 20;
      var win = coins;
      // 即玩体验币：单转封顶投入的 100 倍，避免极端连消+倍率叠出天文数字
      if (!isFree) win = Math.min(win, bet * 100);
      var delta = win - cost;

      if (isGP) {
        // 全盘金鱼：直接发放整个奖池，单转只领一次，不叠加普通奖励或免费转
        win = slotSt.pot || 50000;
        delta = win - cost;
        slotSt.pot = 50000; // 中奖后奖池补回起始值 5 万
        remainPoints = 0;
        coins = 0;
      }

      slotSt.balance += delta;
      slotSt.revision += 1;
      if (!isFree) slotSt.stats.spentCents += bet * 100;
      slotSt.stats.wonCents += win * 100;

      // 关键：state 必须保存最后一帧消除/升级/下落后的盘面，供前端 still 重绘与下一转起滚
      var lastFrame = cascades[cascades.length - 1];
      slotSt.state.grid = lastFrame.nextGrid.slice();
      slotSt.state.blocks = lastFrame.nextBlocks.map(function(b){ return {start:b.start,size:b.size,frame:b.frame}; });
      slotSt.state.bet = bet;
      slotSt.state.points = remainPoints;
      slotSt.state.multiplier = mult;

      // ===== 免费转结算 =====
      var freeAdded = 0, freeEnded = false, freeTotal = 0, nextFree = slotSt.state.free || 0;
      if (isFree) {
        // 免费转：本轮不扣币，累计到 freeWin；消耗 1 次，用完则结束
        slotSt.state.freeWin = (slotSt.state.freeWin || 0) + win;
        freeTotal = slotSt.state.freeWin;
        // 免费转中若再次集齐 5+ 金鱼，次数继续叠加（原版"免费转中再次触发，次数继续叠加"），
        // 但设总次数上限 50 且倍率封顶 ×10，避免极端情况下无限循环。
        var fishFree = countFish(slotSt.state.grid);
        if (fishFree >= 5 && nextFree < 50 && Math.random() < 0.25) {
          var add = freeSpinCount(Math.min(6, fishFree));
          nextFree += add; freeAdded = add;
        }
        nextFree = Math.max(0, nextFree - 1);
        if (nextFree === 0) { freeEnded = true; slotSt.state.freeWin = 0; slotSt.state.multiplier = 1; }
        slotSt.state.free = nextFree;
      } else if (!isGP) {
        // 付费转：连消结束后集齐 4 条金鱼 → 自动开始免费旋转
        var fishPaid = countFish(slotSt.state.grid);
        freeAdded = freeSpinCount(fishPaid);
        if (freeAdded) {
          nextFree += freeAdded;
          slotSt.state.free = nextFree;
          slotSt.state.multiplier = 1; // 免费转倍率从 ×1 开始
          slotSt.state.freeWin = 0;
        }
      }

      lastFrame.win = win;
      slotSt.result = {
        kind: isGP ? "gp" : (isFree ? "free" : "paid"),
        cost: cost, win: win, freeTotal: freeTotal, freeAdded: freeAdded,
        freeEnded: freeEnded, gp: isGP, cascades: cascades, pointsEarned: pointsEarned
      };
      slotSt.delta = delta;
    }
    syncMainBalance(slotSt.balance);
    var out = JSON.parse(JSON.stringify(slotSt));
    return out;
  };
// 存档模式 slots/wheel：复用即时后端的状态结构，供主界面入口直达
  localApi["wallet/slots"] = function (body) { return localApi["instant/slots"](body); };
  localApi["wallet/wheel"] = function (body) { return localApi["instant/wheel"](body); };
  localApi["wallet/wheel-pool"] = function () {
    if (!wheelSt) return { pool: 1000, pools: { 100: 100, 1000: 1000, 10000: 10000 }, poolRevision: 0 };
    return { pool: wheelSt.save.pool, pools: wheelSt.pools, poolRevision: wheelSt.poolRevision };
  };

  // ===== 摸鱼矿场本地后端 =====
  var mineSt = null;
  var MINE_DAY = 86400;
  function mineFresh() {
    var lv = [
      { power: 10, price: 0 }, { power: 11, price: 500 }, { power: 12, price: 1000 },
      { power: 15, price: 2000 }, { power: 18, price: 4000 }, { power: 22, price: 8000 }
    ];
    return {
      revision: 1, balance: (mainBalance() != null ? mainBalance() : 2000), claimable: 0, remainingSeconds: MINE_DAY, active: false,
      level: 0, power: 10, totalPower: 1427, players: 113, pool: 17748000, daily: 11300, lastStatTick: Math.floor(Date.now()/1000),
      estimate: 1440, name: "摸鱼玩家", price: 500, serverTime: Math.floor(Date.now()/1000),
      coinRate: 1440 / MINE_DAY, coinFraction: 0, nextCoinSeconds: 60, nextCoinMinutes: null, nextPower: 11,
      needsStart: true, efficiency: 100, stage: 0, runtimeSeconds: 0, ageSeconds: 0,
      cleanInSeconds: 0, maintenanceFee: 0, feePaid: 0, reserveBudget: 0, lastClean: Math.floor(Date.now()/1000), botOn: 55
    };
  }
  // 按真实经过时间推进待领币（与前端 ct() 的展示保持一致）
  function mineAccrue(st) {
    var now = Math.floor(Date.now() / 1000);
    var elapsed = Math.max(0, now - (st.serverTime || now));
    if (st.active && elapsed > 0) {
      var secs = Math.min(elapsed, st.remainingSeconds);
      var prog = (st.coinFraction || 0) + secs * st.coinRate;
      var whole = Math.floor(prog);
      st.claimable = (st.claimable || 0) + whole;
      st.coinFraction = prog - whole;
      st.remainingSeconds = Math.max(0, st.remainingSeconds - secs);
      st.runtimeSeconds = (st.runtimeSeconds || 0) + secs;
      st.ageSeconds = (st.ageSeconds || 0) + secs;
    }
    // 屏幕「下一枚币」倒计时持久化：按当前币进度 coinFraction 推算剩余秒数，
    // 重进矿场时接着走，不再从满格 01:00 重新开始（与待领币离线补算保持一致）
    if (st.active && st.coinRate > 0) {
      st.nextCoinSeconds = Math.max(1, Math.ceil((1 - (st.coinFraction || 0)) / st.coinRate));
    }
    st.serverTime = now;
    // ===== 原版清理规则 =====
    // 1) 清理冷却：上次清理后 24 小时倒计时，倒计时未走完不能清理
    // 2) 积灰：距上次清理超过 3 天开始掉效率，每多 1 天升 1 档（最多 6 档"长期闲置"）
    // 3) 6 档停机：领取时扣 10% 维护费，清理后恢复满效率
    var age = st.ageSeconds || 0;
    st.cleanInSeconds = Math.max(0, (st.lastClean || now) + MINE_DAY - now);
    var days = age / MINE_DAY;
    var stage = days >= 3 ? Math.min(6, Math.floor(days) - 2) : 0;
    st.stage = stage;
    st.efficiency = stage === 0 ? 100 : Math.max(0, 100 - stage * 18);
    st.maintenanceFee = stage >= 6 ? Math.min(st.claimable || 0, Math.ceil((st.claimable || 0) * 0.1)) : 0;
    // ===== 全服统计：每过 1 小时随机变动一次（离线按经过小时补算） =====
    var statTick = st.lastStatTick || now;
    var hours = Math.floor((now - statTick) / 3600);
    if (hours > 0) {
      st.lastStatTick = statTick + Math.min(hours, 72) * 3600;
      for (var h = 0; h < Math.min(hours, 72); h++) {
        // 摸鱼金机器人也来挖矿：每小时 40~70 个机器人开机/下机
        st.botOn = Math.max(40, Math.min(70, (st.botOn == null ? 55 : st.botOn) + Math.round(Math.random() * 12 - 6)));
        // 开机人数：113 上下小幅漂移（80~150，含机器人）
        st.players = Math.max(80, Math.min(150, (st.players || 113) + Math.round(Math.random() * 10 - 4.5)));
        // 全服算力：随人数按每人约 11.8~14 浮动（机器人贡献其中一部分）
        st.totalPower = Math.max(1, Math.round(st.players * (11.8 + Math.random() * 2.2)));
        // 全服日产：约每人 7.2~8.8 枚
        st.daily = Math.round(st.totalPower * (7.2 + Math.random() * 1.6));
        // 全服矿池：每小时新增 0.6~3 万，机器人挖矿领币按其份额消耗（约占日产 5 成）
        var inflow = Math.round(6000 + Math.random() * 24000);
        var botClaim = Math.round((st.botOn || 55) * (st.daily || 8000) / (st.players || 113) * 0.5);
        st.pool = Math.max(1000000, (st.pool || 17748000) + inflow - botClaim);
      }
    }
    // 兜底：全服日产不允许为 0
    if (!st.daily && st.totalPower) st.daily = Math.round(st.totalPower * 8);
  }
  localApi["wallet/mine"] = function (body) {
    body = body || {};
    if (!mineSt) {
      // 持久化恢复：重进不重置（24小时清理倒计时、积灰、运行时长都保留）
      var raw = null;
      try { raw = localStorage.getItem("moyu_mine_state_v1"); } catch (e) {}
      if (raw) {
        try {
          var o = JSON.parse(raw);
          if (o && typeof o.revision === "number") {
            // 旧存档缺字段时用出厂默认值补齐，避免 UI 校验失败把进度清零
            var defs = mineFresh();
            for (var dk in defs) if (o[dk] === undefined && !(o[dk] === 0 || o[dk] === false)) o[dk] = defs[dk];
            o.revision = (o.revision || 0) + 1; // 版本号抬升，过 UI 存档校验
            mineSt = o;
            if (mainBalance() != null) mineSt.balance = mainBalance();
            // 旧版存档迁移：全服统计从旧默认值(矿池1万/100人/日产0)升级为新模拟值
            if (!mineSt.players || mineSt.players === 100 || !mineSt.totalPower || mineSt.totalPower === 100 || !mineSt.daily) {
              mineSt.pool = mineSt.pool && mineSt.pool > 100000 ? mineSt.pool : 17748000;
              mineSt.players = 113; mineSt.totalPower = 1427; mineSt.daily = 11300;
            }
            // 没有 lastStatTick 时视为 1 小时前，读档立即刷新一次全服统计
            if (!mineSt.lastStatTick) mineSt.lastStatTick = Math.floor(Date.now() / 1000) - 3600;
          }
        } catch (e) {}
      }
      if (!mineSt) mineSt = mineFresh();
    }
    var act = body.action || body.type;
    if (act === "start") {
      mineSt.active = true; mineSt.needsStart = false;
      mineSt.serverTime = Math.floor(Date.now()/1000);
      mineSt.revision += 1;
    } else {
      // 读存档 / 其它动作：先按时间结算待领币
      mineAccrue(mineSt);
      if (act === "claim") {
        // 6 档"长期闲置"（stage 6）：领取扣 10% 维护费
        var fee = mineSt.maintenanceFee || 0;
        fee = Math.min(fee, mineSt.claimable || 0);
        mineSt.balance += (mineSt.claimable || 0) - fee;
        mineSt.claimable = 0; mineSt.coinFraction = 0; mineSt.maintenanceFee = 0;
        mineSt.revision += 1;
        dailyInc("mine"); // 任务：摸鱼矿场收矿 1 次
      } else if (act === "upgrade") {
        // 完整 11 档（与前端 et 等级表一致）：办公电脑→超级计算机，满级 Lv.10
        var lv = [500,1000,2000,4000,8000,10000,20000,40000,80000,100000];
        var pw = [10,11,12,15,18,22,26,30,36,44,54];
        if (mineSt.level < 10) {
          var price = lv[mineSt.level];
          if (mineSt.balance >= price) {
            mineSt.balance -= price; mineSt.level += 1;
            mineSt.power = pw[mineSt.level];
            mineSt.price = mineSt.level < 10 ? lv[mineSt.level] : null;
            mineSt.nextPower = mineSt.level < 10 ? pw[mineSt.level + 1] : null;
            mineSt.coinRate = (1440 * mineSt.power / 10) / MINE_DAY;
            mineSt.estimate = 1440 * mineSt.power / 10;
          }
        }
        mineSt.revision += 1;
      } else if (act === "clean" || act === "maintain") {
        // 只有 24 小时冷却倒计时走完（cleanInSeconds <= 0）才允许清理
        if ((mineSt.cleanInSeconds || 0) <= 0) {
          var now2 = Math.floor(Date.now() / 1000);
          mineSt.lastClean = now2; mineSt.ageSeconds = 0;
          mineSt.cleanInSeconds = MINE_DAY;
          mineSt.efficiency = 100; mineSt.stage = 0; mineSt.maintenanceFee = 0;
          mineSt.revision += 1;
        }
      }
    }
    syncMainBalance(mineSt.balance);
    try { localStorage.setItem("moyu_mine_state_v1", JSON.stringify(mineSt)); } catch (e) {}
    return JSON.parse(JSON.stringify(mineSt));
  };
  // ===== 统一本地钱包（存档模式前置） =====
  var WALLET_KEY = "moyu_solo_v1";
  var ACCOUNT = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"; // 64 hex
  function hex32() {
    var s = ""; for (var i = 0; i < 32; i++) s += Math.floor(Math.random() * 16).toString(16);
    return s;
  }
  function walletFresh() {
    return { v: 2, slot: hex32(), revision: 1, balance: 2000, spent: 0, rewardClaimed: false };
  }
  function getWalletSave() {
    // 以主界面共用钱包的余额为准（moyu_local_cloud_v1.moyu_solo_v1）
    var ms = mainSolo();
    if (ms) {
      try {
        var o = JSON.parse(ms);
        if (o && typeof o.balance === "number") {
          var w = { v: 2, slot: o.slot || hex32(), revision: o.revision || 1,
            balance: Math.floor(o.balance), spent: o.spent || 0, rewardClaimed: true };
          localStorage.setItem("moyu_wallet_v2", JSON.stringify(w));
          return w;
        }
      } catch (e) {}
    }
    var raw = localStorage.getItem("moyu_wallet_v2");
    if (raw) { try { return JSON.parse(raw); } catch (e) {} }
    var w2 = walletFresh();
    localStorage.setItem("moyu_wallet_v2", JSON.stringify(w2));
    setMainSolo(JSON.stringify(w2));
    return w2;
  }
  function setWalletSave(w) {
    localStorage.setItem("moyu_wallet_v2", JSON.stringify(w));
    // 写回主界面共用钱包，顶栏余额同步
    if (w) setMainSolo(JSON.stringify(w));
  }
  function walletReadResp() {
    var w = getWalletSave();
    w.rewardClaimed = true; w.accessGranted = true;
    var items = {};
    items[WALLET_KEY] = JSON.stringify(w);
    items["moyu_meta_v1"] = JSON.stringify({ v: 1, progress: {}, achieved: 0, grants: 0, days: 0 });
    return { account: ACCOUNT, privateEntry: true, maskVersion: 1, maskProfile: null,
      items: items, hallProfile: { nickname: "摸鱼玩家", avatar: "https://i0.hdslb.com/bfs/face/8fd7c1e02b12207faf95b78514d046593aed07bd.jpg", level: 1 } };
  }
  localApi["wallet/read"] = function () { return walletReadResp(); };
  localApi["wallet/save"] = function (body) {
    if (body && body.items && body.items[WALLET_KEY]) {
      try { setWalletSave(JSON.parse(body.items[WALLET_KEY])); } catch (e) {}
    }
    return { ok: true };
  };
  localApi["wallet/release"] = function () { return { ok: true }; };
  localApi["public-pool"] = function () {
    return { hall: true, pools: { pusher: 100000, slots: 100000, wheel: 100000 } };
  };
  // ===== 每日任务本地后端（离线版：进度置满，可领取） =====
  var DAILY_TASKS = [
    { id: "checkin", bit: 1, reward: 20, field: null, goal: 1 },
    { id: "cashout", bit: 2, reward: 30, field: "slots", goal: 1 },
    { id: "paid", bit: 4, reward: 40, field: "gold", goal: 1 },
    { id: "spins", bit: 8, reward: 50, field: "mine", goal: 1 },
    { id: "wheel", bit: 16, reward: 60, field: "wheel", goal: 1 }
  ];
  var DAILY_KEY = "moyu_daily_v1";
  function dayNum(ts) { return Math.floor((ts + 288e5) / 864e5); }
  function dailyLoad() {
    var day = dayNum(Date.now());
    var st = null;
    try { var raw = localStorage.getItem(DAILY_KEY); st = raw ? JSON.parse(raw) : null; } catch (e) {}
    if (!st || st.v !== 1 || st.day !== day) {
      st = { v: 1, day: day, claimed: 0, slots: 0, gold: 0, mine: 0, wheel: 0 };
    }
    ["slots", "gold", "mine", "wheel"].forEach(function (f) { if (typeof st[f] !== "number") st[f] = 0; });
    try { localStorage.setItem(DAILY_KEY, JSON.stringify(st)); } catch (e) {}
    return st;
  }
  // 真实任务进度：游戏内行为发生时 +1（封顶 99，防刷）
  function profileInc(field, n) {
    // 累计成长档案：图鉴/成就/成长任务的长期数据源（跨天累计，不清零）
    var st = null;
    try { var raw = localStorage.getItem("moyu_profile_v1"); st = raw ? JSON.parse(raw) : null; } catch (e) {}
    if (!st || st.v !== 1) st = { v: 1, plays: { slots: 0, gold: 0, mine: 0, wheel: 0, race: 0 }, claimedGrowth: 0 };
    if (!st.plays) st.plays = {};
    if (typeof st.plays[field] !== "number") st.plays[field] = 0;
    st.plays[field] += (n || 1);
    try { localStorage.setItem("moyu_profile_v1", JSON.stringify(st)); } catch (e) {}
  }
  function dailyInc(field, n) {
    if (!field) return;
    profileInc(field, n); // 累计成长档案同步 +1
    var st = dailyLoad();
    if ((st[field] || 0) >= 99) return;
    st[field] = (st[field] || 0) + (n || 1);
    try { localStorage.setItem(DAILY_KEY, JSON.stringify(st)); } catch (e) {}
  }
  function taskDone(st, t) { return !t.field || (st[t.field] || 0) >= t.goal; }
  function dailyResp(body) {
    body = body || {};
    var st = dailyLoad();
    var w = getWalletSave();
    var bal = w.balance || 0;
    var rev = 1;
    if (body.task) {
      var targets = body.task === "all" ? DAILY_TASKS : DAILY_TASKS.filter(function (t) { return t.id === body.task; });
      var gain = 0;
      targets.forEach(function (t) {
        if (!(st.claimed & t.bit) && taskDone(st, t)) { st.claimed |= t.bit; gain += t.reward; }
      });
      if (gain > 0) { bal += gain; w.balance = bal; setWalletSave(w); }
      rev = (body.revision || 1) + 1;
      try { localStorage.setItem(DAILY_KEY, JSON.stringify(st)); } catch (e) {}
    }
    return { state: st, balance: bal, revision: rev, now: Date.now() };
  }
  localApi["daily"] = dailyResp;
  localApi["wallet/daily"] = dailyResp;
  localApi["wallet/entry"] = function (body) {
    var g = (body && body.game) || "gold";
    return { game: g, unlocked: true, followExempt: true,
      task: { id: "spin", bvid: "local", action: "spin", goal: 1 }, checkRef: "local" };
  };
  localApi["wallet/admit"] = function (body) {
    return { game: (body && body.game) || "gold", unlocked: true, changed: false };
  };
  localApi["wallet/check"] = function () { return { ok: true }; };
  // 手动触发：底部按钮「机器人交易」= 立即跑一批机器人；「AI发布决策」= 立即请求一次 AI
  localApi["gold/manual"] = function (body) {
    var act = body && body.act;
    if (act === "bots") {
      if (!goldSt) goldSt = loadGoldSt();
      var st = goldSt;
      var anchor = ldnNextPrice();
      var price = goldPrice(st); // 与玩家同一基准：按金库实际中间价成交（另有 0.6% 价差）
      var net = botsBatch(st, price, st.sentiment || 0);
      if (net) st.sentiment = Math.max(-0.05, Math.min(0.05, (st.sentiment || 0) + net / Math.max(20000, 40 * price * 30) * 0.002));
      st.marketRevision += 1;
      try { localStorage.setItem("moyu_gold_state_v1", JSON.stringify(st)); } catch (e) {}
      try { localStorage.setItem("moyu_gold_price", goldPrice(st).toFixed(2)); } catch (e) {}
      return { ok: true, price: goldPrice(st) };
    }
    if (act === "ai") {
      if (!goldSt) goldSt = loadGoldSt();
      var st2 = goldSt;
      var cfg = aiCfg();
      if (!cfg) return { ok: false, err: "not-configured" };
      try { localStorage.removeItem("moyu_ai_last_v1"); } catch (e) {}
      var anchor2 = ldnNextPrice();
      st2.aiTick = ((st2.aiTick || 0) % 10) + 9; // 保证下次常规 tick 也立即触发
      var hist2 = (st2.history || []).slice(-8).map(function (h) { return h.price.toFixed(2); }).join(", ");
      var msg2 = aiNewsBlock(st2) + "锚价(伦敦金换算) " + anchor2.toFixed(2) + " 枚/克；近期价格序列: [" + hist2 + "]；当前市场情绪 " +
        (st2.sentiment || 0).toFixed(3) + "（-2 到 2）。请结合最新新闻判断未来短线情绪。";
      aiChat(cfg, msg2, function (txt) {
        var out = aiParseSentiment(txt);
        if (!out) { var last2 = aiLastRead(); if (!last2 || last2.ok) aiLastSave({ ok: false, err: "AI 未返回有效 JSON：" + (txt || "").slice(0, 120) }); return; }
        aiLastSave({ ok: true, s: out.s, c: out.c });
        st2.aiSentiment = out.s / 2;
        st2.aiComment = out.c;
        var t = aiTraderLoad();
        var px = anchor2 * (1 + (st2.sentiment || 0) / 2);
        if (out.s > 0.2 && t.c > 100) {
          var sp = Math.round(t.c * Math.min(0.3, out.s * 0.12 + 0.04));
          t.c -= sp; t.u += sp / px;
        } else if (out.s < -0.2 && t.u > 1) {
          var sl = t.u * Math.min(0.3, -out.s * 0.12 + 0.04);
          t.u -= sl; t.c += sl * px;
        }
        aiTraderSave(t);
        try { localStorage.setItem("moyu_gold_state_v1", JSON.stringify(st2)); } catch (e) {}
      });
      return { ok: true };
    }
    return { ok: false };
  };
  // 新闻：自定义发布 / 读取快讯流
  localApi["gold/news"] = function (body) {
    var act = body && body.act;
    if (act === "list") {
      var stL = goldSt || loadGoldSt();
      return { ok: true, list: stL.newsFeed || (stL.news ? [stL.news] : []), pinned: pinnedNews(stL) };
    }
    if (act === "publish") {
      if (!goldSt) goldSt = loadGoldSt();
      var txt = String((body && body.txt) || "").trim().slice(0, 80);
      if (!txt) return { ok: false, err: "empty" };
      var up = !!(body && body.up);
      var imp = (up ? 1 : -1) * (0.006 + Math.random() * 0.012);
      var n = pushNews(goldSt, { txt: txt, up: up, imp: imp, kind: "custom" });
      goldSt.sentiment = Math.max(-0.05, Math.min(0.05, (goldSt.sentiment || 0) + imp));
      goldSt.marketRevision += 1;
      // 我发布新闻后 10 秒内国家队/机构按兵不动，给一个反应缓冲
      goldSt.quietUntil = Date.now() + 10000;
      try { localStorage.setItem("moyu_gold_state_v1", JSON.stringify(goldSt)); } catch (e) {}
      return { ok: true, news: n };
    }
    return { ok: false };
  };
  // AI 连接测试：发送一句固定提示词，把原始回复或具体报错写进 moyu_ai_last_v1 供弹窗展示
  localApi["gold/ai-test"] = function () {
    var cfg = aiCfg();
    if (!cfg) return { ok: false, err: "not-configured" };
    try { localStorage.removeItem("moyu_ai_last_v1"); } catch (e) {}
    aiChat(cfg, "这是连接测试，请只输出 JSON：{\"sentiment\":0,\"comment\":\"连接成功\"}", function (txt) {
      if (!txt) {
        // \u5931\u8D25\u65F6 finish() \u5DF2\u5199\u5165 {ok:false, err:\u5177\u4F53\u539F\u56E0}\uFF0C\u8FD9\u91CC\u4E0D\u8981\u8986\u76D6\u6210\u7A7A\u9519\u8BEF
        return;
      }
      aiLastSave({ ok: true, c: txt.slice(0, 200), raw: true });
    });
    return { ok: true };
  };

  localApi["ranking"] = function (body) {
    var board = (body && body.board) || "gold";
    if (board === "gold") { var q = botRanking(); return { board: board, list: q.list, mine: q.mine, ai: q.ai }; }
    return { board: board, list: [] };
  };

  // ===== 摸鱼金（炒金）本地后端 =====
  // 与原版一致的恒定乘积做市商（AMM）报价算法
  function goldBuyQuote(st, coins) {
    if (!Number.isSafeInteger(coins) || !coins) return null;
    var i = BigInt(st.cash), t = BigInt(st.stock), u = BigInt(coins);
    var o = t * u / (i + u);
    if (!o) return null;
    var c = t - o;
    var cost = Number((i * o + c - 1n) / c); // ceil
    var units = Number(o);
    if (!Number.isSafeInteger(st.cash + cost)) return null;
    return { coins: cost, units: units };
  }
  function goldSellQuote(st, units) {
    if (!Number.isSafeInteger(units) || !units || !Number.isSafeInteger(st.stock + units)) return null;
    var raw = BigInt(st.cash) * BigInt(units) / BigInt(st.stock + units);
    var fee = (raw + 49n) / 50n; // ceil(raw/50)
    if (raw <= fee || !Number.isSafeInteger(st.fees + Number(fee))) return null;
    return { coins: Number(raw - fee), units: units, fee: Number(fee) };
  }
  function goldPrice(st) { return 100 * st.cash / st.stock; } // UI 显示量级：枚/克
  // 伦敦金（XAU/USD）2024/1/1 至今真实每日收盘价，由旧到新（2024-01-02 ~ 2026-12-18，共747个交易日，来源 Yahoo Finance GC=F 日线，与伦敦金现货走势一致）
  var LDN_CLOSE = [2073.4,2042.8,2050,2049.8,2033.5,2033,2027.8,2019.2,2051.6,2030.2,2006.5,2021.6,2029.3,2022.2,2025.8,2016,2017.8,2017.3,2025.4,2031.5,2048.4,2071.1,2053.7,2042.9,2051.4,2051.7,2047.9,2038.7,2033,2007.2,2004.3,2014.9,2024.1,2039.8,2034.3,2030.7,2049.4,2038.9,2044.1,2042.7,2054.7,2095.7,2126.3,2141.9,2158.2,2165.2,2185.5,2188.6,2166.1,2180.8,2167.5,2161.5,2164.3,2159.7,2161,2184.7,2160,2176.4,2177.2,2190.6,2217.4,2257.1,2281.8,2315,2308.5,2345.4,2351,2362.4,2348.4,2372.7,2374.1,2383,2407.8,2388.4,2398,2413.8,2346.4,2342.1,2338.4,2342.5,2347.2,2357.7,2302.9,2311,2309.6,2308.6,2331.2,2324.2,2322.3,2340.3,2375,2343,2359.9,2394.9,2385.5,2417.4,2438.5,2425.9,2392.9,2337.2,2334.5,2356.5,2341.2,2342.9,2322.9,2369.3,2347.4,2375.5,2390.9,2325,2327,2326.6,2354.8,2318,2349.1,2329,2346.9,2369,2331.2,2344.4,2330.8,2313.2,2336.6,2339.6,2338.9,2333.4,2369.4,2397.7,2363.5,2367.9,2379.7,2421.9,2420.7,2428.9,2467.8,2459.9,2456.4,2399.1,2394.7,2407.3,2415.7,2353.5,2381,2377.8,2405,2426.5,2480.8,2469.8,2444.4,2431.6,2432.4,2463.3,2473.4,2504,2507.8,2479.7,2492.4,2537.8,2541.3,2550.6,2547.5,2516.7,2546.3,2555.2,2552.9,2537.8,2560.3,2527.6,2523,2526,2543.1,2524.6,2532.7,2543.1,2542.4,2580.6,2610.7,2608.9,2592.4,2598.6,2614.6,2646.2,2652.5,2677,2684.7,2694.9,2668.1,2659.4,2690.3,2669.7,2679.2,2667.8,2666,2635.4,2626,2639.3,2676.3,2665.6,2678.9,2691.3,2707.5,2730,2738.9,2759.8,2729.4,2748.9,2754.6,2755.9,2781.1,2800.8,2749.3,2749.2,2746.2,2749.7,2676.3,2705.8,2694.8,2617.7,2606.3,2586.5,2572.9,2570.1,2614.6,2631,2651.7,2674.9,2712.2,2618.5,2621.3,2639.9,2657,2658.5,2667.9,2676.2,2648.4,2659.6,2685.8,2718.4,2756.7,2709.4,2675.8,2670,2662,2653.3,2608.1,2645.1,2628.2,2635.5,2653.9,2631.9,2618.1,2641,2669,2654.7,2647.4,2665.4,2672.4,2690.8,2715,2678.6,2682.3,2717.8,2750.9,2748.7,2759.2,2770.9,2765,2778.9,2738.4,2767.5,2769.8,2823,2812.5,2857.1,2875.8,2893,2876.7,2887.6,2934.4,2932.6,2928.7,2945.4,2900.7,2949,2936.1,2956.1,2953.2,2963.2,2918.8,2930.6,2895.9,2848.5,2901.1,2920.6,2926,2926.6,2914.1,2899.4,2920.9,2946.8,2991.3,3001.1,3006.1,3040.8,3041.2,3043.8,3021.4,3015.6,3025.9,3022.5,3061,3086.5,3122.8,3146,3166.2,3121.7,3035.4,2973.6,2990.2,3079.4,3177.5,3244.6,3226.3,3240.4,3346.4,3328.4,3425.3,3419.4,3294.1,3348.6,3298.4,3347.7,3333.6,3319.1,3222.2,3243.3,3322.3,3422.8,3391.9,3306,3344,3228,3247.8,3188.3,3226.6,3187.2,3233.5,3284.6,3313.5,3295,3365.8,3300.4,3294.9,3317.1,3288.9,3397.2,3377.1,3399.2,3375.1,3346.6,3354.9,3343.4,3343.7,3402.4,3452.8,3417.3,3406.9,3408.1,3385.7,3395,3333.9,3343.1,3348,3287.6,3307.7,3349.8,3359.7,3342.9,3346.5,3342.8,3316.9,3321,3325.7,3364,3359.1,3336.7,3359.1,3345.3,3358.3,3406.4,3443.7,3397.6,3373.5,3335.6,3310,3324,3295.8,3293.2,3399.8,3426.4,3434.7,3433.4,3453.7,3491.3,3404.7,3399,3408.3,3383.2,3382.6,3378,3358.7,3388.5,3381.6,3418.5,3417.5,3433,3448.6,3474.3,3516.1,3592.2,3635.5,3606.7,3653.3,3677.4,3682.2,3682,3673.6,3686.4,3719,3725.1,3717.8,3678.3,3705.8,3775.1,3815.7,3768.1,3771.1,3809,3855.2,3873.2,3897.5,3868.1,3908.9,3976.3,4004.4,4070.5,3972.6,4000.4,4133,4163.4,4201.6,4304.6,4213.3,4359.4,4109.1,4065.4,4145.6,4137.8,4019.7,3983.1,4000.7,4015.9,3996.5,4014,3960.5,3992.9,3991,4009.8,4122,4116.3,4213.6,4194.5,4094.2,4074.5,4066.5,4082.8,4060,4079.5,4094.2,4140,4165.2,4254.9,4274.8,4220.8,4232.5,4243,4243,4217.7,4236.2,4224.7,4313,4328.3,4335.2,4332.3,4373.9,4364.5,4387.3,4469.4,4505.7,4502.8,4552.7,4343.6,4386.3,4341.1,4329.6,4451.5,4496.1,4462.5,4460.7,4500.9,4614.7,4599.1,4635.7,4623.7,4595.4,4765.8,4837.5,4913.4,4979.7,5082.5,5082.6,5303.6,5318.4,4745.1,4652.6,4935,4950.8,4889.5,4979.8,5079.4,5031,5098.5,4948.4,5046.3,4905.9,5009.5,4997.4,5080.9,5225.6,5176.3,5226.2,5194.2,5247.9,5311.6,5123.7,5134.7,5078.7,5158.7,5103.7,5242.1,5179.1,5125.8,5061.7,5002.2,5008.2,4896.2,4605.7,4574.9,4407.3,4402,4552.3,4376.3,4492.5,4526,4647.6,4813.1,4679.7,4684.7,4684.7,4777.2,4818,4787.4,4767.4,4850.1,4823.6,4808.3,4879.6,4828.8,4719.6,4753,4724,4740.9,4693.7,4608.4,4561.5,4629.6,4644.5,4533.3,4568.5,4694.3,4710.9,4730.7,4728.7,4686.7,4706.7,4685.3,4561.9,4558,4511.2,4535.3,4542.5,4523.2,4502.3,4448.4,4499.3,4593,4506.3,4519.9,4466.9,4505,4365.3,4363.4,4286.4,4133.3,4114,4238.8,4351.6,4354.4,4381.4,4245.9,4202.7,4149.4,4008.8,4047.6,4096.3,4038.9,4038.5,4082.4,4125.7,4167.5,4157.4,4082.4,4140.8,4113.7,4005.7,4069.7,4051.8,3992.1,4018.8,4015.9,4076.4,4151.9,4050.2,4070.8,4077,4038.7,4036.3,4100.1,4107,4090.5,4152.6,4305.2,4299.6,4399.7,4419.7,4441.1,4467.5,4420.4,4437.3,4473.7,4420.6,4545.3,4571.4,4680.6,4697.8,4694.5,4653.3,4664,4529.9,4481.5,4396.4,4414.6,4539.9,4476.6,4439,4460.7,4407.3,4408.9,4351.9,4332.8,4387.5,4399.7,4424.9,4383.9,4376.4,4318.4,4298,4321.2,4168.4,4179.7,4186.7,4202.3,4162.3,4156.8,4187.1,4140.7,4157,4216.3,4190.6,4177.3,4107.9,4170.1,4181.1,4160.1,4142.6,4150,4060.4,4007.9,4038.4,4074.6,4051.6,4031.4,3898.9,3969.6,3940.4,4073,4113.5,4074.9,4114.5,4030.2,4000.5,3885.3,3886.3,3853,3864.2,3741.9,3685.5,3515.4,3651.4,3561.9,3535.8,3639.6,3665.8,3627.7,3679.5,3770.9,3783.3,3784.8,3797.1,3801.8,3745.8,3743.7,3689.6,3738.1,3638.8,3734.6,3677.9];
  var LDN_BASE = LDN_CLOSE[0]; // 基准日收盘价，对应游戏金价 200 币/克
  // 时间驱动：一圈 = 4 天（每格约 7.7 分钟），离线也按真实经过时间推进，游戏页/主大厅共用同一游标
  var LDN_TICK = Math.round(4 * 86400000 / LDN_CLOSE.length);
  function ldnIdx(){
    var t0 = 0;
    try{ t0 = parseInt(localStorage.getItem('moyu_gold_ldn_t0'), 10); }catch(e){}
    if(!isFinite(t0) || t0 <= 0){
      t0 = Date.now() - LDN_TICK; // 从第 0 格开始
      try{ localStorage.setItem('moyu_gold_ldn_t0', String(t0)); }catch(e){}
    }
    // 往返回放：正向走到最新后倒着走回来再正向，循环处无大幅回落跳变
    var N = LDN_CLOSE.length;
    var k = Math.floor((Date.now() - t0) / LDN_TICK);
    var cycle = 2 * (N - 1);
    var pos = k % cycle;
    return pos < N ? pos : cycle - pos;
  }
  function ldnNextPrice(){
    return 200 * LDN_CLOSE[ldnIdx()] / LDN_BASE; // 按真实涨跌比例换算到游戏金价
  }
  // ===== 200 个机器人交易员：与玩家共用同一 AMM 金库，真实推动价格波动 =====
  var BOT_KEY = "moyu_gold_bots_v4"; // 沿用 v4 存档键，增量扩到 200 个，保留老机器人余额/持仓/性格
  var BOT_N = 200; // 机器人交易员总数（由 100 扩到 200）
  var BOT_PARTICIPANTS = 100; // 每批参与交易的机器人数（由 40 提到 100）
  var BOT_NET_SCALE = 40 / BOT_PARTICIPANTS; // 净买压→价格系数缩放：参与数变多，系数按比例下调，保持波动手感不变
  var BOT_TICK_MS = 75000; // 每约 75 秒一批机器人交易
  var SHORT_AMP = 2.5; // 短期波动放大：金价在锚价附近晃动幅度 ×2.5（±2%→±6%），K线明显起伏但不改变4天大周期
  var SHORT_CLAMP = 0.20; // 放大后的波动上限 ±20%，避免极端单批造成突兀跳变
  // 性格配比：200 个机器人按固定配额分类，避免随机扎堆「全是追涨杀跌」
  var STRATS = ["trend","contrarian","random","dca","holder","whale","value"];
  var STRAT_LABEL = { trend:"追涨杀跌", contrarian:"抄底逃顶", random:"随心所欲", dca:"定投党", holder:"躺平", whale:"大户", value:"价值投资" };
  // 配额合计 200：大户少(大单刷屏)，价值投资/追涨/抄底适中，其余均衡
  var STRAT_QUOTA = { trend:34, contrarian:30, random:30, dca:30, holder:28, whale:16, value:32 };
  var BOT_NAMES = ["老王","摸鱼达人","带薪躺平","冲浪选手","矿场老板","金鱼记忆","下班狂魔","咸鱼一条","卷王本王","工位战神",
    "茶水间间谍","老板眼线","摸金校尉","躺平青年","办公室羁绊","打卡机器","年终奖 hunter","首席摸鱼官","周报艺术家","会议隐身人",
    "迟到艺术家","加钱居士","白嫖怪","搞钱要紧","苟到最后","假装很忙","电梯战神","饭点先锋","午休大师","划水冠军",
    "金库看守","低买高手","高卖锦鲤","梭哈勇士","稳健理财人","追涨小王","杀跌小李","定投老张","网格老刘","波段老陈",
    "抄底侠","山顶洞人","韭菜盒子","持仓不动侠","一笔党","手痒型选手","佛系持有人","技术面大师","消息面灵通","运气型玩家",
    "摸鱼金神","金币收藏家","克克计较","克克恭维","金光闪闪","闪闪惹人爱","银翼杀手","铜墙铁壁","铁公鸡","锡纸烫",
    "老干妈拌金","辣条换金条","可乐加冰","冰镇金豆","奶茶三分甜","甜到忧伤","忧伤的韭菜","菜就多练","练到满级","级级向上",
    "向上摸鱼","鱼跃龙门","龙门客栈","客栈掌柜","掌柜的来","来了老弟","弟中弟","老铁扎心","心花怒放","放量上涨",
    "上涨有望","有望回本","回本就卖","卖出冲动","冲动惩罚","罚抄三遍","遍历金市","市场如海","海底捞金","金盆洗手",
    "洗手不干","干活摸鱼","鱼和熊掌","掌上明珠","珠联璧合","合合美美","美梦成真","真金白银","白银段位","位位相传",
    "反弹先锋","抄底游击","追高敢死","割肉专业","解套大队","满仓斗士","空仓等待","网格小王子","定投阿姨","波段猎手",
    "价值洼地","成长股迷","蓝筹拥护","题材炒家","ST赌徒","打板选手","龙头战法","低吸潜伏","高抛套利","滚雪球",
    "复利信徒","指数基金","增强指数","量化量化","因子投资","动量选手","反转猎人","套利机器","对冲达人","市场中性",
    "黄金多头","黄金空头","金银套利","美元指数","美债猎手","原油大亨","铜板兄弟","锂电先锋","芯片玩家","新能源控",
    "AI 分析师","算法交易","高频小闪","做市老手","流动性提供者","波段之王","趋势跟踪","均值回归客","布林带信徒","均线拥护",
    "MACD 达人","KDJ 先锋","RSI 老手","缠论玩家","缠中说禅","波浪理论","江恩传人","道氏信徒","菲波那契","支撑阻力",
    "突破追击","回踩确认","假突破克星","止损纪律","止盈落袋","移动止盈","金字塔加仓","倒金字塔","左侧交易","右侧交易",
    "左侧布局","右侧追击","箱体震荡","趋势为王","顺势而为","逆势抄底","盘中分时","隔夜持仓","日内回转","T+0 玩家",
    "价值投资","格雷厄姆","巴菲特粉","芒格式","彼得林奇","费雪门徒","安全边际","护城河论","能力圈内","长期主义",
    "荷花斯特","金针菇","涨停板传奇","跌停板传说","开盘冲","收盘跑","午盘狙击","尾盘偷袭","集合竞价","一字断魂"];
  function botsLoad(){
    var bots = null;
    try { var raw = localStorage.getItem(BOT_KEY); bots = raw ? JSON.parse(raw) : null; } catch (e) {}
    var dirty = false;
    if (!bots || !Array.isArray(bots)) { bots = []; dirty = true; }
    // 增量扩容：老机器人原样保留(余额/持仓/活跃度)，不足 BOT_N 的从名字池补足新机器人
    if (bots.length < BOT_N) {
      for (var bi = bots.length; bi < BOT_N; bi++) {
        bots.push({ n: BOT_NAMES[bi % BOT_NAMES.length] + (bi >= BOT_NAMES.length ? "·" + (Math.floor(bi / BOT_NAMES.length) + 1) : ""),
          c: 30000, u: 0, base: 30000,
          st: STRATS[Math.floor(Math.random() * STRATS.length)],
          lam: 0.3 + Math.random() * 0.7,
          ng: Math.random() < 0.5 ? 1 : -1 });
      }
      dirty = true;
    } else if (bots.length > BOT_N) {
      bots.length = BOT_N; dirty = true;
    }
    // 补齐新机器人可能缺失的默认字段（兼容旧存档）
    for (var bj = 0; bj < bots.length; bj++) {
      var rb = bots[bj];
      if (typeof rb.c !== "number") { rb.c = 30000; dirty = true; }
      if (typeof rb.u !== "number") { rb.u = 0; dirty = true; }
      if (typeof rb.base !== "number") { rb.base = 30000; dirty = true; }
      if (STRATS.indexOf(rb.st) < 0) { rb.st = STRATS[Math.floor(Math.random() * STRATS.length)]; dirty = true; }
      if (typeof rb.lam !== "number") { rb.lam = 0.3 + Math.random() * 0.7; dirty = true; }
      if (typeof rb.ng !== "number") { rb.ng = Math.random() < 0.5 ? 1 : -1; dirty = true; }
    }
    // 按性格配额重排：把 200 个机器人精确分成 7 类，避免随机扎堆。
    // 只改性格 st，保留每个机器人的现金/持仓/活跃度/噪声方向。
    var STYLE_KEY = "moyu_gold_bots_style_v1";
    var styled = false;
    try { styled = localStorage.getItem(STYLE_KEY) === "1"; } catch (e) {}
    if (!styled) {
      var pool = [];
      for (var sq = 0; sq < STRATS.length; sq++) {
        var qn = STRAT_QUOTA[STRATS[sq]] || 0;
        for (var qi = 0; qi < qn; qi++) pool.push(STRATS[sq]);
      }
      // 洗牌，让不同性格在数组里交错分布（成交/排行榜看起来更真实）
      for (var sh = pool.length - 1; sh > 0; sh--) {
        var rj = Math.floor(Math.random() * (sh + 1)), tmp = pool[sh]; pool[sh] = pool[rj]; pool[rj] = tmp;
      }
      for (var si = 0; si < bots.length && si < pool.length; si++) bots[si].st = pool[si];
      styled = true;
      try { localStorage.setItem(STYLE_KEY, "1"); } catch (e) {}
      dirty = true;
    }
    if (dirty) { try { localStorage.setItem(BOT_KEY, JSON.stringify(bots)); } catch (e) {} }
    return bots;
  }
  function botsSave(bots){ try { localStorage.setItem(BOT_KEY, JSON.stringify(bots)); } catch (e) {} }
  // ===== 国家队机器人：社保基金等超大资金，护盘/趋势大额买卖，成交写入新闻供其他机器人参考 =====
  var NAT_KEY = "moyu_gold_national_v1";
  var NAT_NAMES = ["\u793e\u4fdd\u57fa\u91d1","\u5168\u56fd\u793e\u4fdd\u57fa\u91d1\u7406\u4e8b\u4f1a","\u56fd\u5bb6\u5927\u57fa\u91d1","\u4e2d\u592e\u6c47\u91d1","\u4e2d\u56fd\u8bc1\u91d1","\u57fa\u672c\u517b\u8001\u57fa\u91d1","\u4e3b\u6743\u8d22\u5bcc\u57fa\u91d1","\u4fdd\u9669\u8d44\u91d1"];
  var NAT_NAMES_CN = ["社保基金","全国社保基金理事会","国家大基金","中央汇金","中国证金","基本养老基金","主权财富基金","保险资金"];
  var NAT_BASE = 5000000; // 每支国家队初始资金（枚）
  function nationalLoad(){
    var arr=null;
    try { var raw=localStorage.getItem(NAT_KEY); arr=raw?JSON.parse(raw):null; } catch(e){}
    if (!arr || !Array.isArray(arr) || arr.length!==NAT_NAMES.length){
      arr=NAT_NAMES.map(function(n,i){return {n:n,c:NAT_BASE+i*1000000,u:0,base:NAT_BASE+i*1000000,st:"national"};});
      try { localStorage.setItem(NAT_KEY,JSON.stringify(arr)); } catch(e){}
    }
    return arr;
  }
  function nationalSave(arr){ try { localStorage.setItem(NAT_KEY,JSON.stringify(arr)); } catch(e){} }
  // ===== 机构机器人（中国股市现实打配合）：公募/私募/游资/北向资金等，领头机构+跟随机构抱团，买卖写入新闻 =====
  var INST_KEY = "moyu_gold_inst_v1";
  var INST_NAMES = ["\u516c\u52df\u57fa\u91d1","\u79c1\u52df\u57fa\u91d1","\u5238\u5546\u81ea\u8425","\u6e38\u8d44","\u5317\u5411\u8d44\u91d1","QFII","\u4fdd\u9669\u8d44\u91d1","\u793e\u4fdd\u7ec4\u5408"];
  var INST_BASE = 1800000; // 每支机构初始资金（枚），比国家队小一档
  function instLoad(){
    var arr=null;
    try { var raw=localStorage.getItem(INST_KEY); arr=raw?JSON.parse(raw):null; } catch(e){}
    if (!arr || !Array.isArray(arr) || arr.length!==INST_NAMES.length){
      arr=INST_NAMES.map(function(n,i){return {n:n,c:INST_BASE+i*300000,u:0,base:INST_BASE+i*300000,st:"inst"};});
      try { localStorage.setItem(INST_KEY,JSON.stringify(arr)); } catch(e){}
    }
    return arr;
  }
  function instSave(arr){ try { localStorage.setItem(INST_KEY,JSON.stringify(arr)); } catch(e){} }
  // 记录机器人大额成交单，供金行「最近成交」展示（阈值 2000 枚，只留大额避免刷屏）
  var BIG_TRADE_MIN = 2000;
  function recordBotTrade(st, bot, side, coins, units, px){
    if (!st) return;
    if (!Array.isArray(st.botTrades)) st.botTrades = [];
    st.botTrades.unshift({ time: Date.now(), side: side, coins: Math.round(coins), units: units,
      px: px, fee: 0, name: bot.n, bot: true, whale: bot.st === "whale" });
    if (st.botTrades.length > 40) st.botTrades.pop();
  }
  // 一批机器人交易（影子市场记账）：每个机器人按自己的性格决定买卖方向与力度
  function botsBatch(st, price, sentiment){
    var bots = botsLoad();
    // 机器人看新闻判断：直接读取当前有效新闻（90 分钟内）的利好/利空方向做买卖决策。
    // 越新影响越强（1→0.4），不再被 sentiment 的快速均值回归抹平。
    var newsBias = 0;
    try {
      var nw = st.news;
      if (nw && nw.txt && Date.now() - nw.t < 90 * 60000) {
        var fresh = 1 - (Date.now() - nw.t) / (90 * 60000); // 刚发布=1，90分钟前=0
        newsBias = (nw.up ? 1 : -1) * (0.4 + 0.6 * fresh); // 方向×新鲜度，范围 ±0.4~1.0
      }
    } catch (e) {}
    // 价值投资基准：用最近最多 24 个历史价格算移动均线作为「公允价值」。
    // 价格低于公允价值=低估(便宜)→买入；高于=高估(贵)→卖出，赚均值回归差价。
    var fair = price;
    try {
      var h = st.history || [];
      if (h.length >= 6) {
        var win = Math.min(24, h.length), sum = 0;
        for (var hi = h.length - win; hi < h.length; hi++) sum += (h[hi].price || price);
        fair = sum / win;
      }
    } catch (e) {}
    var dev = (fair - price) / Math.max(1, fair); // 正=价格低于均线(低估)，负=价格高于均线(高估)
    var net = 0; // 本批净买入额（枚）
    var start = Math.floor(Math.random() * BOT_N);
    for (var k = 0; k < BOT_PARTICIPANTS; k++) { // 每批 BOT_PARTICIPANTS 个机器人参与（从 BOT_N 池子里取）
      var b = bots[(start + k) % BOT_N];
      var noise = (Math.random() * 2 - 1) * 0.8 * b.ng;
      var bias, size;
      switch (b.st) {
        case "trend":      bias = sentiment * 7 + newsBias * 2.5 + noise; size = 0.03 + Math.random() * 0.07; break; // 追涨杀跌：闻利好买入
        case "contrarian": bias = -sentiment * 7 - newsBias * 2.0 + noise; size = 0.03 + Math.random() * 0.07; break; // 抄底逃顶：逆新闻操作
        case "random":     bias = noise * 1.4 + newsBias * 0.5;           size = 0.05 + Math.random() * 0.10; break; // 随心所欲，略受新闻影响
        case "dca":        bias = 0.6;                                    size = 0.02 + Math.random() * 0.03; break; // 定投党：只买不卖
        case "holder":     bias = noise * 3 + newsBias * 0.3;             size = 0.01 + Math.random() * 0.02; break; // 躺平：轻微受新闻影响
        case "whale":      bias = sentiment * 5 + newsBias * 4 + noise;   size = 0.15 + Math.random() * 0.15; break; // 大户：对新闻反应最大
        case "value":      bias = dev * 30 + noise * 0.25;                size = 0.06 + Math.random() * 0.06; break; // 价值投资：低估买、高估卖，偏离均线越远下手越重
        default:           bias = noise + newsBias;                       size = 0.05;
      }
      // 活跃度决定是否出手（躺平型几乎不动；价值投资者稳定出手，做均值回归）
      var active = Math.random() < Math.max(0.08, (b.st === "holder" ? 0.15 : (b.st === "whale" ? 0.35 : 1)) * (b.lam || 0.5));
      if (!active) continue;
      // 影子市场成交（带买卖价差），同时统计净买压用于推动金价
      var impact = b.st === "whale" ? 0.004 : 0;
      if (bias > 0.2 && b.c > 20) {
        var buyPx = price * (1 + 0.006 + impact);
        var spend = Math.min(b.c, Math.max(1, Math.round(b.c * size)));
        b.c -= spend; b.u += spend / buyPx;
        net += spend;
        if (spend >= BIG_TRADE_MIN) recordBotTrade(st, b, "buy", spend, spend / buyPx, buyPx);
      } else if (bias < -0.2 && b.u > 0.01) {
        var sellPx = price * (1 - 0.006 - impact);
        var sell = Math.min(b.u, Math.max(0.01, b.u * size));
        var sellCoins = sell * sellPx;
        b.u -= sell; b.c += sellCoins;
        net -= sell * price;
        if (sellCoins >= BIG_TRADE_MIN) recordBotTrade(st, b, "sell", sellCoins, sell, sellPx);
      }
    }
    // 国家队：超大资金大额买卖，护盘为主（低估买、高估卖），成交写入新闻供其他机器人参考
    var nat = nationalLoad(), natDirty = false;
    var quiet = Date.now() < (st.quietUntil || 0); // 我发布新闻后 10 秒内国家队/机构不动
    for (var nk=0; nk<nat.length; nk++){
      if (quiet) break;
      var nb = nat[nk];
      if (Math.random() > 0.4) continue; // 约 40% 每批出手，避免刷屏
      var nbias = dev*14 + newsBias*2 + (Math.random()*2-1)*0.6;
      // \u5224\u65ad\u4e3a\u5356\u51fa\u4f46\u7a7a\u4ed3\uff08\u65e0\u6301\u7b54\u53ef\u5356\uff09\u65f6\uff0c\u53cd\u5411\u4e70\u5165\u5efa\u4ed3\uff0c\u907f\u514d\u5229\u7a7a\u884c\u60c5\u4e0b\u6c38\u4e45\u5361\u4f4f\u4e0d\u52a8
      if (nbias < -0.2 && nb.u <= 0.01) nbias = 0.3 + Math.random()*0.3;
      var nsize = 0.06 + Math.random()*0.14; // 单笔 6%~20% 资金，大额
      if (nbias > 0.2 && nb.c > 1000){
        var bpx = price*(1+0.008);
        var spend = Math.round(nb.c*nsize);
        nb.c -= spend; nb.u += spend/bpx;
        net += spend;
        natDirty = true;
        if (spend>=BIG_TRADE_MIN) recordBotTrade(st, nb, "buy", spend, spend/bpx, bpx);
        pushNews(st, {kind:"national", name:nb.n, side:"buy", up:true,
          txt:nb.n+"\u5927\u989d\u4e70\u5165 "+fmtInt(spend)+" \u679a\u6478\u9c7c\u91d1\uff08\u7ea6 "+(spend/bpx/100).toFixed(2)+" \u514b\uff09",
          imp:Math.min(0.02, spend/2e7)});
      } else if (nbias < -0.2 && nb.u > 0.01){
        var spx = price*(1-0.008);
        var sell = nb.u*nsize;
        var sellCoins = sell*spx;
        nb.u -= sell; nb.c += sellCoins;
        net -= sell*price;
        natDirty = true;
        if (sellCoins>=BIG_TRADE_MIN) recordBotTrade(st, nb, "sell", sellCoins, sell, spx);
        pushNews(st, {kind:"national", name:nb.n, side:"sell", up:false,
          txt:nb.n+"\u5927\u989d\u5356\u51fa "+(sell/100).toFixed(2)+" \u514b\u6478\u9c7c\u91d1\uff08\u5957\u73b0 "+fmtInt(sellCoins)+" \u679a\uff09",
          imp:-Math.min(0.02, sellCoins/2e7)});
      }
    }
    if (natDirty) nationalSave(nat);
    // 机构打配合（中国股市现实）：领头机构先大额买卖定方向，其余机构抱团跟随，同向合力推动价格，各自写入新闻
    var inst = instLoad(), instDirty = false;
    if (!quiet && Math.random() < 0.55){
      var lbias = dev*12 + newsBias*2.5 + (Math.random()*2-1)*0.5;
      var side = lbias > 0 ? 1 : -1; // 1=\u4e70 -1=\u5356
      // \u6e38\u8d44/\u5317\u5411\u8d44\u91d1/\u516c\u52df\u57fa\u91d1\u5e38\u505a\u9886\u5934
      var leaderPool = [0,2,3,4];
      var leadIdx = leaderPool[Math.floor(Math.random()*leaderPool.length)];
      var lg = inst[leadIdx], lsize = 0.10 + Math.random()*0.12;
      // \u9886\u5934\u673a\u6784\u5224\u65ad\u5356\u51fa\u4f46\u7a7a\u4ed3\u65f6\u53cd\u5411\u5efa\u4ed3\uff0c\u4fdd\u8bc1\u4efb\u4f55\u884c\u60c5\u90fd\u80fd\u51fa\u624b\u5199\u65b0\u95fb
      if (side < 0 && lg.u <= 0.01) side = 1;
      if (side > 0 && lg.c > 1000){
        var lbpx = price*(1+0.006);
        var lspend = Math.round(lg.c*lsize);
        lg.c -= lspend; lg.u += lspend/lbpx; net += lspend; instDirty = true;
        if (lspend>=BIG_TRADE_MIN) recordBotTrade(st, lg, "buy", lspend, lspend/lbpx, lbpx);
        pushNews(st, {kind:"inst", name:lg.n, side:"buy", up:true, role:"lead",
          txt:"\u3010"+lg.n+"\u3011\u9886\u5934\u626b\u8d27\uff01\u5927\u989d\u4e70\u5165 "+fmtInt(lspend)+" \u679a\u6478\u9c7c\u91d1\uff08\u7ea6 "+(lspend/lbpx/100).toFixed(2)+" \u514b\uff09\uff0c\u591a\u5bb6\u673a\u6784\u7d27\u8ddf",
          imp:Math.min(0.012, lspend/2.5e7)});
      } else if (side < 0 && lg.u > 0.01){
        var lspx = price*(1-0.006);
        var lsell = lg.u*lsize, lcoins = lsell*lspx;
        lg.u -= lsell; lg.c += lcoins; net -= lcoins; instDirty = true;
        if (lcoins>=BIG_TRADE_MIN) recordBotTrade(st, lg, "sell", lcoins, lsell, lspx);
        pushNews(st, {kind:"inst", name:lg.n, side:"sell", up:false, role:"lead",
          txt:"\u3010"+lg.n+"\u3011\u9886\u5934\u51cf\u6301\uff01\u5927\u989d\u5356\u51fa "+(lsell/100).toFixed(2)+" \u514b\u6478\u9c7c\u91d1\uff08\u5957\u73b0 "+fmtInt(lcoins)+" \u679a\uff09\uff0c\u8ddf\u98ce\u76d8\u7eb7\u7eb7\u8ddf\u5356",
          imp:-Math.min(0.012, lcoins/2.5e7)});
      }
      // \u8ddf\u968f\u673a\u6784\u62b1\u56e2\uff0860% \u6982\u7387\u540c\u5411\u8ddf\u8fdb\uff09
      for (var ik=0; ik<inst.length; ik++){
        if (ik===leadIdx) continue;
        if (Math.random() > 0.6) continue;
        var fg = inst[ik], fsize = 0.05 + Math.random()*0.09;
        var fside = side;
        if (fside < 0 && fg.u <= 0.01) fside = 1; // \u8ddf\u968f\u673a\u6784\u7a7a\u4ed3\u65f6\u53cd\u5411\u5efa\u4ed3
        if (fside > 0 && fg.c > 1000){
          var fbpx = price*(1+0.004);
          var fspend = Math.round(fg.c*fsize);
          fg.c -= fspend; fg.u += fspend/fbpx; net += fspend; instDirty = true;
          if (fspend>=BIG_TRADE_MIN) recordBotTrade(st, fg, "buy", fspend, fspend/fbpx, fbpx);
          pushNews(st, {kind:"inst", name:fg.n, side:"buy", up:true, role:"follow",
            txt:"\u3010"+fg.n+"\u3011\u8ddf\u8fdb\u52a0\u4ed3\uff0c\u4e70\u5165 "+fmtInt(fspend)+" \u679a\u6478\u9c7c\u91d1\uff08\u7ea6 "+(fspend/fbpx/100).toFixed(2)+" \u514b\uff09",
            imp:Math.min(0.006, fspend/4e7)});
        } else if (fside < 0 && fg.u > 0.01){
          var fspx = price*(1-0.004);
          var fsell = fg.u*fsize, fcoins = fsell*fspx;
          fg.u -= fsell; fg.c += fcoins; net -= fcoins; instDirty = true;
          if (fcoins>=BIG_TRADE_MIN) recordBotTrade(st, fg, "sell", fcoins, fsell, fspx);
          pushNews(st, {kind:"inst", name:fg.n, side:"sell", up:false, role:"follow",
            txt:"\u3010"+fg.n+"\u3011\u8ddf\u98ce\u51cf\u4ed3\uff0c\u5356\u51fa "+(fsell/100).toFixed(2)+" \u514b\u6478\u9c7c\u91d1\uff08\u5957\u73b0 "+fmtInt(fcoins)+" \u679a\uff09",
            imp:-Math.min(0.006, fcoins/4e7)});
        }
      }
    }
    if (instDirty) instSave(inst);
    botsSave(bots);
    return net;
  }
  // 连锁交易：玩家或 AI 交易后，机器人跟随交易 1~3 分钟（每 5 秒一批）
  function startBotBurst(st) {
    st.burstUntil = Date.now() + 60000 + Math.random() * 120000;
    try { localStorage.setItem("moyu_gold_state_v1", JSON.stringify(st)); } catch (e) {}
  }
  // ===== 新闻条：交易日（周一~周五）生成影响伦敦金的消息，直接推动市场情绪 =====
  var NEWS_POOL = [
    // 美联储与利率政策
    ["美联储官员放鹰：年内或再加息，美元走强压制金价", false],
    ["美联储官员放鸽：通胀回落到位，降息窗口临近，金价走强", true],
    ["美联储会议纪要偏鹰，票委对降息路径存分歧，金价回落", false],
    ["美联储主席暗示政策转向，市场解读偏鸽，黄金急涨", true],
    ["美联储维持利率不变但删除宽松措辞，金价承压", false],
    ["美联储点阵图显示年内将降息两次，黄金获强支撑", true],
    ["美联储紧急流动性工具到期，市场担忧情绪升温", false],
    ["美联储扩表向市场注入流动性，宽松预期提振金价", true],
    ["美联储两位理事发声：必要时将果断降息", true],
    ["联储官员警告通胀韧性犹存，降息时点或推迟", false],
    // 美国经济数据
    ["美国非农就业大超预期，降息预期降温，金价承压", false],
    ["美国就业数据疲软，市场加码降息押注，金价获提振", true],
    ["美国失业率意外攀升，劳动力市场走弱信号显现", true],
    ["美国 CPI 高于预期，实际利率抬升，黄金吸引力下降", false],
    ["美国 CPI 涨幅回落至目标区间，通胀压力缓解利好黄金", true],
    ["美国核心 PCE 物价指数降温，市场降息押注升温", true],
    ["美国 PPI 超预期反弹，通胀粘性令金价回落", false],
    ["美国零售销售数据强劲，经济韧性削弱避险需求", false],
    ["美国零售销售环比转负，消费降温引发衰退担忧", true],
    ["美国 ADP 就业不及预期，金价短线拉升", true],
    ["美国初请失业金人数激增，就业市场裂痕扩大", true],
    ["美国耐用品订单大幅下滑，制造业景气度回落", true],
    ["美国 ISM 制造业 PMI 回落至荣枯线下方，衰退担忧推升金价", true],
    ["美国服务业 PMI 超预期扩张，降息预期后撤金价承压", false],
    ["美国 GDP 增速下修，滞胀风险言论升温", true],
    ["美国消费者信心指数骤降，避险情绪支撑金价", true],
    ["美国新房销售不及预期，地产降温利好降息预期", true],
    ["美国 30 年期房贷利率攀升，地产数据走弱", true],
    ["美国 JOLTS 职位空缺骤降，用工需求放缓", true],
    // 地缘政治与避险
    ["地缘冲突升级，避险情绪升温，资金涌入黄金", true],
    ["中东局势缓和，停火协议达成，避险买盘退潮", false],
    ["中东冲突再度爆发，油金齐涨避险盘涌入", true],
    ["大国贸易谈判破裂，关税威胁升级，避险金价走高", true],
    ["大国达成阶段性贸易协议，风险偏好回暖金价回落", false],
    ["某地区爆发军事摩擦，投资者紧急配置避险资产", true],
    ["国际局势降温，冲突双方开启和谈，黄金避险溢价回吐", false],
    ["地缘紧张局势持续发酵，黄金创阶段新高", true],
    ["大国选举结果出炉，政策不确定性一度推升金价", true],
    ["局部停火协议生效，避险资金逐步撤出金市", false],
    ["恐怖袭击事件引发市场恐慌，黄金短线急涨", true],
    ["联合国斡旋取得进展，地缘风险溢价回落", false],
    // 央行购金与官方储备
    ["全球央行连续增持黄金储备，官方买盘支撑金价", true],
    ["某大国央行单月购金量创历史纪录，市场热议去美元化", true],
    ["央行购金节奏放缓，官方买盘边际减弱金价盘整", false],
    ["多国央行联合表态继续增持黄金，长期利好金价", true],
    ["某国央行被曝抛售黄金储备，市场情绪受挫", false],
    ["新兴市场央行加速外储多元化，黄金配置比例上调", true],
    // ETF 资金流
    ["全球最大黄金 ETF 连续一周减仓", false],
    ["全球最大黄金 ETF 持仓创年内新高，长线资金进场", true],
    ["黄金 ETF 单日流入量创数月之最，资金加速回流金市", true],
    ["黄金 ETF 遭遇连续赎回，短期资金面承压", false],
    ["机构报告看多贵金属，配置建议上调引发买盘", true],
    ["大型对冲基金清仓黄金头寸，市场情绪转向谨慎", false],
    ["养老金与主权基金增配黄金对冲尾部风险", true],
    // 美元指数
    ["美元指数刷新阶段新高，以美元计价的黄金普跌", false],
    ["美元指数回落至阶段低位，非美资产与黄金齐涨", true],
    ["美元指数跌破关键支撑，技术性卖盘加剧金价反弹", true],
    ["欧元区经济数据强劲，美元承压间接利好黄金", true],
    ["美元流动性趋紧，融资压力令黄金遭抛售换现", false],
    ["美元指数区间震荡，黄金跟随窄幅盘整", false],
    // 美债与实际利率
    ["美债收益率曲线倒挂加深，衰退信号利好黄金", true],
    ["10 年期美债收益率飙升，持有黄金机会成本上升", false],
    ["美债拍卖遇冷，收益率走高拖累金价", false],
    ["美债实际利率转负，黄金配置价值凸显", true],
    ["长端美债收益率回落，利率敏感资产黄金受益", true],
    ["美国债务上限谈判僵局延续，违约担忧推升避险买盘", true],
    ["美国国债规模再创新高，信用担忧利好黄金", true],
    // 通胀与宏观
    ["国际航运受阻推升通胀预期，抗通胀资金流入黄金", true],
    ["国际油价大涨，通胀担忧升温黄金跟随走强", true],
    ["国际油价崩跌，通缩担忧压制贵金属价格", false],
    ["全球制造业补库存周期开启，大宗商品普涨黄金受益", true],
    ["主要经济体 PMI 全面走弱，全球衰退交易推升金价", true],
    ["全球宽松周期启动预期升温，多国央行跟随降息", true],
    ["全球主要央行同步收紧，流动性收缩金价承压", false],
    ["新兴市场货币危机蔓延，本地投资者抢购黄金保值", true],
    ["大宗商品指数创阶段新高，通胀交易带动黄金", true],
    ["全球贸易量萎缩，经济放缓担忧提振黄金避险需求", true],
    // 供需与实物金
    ["主要金矿产区减产，实物金供应趋紧提振金价", true],
    ["金矿成本大幅上升，行业利润挤压或限制供给", true],
    ["大型金矿罢工停产，供给端扰动支撑金价", true],
    ["印度婚季实物金采购放量，亚洲金溢价走高", true],
    ["中国春节备货旺季临近，金饰消费需求升温", true],
    ["印度上调黄金进口关税，实物需求受抑金价回落", false],
    ["夏季消费淡季实物金成交清淡，金价缺乏支撑", false],
    ["回收金供应量激增，高金价刺激套现压制涨势", false],
    ["金饰零售价上调抑制消费，旺季需求不及预期", false],
    ["某国黄金进口配额放宽，实物需求预期增强", true],
    ["矿业公司套保盘增加，远期供给压力压制金价", false],
    // 投机持仓与技术面
    ["COMEX 黄金期货投机净多头创阶段新高", true],
    ["期货投机多头拥挤回落，获利了结盘压低金价", false],
    ["技术面突破关键阻力位，程序化买盘跟进推升金价", true],
    ["技术面跌破关键支撑，止损盘涌出放大跌幅", false],
    ["黄金期权到期日临近，大规模行权引发价格波动", false],
    ["量化资金顺势加仓，黄金趋势行情被放大", true],
    ["交易所上调黄金保证金比例，杠杆资金被迫减仓", false],
    ["黄金波动率骤升，期权市场押注大行情将至", true],
    ["高位多头止盈离场，金价短线回调压力加大", false],
    ["空头回补潮涌现，金价超跌反弹", true],
    // 关联市场联动
    ["离岸人民币汇率波动加大，国内金饰零售价上调", true],
    ["贵金属板块获利回吐，白银黄金联动走弱", false],
    ["白银领涨贵金属，金银比修复带动黄金跟涨", true],
    ["铂钯价格异动，贵金属板块联动效应显现", true],
    ["全球股市暴跌，流动性挤兑下黄金一度遭抛售", false],
    ["全球股市恐慌指数飙升，避险资金涌入黄金", true],
    ["加密货币市场暴跌，部分资金回流传统避险黄金", true],
    ["加密货币大涨分流投机资金，黄金短线承压", false],
    ["铜价大涨引发通胀交易，黄金跟随商品市场走强", true],
    ["原油库存数据超预期，油价波动间接影响金价", false],
    // 其他市场事件
    ["评级机构下调某大国主权评级展望，避险情绪升温", true],
    ["大型银行风险事件传闻发酵，资金涌入黄金避险", true],
    ["大型银行澄清风险传闻，市场情绪企稳金价回落", false],
    ["国际支付体系改革讨论升温，黄金战略地位被重估", true],
    ["年末流动性收紧，资金面偏紧金价短期承压", false],
    ["圣诞与元旦假期临近，实物金采购旺季效应显现", true],
    ["长假临近市场交投清淡，金价窄幅震荡", false],
    ["知名投行发布看多报告：目标价上调至历史高位", true],
    ["知名投行警告金价泡沫风险，市场情绪转向谨慎", false]
  ];
  // 统一新闻写入：newsFeed 保留最近若干条，st.news 指向最新一条供机器人/AI 参考
  function fmtInt(x){ return String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function pushNews(st, item){
    var now = Date.now();
    var kind = item.kind || "auto";
    var n = { t: now, txt: item.txt, up: !!item.up, imp: item.imp || 0, kind: kind };
    if (item.name) n.name = item.name;
    if (item.side) n.side = item.side;
    if (item.role) n.role = item.role;
    if (!Array.isArray(st.newsFeed)) st.newsFeed = [];
    st.newsFeed.unshift(n);
    if (st.newsFeed.length > 24) st.newsFeed.length = 24;
    st.news = n;
    // 置顶区（覆盖式、不参与滚动）：自定义发布 + 最新自动新闻各留一条
    if (!st.newsPinned || typeof st.newsPinned !== "object") st.newsPinned = {};
    if (kind === "custom") st.newsPinned.custom = n;
    else if (kind === "auto") st.newsPinned.auto = n;
    return n;
  }
  // 组装置顶新闻数组（供 UI 读取，顺序：自定义 → 自动）
  function pinnedNews(st){
    var stP = st || (goldSt || loadGoldSt());
    var p = stP.newsPinned || {};
    var out = [];
    if (p.custom) out.push(p.custom);
    if (p.auto) out.push(p.auto);
    return out;
  }
  function newsTick(st){
    var now = Date.now();
    var wait = (18 + Math.random() * 24) * 60000; // 每 18~42 分钟一条
    if (st.newsT && now - st.newsT < wait) return;
    st.newsT = now;
    // 打乱随机：全池洗牌抽取，避免连续重复同一条
    if (!st.newsPool || st.newsPool.length === 0) {
      st.newsPool = NEWS_POOL.map(function (_, i) { return i; });
      for (var ni = st.newsPool.length - 1; ni > 0; ni--) {
        var nj = Math.floor(Math.random() * (ni + 1));
        var tmp = st.newsPool[ni]; st.newsPool[ni] = st.newsPool[nj]; st.newsPool[nj] = tmp;
      }
    }
    var pick = NEWS_POOL[st.newsPool.pop()];
    var imp = (pick[1] ? 1 : -1) * (0.006 + Math.random() * 0.012); // 情绪冲击 ±0.6%~1.8%
    st.sentiment = Math.max(-0.05, Math.min(0.05, (st.sentiment || 0) + imp));
    pushNews(st, { txt: pick[0], up: pick[1], imp: imp, kind: "auto" });
    try { localStorage.setItem("moyu_gold_state_v1", JSON.stringify(st)); } catch (e) {}
  }
  // AI 决策用：把当前有效新闻拼进提示词（90 分钟内有效，含方向与冲击幅度）
  function aiNewsBlock(st){
    try {
      var n = st.news;
      if (n && n.txt && Date.now() - n.t < 90 * 60000) {
        var age = Math.round((Date.now() - n.t) / 60000);
        return "最新新闻（" + age + " 分钟前，" + (n.up ? "利多 ▲" : "利空 ▼") +
          "，冲击约 " + (Math.abs(n.imp) * 100).toFixed(1) + "%）：" + n.txt + "\n";
      }
    } catch (e) {}
    return "最新新闻：暂无\n";
  }
  // 时间驱动的机器人交易 + 市场情绪演化；返回情绪值 s（用于价格 = 锚价 × (1+s)）
  function goldBotsTick(st, anchor){
    var now = Date.now();
    // 机器人「每隔随机 1~10 秒选择交易一次」：用持久化的下次时刻 nextBotAt 驱动。
    // 每次到点跑一批，然后把下次时刻设为 now + 随机(1~10 秒)，间隔每次都不同。
    // 连锁窗口（玩家/AI 刚交易过）里缩短为随机 1~3 秒，让跟随更密集。
    var burst = typeof st.burstUntil === "number" && now < st.burstUntil;
    if (typeof st.nextBotAt !== "number") st.nextBotAt = now + (burst ? 1000 : 1000 + Math.random() * 9000);
    var batches = 0;
    while (now >= st.nextBotAt && batches < 60) {
      batches++;
      st.nextBotAt += burst ? (1000 + Math.random() * 2000) : (1000 + Math.random() * 9000);
    }
    // 长时间未打开导致严重落后时，重置基准到此刻，避免一次补算爆炸
    if (now - st.nextBotAt > 600000) st.nextBotAt = now + 1000 + Math.random() * 9000;
    st.botTick = now;
    var s = st.sentiment || 0;
    // 瞬时动量脉冲：机器人大额净买压直接、可见地推动价格（急跌急涨），但每批快速衰减、单批封顶 3%，
    // 与长期情绪 s 分开维护，新闻/AI/AR 均值回归不受影响。
    var pulse = typeof st.momPulse === "number" ? st.momPulse : 0;
    for (var i = 0; i < batches; i++) {
      // 情绪 AR(1) 演化：围绕 0 波动，幅度约 ±1.5%；情绪过热时机器人反向交易使其回落
      if (s > 0.02) s -= 0.001 + Math.random() * 0.002;
      else if (s < -0.02) s += 0.001 + Math.random() * 0.002;
      s = s * 0.96 + (Math.random() * 2 - 1) * 0.0035;
      if (s > 0.018) s = 0.018; if (s < -0.018) s = -0.018;
      var price = goldPrice(st); // 与玩家同一基准：按金库实际中间价成交（另有 0.6% 价差）
      var net = botsBatch(st, price, s);
      // 长期情绪：保留净买压的轻微、平滑影响（原逻辑，乘缩放系数抵消参与数增加）
      if (net) s += net / Math.max(20000, 40 * price * 30) * 0.002 * BOT_NET_SCALE;
      s = Math.max(-0.05, Math.min(0.05, s));
      // 瞬时脉冲：净买压单批直接冲击价格（基础系数 0.5×缩放、封顶 ±3%），随后每批 ×0.6 快速衰减
      var swing = net / Math.max(20000, 40 * price * 30) * 0.5 * BOT_NET_SCALE;
      if (swing > 0.03) swing = 0.03; if (swing < -0.03) swing = -0.03;
      pulse = pulse * 0.6 + swing;
      if (pulse > 0.03) pulse = 0.03; if (pulse < -0.03) pulse = -0.03;
    }
    // 没有机器人批次时也让脉冲自然衰减，避免脉冲长时间卡在高位
    if (batches === 0) pulse *= 0.6;
    st.sentiment = s;
    st.momPulse = pulse;
    // AI 情绪（约每 12.5 分钟更新一次）与本地情绪各占一半权重
    if (typeof st.aiSentiment === "number") s = s * 0.5 + st.aiSentiment * 0.5;
    aiMarketTick(st, anchor);
    // 返回的情绪叠加瞬时脉冲：价格 = 锚价 × (1 + 波动)，再乘 SHORT_AMP 放大短期晃动幅度
    // 只放大「返回给价格回归」的波动，不改 st.sentiment 存档/新闻/AI 逻辑，锚价4天大周期不变
    return Math.max(-SHORT_CLAMP, Math.min(SHORT_CLAMP, (s + pulse) * SHORT_AMP));
  }
  // ===== AI 交易员：可接入 OpenAI 兼容 API，定期给市场情绪并亲自下场交易 =====
  var AI_CFG_KEY = "moyu_ai_cfg_v1";
  var AI_TRADER_KEY = "moyu_ai_trader_v3"; // v3：初始资金 30000 摸鱼币
  var AI_TRADER_BASE = 30000; // AI 交易员初始资金
  function aiCfg() {
    try {
      var r = JSON.parse(localStorage.getItem(AI_CFG_KEY) || "null");
      if (r && r.baseUrl && r.apiKey && r.enabled) return r;
    } catch (e) {}
    return null;
  }
  function aiTraderLoad() {
    var t = null;
    try { t = JSON.parse(localStorage.getItem(AI_TRADER_KEY) || "null"); } catch (e) {}
    if (!t || typeof t.c !== "number") t = { c: AI_TRADER_BASE, u: 0, base: AI_TRADER_BASE };
    return t;
  }
  function aiTraderSave(t) { try { localStorage.setItem(AI_TRADER_KEY, JSON.stringify(t)); } catch (e) {} }
  function aiLastSave(o) { try { o.t = Date.now(); localStorage.setItem("moyu_ai_last_v1", JSON.stringify(o)); } catch (e) {} }
  function aiLastRead() { try { return JSON.parse(localStorage.getItem("moyu_ai_last_v1") || "null"); } catch (e) { return null; } }
  // OpenAI 兼容 chat/completions（baseUrl 可自定义，国内外服务商均可用）
  // 优先走 AndroidBridge.aiRequest 原生转发（绕过 WebView CORS 与 POST body 限制），失败再退回 fetch
  function aiChat(cfg, userMsg, cb) {
    var done = false;
    function finish(txt, errMsg) {
      if (done) return; done = true;
      if (!txt) aiLastSave({ ok: false, err: errMsg || "请求失败" });
      cb(txt || null);
    }
    function buildBase() {
      var base = cfg.baseUrl.replace(/\/+$/, "");
      if (!/chat\/completions$/.test(base)) {
        base += /\/v\d+$/.test(base) ? "/chat/completions" : "/v1/chat/completions";
      }
      return base;
    }
    var payload = JSON.stringify({ model: cfg.model || "gpt-4o-mini", temperature: 0.7, max_tokens: 120, stream: false,
      messages: [{ role: "system", content: "你是模拟金市交易 AI，只输出 JSON，不要多余文字。示例:{\"sentiment\":-1.2,\"comment\":\"短线超买，回落风险\"}" },
                 { role: "user", content: userMsg }] });
    var br = window.AndroidBridge;
    if (br && typeof br.aiRequest === "function") {
      var id = "ai" + Date.now() + Math.floor(Math.random() * 1e4);
      // 按请求 id 注册回调，多个请求互不覆盖（此前整体覆盖 __aiResp 会吞掉并发响应）
      if (!window.__aiRespMap) window.__aiRespMap = {};
      window.__aiResp = function (rid, err, body) {
        var h = window.__aiRespMap && window.__aiRespMap[rid];
        if (h) { delete window.__aiRespMap[rid]; h(err, body); }
        else { try { console.warn("AI resp dropped:", rid, err); } catch (e) {} }
      };
      // 兜底通道：主动轮询原生结果（evaluateJavascript 注入 iframe 场景会丢失，轮询永远有效）
      if (typeof br.aiPoll === "function") {
        var pt = setInterval(function () {
          var raw = null;
          try { raw = br.aiPoll(id); } catch (e) {}
          if (raw === null || raw === undefined) return;
          clearInterval(pt);
          try {
            var rr = JSON.parse(raw);
            window.__aiResp(id, rr[0], rr[1]);
          } catch (e) { window.__aiResp(id, "poll-parse-fail", null); }
        }, 300);
        setTimeout(function () { clearInterval(pt); }, 100000);
      }

      window.__aiRespMap[id] = function (err, body) {
        if (err) return finish(null, "网络请求失败（" + (err === "http-429" ? "http-429 请求过于频繁，服务器限流，请稍候再试" : err) + "）");
        var txt = null;
        try {
          var j = JSON.parse(body);
          txt = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
        } catch (e) {}
        // SSE 流式兜底：逐行解析 data: 帧，拼接 delta.content / message.content（对齐 OpenAI 流式协议）
        if (!txt && body && body.indexOf("data:") !== -1) {
          var acc = "", lines = body.split("\n");
          for (var li = 0; li < lines.length; li++) {
            var ln = lines[li].trim();
            if (ln.indexOf("data:") !== 0) continue;
            var d = ln.slice(5).trim();
            if (!d || d === "[DONE]") continue;
            try {
              var ch = JSON.parse(d).choices;
              if (!ch || !ch[0]) continue;
              var dl = ch[0].delta, ms = ch[0].message;
              if (dl && dl.content) acc += dl.content;
              else if (ms && ms.content) acc += ms.content;
            } catch (e2) {}
          }
          txt = acc || null;
        }
        // 顶层直返兜底（content/response/answer）
        if (!txt) {
          try {
            var j2 = JSON.parse(body);
            for (var k = 0; k < ["content","response","answer","result","output"].length; k++) {
              var v = j2 && j2[["content","response","answer","result","output"][k]];
              if (typeof v === "string" && v) { txt = v; break; }
            }
          } catch (e3) {}
        }
        if (typeof txt !== "string") return finish(null, "接口返回格式异常：" + (body || "").slice(0, 120));
        finish(txt);
      };
      var url = buildBase();
      var host = "";
      try { host = new URL(url).hostname; } catch (e) {}
      if (host) { try { br.allowHost(host); } catch (e) {} } // 兜底注册（保存配置时已注册过）
      try { br.aiRequest(id, url, cfg.apiKey || "", payload); } catch (e) { finish(null, "原生请求调用失败"); }
      return;
    }
    try {
      origFetch(buildBase(), {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + cfg.apiKey },
        body: payload
      }).then(function (r) { return r.json(); }).then(function (j) {
        var c = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
        if (typeof c !== "string") return finish(null, "接口返回格式异常");
        finish(c);
      }).catch(function () { finish(null, "网络请求失败（检查 Base URL / API Key / 网络）"); });
    } catch (e) { finish(null, "请求构造失败：" + e.message); }
  }
  function aiParseSentiment(txt) {
    if (!txt) return null;
    var t = String(txt).replace(/```[a-zA-Z]*/g, "").replace(/```/g, "").trim();
    // 依次尝试：整段解析 → 首个平衡 {...} 块
    var cands = [t];
    var m = t.match(/\{[^{}]*\}/);
    if (m) cands.push(m[0]);
    for (var i = 0; i < cands.length; i++) {
      try {
        var j = JSON.parse(cands[i]);
        if (j && typeof j.sentiment === "number") {
          return { s: Math.max(-2, Math.min(2, j.sentiment)), c: typeof j.comment === "string" ? j.comment : "" };
        }
      } catch (e) {}
    }
    return null;
  }
  // 每 10 批机器人交易（约 12.5 分钟）请求一次 AI 决策：给情绪 + AI 交易员下场
  function aiMarketTick(st, anchor) {
    var cfg = aiCfg();
    if (!cfg) return;
    st.aiTick = (st.aiTick || 0) + 1;
    if (st.aiTick % 10 !== 1) return;
    var hist = (st.history || []).slice(-8).map(function (h) { return h.price.toFixed(2); }).join(", ");
    var msg = aiNewsBlock(st) + "锚价(伦敦金换算) " + anchor.toFixed(2) + " 枚/克；近期价格序列: [" + hist + "]；当前市场情绪 " +
      (st.sentiment || 0).toFixed(3) + "（-2 到 2）。请结合最新新闻判断未来短线情绪。";
    aiChat(cfg, msg, function (txt) {
      var out = aiParseSentiment(txt);
      if (!out) { var last1 = aiLastRead(); if (!last1 || last1.ok) aiLastSave({ ok: false, err: "AI 未返回有效 JSON：" + (txt || "").slice(0, 120) }); return; }
      aiLastSave({ ok: true, s: out.s, c: out.c });
      st.aiSentiment = out.s / 2;  // 映射到 -1~1，与本地情绪各占一半权重
      st.aiComment = out.c;
      // AI 交易员按决策下场交易
      var t = aiTraderLoad();
      var px = anchor * (1 + (st.sentiment || 0) / 2);
      if (out.s > 0.2 && t.c > 100) {
        var sp = Math.round(t.c * Math.min(0.3, out.s * 0.12 + 0.04));
        t.c -= sp; t.u += sp / px;
      } else if (out.s < -0.2 && t.u > 1) {
        var sl = t.u * Math.min(0.3, -out.s * 0.12 + 0.04);
        t.u -= sl; t.c += sl * px;
      }
      aiTraderSave(t);
      startBotBurst(st); // AI 交易引发机器人连锁交易 1~3 分钟
      try { localStorage.setItem("moyu_gold_state_v1", JSON.stringify(st)); } catch (e) {}
    });
  }
  // 机器人盈利榜（按总资产排序，供排行榜接口；AI 交易员与玩家一并参与排名）
  function botRanking(){
    var st = loadGoldSt(), bots = botsLoad(), price = goldPrice(st), list = [];
    for (var i = 0; i < bots.length; i++) {
      var b = bots[i];
      var worth = b.c + b.u * price;
      list.push({ name: b.n, profit: Math.round(worth - (b.base || b.c)), total: Math.round(worth), c: Math.round(b.c), u: Math.round(b.u * 100) / 100, me: false, style: STRAT_LABEL[b.st] || "" });
    }
    var ai = aiTraderLoad();
    var aiWorth = ai.c + ai.u * price;
    list.push({ name: "AI 交易员", profit: Math.round(aiWorth - (ai.base || AI_TRADER_BASE)), total: Math.round(aiWorth), c: Math.round(ai.c), u: Math.round(ai.u * 100) / 100, me: false, ai: true });
    // 玩家：总资产 = 钱包余额 + 持仓市值；盈利 = 持仓盈亏
    var wallet = 0;
    try { var cloud = JSON.parse(localStorage.getItem("moyu_local_cloud_v1") || "{}");
      var solo = typeof cloud.moyu_solo_v1 === "string" ? JSON.parse(cloud.moyu_solo_v1) : (cloud.moyu_solo_v1 || {});
      wallet = solo.balance || 0; } catch (e) {}
    var myWorth = wallet + st.units * price / 100;
    var myProfit = Math.round(st.units * price / 100 - (st.costBasis || 0));
    list.push({ name: "我", profit: myProfit, total: Math.round(myWorth), c: Math.round(wallet), u: Math.round(st.units) / 100, me: true });
    list.sort(function (a, b) { return (b.u || 0) - (a.u || 0) || b.total - a.total; }); // 按持仓克数从多到少排序
    var myRank = list.findIndex(function (x) { return x.me; }) + 1;
    var aiRank = list.findIndex(function (x) { return x.ai; }) + 1;
    var top = list.slice(0, 10);
    var aiEnt = list[aiRank - 1];
    return { list: top,
      mine: myRank > 10 ? { rank: myRank, profit: myProfit, total: Math.round(myWorth), c: Math.round(wallet), u: Math.round(st.units) / 100 } : null,
      ai: aiRank > 10 ? { rank: aiRank, profit: aiEnt.profit, total: aiEnt.total, c: aiEnt.c, u: aiEnt.u } : null };
  }
  // ===== 生成两个月历史金价K线（基于真实伦敦金序列，离线自足）=====
  // K线结构符合 gold-session 校验: {asOf, intraday:[], hour:[], day:[], month:[]}，每根 {time,open,high,low,close}
  var CHART_CACHE_KEY = "moyu_gold_charts_v1";
  var TZ8 = 288e5; // UTC+8 毫秒
  function genGoldCharts(st) {
    // 缓存命中直接返回（每次刷新重算会导致走势跳变），但 asOf 保持原值以稳定索引
    try {
      var cache = JSON.parse(localStorage.getItem(CHART_CACHE_KEY));
      if (cache && cache.asOf && Array.isArray(cache.day) && cache.day.length >= 40 &&
          Array.isArray(cache.intraday) && Array.isArray(cache.hour) && Array.isArray(cache.month)) {
        return cache;
      }
    } catch (e) {}
    var now = Date.now();
    // 用伦敦金真实序列换算游戏金价：200 * close / 基准
    var N = LDN_CLOSE.length;
    var span = 62; // 约两个月（62个交易日）
    var start = Math.max(0, N - span);
    var seq = [];
    for (var i = start; i < N; i++) seq.push(200 * LDN_CLOSE[i] / LDN_BASE);
    // 让最后一根贴近当前实际金价，避免与大厅显示价脱节
    var cur = goldPrice(st);
    if (!(cur > 0)) cur = seq[seq.length - 1];
    var scale = cur / seq[seq.length - 1];
    for (var i2 = 0; i2 < seq.length; i2++) seq[i2] = seq[i2] * scale;

    // 按自然天生成 day 桶（每日一根，time 落在当天 UTC+8 的 00:00 桶起点）
    var dayK = [];
    for (var d = 0; d < seq.length; d++) {
      var p = seq[d];
      var prev = d > 0 ? seq[d - 1] : p * 0.992;
      var open = prev, close = p;
      var hi = Math.max(open, close) * (1 + 0.003 + Math.random() * 0.005);
      var lo = Math.min(open, close) * (1 - 0.003 - Math.random() * 0.005);
      var ts = now - (seq.length - 1 - d) * 864e5;
      var dt = new Date(ts + TZ8);
      var dayTs = Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate()) - TZ8;
      dayK.push({ time: dayTs, open: +open.toFixed(2), high: +hi.toFixed(2), low: +lo.toFixed(2), close: +close.toFixed(2) });
    }
    // 严格递增 time（自然日桶）：dayK 已是按天递增，无需去重
    // hour：最近 168 小时，用 day 序列线性插值 + 小幅波动
    var hourK = [];
    var H = 168;
    for (var h = 0; h < H; h++) {
      var fpos = (h / (H - 1)) * (seq.length - 1);
      var idx = Math.floor(fpos), fr = fpos - idx;
      var base = seq[idx] + (seq[Math.min(seq.length - 1, idx + 1)] - seq[idx]) * fr;
      var wob = 1 + (Math.random() - 0.5) * 0.012;
      var hp = base * wob;
      var ht = now - (H - 1 - h) * 36e5;
      var hdt = new Date(ht + TZ8);
      var hourTs = Math.floor((ht + TZ8) / 36e5) * 36e5 - TZ8;
      hourK.push({ time: hourTs, open: +(base).toFixed(2), high: +(Math.max(base, hp) * 1.002).toFixed(2), low: +(Math.min(base, hp) * 0.998).toFixed(2), close: +hp.toFixed(2) });
    }
    // intraday：近 24 小时，5 分钟一根（288 根）
    var intraK = [];
    var lastClose = seq[seq.length - 1];
    for (var m = 0; m < 288; m++) {
      var t = now - (287 - m) * 3e5;
      var drift = lastClose * (1 + (Math.random() - 0.5) * 0.02);
      var mt = Math.floor((t + TZ8) / 3e5) * 3e5 - TZ8;
      intraK.push({ time: mt, open: +lastClose.toFixed(2), high: +(Math.max(lastClose, drift) * 1.001).toFixed(2), low: +(Math.min(lastClose, drift) * 0.999).toFixed(2), close: +drift.toFixed(2) });
      lastClose = drift;
    }
    // month：最近 12 个月，用 day 序列按月取末值
    var monthK = [];
    var monthMap = {};
    for (var md = 0; md < dayK.length; md++) {
      var dd = new Date(dayK[md].time + TZ8);
      var key = dd.getUTCFullYear() * 12 + dd.getUTCMonth(); // 数值key，可正确排序
      monthMap[key] = { close: dayK[md].close, y: dd.getUTCFullYear(), mo: dd.getUTCMonth() };
    }
    var keys = Object.keys(monthMap).map(Number).sort(function(a,b){return a-b;});
    var mkeys = keys.slice(-12);
    var prevM = null;
    for (var mk = 0; mk < mkeys.length; mk++) {
      var mv = monthMap[mkeys[mk]];
      var mts = Date.UTC(mv.y, mv.mo, 1) - TZ8;
      var mc = mv.close;
      var mo = prevM != null ? prevM : mc * 0.99;
      monthK.push({ time: mts, open: +mo.toFixed(2), high: +(Math.max(mo, mc) * 1.01).toFixed(2), low: +(Math.min(mo, mc) * 0.99).toFixed(2), close: +mc.toFixed(2) });
      prevM = mc;
    }
    var charts = { asOf: now, intraday: intraK, hour: hourK, day: dayK, month: monthK };
    try { localStorage.setItem(CHART_CACHE_KEY, JSON.stringify(charts)); } catch (e) {}
    return charts;
  }

  function goldSt0() {
    var initPrice = 200;
    try{ var r=parseFloat(localStorage.getItem('moyu_gold_price')); if(isFinite(r)&&r>0) initPrice=r; }catch(e){}
    var stock = Math.max(1, Math.round(100 * 100000 / initPrice)); // 保持 100*cash/stock ≈ initPrice（cash=100000）
    return { revision: 1, marketRevision: 1, cash: 100000, stock: stock, fees: 0,
      balance: (mainBalance() != null ? mainBalance() : 2000), units: 0, costBasis: 0,
      profit: 0, totalFees: 0,
      history: [{ time: Date.now(), price: initPrice }], trades: [], botTrades: [], newsFeed: [], newsPinned: {} };
  }
  var goldSt = null;
  function loadGoldSt() {
    try {
      var raw = localStorage.getItem("moyu_gold_state_v1");
      if (raw) {
        var o = JSON.parse(raw);
        if (o && typeof o.cash === "number" && typeof o.stock === "number" && o.stock > 0 &&
            typeof o.balance === "number" && typeof o.units === "number") {
          // 用主界面共用钱包余额为准（其他游戏可能改动过余额）
          var mb = mainBalance();
          if (mb != null) o.balance = mb;
          if (!Array.isArray(o.history) || !o.history.length) o.history = [{ time: Date.now(), price: goldPrice(o) }];
          if (!Array.isArray(o.trades)) o.trades = [];
          if (!Array.isArray(o.botTrades)) o.botTrades = [];
          if (!Array.isArray(o.newsFeed)) o.newsFeed = [];
          if (!o.newsPinned || typeof o.newsPinned !== "object") o.newsPinned = {};
          if (typeof o.fees !== "number") o.fees = 0;
          // 新版界面字段：累计已实现收益 / 累计手续费
          if (!Number.isSafeInteger(o.profit)) o.profit = 0;
          if (!Number.isSafeInteger(o.totalFees)) o.totalFees = Number.isSafeInteger(o.fees) ? o.fees : 0;
          // 兼容旧存档：costBasis 缺失时按历史买单估算持仓成本
          if (typeof o.costBasis !== "number") {
            var cb = 0;
            for (var ti = 0; ti < o.trades.length; ti++) {
              var tr = o.trades[ti];
              if (tr.side === "buy") cb += tr.coins || 0; else cb -= tr.coins || 0;
            }
            o.costBasis = Math.max(0, cb);
          }
          return o;
        }
      }
    } catch (e) {}
    return goldSt0();
  }
  localApi["wallet/gold"] = function (body) {
    body = body || {};
    if (!goldSt) goldSt = loadGoldSt();
    var act = body.action;
    if (act === "buy" || act === "sell") {
      var amount = body.amount || 0;
      var q = act === "buy" ? goldBuyQuote(goldSt, amount) : goldSellQuote(goldSt, amount);
      if (q && q.coins && q.units) {
        if (act === "buy") {
          if (q.coins <= goldSt.balance) {
            goldSt.cash += q.coins; goldSt.stock -= q.units;
            goldSt.balance -= q.coins; goldSt.units += q.units;
            goldSt.costBasis = (goldSt.costBasis || 0) + q.coins; // 买入成本累加
            goldSt.trades.unshift({ time: Date.now(), side: "buy", coins: q.coins, units: q.units, fee: q.fee || 0 });
            dailyInc("gold"); // 任务：摸鱼金交易 1 次
          }
        } else {
          if (q.units <= goldSt.units) {
            goldSt.cash -= q.coins; goldSt.stock += q.units; goldSt.fees += q.fee || 0;
            // 新版：累计手续费 + 已实现收益（卖币所得 − 本次卖出分摊的成本）
            goldSt.totalFees = (goldSt.totalFees || 0) + (q.fee || 0);
            var beforeUnits = goldSt.units;
            var soldCost = Math.round((goldSt.costBasis || 0) * q.units / beforeUnits);
            goldSt.profit = (goldSt.profit || 0) + (q.coins - soldCost);
            // 卖出按比例减少持仓成本
            goldSt.costBasis = Math.max(0, (goldSt.costBasis || 0) * (beforeUnits - q.units) / beforeUnits);
            goldSt.balance += q.coins; goldSt.units -= q.units;
            goldSt.trades.unshift({ time: Date.now(), side: "sell", coins: q.coins, units: q.units, fee: q.fee || 0 });
          }
        }
        if (goldSt.trades.length > 24) goldSt.trades.pop();
        goldSt.history.push({ time: Date.now(), price: goldPrice(goldSt) });
        if (goldSt.history.length > 48) goldSt.history.shift();
        goldSt.revision += 1; goldSt.marketRevision += 1;
        startBotBurst(goldSt); // 玩家交易引发机器人连锁交易 1~3 分钟
      }
    } else {
      // 刷新行情：机器人市场情绪决定价格在伦敦金锚附近的小幅波动
      newsTick(goldSt); // 交易日新闻：影响伦敦金的消息直接推动市场情绪
      var p = ldnNextPrice();
      var s = goldBotsTick(goldSt, p);
      // 机器人交易已直接推动池子价格；此处向「锚价×(1+情绪)」温和回归（保留一半机器人冲击），防止长线偏离
      var cur = goldPrice(goldSt);
      var np = cur + (p * (1 + s) - cur) * 0.5;
      goldSt.cash = Math.max(1, Math.round(goldSt.stock * np / 100));
      goldSt.marketRevision += 1;
      goldSt.history.push({ time: Date.now(), price: goldPrice(goldSt) });
      if (goldSt.history.length > 48) goldSt.history.shift();
    }
    syncMainBalance(goldSt.balance);
    try { localStorage.setItem("moyu_gold_price", goldPrice(goldSt).toFixed(2)); } catch (e) {}
    // 持久化金行状态（持仓/余额/历史/交易），重进摸鱼金不再清空
    try { localStorage.setItem("moyu_gold_state_v1", JSON.stringify(goldSt)); } catch (e) {}
    var _out = JSON.parse(JSON.stringify(goldSt));
    // 新版金行界面读 cost/profit/totalFees；本地用 costBasis 记成本，映射成 cost
    _out.cost = Math.max(0, Math.round(goldSt.costBasis || 0));
    _out.profit = Number.isSafeInteger(goldSt.profit) ? goldSt.profit : 0;
    _out.totalFees = Number.isSafeInteger(goldSt.totalFees) ? goldSt.totalFees : 0;
    try { _out.charts = genGoldCharts(goldSt); } catch (e) {}
    return _out;
  };
  // 在线版大厅隐藏推币机卡片（APK 保留老版推币机，避免重复/混淆）
  // 大厅轮盘卡片实时显示三档奖池（百币/千币/万币，冠军独享滚动累积）
  function updateHallWheelPool() {
    try {
      var h3s = document.querySelectorAll(".card-panel h3");
      for (var i = 0; i < h3s.length; i++) {
        if (h3s[i].textContent.indexOf("下班转盘") < 0) continue;
        var span = h3s[i].parentElement && h3s[i].parentElement.querySelector(".hall-pool");
        if (!span) continue;
        var wp = wheelPoolsLoad();
        var f = function (n) { return (n || 0).toLocaleString("zh-CN"); };
        span.textContent = "奖池累计 百币 " + f(wp.pools[100]) + " · 千币 " + f(wp.pools[1000]) +
          " · 万币 " + f(wp.pools[10000]) + " 摸鱼币";
        span.title = "冠军独享该档全部奖池；门票全额进池，没人夺冠就一直滚动累积";
        break;
      }
    } catch (e) {}
  }
  // 大厅摸鱼矿场卡片：实时显示可领取摸鱼币（含离线期间产出估算）
  function updateHallMinePool() {
    try {
      var h3s = document.querySelectorAll(".card-panel h3");
      for (var i = 0; i < h3s.length; i++) {
        if (h3s[i].textContent.indexOf("摸鱼矿场") < 0) continue;
        var span = h3s[i].parentElement && h3s[i].parentElement.querySelector(".hall-pool");
        if (!span) continue;
        var st = null;
        try { st = JSON.parse(localStorage.getItem("moyu_mine_state_v1")); } catch (e) {}
        var claim = 0;
        if (st && typeof st.coinRate === "number") {
          claim = st.claimable || 0;
          if (st.active) {
            var now = Math.floor(Date.now() / 1000);
            var el = Math.max(0, now - (st.serverTime || now));
            el = Math.min(el, st.remainingSeconds || 0);
            var prog = (st.coinFraction || 0) + el * st.coinRate;
            claim += Math.floor(prog);
          }
        }
        var f2 = function (n) { return Math.floor(n || 0).toLocaleString("zh-CN"); };
        span.textContent = "可领取 " + f2(claim) + " 摸鱼币";
        span.title = "矿机运行中持续累积，进入矿场领取；离线期间也照常产出";
        break;
      }
    } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function(){ updateHallWheelPool(); updateHallMinePool(); });
  else { updateHallWheelPool(); updateHallMinePool(); }
  setInterval(function () { wheelBotTicketFlow(); updateHallWheelPool(); updateHallMinePool(); }, 15000);
  function hidePusher() {
    try {
      var btn = document.getElementById("pusher");
      if (btn) { var card = btn.closest(".game-card"); if (card) card.style.display = "none"; }
      var st = document.querySelector(".game-count");
      if (st) st.textContent = "4 款新游戏";
    } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", hidePusher);
  else hidePusher();

  window.toy = toy;
  window.Toy = toy;
  log("toy-local installed");
})();
