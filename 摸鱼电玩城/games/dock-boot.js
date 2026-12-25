/* 码头寻宝（集装箱寻宝）离线版：严格按线上原版主题/概率/回售价，接入共享摸鱼币钱包、仓库与官方音效动画 */
import DATA from './dock-data.js';
import SFX from './dock-sound.js';
import ALBUM from './dock-album.js';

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
var GRADES = ['普通','精良','卓越','稀有','传说','闪卡'];
var ODDS = ALBUM.odds(); // 含图鉴加成的当前概率（绿/蓝/紫/金/红/闪卡）
var PRICE = [2, 5, 10, 100, 1000, 10000];
var BOX_PRICE = 100, KEEP_MIN = 500, CELLS = 16, SLOTS = 6, PAGE_SIZE = 12;
var RED_FRAMES = ['./cargo-red-0-43d19ba38a9c.webp','./cargo-red-1-4367f601ef01.webp',
  './cargo-red-2-b3901ebbeda8.webp','./cargo-red-3-f426189e65cd.webp','./cargo-red-4-c61ae42a143d.webp'];
var DOCK_IMG = ['./cargo-dock-3404f2cef79d.webp','./cargo-dock-1-0682c7bcfe16.webp',
  './cargo-dock-2-e311e6c241a2.webp','./cargo-dock-3-fc34f9496119.webp','./cargo-dock-4-56e3ec7ad9f6.webp'];
var ITEMS_IMG = ['./cargo-items-0-27fcc2a0d7c1.webp','./cargo-items-1-ae507055282f.webp',
  './cargo-items-2-343213a57740.webp','./cargo-items-3-2534343ca7af.webp','./cargo-items-4-26e10348c596.webp'];
var ICON_STAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2 4 14h7l-1 8 10-12h-7z"/></svg>';
var ICON_GEM = '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M3 9l4-5h10l4 5-9 11zM3 9h18"/></svg>';
var ICON_BOX = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7l9-4 9 4v11l-9 4-9-4zM3 7l9 4 9-4M12 11v11"/></svg>';
var ICON_CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
var ICON_CHEVRON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
var ICON_CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>';
var ICON_SEARCH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>';
var CRATE_SVG = '<svg class="cg-crate" viewBox="0 0 76 52" fill="none" stroke-linejoin="round" aria-hidden="true">'
  + '<path fill="#312056" stroke="#180e3e" stroke-width="4" d="m2 12 19-9 52 5v32l-21 9-50-6Z"/>'
  + '<path fill="currentColor" d="m3 13 18-9 51 5v30l-20 9-49-6Z"/>'
  + '<path fill="#160932" opacity=".4" d="m52 18 20-9v30l-20 9Z"/>'
  + '<path fill="#fff" opacity=".38" d="m3 13 18-9 51 5-20 9Z"/>'
  + '<path stroke="#1a0c3c" stroke-width="3.6" opacity=".55" d="M10 18v20m7-19v20m7-19v20m7-19v20m7-19v20m7-19v20"/>'
  + '<path stroke="#ffe2bd" opacity=".62" stroke-width="1.5" d="m4 14 48 5 19-9M8 18v20m7-19v20m7-19v20m7-19v20m7-19v20m7-19v20"/>'
  + '<path stroke="#211339" stroke-width="4.6" d="M57 18v25m10-29v24"/>'
  + '<path stroke="#ffefd4" stroke-width="2" d="M57 17v25m10-29v25"/>'
  + '<path stroke="#ffdd6a" stroke-width="4" d="M3 15v-3h5m39 5h5v4M3 38v4h5m39 5h5v-4M69 9h3v4m0 22v4l-4 2"/></svg>';

function fmt(n) { return (Math.floor(n) || 0).toLocaleString('zh-CN'); }
function drawGrade() {
  var odds = ALBUM.odds(), r = Math.random(), acc = 0;
  for (var i = 0; i < odds.length; i++) { acc += odds[i]; if (r < acc) return i; }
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
  if (item.grade === 4) {
    var redIdx = Math.max(0, Math.min(9, (item.art - 100) % 150 - 140));
    return "background-image:url('" + RED_FRAMES[item.theme] + "');background-size:500% 200%;background-position:0% " + Math.floor(redIdx / 5) * 100 + '%';
  }
  var slot = (item.art - 100) % 150, col = slot % 10, row = Math.floor(slot / 10);
  return "background-image:url('" + ITEMS_IMG[item.theme] + "');background-size:1000% 1500%;background-position:" + (col / 9 * 100) + '% ' + (row / 14 * 100) + '%';
}
function hashName(s) {
  var h = 0;
  for (var i = 0; i < (s || '').length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}
var uidSeq = 0;
function uid() { return 'w' + Date.now().toString(36) + (++uidSeq); }
function normalizeStore(store) {
  return (store || []).map(function (it) {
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
    if (g === 5) art = 850 + th;
    return {
      id: it.id || uid(), name: it.name || '神秘藏品', grade: g, theme: th,
      art: art, value: value, displayed: !!it.displayed,
      slot: typeof it.slot === 'number' ? it.slot : -1
    };
  });
}

var state = jget({ theme: 0, box: null, store: [] });
if (!Array.isArray(state.store)) state.store = [];
state.store = normalizeStore(state.store);
if (typeof state.theme !== 'number' || state.theme < 0 || state.theme > 4) state.theme = 0;
// 修正展示位冲突
(function fixSlots() {
  var used = {}, cnt = 0;
  state.store.forEach(function (it) {
    if (!it.displayed) { it.slot = -1; return; }
    if (cnt >= SLOTS || (it.slot >= 0 && used[it.slot])) {
      it.displayed = false; it.slot = -1; return;
    }
    if (it.slot < 0 || it.slot >= SLOTS) it.slot = cnt;
    used[it.slot] = true; cnt++;
  });
})();

var whOpen = false, whGrade = -1, whTheme = -2, whPage = 0, whMenu = false;
var detailIdx = -1, confirm = null, confirmSale = false, rare = null;
var albOpen = false, albTheme = -1, albGrade = -1, albArt = -1, albMenu = false;
// 在线同款自动逐格搜货 / 开箱门动画状态
var scan = { active: false, paused: false, fast: false, target: -1, timer: 0, doors: false };
var REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
var root = document.getElementById('tc-content');
var overlay = document.getElementById('dock-overlay');
if (!overlay) {
  overlay = document.createElement('div'); overlay.id = 'dock-overlay';
  document.body.appendChild(overlay);
}

function sfx(name, gain) { try { SFX.play(name, gain); } catch (e) {} }
function toast(msg) {
  var old = document.body.querySelector('.dock-toast'); if (old) old.remove();
  var t = document.createElement('div'); t.className = 'dock-toast';
  t.textContent = msg; document.body.appendChild(t);
  setTimeout(function () { if (t.parentNode) t.remove(); }, 2400);
}
function soundBtn() {
  return '<button type="button" class="sound-btn" id="wh-sound" aria-label="切换音乐音效">' + (SFX.isMuted() ? '🔇' : '🔊') + '</button>';
}
var SVG_BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>';
var SVG_CUP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5H2q0 7 6 7m11-7h3q0 7-6 7M12 15v4m-4 1h8"/><path d="M6 3h12c0 9-3 12-6 12S6 12 6 3Z" fill="#ffca3c"/></svg>';
var SVG_MUSIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 17V6l11-2v11M9 9l11-2"/><ellipse cx="6" cy="17.5" rx="3" ry="2.5"/><ellipse cx="17" cy="15.5" rx="3" ry="2.5"/><path class="muted" d="M3 3l18 18"/></svg>';
var SVG_EFFECT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10v4m4-7v10m5-14v18m5-14v10m4-7v4"/><path class="muted" d="M3 3l18 18"/></svg>';
var SVG_HELP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9.5 9a2.6 2.6 0 1 1 4.2 2.1c-1 .7-1.7 1.2-1.7 2.4M12 17h.01"/></svg>';
var SVG_LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 12h12v8H6zM9 12V8a4 4 0 0 1 8 0M12 15v2"/></svg>';
function initBar() {
  var back = document.getElementById('dock-exit'), rank = document.getElementById('dock-rank');
  var music = document.getElementById('dock-music'), effects = document.getElementById('dock-sfx');
  if (back) { back.innerHTML = SVG_BACK; back.onclick = function () { sfx('tap'); location.href = '../index.html'; }; }
  if (rank) { rank.innerHTML = SVG_CUP; rank.onclick = function () { sfx('tap'); toast('离线版暂无排行榜'); }; }
  if (music) {
    music.innerHTML = SVG_MUSIC;
    music.setAttribute('aria-pressed', String(SFX.isMusicOn()));
    music.onclick = function () { var on = SFX.toggleMusic(); music.setAttribute('aria-pressed', String(on)); };
  }
  if (effects) {
    effects.innerHTML = SVG_EFFECT;
    effects.setAttribute('aria-pressed', String(SFX.isEffectsOn()));
    effects.onclick = function () { var on = SFX.toggleEffects(); effects.setAttribute('aria-pressed', String(on)); };
  }
}
function displayedItems() {
  return state.store.filter(function (it) { return it.displayed; }).sort(function (a, b) { return a.slot - b.slot; });
}
function warehouseList() {
  return state.store.map(function (it, i) { return { item: it, idx: i }; })
    .filter(function (e) { return (whTheme === -2 || e.item.theme === whTheme) && (whGrade < 0 || e.item.grade === whGrade); })
    .sort(function (a, b) { return b.item.grade - a.item.grade || b.item.value - a.item.value || a.idx - b.idx; });
}
function gradeBadge(it) {
  return '<span class="cw-grade">' + (it.grade === 4 ? ICON_GEM + GRADES[4] : it.grade === 5 ? ICON_STAR + GRADES[5] : GRADES[it.grade]) + '</span>';
}
function cardArt(it) {
  return '<span class="cargo-art" style="' + artStyle(it) + '"></span>';
}
function quickGroups() {
  return [0, 1, 2].filter(function (g) { return whGrade < 0 || whGrade === g; }).map(function (g) {
    var list = state.store.filter(function (x) {
      return x.grade === g && !x.displayed && (whTheme === -2 || x.theme === whTheme);
    });
    return { grade: g, qty: list.length, value: list.reduce(function (a, b) { return a + b.value; }, 0) };
  });
}
function renderSlot(it, pos) {
  if (!it) return '<div class="cw-stand cw-vacant" aria-label="空展示位 ' + (pos + 1) + '"><span>0' + (pos + 1) + '</span></div>';
  var desc = THEMES[it.theme] + ' · ' + GRADES[it.grade] + ' · ' + it.name;
  var sortable = displayedItems().length > 1;
  return '<button type="button" class="cw-stand" data-grade="' + it.grade + '" data-remove="' + state.store.indexOf(it) + '"'
    + ' aria-label="第 ' + (pos + 1) + ' 位，' + desc + '，' + (sortable ? '方向键排序，' : '') + '点击撤下"'
    + ' title="' + desc + ' · ' + (sortable ? '拖动排序，' : '') + '点击撤下">'
    + gradeBadge(it)
    + cardArt(it)
    + '<span class="cw-plaque">' + it.name + '</span>'
    + '<span class="cw-down">' + ICON_CLOSE + '</span></button>';
}
function renderCard(e) {
  var it = e.item, idx = e.idx;
  var badge = it.grade === 4 ? ICON_GEM + GRADES[4] : it.grade === 5 ? ICON_STAR + GRADES[5] : GRADES[it.grade];
  return '<article class="cw-card" data-grade="' + it.grade + '" data-detail="' + idx + '">'
    + '<div class="cw-art"><span class="cw-badge">' + badge + '</span>' + cardArt(it)
    + (it.displayed ? '<span class="cw-on">展示中</span>' : '') + '</div>'
    + '<strong title="' + it.name + '">' + it.name + '</strong>'
    + '<span class="cw-price"><i class="coin"></i>' + fmt(it.value) + '</span>'
    + '<div class="cw-keys">'
    + '<button type="button" class="cw-display" data-display="' + idx + '">' + (it.displayed ? '撤下' : '摆上') + '</button>'
    + '<button type="button" class="cw-sell" data-sell="' + idx + '">出售</button>'
    + '</div></article>';
}
function renderWhTools(totalShown) {
  var themeCounts = [-2].concat([0, 1, 2, 3, 4]);
  var opts = themeCounts.map(function (t) {
    var n = t === -2 ? state.store.length : state.store.filter(function (x) { return x.theme === t; }).length;
    return '<button type="button" role="menuitemradio" aria-checked="' + (t === whTheme) + '" data-wh-theme="' + t + '">'
      + (t === whTheme ? ICON_CHECK : '') + (t === -2 ? '全部主题' : THEMES[t]) + '<span>' + n + '</span></button>';
  }).join('');
  var pages = Math.ceil(warehouseList().length / PAGE_SIZE);
  return '<div class="wh-tools"><div class="wh-picker">'
    + '<button type="button" class="wh-theme" id="wh-menu" aria-expanded="' + whMenu + '">'
    + ICON_BOX + (whTheme === -2 ? '全部主题' : THEMES[whTheme]) + ICON_CHEVRON + '</button>'
    + '<div class="wh-options" id="wh-options" ' + (whMenu ? '' : 'hidden') + '>' + opts + '</div></div>'
    + '<span class="wh-qty">' + fmt(totalShown) + ' 件</span>'
    + (pages > 1 ? '<div class="wh-pages"><button type="button" data-page="prev" ' + (whPage <= 0 ? 'disabled' : '') + '>‹</button>'
      + (whPage + 1) + '/' + pages + '<button type="button" data-page="next" ' + (whPage >= pages - 1 ? 'disabled' : '') + '>›</button></div>' : '')
    + '<button type="button" class="wh-quick" id="wh-quick" ' + (state.store.length ? '' : 'disabled') + '>' + ICON_STAR + '快捷出售</button></div>';
}
function renderWhFilters() {
  var order = [-1, 5, 4, 3, 2, 1, 0], labels = ['全部'].concat(GRADES.slice().reverse());
  return '<div class="wh-filters">' + order.map(function (g, i) {
    return '<button type="button" data-wh-grade="' + g + '" aria-pressed="' + (g === whGrade) + '" data-grade="' + (g >= 0 ? g : '') + '">' + labels[i] + '</button>';
  }).join('') + '</div>';
}
function renderConfirm() {
  if (!confirm) return '';
  var h = '<div class="wh-modal" id="wh-confirm-modal"><div class="wh-dialog">';
  if (confirm.kind === 'single') {
    var it = state.store[confirm.idx]; if (!it) return '';
    h += '<h3>' + (it.grade === 5 ? '确认出售这张炫彩闪卡？' : '确认出售这件藏品？') + '</h3>'
      + '<div class="wh-offer" data-grade="' + it.grade + '"><span class="cargo-art" style="' + artStyle(it) + '"></span><div>'
      + '<strong>' + it.name + '</strong><b><i class="coin" style="display:inline-block;width:14px;height:14px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3a8,#ffc83d 55%,#e08a1e);vertical-align:-2px"></i> 到账 ' + fmt(it.value) + ' 星币</b></div></div>'
      + '<p>出售后将' + (it.displayed ? '从展示柜和' : '') + '仓库移除，无法找回。' + (it.grade === 5 ? '<br>图鉴会保留解锁记录。' : '') + '</p>';
  } else {
    var groups = quickGroups();
    var pages = Math.max(1, Math.ceil(warehouseList().length / PAGE_SIZE));
    var scope = (whTheme === -2 ? '全部主题' : THEMES[whTheme])
      + (pages > 1 ? ' · 含全部 ' + pages + ' 页' : '')
      + ' · ' + (whGrade < 0 ? '勾选要卖的品质' : GRADES[whGrade]);
    h += '<h3>' + ICON_STAR + '快捷出售</h3>'
      + '<div class="cw-scope">' + scope + '</div>'
      + '<div class="wh-batch" role="group" aria-label="勾选要出售的品质">' + groups.map(function (grp) {
          return '<button type="button" data-toggle-grade="' + grp.grade + '" aria-pressed="' + !!confirm.grades[grp.grade] + '" ' + (grp.qty ? '' : 'disabled') + ' data-grade="' + grp.grade + '">'
            + ICON_CHECK + GRADES[grp.grade] + '<span>' + grp.qty + ' 件</span><strong><i class="currency star" aria-hidden="true"></i>' + fmt(grp.value) + '</strong></button>';
        }).join('') + '</div><div class="wh-total" id="wh-total"></div>'
      + '<p>自动保留金色、大红、闪卡和展示中的藏品。<br>出售后无法找回。</p>';
  }
  h += '<div class="wh-keys"><button type="button" id="wh-cancel">取消</button><button type="button" class="wh-confirm" id="wh-confirm">确认出售</button></div></div></div>';
  return h;
}
function renderDetail() {
  if (detailIdx < 0 || detailIdx >= state.store.length) return '';
  var it = state.store[detailIdx];
  return '<div class="wh-modal" id="wh-detail-modal"><div class="wh-dialog" data-grade="' + it.grade + '">'
    + '<button type="button" class="wh-close" id="wh-detail-close" aria-label="关闭" style="float:right">' + ICON_CLOSE + '</button>'
    + '<div class="wh-detail-art" style="' + artStyle(it, true) + '"></div>'
    + '<div class="wh-detail-name">' + it.name + '</div>'
    + '<div class="wh-detail-meta"><span class="cw-grade" style="position:static">' + (it.grade === 4 ? ICON_GEM + GRADES[4] : GRADES[it.grade]) + '</span><span>' + THEMES[it.theme] + '</span></div>'
    + '<div class="cw-price" style="justify-content:center;margin-bottom:12px"><i class="coin"></i>售价 ' + fmt(it.value) + ' 星币</div>'
    + '<div class="wh-keys"><button type="button" class="cw-display" id="wh-detail-display">' + (it.displayed ? '撤下' : '摆上') + '</button>'
    + '<button type="button" class="wh-confirm" id="wh-detail-sell">出售</button></div></div></div>';
}
function renderWarehouse() {
  var bal = walletBal(), disp = displayedItems();
  var redCount = state.store.filter(function (x) { return x.grade === 4; }).length;
  var foilCount = state.store.filter(function (x) { return x.grade === 5; }).length;
  var list = warehouseList();
  var pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  whPage = Math.max(0, Math.min(whPage, pages - 1));
  var shown = list.slice(whPage * PAGE_SIZE, (whPage + 1) * PAGE_SIZE);
  var slots = [];
  for (var i = 0; i < SLOTS; i++) slots.push(renderSlot(disp[i], i));
  var h = '<div class="wh-wrap"><header class="wh-head"><h2>仓库</h2>'
    + '<div class="wh-balance"><i class="coin"></i><b>' + fmt(bal) + '</b></div>'
    + '<button type="button" class="wh-album-entry" id="wh-album" aria-label="打开藏品图鉴">' + ICON_STAR + '图鉴</button>'
    + '<button type="button" class="cg-help" id="wh-help" aria-label="打开游戏说明">' + SVG_HELP + '</button>'
    + soundBtn()
    + '<button type="button" class="wh-close" id="wh-close" aria-label="关闭仓库">' + ICON_CLOSE + '</button></header>'
    + '<div class="wh-body">'
    + '<section class="wh-panel"><header><h3>' + ICON_BOX + '个人展示柜</h3><b class="wh-count">' + disp.length + ' / ' + SLOTS + '</b>'
    + '<span class="wh-red">' + ICON_GEM + '大红藏品 ' + fmt(redCount)
    + (foilCount ? '<span class="wh-foil">' + ICON_STAR + '闪卡 ' + fmt(foilCount) + '</span>' : '') + '</span></header>'
    + '<div class="wh-slots">' + slots.join('') + '</div>'
    + '<p class="wh-hint">' + (disp.length > 1 ? '拖动展品调整顺序，点击可撤下。' : '摆上后在住宅和排行榜资料中展示。点展品可撤下。') + '</p></section>'
    + '<section class="wh-panel">' + renderWhTools(list.length) + renderWhFilters()
    + (shown.length ? '<div class="wh-list">' + shown.map(renderCard).join('') + '</div>'
      : '<div class="wh-empty"><strong>' + (state.store.length ? '暂无该筛选下的藏品' : '仓库还是空的') + '</strong>'
        + (state.store.length ? '<button type="button" class="cw-display" id="wh-clear" style="padding:7px 16px;border:0;border-radius:9px;cursor:pointer">查看全部</button>'
          : '<p>「集装箱寻宝」入库的藏品可在这里展示或出售。</p>') + '</div>')
    + '</section></div></div>'
    + renderDetail() + renderConfirm();
  return h;
}
/* ============ 在线同款：稀有卡 3D 翻面 dialog.moyu-drop 与图鉴提示条 ============ */
var dropEl = null, dropCleanup = null, dropTimer = 0;
function rareBurst() {
  var out = '';
  for (var n = 0; n < 16; n++) {
    var a = n % 2 ? 1 : -1;
    var x = 50 + a * (56 + n * 7 % 17);
    var y = 5 + Math.floor(n / 2) * 12 + n * 5 % 9;
    out += '<i style="--x:' + x + '%;--y:' + y + '%;--start:' + (-a * 3) + 'em;--delay:' + (350 + n * 47 % 168) + 'ms"></i>';
  }
  return '<div class="md-burst" aria-hidden="true">' + out + '</div>';
}
function rareBack(it) {
  return '<div class="md-back" aria-hidden="true">'
    + '<svg class="gr-engraving" viewBox="0 0 100 140" fill="none" stroke="currentColor" stroke-width=".8">'
    + '<circle cx="50" cy="70" r="44" stroke-dasharray="2 3"/><circle cx="50" cy="70" r="37"/>'
    + '<path d="M50 20 54 32 66 36 54 40 50 52 46 40 34 36 46 32Zm0 80 4 12 12 4-12 4-4 12-4-12-12-4 12-4Z"/>'
    + '</svg><b>摸鱼小镇</b>'
    + '<svg viewBox="0 0 160 160" class="md-fish" fill="none" stroke="currentColor">'
    + '<circle cx="80" cy="80" r="73" stroke-dasharray="1 4" stroke-width="2"/>'
    + '<circle cx="80" cy="80" r="66"/><circle cx="80" cy="80" r="62" opacity=".5"/>'
    + '<g fill="currentColor" stroke="none">'
    + '<path d="M80 20l3 9 8 3-8 3-3 9-3-9-8-3 8-3Zm0 96 3 9 8 3-8 3-3 9-3-9-8-3 8-3Z"/>'
    + '<path fill-rule="evenodd" d="M32 80Q63 34 107 80Q63 126 32 80ZM54 72a5 5 0 1 0 .1 10A5 5 0 0 0 54 72Zm12-11q12 17-3 37q21-16 3-37Z"/>'
    + '<path d="M103 80Q111 61 130 58Q119 80 130 102Q111 99 103 80ZM54 59Q76 38 87 53L95 64Q74 51 54 59ZM65 108Q86 109 94 96Q77 104 65 103Z"/>'
    + '</g><circle cx="35" cy="65" r="3"/><circle cx="46" cy="53" r="4"/></svg>'
    + '<small>NO. ' + (it.art - 100 + 1) + '</small></div>';
}
function bindDropOrbit(dialog) {
  var handle = dialog.querySelector('.md-handle'), orbit = dialog.querySelector('.md-orbit');
  var drag = null, angle = 0, moved = false;
  function set(yaw, pitch) {
    dialog.setAttribute('data-inspected', '');
    angle = yaw;
    orbit.style.transform = 'rotateX(' + pitch + 'deg) rotateY(' + yaw + 'deg)';
    var back = Math.abs(Math.round(angle / 180) % 2) === 1;
    handle.setAttribute('aria-label', (back ? '卡背' : '卡面') + '，拖动旋转，轻点翻面');
  }
  function end() {
    if (!drag) return;
    var id = drag.id; drag = null;
    orbit.removeAttribute('data-held');
    if (handle.hasPointerCapture && handle.hasPointerCapture(id)) handle.releasePointerCapture(id);
  }
  handle.addEventListener('pointerdown', function (e) {
    if (drag || e.button !== 0 || e.isPrimary === false) return;
    moved = false;
    var rect = handle.getBoundingClientRect();
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: angle, width: rect.width || 1, height: rect.height || 1 };
    handle.setPointerCapture(e.pointerId);
  });
  function move(e) {
    if (!drag || drag.id !== e.pointerId) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!moved && Math.hypot(dx, dy) < 5) return;
    if (!moved) orbit.setAttribute('data-held', '');
    moved = true;
    set(drag.yaw + dx * 210 / drag.width, Math.max(-32, Math.min(32, -dy * 75 / drag.height)));
  }
  handle.addEventListener('pointermove', move);
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) {
    handle.addEventListener(t, function (e) {
      if (!drag || drag.id !== e.pointerId) return;
      if (t === 'pointerup') move(e);
      end();
      if (moved) set(Math.round(angle / 180) * 180, 0);
    });
  });
  handle.addEventListener('click', function (e) {
    if (!drag && (!moved || e.detail === 0)) set((Math.round(angle / 180) + 1) * 180, 0);
    moved = false;
  });
  dialog.addEventListener('keydown', function (e) {
    if (drag || e.metaKey || e.altKey || e.ctrlKey) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Home') {
      e.preventDefault();
      set(e.key === 'Home' ? Math.round(angle / 360) * 360 : angle + (e.key === 'ArrowLeft' ? -30 : 30), 0);
    }
  });
  return end;
}
function disposeRare() {
  if (dropTimer) { clearTimeout(dropTimer); dropTimer = 0; }
  if (dropCleanup) { try { dropCleanup(); } catch (e) {} dropCleanup = null; }
  if (dropEl) { if (dropEl.open) { try { dropEl.close(); } catch (e) {} } if (dropEl.parentNode) dropEl.parentNode.removeChild(dropEl); dropEl = null; }
}
function showRare() {
  if (!rare) { disposeRare(); return; }
  if (dropEl && dropEl.dataset.art === String(rare.art) && dropEl.open) return;
  disposeRare();
  var it = rare;
  var title = it.grade === 5 ? '炫彩闪卡' : it.grade === 4 ? '开出大红' : '开出金色藏品';
  var dialog = document.createElement('dialog');
  dialog.className = 'moyu-drop';
  dialog.dataset.rank = it.grade;
  dialog.dataset.art = it.art;
  dialog.setAttribute('aria-label', '获得' + GRADES[it.grade] + ' · ' + it.name + '，等级 ' + (it.art - 100 + 1));
  dialog.innerHTML = '<div class="md-layout">'
    + '<div class="md-heading">' + title + '</div>'
    + '<div class="md-stage">'
    + (it.grade === 5 ? rareBurst() : '')
    + '<div class="md-entry"><div class="md-orbit">'
    + rareBack(it) + '<i class="md-edge" aria-hidden="true"></i>'
    + '<div class="ca-portrait md-front" data-grade="' + it.grade + '" data-foil="' + (it.grade === 5 ? 'true' : 'false') + '">'
    + cardArt(it) + '<b>' + it.name + '</b><small>' + THEMES[it.theme] + '</small></div>'
    + '</div></div>'
    + '<button type="button" class="md-handle" aria-label="卡面，拖动旋转，轻点翻面" aria-keyshortcuts="ArrowLeft ArrowRight Home"></button>'
    + '</div>'
    + '<div class="md-copy"><strong class="md-name">' + it.name + '</strong>'
    + '<span class="md-series">' + THEMES[it.theme] + '</span>'
    + '<span class="md-hint">拖动旋转 · 轻点翻面</span></div>'
    + '<button type="button" class="md-done">收下</button></div>';
  ['keydown', 'keyup', 'pointerdown', 'pointermove', 'pointerup', 'click'].forEach(function (ev) {
    dialog.addEventListener(ev, function (e) { e.stopPropagation(); });
  });
  var animate = !REDUCED;
  if (animate) dialog.setAttribute('data-wait', '');
  document.body.appendChild(dialog);
  try { dialog.showModal(); } catch (e) { dialog.setAttribute('open', ''); }
  dropEl = dialog;
  dropCleanup = bindDropOrbit(dialog);
  var done = dialog.querySelector('.md-done');
  var settled = false;
  function close() {
    if (settled) return;
    settled = true;
    sfx('tap');
    closeRare();
  }
  done.onclick = close;
  dialog.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
  function turn() {
    if (settled || document.hidden) return;
    dialog.removeAttribute('data-wait');
    if (animate) dialog.setAttribute('data-turn', '');
  }
  dropTimer = setTimeout(turn, 900);
}
function cardToast(arts) {
  var ids = [], seen = {}, foil = false;
  (arts || []).forEach(function (art) {
    var it = ALBUM.itemOf(art);
    if (!it || seen[art]) return;
    seen[art] = 1; ids.push(art);
    if (it.grade === 5) foil = true;
  });
  if (!ids.length) return;
  var first = ALBUM.itemOf(ids[0]);
  var el = document.createElement('div');
  el.className = 'moyu-card-toast';
  el.setAttribute('role', 'status');
  el.setAttribute('aria-atomic', 'true');
  var thumb = document.createElement('span');
  thumb.className = 'cargo-art';
  thumb.style.cssText = artStyle(first);
  var label = document.createElement('span');
  if (foil) label.className = 'toast-foil';
  label.textContent = (foil ? '获得闪卡' : '获得图鉴') + ' · ' + first.name + (ids.length > 1 ? ' 等 ' + ids.length + ' 张' : '');
  el.append(thumb, label);
  var old = document.body.querySelector('.moyu-card-toast');
  if (old) old.remove();
  (document.querySelector('dialog[open]') || document.body).append(el);
  setTimeout(function () { if (el.parentNode) el.remove(); }, 2200);
}
function collectedBar(theme) {
  var counts = ALBUM.COUNT, labels = ALBUM.GRADES;
  var spans = counts.map(function (tot, g) {
    var got = ALBUM.unlockedBy(theme, g);
    return '<span data-album-open="1" data-album-grade="' + g + '" data-grade="' + g + '" role="button" tabindex="0"'
      + ' aria-label="' + labels[g] + '，已解锁 ' + got + ' / ' + tot + ' 种，点击查看藏品图鉴"'
      + ' title="' + labels[g] + '，已解锁 ' + got + ' / ' + tot + ' 种 · 点击查看藏品图鉴"'
      + ' style="--fill:' + (100 * got / tot) + '%"><i></i><b>' + got + '</b>/' + tot + '</span>';
  }).join('');
  return '<div class="cg-collected" role="group" aria-label="' + THEMES[theme] + '图鉴解锁进度">'
    + '<strong>已解锁</strong>' + spans
    + '<div class="cg-rate"><div>每格稀有及以上概率 <b>' + ALBUM.rateText() + '</b></div>'
    + '<div>含图鉴加成 <b>' + ALBUM.bonusText() + '</b></div></div></div>';
}
var gridFit = null;
function applyGridFit() {
  if (!window.ResizeObserver) return;
  var grid = root.querySelector('.cg-grid');
  if (!grid) return;
  if (!gridFit) gridFit = new ResizeObserver(function (entries) {
    var e = entries && entries[0]; if (!e) return;
    var w = e.contentRect.width, h = e.contentRect.height;
    if (!w || !h) return;
    root.style.setProperty('--slot-w', w / 100 + 'px');
    root.style.setProperty('--slot-h', h / 100 + 'px');
    grid.toggleAttribute('data-wide', h <= 87 && w >= 102);
    grid.toggleAttribute('data-small', h <= 65 && w < 102);
  });
  gridFit.disconnect();
  gridFit.observe(grid);
}
function render() {
  root.innerHTML = renderDock();
  overlay.innerHTML = (albOpen ? '<div class="wh-backdrop">' + renderAlbum() + '</div>' : '')
    + (whOpen ? '<div class="wh-backdrop">' + renderWarehouse() + '</div>' : '');
  var cash = document.getElementById('tc-cash');
  if (cash) cash.textContent = fmt(walletBal()) + ' 星币';
  if (whOpen && confirm && confirm.kind === 'quick') updateQuickTotal();
  bindCommon();
  if (albOpen) bindAlbum(); else if (whOpen) bindWarehouse(); else bind();
  applyGridFit();
  showRare();
}
function renderDock() {
  var bal = walletBal(), box = state.box;
  var found = box ? box.found.length : 0;
  var disp = displayedItems();
  if (!box) {
    var short = BOX_PRICE - bal, limited = short > 0;
    return '<div class="cg-bay">'
      + '<div class="cg-screen"><img src="' + DOCK_IMG[state.theme] + '" alt="' + THEMES[state.theme] + '密封集装箱" draggable="false">'
      + '<i class="cg-spark"></i><i class="cg-spark"></i>'
      + collectedBar(state.theme)
      + '</div>'
      + '<button type="button" class="cg-warehouse" id="dock-vault" aria-haspopup="dialog">' + ICON_BOX + '<strong>仓库</strong>'
      + '<span>库存 <b>' + state.store.length + '</b> 件</span><span>展示柜 <b>' + disp.length + '</b> / ' + SLOTS + '</span>' + ICON_CHEVRON + '</button></div>'
      + '<div class="cg-panel cg-select">'
      + '<div class="cg-heading"><h3>选择主题</h3><span>每箱 ' + CELLS + ' 件</span>'
      + '<button type="button" class="cg-help" id="dock-help">' + SVG_HELP + '游戏说明</button></div>'
      + '<div class="cg-themes" role="group" aria-label="选择集装箱主题">' + THEMES.map(function (t, i) {
          return '<button type="button" data-theme="' + i + '" aria-pressed="' + (i === state.theme) + '" aria-label="' + t + '，' + BOX_PRICE + ' 星币">'
            + CRATE_SVG + '<b>' + t.slice(0, 2) + '<wbr>' + t.slice(2) + '</b><i>' + ICON_CHECK + '</i></button>';
        }).join('') + '</div>'
      + '<div class="cg-buy"><div class="cg-note' + (limited ? ' cg-limited' : '') + '">'
      + (limited ? '需保留 ' + KEEP_MIN + ' 星币，还差 ' + (BOX_PRICE + KEEP_MIN - bal) + ' 星币' : '每箱 ' + BOX_PRICE + ' 星币，开箱后逐件揭晓')
      + '</div><button type="button" class="tc-gold" id="dock-buy" ' + (limited ? 'disabled' : '') + '>购买并开箱 <span><i class="currency star" aria-hidden="true"></i>' + fmt(BOX_PRICE) + '</span></button></div></div>';
  }
  var h = '<div class="cg-grid" data-count="' + CELLS + '" data-theme="' + box.theme + '" role="group" aria-label="箱内物品">'
    + box.items.map(function (it) {
        var isFound = box.found.indexOf(it.id) >= 0;
        var isSell = box.sell.indexOf(it.id) >= 0;
        var cls = 'cg-cell', pressed = 'false';
        if (!isFound) return '<button type="button" class="cg-cell' + (scan.target === it.id ? ' cg-scanning' : '') + '" data-cell="' + it.id + '" aria-label="' + (scan.target === it.id ? '正在搜索第 ' + (it.id + 1) + ' 格' : '搜索第 ' + (it.id + 1) + ' 格') + '"><span class="cg-sealed">' + CRATE_SVG + '</span></button>';
        if (box.settled) { if (isSell) cls += ' cg-sold'; }
        else if (found === CELLS) pressed = String(isSell);
        return '<button type="button" class="' + cls + '" data-grade="' + it.grade + '" data-cell="' + it.id + '" aria-pressed="' + pressed + '"'
          + ' aria-label="第 ' + (it.id + 1) + ' 格，' + it.name + '，' + GRADES[it.grade] + '，' + it.value + ' 星币">'
          + cardArt(it) + (it.grade >= 3 ? '<span class="cg-glints" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>' : '')
          + '<b class="cg-name">' + it.name + '</b>'
          + '<span class="cg-value"><i class="currency star" aria-hidden="true"></i>' + fmt(it.value) + '</span></button>';
      }).join('')
    + (scan.doors ? '<div class="cg-doors" aria-hidden="true"><i></i><i></i><b>' + SVG_LOCK + '</b></div>' : '')
    + '</div>'
    + (box.settled ? renderFinish(box)
      : found < CELLS ? renderSearching(box)
      : confirmSale ? renderSaleConfirm(box) : renderSort(box));
  return h;
}
function renderSearching(box) {
  var bars = box.items.map(function (it) {
    return '<i class="' + (box.found.indexOf(it.id) >= 0 ? 'lit' : '') + '"></i>';
  }).join('');
  return '<div class="cg-panel cg-sort" id="cg-sort">'
    + '<div class="cg-heading"><h3>正在搜货</h3><span>' + THEMES[box.theme] + '</span></div>'
    + '<div class="cg-pulse">' + ICON_SEARCH + '</div>'
    + '<div class="cg-progress" role="status">已搜出 <b>' + box.found.length + ' / ' + CELLS + '</b>'
    + '<div>' + bars + '</div></div>'
    + '<div class="cg-note">' + (rare ? '收下藏品后继续' : scan.fast ? '按顺序逐格揭开' : '点任意格，优先搜索') + '</div>'
    + '<button type="button" class="tc-mint" id="dock-reveal" ' + (scan.fast ? 'disabled' : '') + '>' + (scan.fast ? '揭开中…' : '全部揭晓') + '</button>'
    + '</div>';
}
function sortStats(box, settled) {
  var sum = 0, keep = 0;
  box.items.forEach(function (it) {
    if (box.sell.indexOf(it.id) >= 0) sum += it.value; else keep++;
  });
  return '<div class="cg-stats"><div>' + (settled ? '已售' : '待售') + ' ' + box.sell.length + ' 件<b>+' + fmt(sum) + '</b></div>'
    + '<div>' + (settled ? '已入库' : '保留入库') + '<b>' + keep + ' 件</b></div></div>';
}
function renderSort(box) {
  var counts = [0, 0, 0, 0, 0, 0], sel = [0, 0, 0, 0, 0, 0];
  box.items.forEach(function (it) {
    counts[it.grade]++;
    if (box.sell.indexOf(it.id) >= 0) sel[it.grade]++;
  });
  var grades = ['绿', '蓝', '紫', '金', '红', '闪'].map(function (g, i) {
    var st = sel[i] === 0 ? 'false' : sel[i] === counts[i] ? 'true' : 'mixed';
    return '<button type="button" data-grade-sale="' + i + '" aria-pressed="' + st + '" ' + (counts[i] ? '' : 'disabled') + '>' + g + '<b>' + counts[i] + '</b></button>';
  }).join('');
  return '<div class="cg-panel cg-sort" id="cg-sort">'
    + '<div class="cg-heading"><h3>整理货物</h3><span>' + THEMES[box.theme] + '</span></div>'
    + '<div class="cg-note">点物品或品质选择，灰色待售，彩色保留</div>'
    + sortStats(box, false)
    + '<div class="cg-grades" role="group" aria-label="按品质选择待售物品">' + grades + '</div>'
    + '<button type="button" class="cg-quick" id="dock-quick">快捷选择 <span>绿、蓝、紫</span></button>'
    + '<button type="button" id="dock-storeall">全部入库</button>'
    + '<button type="button" class="tc-gold" id="dock-settle" ' + (box.sell.length ? '' : 'disabled') + '>出售所选 · +' + fmt(box.sell.reduce(function (a, id) { return a + box.items[id].value; }, 0)) + '</button>'
    + '</div>';
}
function renderSaleConfirm(box) {
  var rareNames = [], hasFoil = false;
  box.sell.forEach(function (id) {
    var it = box.items[id];
    if (it.grade >= 3) { rareNames.push(it.name); if (it.grade === 5) hasFoil = true; }
  });
  var msg = hasFoil ? '选中物品中包含炫彩闪卡' : '选中 ' + rareNames.length + ' 件金色或红色物品';
  return '<div class="cg-panel cg-sort" id="cg-sort">'
    + '<div class="cg-heading"><h3>确认出售？</h3><span>' + THEMES[box.theme] + '</span></div>'
    + '<div class="cg-warning" role="alert">' + msg + (rareNames.length ? '<br><b>' + rareNames.join('、') + '</b>' : '') + '<br>售出后无法撤销</div>'
    + sortStats(box, false)
    + '<button type="button" id="dock-cancel-sale">返回整理</button>'
    + '<button type="button" class="tc-gold" id="dock-confirm-sale">确认出售 · +' + fmt(box.sell.reduce(function (a, id) { return a + box.items[id].value; }, 0)) + '</button>'
    + '</div>';
}
function renderFinish(box) {
  var keep = box.items.length - box.sell.length;
  var note = keep ? (box.sell.length ? '打勾的已售出，彩色的已入库' : '全部物品已存入仓库') : '本箱物品已全部售出';
  return '<div class="cg-panel cg-sort" id="cg-sort">'
    + '<div class="cg-heading"><h3>整理完成</h3><span>' + THEMES[box.theme] + '</span></div>'
    + '<div class="cg-check">' + ICON_CHECK + '</div>'
    + sortStats(box, true)
    + '<div class="cg-note">' + note + '</div>'
    + '<button type="button" class="tc-gold" id="dock-back">返回码头</button>'
    + '</div>';
}
var LOCK_SVG = '<svg aria-hidden="true" viewBox="0 0 40 46" fill="none">'
  + '<path stroke="currentColor" stroke-width="5" d="M9 20v-5a11 11 0 1 1 22 0v5"/>'
  + '<rect x="2" y="18" width="36" height="26" rx="6" fill="currentColor"/>'
  + '<path stroke="#31333e" stroke-width="4" stroke-linecap="round" d="M20 31v5"/>'
  + '<circle cx="20" cy="29" r="4" fill="#31333e"/></svg>';

function openAlbum(grade) {
  albOpen = true; whOpen = false; albTheme = -1; albMenu = false;
  albGrade = typeof grade === 'number' ? grade : -1;
  albArt = -1; sfx('album'); render();
}
function renderAlbum() {
  var list = ALBUM.ALL.filter(function (it) {
    return (albTheme < 0 || it.theme === albTheme) && (albGrade < 0 || it.grade === albGrade);
  });
  var unlocked = ALBUM.unlockedBy(albTheme, albGrade);
  var themeLabel = albTheme < 0 ? '全部主题' : THEMES[albTheme];
  var themeOpts = [[-1, '全部主题']].concat(THEMES.map(function (t, i) { return [i, t]; }));
  var cards = list.map(function (it) {
    var lv = ALBUM.levelOf(it.art), no = String(it.art - 99).padStart(3, '0');
    if (!lv) return '<div class="ca-card ca-locked" role="img" aria-label="编号 NO.' + no + '，未解锁">'
      + '<span>NO. ' + no + '</span>' + LOCK_SVG + '<strong>未解锁</strong></div>';
    return '<button type="button" class="ca-card" data-ca-art="' + it.art + '" data-grade="' + it.grade
      + '" data-finish="' + ALBUM.stageOf(lv) + '" aria-label="' + THEMES[it.theme] + '，' + GRADES[it.grade]
      + '，' + it.name + '，等级 ' + lv + '"><span class="ca-top"><b>' + GRADES[it.grade] + '</b>Lv.' + lv + '</span>'
      + cardArt(it, true) + '<strong>' + it.name + '</strong></button>';
  }).join('');
  var gradeBtns = ['全部'].concat(ALBUM.GRADES).map(function (g, i) {
    return '<button type="button" data-ca-grade="' + (i - 1) + '" aria-pressed="' + (albGrade === i - 1) + '">' + g + '</button>';
  }).join('');
  return '<div class="wh-wrap gr-panel" id="ca-panel">'
    + '<header class="wh-head"><h2>藏品图鉴 <small>' + ALBUM.totalUnlocked() + ' / ' + ALBUM.ALL.length + '</small></h2>'
    + '<div class="wh-balance"><i class="coin"></i><b>' + fmt(walletBal()) + '</b></div>'
    + soundBtn()
    + '<button type="button" class="wh-close" id="ca-close" aria-label="关闭藏品图鉴">' + ICON_CLOSE + '</button></header>'
    + '<div class="ca-shelf">'
    + '<div class="ca-filters"><button type="button" class="game-picker" id="ca-theme-picker" aria-haspopup="listbox" aria-expanded="' + albMenu + '"><span>' + themeLabel + '</span></button>'
    + (albMenu ? '<div class="ca-theme-menu" role="listbox" aria-label="藏品主题">' + themeOpts.map(function (o) {
        return '<button type="button" role="option" data-ca-theme="' + o[0] + '" aria-selected="' + (albTheme === o[0]) + '">' + o[1] + '</button>';
      }).join('') + '</div>' : '')
    + '<div class="ca-grades" role="group" aria-label="藏品品质">' + gradeBtns + '</div></div>'
    + '<div class="ca-progress" role="status"><span>已解锁 <b>' + unlocked + ' / ' + list.length + '</b></span>'
    + '<span class="gr-meter" role="progressbar" aria-label="藏品解锁进度" aria-valuemin="0" aria-valuenow="' + unlocked
    + '" aria-valuemax="' + list.length + '"><i style="width:' + (list.length ? 100 * unlocked / list.length : 0) + '%"></i></span>'
    + '<span>未解锁 <b>' + (list.length - unlocked) + '</b></span></div>'
    + '<div class="ca-grid" aria-label="藏品列表">' + cards + '</div>'
    + '<div class="ca-bottom ca-dock-rate"><span>码头每格稀有及以上 <b>' + ALBUM.rateText() + '</b></span>'
    + '<span>含图鉴加成 <b>' + ALBUM.bonusText() + '</b></span></div></div>'
    + '<dialog class="ca-dialog" id="ca-dialog" aria-labelledby="ca-name">'
    + '<button type="button" class="gr-close" id="ca-detail-close" aria-label="关闭藏品详情">×</button>'
    + '<div class="ca-detail">' + renderAlbumDetail() + '</div></dialog></div>';
}
function renderAlbumDetail() {
  var it = ALBUM.itemOf(albArt);
  if (!it || !ALBUM.levelOf(albArt)) return '';
  var lv = ALBUM.levelOf(albArt), cost = ALBUM.upgradeCost(it.grade, lv);
  var bal = walletBal(), enough = bal - KEEP_MIN >= cost;
  var costText = !cost ? '已满级' : (enough ? '升级 · ' + fmt(cost) + ' 星币' : '可用星币不足 · ' + fmt(cost) + ' 星币');
  var hint = !cost || enough ? '五个主题共享加成，售出仍保留' : '升级后需保留 ' + KEEP_MIN + ' 星币';
  return '<div class="ca-portrait" data-grade="' + it.grade + '" data-finish="' + ALBUM.stageOf(lv) + '">'
    + cardArt(it, true) + '<b>' + GRADES[it.grade] + ' · Lv.' + lv + '</b>'
    + '<small>' + ALBUM.stageOf(lv) + ' · NO. ' + String(it.art - 99).padStart(3, '0') + '</small></div>'
    + '<div class="ca-info"><span>' + THEMES[it.theme] + '　/　' + GRADES[it.grade] + '</span>'
    + '<h3 id="ca-name">' + it.name + '</h3>'
    + '<p>累计获得 <b>' + fmt(ALBUM.collectedCount(it.art)) + '</b> 件 · 已永久解锁</p>'
    + ALBUM.stageSteps(lv)
    + '<div class="ca-rate-preview"><p>码头每格稀有及以上概率</p><p>当前 <b>' + ALBUM.rateText() + '</b>'
    + (cost ? ' → 升级后 <b>' + ALBUM.rateText(ALBUM.ratePoints() + 1) + '</b>' : '') + '</p></div>'
    + '<p>余额 <b>' + fmt(bal) + '</b> 星币</p>'
    + '<button type="button" data-ca-up ' + (cost && enough ? '' : 'disabled') + '>' + costText + '</button>'
    + '<small role="status">' + hint + '</small></div>';
}
function bindAlbum() {
  var close = document.getElementById('ca-close');
  if (close) close.onclick = function () { sfx('tap'); albOpen = false; albArt = -1; render(); };
  var picker = document.getElementById('ca-theme-picker');
  if (picker) picker.onclick = function () { sfx('page'); albMenu = !albMenu; render(); };
  overlay.querySelectorAll('[data-ca-theme]').forEach(function (el) {
    el.onclick = function () { sfx('page'); albTheme = +el.dataset.caTheme; albMenu = false; render(); };
  });
  overlay.querySelectorAll('[data-ca-grade]').forEach(function (el) {
    el.onclick = function () { sfx('page'); albGrade = +el.dataset.caGrade; render(); };
  });
  overlay.querySelectorAll('[data-ca-art]').forEach(function (el) {
    el.onclick = function () { sfx('tap'); albArt = +el.dataset.caArt; render(); };
  });
  var dlg = document.getElementById('ca-dialog');
  if (dlg && albArt >= 0 && !dlg.open) { try { dlg.showModal(); } catch (e) { dlg.setAttribute('open', ''); } }
  var dc = document.getElementById('ca-detail-close');
  if (dc) dc.onclick = function () { sfx('tap'); albArt = -1; render(); };
  var up = overlay.querySelector('[data-ca-up]:enabled');
  if (up) up.onclick = function () {
    var res = ALBUM.upgrade(albArt, walletBal, walletSet);
    if (res.ok) { sfx('level'); toast('升级成功 · Lv.' + res.level + '，稀有概率 ' + ALBUM.rateText()); render(); }
    else if (res.reason === 'funds') { sfx('tap'); toast('余额不足，升级后需保留 ' + KEEP_MIN + ' 星币'); }
  };
}
function bindCommon() {
  var sb = document.getElementById('wh-sound');
  if (sb) sb.onclick = function () {
    var m = SFX.toggle();
    sb.textContent = m ? '🔇' : '🔊';
    var mu = document.getElementById('dock-music'), ef = document.getElementById('dock-sfx');
    if (mu) mu.setAttribute('aria-pressed', String(SFX.isMusicOn()));
    if (ef) ef.setAttribute('aria-pressed', String(SFX.isEffectsOn()));
    toast(m ? '已静音' : '音乐与音效已开启');
  };
}
function closeRare() {
  var resume = scan.paused;
  scan.paused = false;
  rare = null;
  if (resume) { scan.active = true; render(); scanNext(); }
  else render();
}
function revealSound(it) {
  // 与在线 U(b) 一致：主题已解锁且紫及以上播主题开箱音，否则绿蓝播 cargoReveal；金红闪再叠稀有音效
  if (it.grade >= 2) sfx(SFX.THEME_SFX[it.theme], it.grade >= 3 ? .53 : 1);
  else sfx('cargoReveal');
  if (it.grade >= 3) {
    rare = it;
    sfx(it.grade === 5 ? 'flashCard' : it.grade === 4 ? 'cargoRed' : 'cargoGold');
  } else rare = null;
}

/* ============ 在线同款：开箱门动画 + 自动逐格搜货 ============ */
function clearScan(resetMode) {
  if (scan.timer) { clearTimeout(scan.timer); scan.timer = 0; }
  scan.target = -1;
  if (resetMode) { scan.active = false; scan.paused = false; scan.fast = false; scan.doors = false; }
}
function startBoxScan(withDoors) {
  clearScan(true);
  scan.active = true;
  if (withDoors && !REDUCED) {
    scan.doors = true;
    render();
    scan.timer = setTimeout(function () { scan.doors = false; scanNext(); }, 800);
  } else {
    render();
    scanNext();
  }
}
function scanNext(prefer) {
  var box = state.box;
  if (!box || !scan.active || box.settled || rare) return;
  if (scan.timer) { clearTimeout(scan.timer); scan.timer = 0; }
  var id = -1;
  if (typeof prefer === 'number' && box.found.indexOf(prefer) < 0) id = prefer;
  else for (var i = 0; i < CELLS; i++) { if (box.found.indexOf(i) < 0) { id = i; break; } }
  if (id < 0) {
    clearScan(true); defaultSort(box); jset(state); render(); return;
  }
  scan.target = id;
  var delay = scan.fast ? 70 : REDUCED ? 120 : [380, 430, 510, 760, 1050, 1200][box.items[id].grade];
  render();
  scan.timer = setTimeout(function () { revealOne(id); }, delay);
}
function revealOne(id) {
  scan.timer = 0; scan.target = -1;
  var box = state.box;
  if (!box || box.settled || box.found.indexOf(id) >= 0) return;
  box.found.push(id);
  var it = box.items[id];
  revealSound(it);
  // 首次解锁的藏品左上角弹在线同款「获得图鉴 / 获得闪卡」提示条
  if (ALBUM.collectedCount(it.art) < 1) {
    if (scan.fast) {
      if (box.found.length === CELLS) {
        var fresh = [];
        box.items.forEach(function (x) { if (ALBUM.collectedCount(x.art) < 1) fresh.push(x.art); });
        cardToast(fresh);
      }
    } else cardToast([it.art]);
  }
  if (scan.fast) rare = null; // 「全部揭晓」快速逐格，只播官方音效不弹卡阻塞
  if (box.found.length === CELLS) { clearScan(true); defaultSort(box); }
  else if (rare && !scan.fast) { scan.active = false; scan.paused = true; }
  jset(state);
  render();
  if (scan.active && !rare) scanNext();
}

/* ============ 在线同款：展示柜指针拖动 + 方向键排序 ============ */
function nearestSlot(rects, x, y, count) {
  var first = rects[0], last = rects[rects.length - 1];
  if (x < first.left || y < first.top || x > last.right || y > last.bottom) return -1;
  var best = 0, dist = Infinity;
  for (var i = 0; i < rects.length; i++) {
    var r = rects[i], d = Math.pow(x - r.left - r.width / 2, 2) + Math.pow(y - r.top - r.height / 2, 2);
    if (d < dist) { best = i; dist = d; }
  }
  return Math.min(best, count - 1);
}
function setupSortable(grid, onChange) {
  var children = Array.prototype.slice.call(grid.children);
  var buttons = children.filter(function (el) { return el.matches('button'); });
  if (buttons.length < 2) return;
  grid.classList.add('cw-sortable');
  var drag = null, moved = false;
  function shift(idx, to) {
    var a = drag.rects[idx], b = drag.rects[to];
    buttons[idx].style.translate = idx === to ? '' : (b.left - a.left) + 'px ' + (b.top - a.top) + 'px';
  }
  function onMove(e) {
    if (!drag || drag.id !== e.pointerId) return;
    var from = drag.from, rects = drag.rects;
    var dx = e.clientX - drag.startX, dy = e.clientY - drag.startY;
    if (!drag.active) {
      if (Math.hypot(dx, dy) < 7) return;
      drag.active = true; moved = true;
      buttons[from].classList.add('cw-lifted');
    }
    buttons[from].style.translate = dx + 'px ' + dy + 'px';
    var q = nearestSlot(rects, e.clientX, e.clientY, buttons.length);
    var to = q < 0 ? from : q;
    if (to !== drag.to) {
      drag.to = to;
      for (var k = 0; k < buttons.length; k++) {
        if (k !== from) shift(k, k > from && k <= to ? k - 1 : k < from && k >= to ? k + 1 : k);
      }
    }
  }
  function finish(e, commit) {
    if (!drag || drag.id !== e.pointerId) return;
    var from = drag.from, to = drag.to, active = drag.active, id = drag.id, el = buttons[from];
    if (active) {
      el.classList.remove('cw-lifted');
      if (commit) shift(from, to);
      else for (var k = 0; k < buttons.length; k++) buttons[k].style.translate = '';
    }
    drag = null;
    try { if (el.hasPointerCapture(id)) el.releasePointerCapture(id); } catch (err) {}
    if (active && commit && from !== to) onChange(from, to);
  }
  grid.onpointerdown = function (e) {
    if (drag || !e.isPrimary || e.button !== 0) return;
    moved = false;
    var btn = e.target.closest('button.cw-stand'), idx = buttons.indexOf(btn);
    if (idx < 0) return;
    try { btn.setPointerCapture(e.pointerId); } catch (err) {}
    drag = { id: e.pointerId, from: idx, to: idx, startX: e.clientX, startY: e.clientY,
      rects: children.map(function (c) { return c.getBoundingClientRect(); }) };
  };
  grid.onpointermove = onMove;
  grid.onpointerup = function (e) { if (drag && drag.id === e.pointerId) { onMove(e); finish(e, true); } };
  grid.onlostpointercapture = grid.onpointercancel = function (e) { finish(e, false); };
  grid.onclick = function (e) { if (moved && e.detail !== 0) { e.preventDefault(); e.stopPropagation(); } moved = false; };
  grid.onkeydown = function (e) {
    if (drag) { e.preventDefault(); if (e.key === 'Escape') { moved = true; finish({ pointerId: drag.id }, false); } return; }
    var idx = buttons.indexOf(e.target);
    if (idx < 0 || e.altKey || e.metaKey || e.ctrlKey) return;
    var cols = children.filter(function (c) { return c.offsetTop === children[0].offsetTop; }).length;
    var map = { ArrowLeft: idx - 1, ArrowRight: idx + 1, ArrowUp: idx - cols, ArrowDown: idx + cols };
    if (!Object.prototype.hasOwnProperty.call(map, e.key)) return;
    e.preventDefault();
    var to = map[e.key];
    if (to >= 0 && to < buttons.length && !e.repeat) onChange(idx, to);
  };
}
function moveExhibit(from, to) {
  var disp = displayedItems();
  if (from < 0 || to < 0 || from >= disp.length || to >= disp.length || from === to) return;
  var phys = disp.map(function (x) { return x.slot; });
  var arr = disp.slice(), moved = arr.splice(from, 1)[0];
  arr.splice(to, 0, moved);
  arr.forEach(function (it, i) { it.slot = phys[i]; });
  jset(state); sfx('tap'); toast('已移至第 ' + (to + 1) + ' 位'); render();
}

/* ============ 在线同款：游戏说明弹窗（3 页） ============ */
var GUIDE_PAGES = [
  ['整箱寻宝',
    '<h3>选择一只密封集装箱</h3>'
    + '<p>摸鱼公司、潮玩手办、复古数码、名车车库、古董珍玩，每个主题每箱 100 星币。切换主题不扣费。点「购买并开箱」时一次付清，钱包需保留 500 星币。</p>'
    + '<h3>逐件搜货</h3><p>每个主题有 150 款藏品和 1 张专属炫彩闪卡。每箱 16 格，每格独立抽取品质。</p>'
    + '<p>每格基础概率为普通（绿）68.89%、精良（蓝）20%、卓越（紫）10%、稀有（金）1%、传说（红）0.1%、闪卡 0.01%。五个主题的概率相同。</p>'
    + '<p>每点亮一款藏品或升一级，稀有及以上的总概率增加 0.00001 个百分点，从 1.11% 最多升至 1.1704%。增加的部分从普通档扣除，按 100 比 10 比 1 分给稀有、传说、闪卡。码头显示的当前概率已含图鉴加成。</p>'
    + '<p>新箱每件回售价依次为 2、5、10、100、1,000、10,000 星币。旧箱按原价回收。</p>'
    + '<p>开箱后依次搜出，也可以点「全部揭晓」。开箱时货物已经确定，快慢不影响结果。中途离开，回来还能接着整理。</p>'],
  ['出售与入库',
    '<h3>点物品切换出售或保留</h3>'
    + '<p>搜完后，点物品选中待售，再点取消。点品质按钮可选择或取消同品质的整组物品。「快捷选择」只选绿、蓝、紫，金、红和闪卡保留。</p>'
    + '<p>灰色表示待售，彩色表示保留。点「出售所选」后，已售物品会打勾，保留的物品自动入库。出售金色、红色物品或闪卡需要再次确认。也可以点「全部入库」保留整箱。</p>'
    + '<p>回收总额可能低于箱价。星币仅供游戏内体验，不能兑换现金。</p>'],
  ['仓库',
    '<h3>把喜欢的物品摆上展示柜</h3>'
    + '<p>从码头进入「仓库」，可以按主题和品质筛选。入库物品保存在本地，以后仍能出售。</p>'
    + '<p>「快捷出售」会汇总当前筛选下所有页面的绿、蓝、紫藏品。可按品质取消勾选，核对件数和星币后确认。金色、大红、闪卡和展示中的藏品自动保留。</p>'
    + '<p>每次结算都能点亮「藏品图鉴」，直接卖掉也算。重复获得同款不会叠加。藏品可用星币升到 8 级，费用随品质和等级提高，五个主题共享加成。</p>'
    + '<p>个人展示柜有 6 个位置。点「摆上」后，可在仓库拖动展品排序。点「撤下」后，藏品留在仓库。出售会从仓库和展示柜移除藏品，无法找回。</p>']
];
function openGuide() {
  sfx('page');
  var old = document.getElementById('dock-guide'); if (old) old.remove();
  var dlg = document.createElement('dialog');
  dlg.className = 'hall-guide'; dlg.id = 'dock-guide';
  dlg.setAttribute('aria-labelledby', 'dock-guide-title');
  dlg.innerHTML = '<form method="dialog"><header><h2 id="dock-guide-title">集装箱寻宝 · 游戏说明</h2>'
    + '<button type="submit" aria-label="关闭游戏说明"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4L16 16M16 4L4 16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>'
    + '</header><section><div class="guide-pages" role="group" aria-label="游戏说明分页">'
    + GUIDE_PAGES.map(function (p, i) {
        return '<input type="radio" id="dock-guide-p' + i + '" name="dock-guide-pages" ' + (i === 0 ? 'checked' : '') + '>'
          + '<label for="dock-guide-p' + i + '">' + p[0] + '</label>';
      }).join('')
    + GUIDE_PAGES.map(function (p, i) {
        return '<article class="guide-page-' + i + '" tabindex="0" aria-label="' + p[0] + '">' + p[1] + '</article>';
      }).join('')
    + '</div></section></form>';
  dlg.onclick = function (e) { if (e.target === dlg) dlg.close(); };
  dlg.onclose = function () { dlg.remove(); };
  document.body.appendChild(dlg);
  try { dlg.showModal(); } catch (e) { dlg.setAttribute('open', ''); }
}

function updateQuickTotal() {
  var el = document.getElementById('wh-total'); if (!el || !confirm) return;
  var cnt = 0, sum = 0;
  state.store.forEach(function (it, i) {
    if (it.displayed || !confirm.grades[it.grade]) return;
    if (whTheme !== -2 && it.theme !== whTheme) return;
    if (whGrade >= 0 && it.grade !== whGrade) return;
    cnt++; sum += it.value;
  });
  el.innerHTML = '已选 ' + cnt + ' 件<strong>+' + fmt(sum) + ' 星币</strong>';
  var btn = document.getElementById('wh-confirm');
  if (btn) btn.disabled = cnt === 0;
}
function toggleDisplay(idx) {
  var it = state.store[idx]; if (!it) return;
  if (it.displayed) {
    it.displayed = false; it.slot = -1; sfx('drawer'); toast('已从展示柜撤下「' + it.name + '」');
  } else {
    var used = displayedItems().map(function (x) { return x.slot; });
    if (used.length >= SLOTS) { sfx('tap'); toast('展示柜已满，请先撤下一件'); return; }
    var slot = 0; while (used.indexOf(slot) >= 0) slot++;
    it.displayed = true; it.slot = slot; sfx('unlock'); toast('已摆上展示柜：' + it.name);
  }
  jset(state);
}
function sellOne(idx) {
  var it = state.store[idx]; if (!it) return;
  state.store.splice(idx, 1);
  jset(state);
  walletSet(walletBal() + it.value);
  sfx('coins');
  toast('已卖出「' + it.name + '」，到账 ' + fmt(it.value) + ' 星币');
}
function bindWarehouse() {
  var close = document.getElementById('wh-close');
  if (close) close.onclick = function () { sfx('tap'); whOpen = false; detailIdx = -1; confirm = null; whMenu = false; render(); };
  var albBtn = document.getElementById('wh-album');
  if (albBtn) albBtn.onclick = function () { openAlbum(-1); };
  var menu = document.getElementById('wh-menu');
  if (menu) menu.onclick = function (e) { e.stopPropagation(); sfx('tap'); whMenu = !whMenu; render(); };
  overlay.querySelectorAll('[data-wh-theme]').forEach(function (el) {
    el.onclick = function (e) {
      e.stopPropagation(); sfx('page');
      whTheme = +el.dataset.whTheme; whPage = 0; whMenu = false; render();
    };
  });
  overlay.querySelectorAll('[data-wh-grade]').forEach(function (el) {
    el.onclick = function () { sfx('page'); whGrade = +el.dataset.whGrade; whPage = 0; render(); };
  });
  overlay.querySelectorAll('[data-page]').forEach(function (el) {
    el.onclick = function () { sfx('page'); whPage += el.dataset.page === 'next' ? 1 : -1; render(); };
  });
  overlay.querySelectorAll('[data-remove]').forEach(function (el) {
    el.onclick = function () { toggleDisplay(+el.dataset.remove); render(); };
  });
  overlay.querySelectorAll('[data-display]').forEach(function (el) {
    el.onclick = function (e) { e.stopPropagation(); toggleDisplay(+el.dataset.display); render(); };
  });
  overlay.querySelectorAll('[data-sell]').forEach(function (el) {
    el.onclick = function (e) {
      e.stopPropagation(); sfx('tap');
      confirm = { kind: 'single', idx: +el.dataset.sell }; detailIdx = -1; render();
    };
  });
  overlay.querySelectorAll('[data-detail]').forEach(function (el) {
    el.onclick = function (e) {
      if (e.target.closest('button')) return;
      sfx('pop'); detailIdx = +el.dataset.detail; render();
    };
  });
  var clr = document.getElementById('wh-clear');
  if (clr) clr.onclick = function () { whGrade = -1; whTheme = -2; whPage = 0; render(); };
  var quick = document.getElementById('wh-quick');
  if (quick) quick.onclick = function () {
    var groups = quickGroups();
    if (!groups.some(function (g) { return g.qty; })) {
      sfx('tap');
      toast(whGrade >= 3 ? '金色、大红和闪卡请逐件出售。' : '当前筛选下没有可快捷出售的绿、蓝、紫藏品。展示中的藏品已保留。');
      return;
    }
    sfx('tap');
    var grades = {};
    groups.forEach(function (g) { grades[g.grade] = g.qty > 0; });
    confirm = { kind: 'quick', grades: grades };
    detailIdx = -1; render();
  };
  var dc = document.getElementById('wh-detail-close');
  if (dc) dc.onclick = function () { sfx('tap'); detailIdx = -1; render(); };
  var dd = document.getElementById('wh-detail-display');
  if (dd) dd.onclick = function () { toggleDisplay(detailIdx); detailIdx = -1; render(); };
  var ds = document.getElementById('wh-detail-sell');
  if (ds) ds.onclick = function () { sfx('tap'); confirm = { kind: 'single', idx: detailIdx }; detailIdx = -1; render(); };
  var modal = document.getElementById('wh-detail-modal');
  if (modal) modal.onclick = function (e) { if (e.target === modal) { detailIdx = -1; render(); } };
  var cm = document.getElementById('wh-confirm-modal');
  if (cm) cm.onclick = function (e) { if (e.target === cm) { confirm = null; render(); } };
  var cancel = document.getElementById('wh-cancel');
  if (cancel) cancel.onclick = function () { sfx('tap'); confirm = null; render(); };
  overlay.querySelectorAll('[data-toggle-grade]').forEach(function (el) {
    el.onclick = function () {
      sfx('tap'); var g = +el.dataset.toggleGrade;
      confirm.grades[g] = !confirm.grades[g]; updateQuickTotal();
      el.setAttribute('aria-pressed', String(confirm.grades[g]));
    };
  });
  var ok = document.getElementById('wh-confirm');
  if (ok) ok.onclick = function () {
    if (!confirm) return;
    if (confirm.kind === 'single') { var i = confirm.idx; confirm = null; sellOne(i); render(); return; }
    var cnt = 0, sum = 0;
    state.store = state.store.filter(function (it) {
      if (it.displayed || !confirm.grades[it.grade] || (whTheme !== -2 && it.theme !== whTheme)
        || (whGrade >= 0 && it.grade !== whGrade)) return true;
      cnt++; sum += it.value; return false;
    });
    confirm = null; jset(state); walletSet(walletBal() + sum);
    sfx('coins'); if (cnt >= 3) sfx('confetti');
    toast('已快捷出售 ' + cnt + ' 件，到账 ' + fmt(sum) + ' 星币');
    render();
  };
  var whHelp = document.getElementById('wh-help');
  if (whHelp) whHelp.onclick = openGuide;
  var slotsEl = overlay.querySelector('.wh-slots');
  if (slotsEl) setupSortable(slotsEl, moveExhibit);
}
function bind() {
  var help = document.getElementById('dock-help');
  if (help) help.onclick = openGuide;
  root.querySelectorAll('[data-album-open]').forEach(function (el) {
    el.onclick = function () { openAlbum(+el.dataset.albumGrade); };
    el.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openAlbum(+el.dataset.albumGrade); } };
  });
  root.querySelectorAll('[data-theme]').forEach(function (el) {
    el.onclick = function () { sfx('tap'); state.theme = +el.dataset.theme; jset(state); render(); };
  });
  var buy = document.getElementById('dock-buy');
  if (buy) buy.onclick = function () {
    var bal = walletBal();
    if (bal - BOX_PRICE < KEEP_MIN) return;
    sfx('unlock'); // 与在线 openBox 一致：播解锁音
    walletSet(bal - BOX_PRICE);
    var items = [];
    for (var i = 0; i < CELLS; i++) { var it = makeItem(state.theme); it.id = i; items.push(it); }
    state.box = { theme: state.theme, items: items, found: [], sell: [] };
    jset(state); startBoxScan(true);
  };
  var vault = document.getElementById('dock-vault');
  if (vault) vault.onclick = function () {
    sfx('tap'); whOpen = true; whGrade = -1; whTheme = -2; whPage = 0; whMenu = false; detailIdx = -1; confirm = null; render();
  };
  root.querySelectorAll('[data-cell]').forEach(function (el) {
    el.onclick = function () {
      var id = +el.dataset.cell, box = state.box; if (!box || box.settled) return;
      if (box.found.indexOf(id) < 0) {
        scan.active = true; scan.paused = false; scan.fast = false;
        scanNext(id); // 与在线一致：点任意格优先搜索该格，随后继续自动逐格搜货
      } else {
        var p = box.sell.indexOf(id);
        if (p >= 0) box.sell.splice(p, 1); else box.sell.push(id);
        sfx('tap');
        jset(state); render();
      }
    };
  });
  var rv = document.getElementById('dock-reveal');
  if (rv) rv.onclick = function () {
    clearScan(true);
    scan.active = true; scan.fast = true;
    sfx('drawer'); render(); scanNext();
  };
  root.querySelectorAll('[data-grade-sale]').forEach(function (el) {
    el.onclick = function () {
      var box = state.box; if (!box || box.settled) return;
      var g = +el.dataset.gradeSale, list = box.items.filter(function (it) { return it.grade === g; });
      var all = list.every(function (it) { return box.sell.indexOf(it.id) >= 0; });
      list.forEach(function (it) {
        var p = box.sell.indexOf(it.id);
        if (all && p >= 0) box.sell.splice(p, 1);
        else if (!all && p < 0) box.sell.push(it.id);
      });
      sfx('tap'); jset(state); render();
    };
  });
  var qk = document.getElementById('dock-quick');
  if (qk) qk.onclick = function () {
    sfx('page');
    state.box.sell = state.box.items.filter(function (it) { return it.grade < 3; }).map(function (it) { return it.id; });
    jset(state); render();
  };
  var st = document.getElementById('dock-settle');
  if (st) st.onclick = function () {
    var box = state.box; if (!box || !box.sell.length) return;
    if (box.sell.some(function (id) { return box.items[id].grade >= 3; })) {
      confirmSale = true; sfx('tap'); render(); return;
    }
    doSettle(box.sell.slice());
  };
  var cs = document.getElementById('dock-cancel-sale');
  if (cs) cs.onclick = function () { confirmSale = false; sfx('tap'); render(); };
  var cf = document.getElementById('dock-confirm-sale');
  if (cf) cf.onclick = function () { doSettle(state.box.sell.slice()); };
  var sa = document.getElementById('dock-storeall');
  if (sa) sa.onclick = function () { doSettle([]); };
  var bk = document.getElementById('dock-back');
  if (bk) bk.onclick = function () {
    confirmSale = false; state.box = null; jset(state); render(); sfx('tap');
  };
}
function defaultSort(box) {
  if (box.sorted) return;
  box.sorted = true;
  box.sell = []; // 与在线一致：16 格揭完后默认待售 0 件（全保留）
}
function doSettle(sellIds) {
  var box = state.box; if (!box) return;
  clearScan(true);
  var earned = 0;
  sellIds.forEach(function (id) { earned += box.items[id].value; });
  box.items.forEach(function (it) {
    if (sellIds.indexOf(it.id) >= 0) return;
    state.store.push({
      id: uid(), name: it.name, grade: it.grade, theme: it.theme, art: it.art,
      value: it.value, displayed: false, slot: -1
    });
  });
  if (earned > 0) walletSet(walletBal() + earned);
  ALBUM.collect(box.items); // 结算点亮图鉴，售出仍永久保留
  box.sell = sellIds.slice(); box.settled = true; confirmSale = false;
  jset(state); render(); sfx(earned ? 'coins' : 'stamp');
}
// 在线同款 game-loading 进度遮罩（4%→100%，30 秒超时重试）
var loading = document.getElementById('game-loading');
var lstep = -1, lclosed = false, ltimeout;
function bootStep(pct, text) {
  if (lclosed || !loading || pct <= lstep) return;
  lstep = pct;
  var track = loading.querySelector('.boot-track');
  track.setAttribute('aria-valuenow', String(pct));
  track.firstElementChild.style.width = pct + '%';
  loading.querySelector('b').textContent = pct + '%';
  loading.querySelector('[role="status"]').textContent = text;
}
if (loading) {
  var lbtn = loading.querySelector('button');
  lbtn.onclick = function () { location.reload(); };
  loading.addEventListener('cancel', function (e) { e.preventDefault(); location.reload(); });
  ltimeout = setTimeout(function () {
    if (!lclosed) {
      loading.querySelector('[role="status"]').textContent = '加载超时，请重新进入。';
      lbtn.hidden = false;
    }
  }, 30000);
  bootStep(4, '正在加载');
  loading.showModal();
}
function bootReady() {
  bootStep(28, '准备画面和存档');
  var srcs = ITEMS_IMG.concat(DOCK_IMG);
  Promise.all(srcs.map(function (src) {
    return new Promise(function (res) {
      var im = new Image();
      im.onload = im.onerror = res;
      im.src = src;
    });
  })).then(function () {
    bootStep(52, '准备画面');
    bootStep(76, '同步游戏进度');
    bootStep(91, '绘制游戏画面');
    initBar();
    render();
    if (state.box && !state.box.settled && state.box.found.length < CELLS) startBoxScan(false);
    bootStep(100, '准备就绪');
    clearTimeout(ltimeout);
    lclosed = true;
    if (loading && loading.open) loading.close();
  });
}
bootReady();
