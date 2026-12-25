/* 码头寻宝（集装箱寻宝）离线版：严格按线上原版主题/概率/回售价，接入共享摸鱼币钱包 */
import DATA from './dock-data.js';

var LS = window.localStorage;
var WKEY = 'moyu_wallet_state_v1', CKEY = 'moyu_local_cloud_v1', DKEY = 'moyu_dock_v1';
function jparse(s) { try { return s ? JSON.parse(s) : null; } catch (e) { return null; } }
function jget(fb) { return jparse(LS.getItem(DKEY)) || fb; }
function jset(o) { try { LS.setItem(DKEY, JSON.stringify(o)); } catch (e) {} }
function walletBal() {
  var w = jparse(LS.getItem(WKEY));
  if (w && typeof w === 'object') {
    var s = jparse(typeof w.solo === 'string' ? w.solo : null);
    if (s && typeof s.balance === 'number' && isFinite(s.balance)) return Math.max(0, Math.floor(s.balance));
    if (typeof w.balance === 'number' && isFinite(w.balance)) return Math.max(0, Math.floor(w.balance));
  }
  var c = jparse(LS.getItem(CKEY));
  if (c && typeof c === 'object') {
    var cs = jparse(typeof c.moyu_solo_v1 === 'string' ? c.moyu_solo_v1 : null);
    if (cs && typeof cs.balance === 'number' && isFinite(cs.balance)) return Math.max(0, Math.floor(cs.balance));
  }
  return 2000;
}
function walletSet(nb) {
  nb = Math.max(0, Math.floor(nb));
  var w = jparse(LS.getItem(WKEY));
  if (w && typeof w === 'object') {
    w.balance = nb;
    if (typeof w.solo === 'string') {
      var s = jparse(w.solo);
      if (s && typeof s === 'object') { s.balance = nb; w.solo = JSON.stringify(s); }
    }
    try { LS.setItem(WKEY, JSON.stringify(w)); } catch (e) {}
  }
  var c = jparse(LS.getItem(CKEY)) || {};
  var cs = typeof c.moyu_solo_v1 === 'string' ? jparse(c.moyu_solo_v1) : null;
  if (cs && typeof cs === 'object') { cs.balance = nb; c.moyu_solo_v1 = JSON.stringify(cs); }
  else { c.moyu_solo_v1 = JSON.stringify({ balance: nb }); }
  try { LS.setItem(CKEY, JSON.stringify(c)); } catch (e) {}
}
function goHome() {
  try { if (window.parent && window.parent !== window) { window.parent.postMessage('neo:back', '*'); return; } } catch (e) {}
  try { location.replace('../index.html'); } catch (e) {}
}

// 原版规则常量
var THEMES = DATA.themes, FOILS = DATA.foils, ITEMS = DATA.items;
var GRADES = ['绿色','蓝色','紫色','金色','大红','闪卡'];
var ODDS = [0.6889, 0.20, 0.10, 0.01, 0.001, 0.0001]; // 绿/蓝/紫/金/红/闪卡
var PRICE = [2, 5, 10, 100, 1000, 10000];
var BOX_PRICE = 100, KEEP_MIN = 500, CELLS = 16;
var DOCK_IMG = ['./cargo-dock-3404f2cef79d.webp','./cargo-dock-1-0682c7bcfe16.webp',
  './cargo-dock-2-e311e6c241a2.webp','./cargo-dock-3-fc34f9496119.webp','./cargo-dock-4-56e3ec7ad9f6.webp'];
var ITEMS_IMG = ['./cargo-items-0-27fcc2a0d7c1.webp','./cargo-items-1-ae507055282f.webp',
  './cargo-items-2-343213a57740.webp','./cargo-items-3-2534343ca7af.webp','./cargo-items-4-26e10348c596.webp'];
function drawGrade() {
  var r = Math.random(), acc = 0;
  for (var i = 0; i < ODDS.length; i++) { acc += ODDS[i]; if (r < acc) return i; }
  return 0;
}
function makeItem(theme) {
  var g = drawGrade();
  if (g === 5) return { theme: theme, grade: g, art: 850 + theme, name: FOILS[theme], value: PRICE[g] };
  var off = [0, 50, 90, 120, 140][g];
  var within = Math.floor(Math.random() * [50, 40, 30, 20, 10][g]);
  var art = 100 + theme * 150 + off + within;
  var name = (ITEMS[theme] && ITEMS[theme][off + within]) || '神秘藏品';
  return { theme: theme, grade: g, art: art, name: name, value: PRICE[g] };
}
function artStyle(item) {
  if (item.grade === 5) {
    var px = item.theme / 4 * 100;
    return "background-image:url('./cargo-foil-57687fa4bad0.webp');background-size:500% 100%;background-position:" + px + '% 0';
  }
  var slot = (item.art - 100) % 150, col = slot % 10, row = Math.floor(slot / 10);
  return "background-image:url('" + ITEMS_IMG[item.theme] + "');background-size:1000% 1500%;background-position:" + (col / 9 * 100) + '% ' + (row / 14 * 100) + '%';
}
function hashName(s) {
  var h = 0;
  for (var i = 0; i < (s || '').length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}
function normalizeStore(store) {
  return store.map(function (it) {
    var g = Math.max(0, Math.min(5, Number(it.grade) || 0));
    var th = Math.max(0, Math.min(4, Number(it.theme) || 0));
    var value = typeof it.value === 'number' && isFinite(it.value) ? it.value : PRICE[g];
    var art = it.art;
    if (typeof art !== 'number' || !isFinite(art)) {
      if (g === 5) art = 850 + th;
      else {
        var off = [0, 50, 90, 120, 140][g];
        var within = hashName(it.name) % [50, 40, 30, 20, 10][g];
        art = 100 + th * 150 + off + within;
      }
    }
    return { name: it.name || '神秘藏品', grade: g, theme: th, art: art, value: value };
  });
}

var state = jget({ theme: 0, box: null, store: [] });
if (!Array.isArray(state.store)) state.store = [];
state.store = normalizeStore(state.store);
if (typeof state.theme !== 'number' || state.theme < 0 || state.theme > 4) state.theme = 0;

var vaultOpen = false, detailIdx = -1;
var root = document.getElementById('dock-root');

function toast(msg) {
  var t = document.createElement('div'); t.className = 'dock-toast';
  t.textContent = msg; root.appendChild(t);
  setTimeout(function () { if (t.parentNode) t.remove(); }, 2200);
}
function topBar(bal) {
  return '<div class="dock-top"><button type="button" class="dock-back" id="dock-back">‹ ' + (vaultOpen ? '返回码头' : '返回大厅') + '</button>'
    + '<div class="dock-title">' + (vaultOpen ? '已有宝藏' : '码头寻宝') + '</div>'
    + '<div class="dock-bal"><i class="coin"></i><b>' + bal.toLocaleString('zh-CN') + '</b></div></div>';
}
function renderVault() {
  var bal = walletBal(), list = state.store;
  var h = topBar(bal) + '<div class="vault-bar"><span>共 <b>' + list.length + '</b> 件宝藏</span>'
    + '<span>点击宝藏可放大并卖出</span></div>';
  if (!list.length) {
    h += '<div class="vault-empty">还没有宝藏，去开箱搜货吧</div>';
  } else {
    h += '<div class="vault-grid">' + list.map(function (it, idx) {
      return '<button type="button" class="vault-cell" data-grade="' + it.grade + '" data-vault="' + idx + '">'
        + '<span class="cargo-art" style="' + artStyle(it) + '"></span>'
        + '<b class="cg-name">' + it.name + '</b>'
        + '<span class="cg-value">' + it.value.toLocaleString('zh-CN') + '</span></button>';
    }).join('') + '</div>';
  }
  if (detailIdx >= 0 && detailIdx < list.length) {
    var it = list[detailIdx];
    h += '<div class="vault-modal" id="vault-modal"><div class="vault-card" data-grade="' + it.grade + '">'
      + '<button type="button" class="vault-close" id="vault-close" aria-label="关闭">×</button>'
      + '<div class="vault-art" style="' + artStyle(it) + '"></div>'
      + '<div class="vault-name">' + it.name + '</div>'
      + '<div class="vault-meta"><span class="vault-grade" data-grade="' + it.grade + '">' + GRADES[it.grade] + '</span>'
      + '<span>' + THEMES[it.theme] + '</span></div>'
      + '<div class="vault-price">售价 <b>' + it.value.toLocaleString('zh-CN') + '</b> 摸鱼币</div>'
      + '<button type="button" class="vault-sell" id="vault-sell">卖出 · ' + it.value.toLocaleString('zh-CN') + ' 币</button>'
      + '</div></div>';
  }
  root.innerHTML = h;
  bindVault();
}
function render() {
  if (vaultOpen) { renderVault(); return; }
  var bal = walletBal();
  var box = state.box;
  var found = box ? box.items.filter(function (it) { return box.found.indexOf(it.id) >= 0; }).length : 0;
  var sellSel = box ? box.sell.length : 0;
  var h = topBar(bal);
  if (!box) {
    h += '<div class="dock-bay"><div class="cg-screen" style="--cg-backdrop:url(\'' + DOCK_IMG[state.theme] + '\')">'
      + '<img src="' + DOCK_IMG[state.theme] + '" alt="' + THEMES[state.theme] + '密封集装箱" draggable="false"></div>'
      + '<div class="cg-select"><div class="cg-heading"><h3>选择集装箱主题</h3><span>每箱 ' + CELLS + ' 件</span></div>'
      + '<div class="cg-themes">' + THEMES.map(function (t, i) {
          return '<button type="button" data-theme="' + i + '" class="' + (i === state.theme ? 'on' : '') + '"><span>' + t.slice(0, 2) + '<wbr>' + t.slice(2) + '</span></button>';
        }).join('') + '</div>'
      + '<div class="cg-note">每箱 ' + BOX_PRICE + ' 摸鱼币 · 开箱后逐件搜货 · 需保留 ' + KEEP_MIN + ' 摸鱼币</div>'
      + '<button type="button" class="cg-buy" id="dock-buy" ' + (bal - BOX_PRICE < KEEP_MIN ? 'disabled' : '') + '>购买并开箱 · ' + BOX_PRICE + ' 币</button>'
      + '<button type="button" class="cg-vault" id="dock-vault">已有宝藏 · ' + state.store.length + ' 件</button>'
      + '<div class="cg-store">仓库已藏 ' + state.store.length + ' 件</div></div></div>';
  } else {
    h += '<div class="dock-progress"><span>搜索进度 <b>' + found + '/' + CELLS + '</b></span>'
      + '<span>选中待售 <b>' + sellSel + '</b></span></div>'
      + '<div class="cg-grid" data-theme="' + box.theme + '">'
      + box.items.map(function (it) {
          var isFound = box.found.indexOf(it.id) >= 0;
          var isSell = box.sell.indexOf(it.id) >= 0;
          if (!isFound) return '<button type="button" class="cg-cell sealed" data-cell="' + it.id + '"><span class="cg-seal">?</span></button>';
          return '<button type="button" class="cg-cell found' + (isSell ? ' selling' : '') + '" data-grade="' + it.grade + '" data-cell="' + it.id + '">'
            + '<span class="cargo-art" style="' + artStyle(it) + '"></span>'
            + '<b class="cg-name">' + it.name + '</b>'
            + '<span class="cg-value">' + it.value.toLocaleString('zh-CN') + '</span></button>';
        }).join('') + '</div>'
      + '<div class="dock-actions">'
      + '<button type="button" class="dock-btn" id="dock-reveal" ' + (found >= CELLS ? 'disabled' : '') + '>全部揭晓</button>'
      + '<button type="button" class="dock-btn mint" id="dock-quick" ' + (found < CELLS ? 'disabled' : '') + '>快捷选择(绿蓝紫)</button>'
      + '<button type="button" class="dock-btn gold" id="dock-settle" ' + (found < CELLS || sellSel === 0 ? 'disabled' : '') + '>结算出售 (' + sellSel + ' 件)</button>'
      + '</div>';
  }
  root.innerHTML = h;
  bind();
}
function bindVault() {
  var b = document.getElementById('dock-back');
  if (b) b.onclick = function () { vaultOpen = false; detailIdx = -1; render(); };
  root.querySelectorAll('[data-vault]').forEach(function (el) {
    el.onclick = function () { detailIdx = +el.dataset.vault; renderVault(); };
  });
  var close = document.getElementById('vault-close');
  if (close) close.onclick = function () { detailIdx = -1; renderVault(); };
  var modal = document.getElementById('vault-modal');
  if (modal) modal.onclick = function (e) { if (e.target === modal) { detailIdx = -1; renderVault(); } };
  var sell = document.getElementById('vault-sell');
  if (sell) sell.onclick = function () {
    var it = state.store[detailIdx];
    if (!it) return;
    state.store.splice(detailIdx, 1);
    jset(state);
    walletSet(walletBal() + it.value);
    detailIdx = -1;
    renderVault();
    toast('已卖出「' + it.name + '」，获得 ' + it.value.toLocaleString('zh-CN') + ' 摸鱼币');
  };
}
function bind() {
  var b = document.getElementById('dock-back'); if (b) b.onclick = goHome;
  root.querySelectorAll('[data-theme]').forEach(function (el) {
    el.onclick = function () { state.theme = +el.dataset.theme; jset(state); render(); };
  });
  var buy = document.getElementById('dock-buy');
  if (buy) buy.onclick = function () {
    var bal = walletBal();
    if (bal - BOX_PRICE < KEEP_MIN) return;
    walletSet(bal - BOX_PRICE);
    var items = [];
    for (var i = 0; i < CELLS; i++) { var it = makeItem(state.theme); it.id = i; items.push(it); }
    state.box = { theme: state.theme, items: items, found: [], sell: [] };
    jset(state); render();
  };
  var vault = document.getElementById('dock-vault');
  if (vault) vault.onclick = function () { vaultOpen = true; detailIdx = -1; renderVault(); };
  root.querySelectorAll('[data-cell]').forEach(function (el) {
    el.onclick = function () {
      var id = +el.dataset.cell, box = state.box; if (!box) return;
      if (box.found.indexOf(id) < 0) {
        box.found.push(id);
        if (box.items[id].grade < 3) box.sell.push(id); // 绿蓝紫默认待售，金红闪卡保留
      } else {
        var p = box.sell.indexOf(id);
        if (p >= 0) box.sell.splice(p, 1); else box.sell.push(id);
      }
      jset(state); render();
    };
  });
  var rv = document.getElementById('dock-reveal');
  if (rv) rv.onclick = function () {
    for (var i = 0; i < CELLS; i++) if (state.box.found.indexOf(i) < 0) state.box.found.push(i);
    jset(state); render();
  };
  var qk = document.getElementById('dock-quick');
  if (qk) qk.onclick = function () {
    state.box.sell = state.box.items.filter(function (it) { return it.grade < 3; }).map(function (it) { return it.id; });
    jset(state); render();
  };
  var st = document.getElementById('dock-settle');
  if (st) st.onclick = function () {
    var box = state.box, earned = 0;
    box.sell.forEach(function (id) {
      var it = box.items[id]; earned += it.value;
      if (it.grade < 3 || it.grade === 5) state.store.push({ name: it.name, grade: it.grade, theme: it.theme, art: it.art, value: it.value });
    });
    if (earned > 0) walletSet(walletBal() + earned);
    state.box = null; jset(state); render();
    toast('出售 ' + box.sell.length + ' 件，获得 ' + earned.toLocaleString('zh-CN') + ' 摸鱼币');
  };
}
render();
var mask = document.getElementById('lite-bootmask');
if (mask) { mask.style.opacity = '0'; setTimeout(function () { if (mask.parentNode) mask.remove(); }, 220); }
