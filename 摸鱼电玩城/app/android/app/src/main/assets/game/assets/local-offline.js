/* local-offline.js — 摸鱼电玩城【线上最新版】离线本地替身
 * 覆盖 window.toy 的联网接口，改为 localStorage，实现纯离线可玩：
 *  1) 云存档 getCloudStorage/setCloudStorage/removeCloudStorage -> localStorage
 *  2) 首次预置「已授权」存档（accessGranted/rewardClaimed），跳过关注/三连校验
 *  3) 身份/关注/视频动作接口 mock 成已完成，避免进入 B 站校验流程
 *  4) 排行榜改本地历史成绩（自己与自己挑战）
 * 注入位置：toy-sdk.js 之后、app-VLHPZ4Z2.js(module) 之前。
 */
(function () {
  "use strict";
  var toy = window.toy = window.toy || {};
  var LS = window.localStorage;

  function jget(k, fb) { try { var v = LS.getItem(k); return v === null ? fb : v; } catch (e) { return fb; } }
  function jset(k, v) { try { LS.setItem(k, v); } catch (e) {} }

  /* ---------- 本地云存档 ---------- */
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
    // 与新版 chunk-LVJKVWF6 的默认存档字段完全一致，并预置授权
    var save = { v: 2, slot: newSlot(), revision: 1, balance: 100, spent: 0,
      rewardClaimed: true, accessGranted: true, progress: {} };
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
      Object.keys(obj).forEach(function (k) {
        if (typeof obj[k] === "string") all[k] = obj[k];
        else all[k] = typeof obj[k] === "string" ? obj[k] : JSON.stringify(obj[k]);
      });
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

  /* ---------- 本地排行榜（自己与自己挑战） ---------- */
  var RK = "moyu-challenge-records-v1", MAX = 100;
  function loadRank() { try { var a = JSON.parse(jget(RK, "[]")); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function saveRank(a) { try { jset(RK, JSON.stringify(a.slice(0, MAX))); } catch (e) {} }
  function ranked(a) { return a.slice().sort(function (x, y) { return (y.score - x.score) || ((x.ts || 0) - (y.ts || 0)); }); }
  function stamp(ts) { try { var d = new Date(ts || Date.now()); return (d.getMonth() + 1) + "/" + d.getDate() + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); } catch (e) { return ""; } }
  function listBoard() {
    var list = ranked(loadRank()).map(function (r, i) {
      return { rank: i + 1, nickname: "我 · " + (r.date || stamp(r.ts)), score: Math.max(0, Math.floor(r.score)) };
    });
    return Promise.resolve({ list: list, total: list.length });
  }
  function myRank() {
    var a = ranked(loadRank());
    return a.length ? Promise.resolve({ ranked: true, rank: 1, score: Math.max(0, Math.floor(a[0].score)) })
                    : Promise.resolve({ ranked: false });
  }
  function submitScore(e) {
    var sc = e && e.score;
    if (typeof sc !== "number" || !isFinite(sc)) return Promise.reject({ type: "invalid" });
    sc = Math.max(0, Math.floor(sc));
    var a = loadRank(), now = Date.now(), minute = Math.floor(now / 60000);
    if (!a.some(function (r) { return r.score === sc && Math.floor((r.ts || 0) / 60000) === minute; })) {
      a.push({ score: sc, ts: now, date: stamp(now) }); saveRank(a);
    }
    return Promise.resolve({ score: sc });
  }

  /* ---------- 身份/任务 mock（跳过关注/三连校验） ---------- */
  var FAKE_USER = { mid: 32701083, name: "摸鱼玩家", avatar: "" };
  function ok(v) { return Promise.resolve(v); }
  toy.getCloudStorage = getCloudStorage;
  toy.setCloudStorage = setCloudStorage;
  toy.removeCloudStorage = removeCloudStorage;
  toy.getRankList = listBoard;
  toy.getRankInfo = listBoard;
  toy.getMyRank = myRank;
  toy.submitScore = submitScore;
  // 已登录 + 已关注 + 视频三连全完成
  toy.getUserInfo = function () { return ok(FAKE_USER); };
  toy.getUserProfile = function () { return ok(FAKE_USER); };
  toy.getAuthorRelation = function () { return ok({ data: { isFollowing: true } }); };
  toy.getVideoUserActions = function () { return ok({ liked: true, favorited: true, coinCount: 2 }); };
  toy.getIdentityToken = function () { return ok({ token: "local" }); };
  try { Object.defineProperty(toy, "__localToy", { value: true, configurable: true }); } catch (e) {}
  try { window.__MOYU_OFFLINE__ = true; } catch (e) {}
})();
