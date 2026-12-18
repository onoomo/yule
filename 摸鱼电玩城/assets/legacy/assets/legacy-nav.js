/* legacy-nav.js — 旧版《上班摸鱼机》里的「返回新版」悬浮入口 */
(function () {
  "use strict";
  function add() {
    if (document.getElementById("moyu-back-to-new")) return;
    var b = document.createElement("button");
    b.id = "moyu-back-to-new";
    b.type = "button";
    b.textContent = "\u2039 \u8FD4\u56DE\u65B0\u7248";
    b.setAttribute("aria-label", "\u8FD4\u56DE\u65B0\u7248\u6A21\u5F0F");
    b.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 14px);"
      + "z-index:99999;padding:9px 20px;border-radius:22px;border:1px solid #8ba2ff;"
      + "background:linear-gradient(180deg,#334593,#201f55);color:#fff;font:600 14px/1.2 system-ui,sans-serif;"
      + "letter-spacing:.05em;box-shadow:0 4px 16px #0006;cursor:pointer;opacity:.92";
    b.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      try { sessionStorage.setItem("moyu_mode", "new"); } catch (err) {}
      location.href = "../index.html";
    }, true);
    (document.body || document.documentElement).appendChild(b);
  }
  if (document.body) add();
  else document.addEventListener("DOMContentLoaded", add, { once: true });
  window.addEventListener("load", add);
})();
