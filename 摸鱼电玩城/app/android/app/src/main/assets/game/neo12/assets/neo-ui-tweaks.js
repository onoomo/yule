/* neo-ui-tweaks.js — 给 12/22 原版推币机的「机台设置」弹窗补回「旧版」切换入口
 * 旧版引擎(assets/ui-tweaks.js)曾注入 data-kind=legacy-mode 按钮，切到 neo12 后丢失。
 * 这里只做这一件事：在 #office-hub 的 nav 末尾加「旧版」按钮，点击跳 legacy 推币机。
 * 不改动 neo12 原版引擎的概率/界面/钱包逻辑。
 */
(function () {
  "use strict";
  var LEGACY_SVG = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>';
  function css() {
    if (document.getElementById("neo-legacy-btn-css")) return;
    var st = document.createElement("style");
    st.id = "neo-legacy-btn-css";
    st.textContent = '#office-hub nav .legacy-mode-btn{border-color:#ffce51!important;color:#ffce51!important}'
      + '#office-hub nav .legacy-mode-btn svg{width:1.15em;height:1.15em}'
      + '#office-hub nav button{display:inline-flex;align-items:center;justify-content:center;gap:.35em}';
    (document.head || document.documentElement).appendChild(st);
  }
  function goLegacy() {
    try { sessionStorage.setItem("moyu_mode", "legacy"); } catch (e) {}
    location.href = "../legacy/index.html";
  }
  function inject() {
    var hub = document.getElementById("office-hub");
    if (!hub) return;
    var nav = hub.querySelector('nav[aria-label="\u673A\u53F0\u8BBE\u7F6E"]') || hub.querySelector("nav");
    if (!nav || nav.querySelector('[data-kind="legacy-mode"]')) return;
    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("data-kind", "legacy-mode");
    b.className = "legacy-mode-btn";
    b.innerHTML = LEGACY_SVG + "<span>\u65E7\u7248</span>";
    b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); goLegacy(); }, true);
    nav.appendChild(b);
  }
  css();
  var tries = 0;
  var timer = setInterval(function () { inject(); if (++tries > 60) clearInterval(timer); }, 250);
  document.addEventListener("DOMContentLoaded", inject, { once: true });
  window.addEventListener("load", function () { css(); inject(); });
  try { new MutationObserver(inject).observe(document.body || document.documentElement, { childList: true, subtree: true }); } catch (e) {}
})();
