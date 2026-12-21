/* local-offline.js — 摸鱼电玩城【线上最新版】离线本地替身
 * 覆盖 window.toy 的联网接口为 localStorage，实现纯离线可玩：
 *  1) 云存档 getCloudStorage/setCloudStorage/removeCloudStorage -> localStorage
 *  2) 预置「已授权 / 已三连 / 已关注」存档（新版钱包走 local-backend.js）
 *  3) 身份接口 mock 为「已登录 + 已关注 + 视频三连已完成」，跳过 B 站校验
 *  4) 排行榜改本地历史成绩（自己与自己挑战）
 * 注入位置：toy-sdk.js 之后、local-backend.js 之前、app-VLHPZ4Z2.js(module) 之前。
 */
(function () {
  "use strict";
  var toy = window.toy = window.toy || {};
  var LS = window.localStorage;

  function jget(k, fb) { try { var v = LS.getItem(k); return v === null ? fb : v; } catch (e) { return fb; } }
  function jset(k, v) { try { LS.setItem(k, v); } catch (e) {} }

  /* ---------- 本地云存档（兼容旧路径；新版钱包由 local-backend.js 提供） ---------- */
  var CLOUD = "moyu_local_cloud_v1";
  function cloudAll() { try { var o = JSON.parse(jget(CLOUD, "{}")); return (o && typeof o === "object") ? o : {}; } catch (e) { return {}; } }
  function cloudSave(o) { try { jset(CLOUD, JSON.stringify(o)); } catch (e) {} }
  function newSlot() {
    var b = new Uint8Array(16);
    try { crypto.getRandomValues(b); } catch (e) { for (var i = 0; i < 16; i++) b[i] = (Math.random() * 256) | 0; }
    return Array.prototype.map.call(b, function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
  }
  function ensureGranted() {
    var all = cloudAll();
    if (typeof all["moyu_solo_v1"] === "string") return;
    // v2 钱包：7 个字段、无 progress（避免 Kt() 校验失败导致余额为空/无法进入游戏）
    var save = { v: 2, slot: newSlot(), revision: 1, balance: 2000, spent: 0,
      rewardClaimed: true, accessGranted: true };
    all["moyu_solo_v1"] = JSON.stringify(save);
    cloudSave(all);
  }
  ensureGranted();

  function getCloudStorage(keys) {
    ensureGranted();
    var all = cloudAll(), out = {};
    (Array.isArray(keys) ? keys : []).forEach(function (k) {
      if (typeof all[k] === "string") out[k] = all[k];
    });
    return Promise.resolve(out);
  }
  function setCloudStorage(obj) {
    var all = cloudAll();
    if (obj && typeof obj === "object") {
      Object.keys(obj).forEach(function (k) { all[k] = (typeof obj[k] === "string") ? obj[k] : JSON.stringify(obj[k]); });
      cloudSave(all);
    }
    return Promise.resolve();
  }
  function removeCloudStorage(keys) {
    var all = cloudAll();
    (Array.isArray(keys) ? keys : [keys]).forEach(function (k) { delete all[k]; });
    cloudSave(all);
    return Promise.resolve();
  }

  /* ---------- 身份 / 关注 / 视频任务：离线全部视为已完成 ---------- */
  // 头像本地化：默认头像用内置图集（mask:N），不再依赖 B站 CDN（离线必然裂图）
  var FACE = "mask:8";
  var NICK = "本地玩家";
  function ok(data) { return Promise.resolve({ status: "ok", data: data }); }
  // updateProfile() 读顶层 nickname/avatar（经 B() 校验），其它调用读 data；两种格式都给，避免离线同步失败
  // 资料来源：优先持久化的 realProfile（关闭隐身后显示/更新的就是这份），否则默认本地玩家
  function getUserProfile() {
    var rp = null;
    try {
      var o = JSON.parse(localStorage.getItem("moyu_wallet_state_v1") || "null");
      if (o && o.realProfile && o.realProfile.nickname) rp = o.realProfile;
    } catch (e) {}
    var p = rp ? { nickname: rp.nickname, avatar: rp.avatar || FACE } : { nickname: NICK, avatar: FACE };
    return Promise.resolve({ nickname: p.nickname, avatar: p.avatar, status: "ok", data: p });
  }
  function getAuthorProfile() { return ok({ nickname: "TkRex", avatar: FACE }); }
  function getAuthorRelation() { return ok({ isFollowing: true }); }
  // 三连状态：离线视为已完成（点赞+投币2+收藏），这样大厅会显示「已三连」与首次三连奖励提示。
  // 动态回显请求的 bvid，供 app 侧 we()/ge() 校验 videoUserActions。
  function getVideoUserActions(arg) {
    var items = [];
    try {
      var vs = (arg && arg.videos) || [];
      for (var i = 0; i < vs.length; i++) {
        items.push({ bvid: vs[i].bvid, status: "ok", liked: true, favorited: true, coinCount: 2 });
      }
    } catch (e) {}
    return Promise.resolve({ status: "ok", items: items });
  }
  function navigate() { return Promise.resolve(); }
  function getContainerState() { return Promise.resolve({ immersive: true }); }
  function setContainerMode() { return Promise.resolve(); }
  function onContainerChange() {}
  function onPageClose() {}

  /* ---------- 本地排行榜（自己与自己挑战） ---------- */
  var RK = "moyu-challenge-records-v1", MAX = 100;
  function loadRank() { try { var a = JSON.parse(jget(RK, "[]")); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function saveRank(a) { try { jset(RK, JSON.stringify(a.slice(0, MAX))); } catch (e) {} }
  function ranked(a) { return a.slice().sort(function (x, y) { return (y.score - x.score) || ((x.ts || 0) - (y.ts || 0)); }); }
  function stamp(ts) { try { var d = new Date(ts || Date.now()); return (d.getMonth() + 1) + "/" + d.getDate() + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); } catch (e) { return ""; } }
  // 当前昵称：跟随隐身/非隐身身份（与 local-backend 的 wallet 状态一致）
  function currentNick(){
    try{
      var w=JSON.parse(jget("moyu_wallet_state_v1","null"));
      if(w && w.incognito===false) return "摸鱼玩家";             // 非隐身：真实身份
      if(w && w.maskProfile && w.maskProfile.nickname) return w.maskProfile.nickname; // 隐身：随机身份
    }catch(e){}
    return NICK;
  }
  function listBoard() {
    var nick=currentNick();
    var list = ranked(loadRank()).map(function (r, i) {
      return { rank: i + 1, nickname: nick + " · " + (r.date || stamp(r.ts)), score: Math.max(0, Math.floor(r.score)) };
    });
    return Promise.resolve({ list: list, total: list.length });
  }
  function myRank() {
    var a = ranked(loadRank());
    return a.length ? Promise.resolve({ ranked: true, rank: 1, score: Math.max(0, Math.floor(a[0].score)) }) : Promise.resolve({ ranked: false });
  }
  function submitScore(e) {
    var sc = e && e.score;
    if (typeof sc !== "number" || !isFinite(sc)) return Promise.reject({ type: "invalid" });
    sc = Math.max(0, Math.floor(sc));
    var a = loadRank(), now = Date.now(), minute = Math.floor(now / 60000);
    var dup = a.some(function (r) { return r.score === sc && Math.floor((r.ts || 0) / 60000) === minute; });
    if (!dup) { a.push({ score: sc, ts: now, date: stamp(now) }); saveRank(a); }
    return Promise.resolve({ score: sc });
  }

  /* ---------- 覆盖实例方法 ---------- */
  toy.getCloudStorage = getCloudStorage;
  toy.setCloudStorage = setCloudStorage;
  toy.removeCloudStorage = removeCloudStorage;
  toy.getUserProfile = getUserProfile;
  toy.getAuthorProfile = getAuthorProfile;
  toy.getAuthorRelation = getAuthorRelation;
  toy.getVideoUserActions = getVideoUserActions;
  toy.getRankList = listBoard;
  toy.getRankInfo = listBoard;
  toy.getMyRank = myRank;
  toy.submitScore = submitScore;
  toy.navigate = navigate;
  toy.getContainerState = getContainerState;
  toy.setContainerMode = setContainerMode;
  toy.onContainerChange = onContainerChange;
  toy.onPageClose = onPageClose;
  toy.isSupport = true;

  try { Object.defineProperty(toy, "__localToy", { value: true, configurable: true }); } catch (e) {}
})();
