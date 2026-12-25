/* difficulty.js — 推币机难度切换（离线版）
 * 简单(easy)=更容易中奖的宽松概率；中等(normal)=原版权威概率。
 * 难度标签注入到机台设置弹窗「设置」标签页(#sound-mixer)里，
 * 复用画质行的 .quality-row 分段标签样式，紧跟画质行之后。
 * 仅负责 UI 与 localStorage 标志，概率参数由 local-backend.js 读取。
 */
(function () {
  "use strict";
  var KEY = "moyu_difficulty";
  var ROW_ID = "moyu-difficulty-row";
  function get() {
    // 默认即原版权威概率（normal）；仅当用户显式选择 easy 时才放宽
    try { return localStorage.getItem(KEY) === "easy" ? "easy" : "normal"; }
    catch (e) { return "normal"; }
  }
  function set(v) {
    try { localStorage.setItem(KEY, v === "normal" ? "normal" : "easy"); } catch (e) {}
  }
  function paint() {
    var row = document.getElementById(ROW_ID);
    if (!row) return;
    var cur = get();
    var radios = row.querySelectorAll('input[name="moyu-difficulty"]');
    for (var i = 0; i < radios.length; i++) radios[i].checked = (radios[i].value === cur);
  }
  function inject() {
    var host = document.getElementById("sound-mixer");
    if (!host) return;
    var row = document.getElementById(ROW_ID);
    if (!row) {
      row = document.createElement("div");
      row.id = ROW_ID;
      row.className = "quality-row difficulty-row";
      row.innerHTML =
        '<span id="moyu-difficulty-title">\u96BE\u5EA6</span>'
        + '<div role="radiogroup" aria-labelledby="moyu-difficulty-title" style="grid-template-columns:repeat(2,minmax(0,1fr))">'
        + '<label><input type="radio" name="moyu-difficulty" value="easy"><span>\u7B80\u5355</span></label>'
        + '<label><input type="radio" name="moyu-difficulty" value="normal"><span>\u4E2D\u7B49</span></label>'
        + '</div>';
      var radios = row.querySelectorAll('input[name="moyu-difficulty"]');
      for (var i = 0; i < radios.length; i++) {
        radios[i].addEventListener("change", function (e) {
          var v = e.target.value;
          set(v);
          // 切换难度后重置推币机保底状态，避免旧 seen/dry 影响新难度
          try { sessionStorage.removeItem("moyu_luck_v1"); } catch (err) {}
          paint();
          try { window.dispatchEvent(new CustomEvent("moyu:difficulty", { detail: v })); } catch (err) {}
        });
      }
      // 紧跟画质行之后插入；没有画质行则追加到末尾
      var qualityRow = host.querySelector(".quality-row");
      if (qualityRow && qualityRow.nextSibling) host.insertBefore(row, qualityRow.nextSibling);
      else host.appendChild(row);
    }
    paint();
  }
  // 暴露给后端与调试使用
  window.__moyuDifficulty = { get: get, set: function (v) { set(v); paint(); } };
  // #sound-mixer 是进入游戏后动态创建的，靠多种时机持续注入
  var tries = 0;
  var timer = setInterval(function () { inject(); if (++tries > 120) clearInterval(timer); }, 200);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", inject);
  else inject();
  window.addEventListener("load", inject);
  document.addEventListener("click", function () { setTimeout(inject, 60); }, true);
  try {
    if (document.body) new MutationObserver(inject).observe(document.body, { childList: true, subtree: true });
    else document.addEventListener("DOMContentLoaded", function () {
      try { new MutationObserver(inject).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
    }, { once: true });
  } catch (e) {}
})();
