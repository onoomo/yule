/* local-rank.js — 离线本地替身（排行榜 + 云存档）
 * 1) 排行榜：window.toy 的排行榜接口改为 localStorage，挑战榜显示自己的历史成绩。
 * 2) 云存档：getCloudStorage/setCloudStorage 改为 localStorage，并预置"已授权"存档，
 *    跳过关注/三连身份校验，存档模式/挑战模式可直接进入并真正保存。
 * 注入位置：toy-sdk.js 之后、app.js(module) 之前。
 */
(function () {
  "use strict";
  var toy = window.toy;
  if (!toy) return;

  var LS = window.localStorage;
  function jget(k, fb) {
    try { var v = LS.getItem(k); return v === null ? fb : v; } catch (e) { return fb; }
  }
  function jset(k, v) { try { LS.setItem(k, v); } catch (e) {} }

  /* ---------- 1) 本地排行榜 ---------- */
  var RK = "moyu-challenge-records-v1", MAX = 100;
  function loadRank() {
    try { var a = JSON.parse(jget(RK, "[]")); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  function saveRank(a) { try { jset(RK, JSON.stringify(a.slice(0, MAX))); } catch (e) {} }
  function ranked(a) {
    return a.slice().sort(function (x, y) {
      if (y.score !== x.score) return y.score - x.score;
      return (x.ts || 0) - (y.ts || 0);
    });
  }
  function stamp(ts) {
    try {
      var d = new Date(ts || Date.now());
      return (d.getMonth() + 1) + "/" + d.getDate() + " " +
        String(d.getHours()).padStart(2, "0") + ":" +
        String(d.getMinutes()).padStart(2, "0");
    } catch (e) { return ""; }
  }
  function listBoard() {
    var list = ranked(loadRank()).map(function (r, i) {
      return { rank: i + 1, nickname: "我 · " + (r.date || stamp(r.ts)), score: Math.max(0, Math.floor(r.score)) };
    });
    return Promise.resolve({ list: list, total: list.length });
  }
  function myRank() {
    var a = ranked(loadRank());
    if (!a.length) return Promise.resolve({ ranked: false });
    return Promise.resolve({ ranked: true, rank: 1, score: Math.max(0, Math.floor(a[0].score)) });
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

  /* ---------- 2) 本地云存档（已授权，跳过关注/三连） ---------- */
  var CLOUD = "moyu_local_cloud_v1";   // 本地云存储镜像：{ key: string }
  function cloudAll() {
    try { var o = JSON.parse(jget(CLOUD, "{}")); return (o && typeof o === "object") ? o : {}; }
    catch (e) { return {}; }
  }
  function cloudSave(o) { try { jset(CLOUD, JSON.stringify(o)); } catch (e) {} }
  function newSlot() {
    var b = new Uint8Array(16);
    try { crypto.getRandomValues(b); } catch (e) { for (var i = 0; i < 16; i++) b[i] = (Math.random() * 256) | 0; }
    return Array.prototype.map.call(b, function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
  }
  // 首次建档：带 accessGranted/rewardClaimed，直接放行身份校验
  function ensureGranted(keys) {
    var all = cloudAll();
    if (typeof all["moyu_solo_v1"] === "string") return;
    var save = { v: 2, slot: newSlot(), revision: 1, balance: 100, spent: 0, rewardClaimed: true, accessGranted: true };
    all["moyu_solo_v1"] = JSON.stringify(save);
    cloudSave(all);
  }
  function getCloudStorage(keys) {
    ensureGranted(keys);
    var all = cloudAll(), out = {};
    var list = Array.isArray(keys) ? keys : [];
    for (var i = 0; i < list.length; i++) {
      if (typeof all[list[i]] === "string") out[list[i]] = all[list[i]];
    }
    return Promise.resolve(out);
  }
  function setCloudStorage(obj) {
    var all = cloudAll();
    if (obj && typeof obj === "object") {
      for (var k in obj) if (Object.prototype.hasOwnProperty.call(obj, k) && typeof obj[k] === "string") all[k] = obj[k];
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

  /* ---------- 覆盖实例方法 ---------- */
  toy.getRankList = listBoard;
  toy.getRankInfo = listBoard;
  toy.getMyRank = myRank;
  toy.submitScore = submitScore;
  toy.getCloudStorage = getCloudStorage;
  toy.setCloudStorage = setCloudStorage;
  toy.removeCloudStorage = removeCloudStorage;

  try { Object.defineProperty(toy, "__localToy", { value: true, configurable: true }); } catch (e) {}
})();
