/* neo-redirect.js — 在线大厅里的「推币机/带薪暴富机/下班转盘」入口统一改用 12/22 原版引擎
 * 背景：在线大厅(online/index.html)仍服务矿场/金价，但推币机/暴富机/转盘若用在线引擎，
 * 会出现「进入在线版、摸鱼币和大厅不一致」。这里在捕获阶段拦下这三个游戏的入口，
 * 通知父页用 neo12 原版引擎打开（矿场/金价不受影响，仍走在线引擎）。
 */
(function () {
  "use strict";
  // 按钮 id -> neo12 的 game 参数
  var MAP = {
    saved: "pusher", instant: "pusher", pusher: "pusher",
    "slot-saved": "slots", "slot-instant": "slots",
    "wheel-saved": "wheel", "wheel-instant": "wheel"
  };
  function openNeo(game) {
    var url = "../neo12/index.html?game=" + game;
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage("neo:open:" + url, "*");
        return;
      }
    } catch (e) {}
    // 独立页面兜底（父页不存在时）
    location.href = url;
  }
  function bind() {
    Object.keys(MAP).forEach(function (id) {
      var el = document.getElementById(id);
      if (!el || el.dataset.neoRedirect) return;
      el.dataset.neoRedirect = "1";
      el.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        openNeo(MAP[id]);
      }, true);
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bind, { once: true });
  } else {
    bind();
  }
  window.addEventListener("load", bind);
})();
