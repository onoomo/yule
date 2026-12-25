/* 电玩城（霓虹摩天轮）离线页面：直接呈现图1机台，复用本地已移植的新版权重抽盘算法 */
import sound from './dock-sound.js';
import { initPlay } from './arcade-play.js';
import { initArcadeFx } from './arcade-fx.js';
import { initArcadeExtra } from './arcade-extra.js';

try { sessionStorage.setItem('moyu_pusher_algo', 'new'); } catch (e) {}
sound.setTheme('pusher');

var LS = window.localStorage, SS = window.sessionStorage;
function jparse(s, fb) { try { return s ? JSON.parse(s) : fb; } catch (e) { return fb; } }
function jget(k, fb) { try { var v = LS.getItem(k); return v === null ? fb : v; } catch (e) { return fb; } }
function jset(k, v) { try { LS.setItem(k, v); } catch (e) {} }
function fmt(n) { return Math.floor(n || 0).toLocaleString('zh-CN'); }
function $(id) { return document.getElementById(id); }

var WKEY = 'moyu_wallet_state_v1', CKEY = 'moyu_local_cloud_v1', MKEY = 'moyu_arcade_machine_v1';
function walletBal() {
  var w = jparse(LS.getItem(WKEY));
  if (w && typeof w === 'object') {
    var s = jparse(typeof w.solo === 'string' ? w.solo : null);
    if (s && typeof s.balance === 'number' && isFinite(s.balance)) return Math.max(0, Math.floor(s.balance));
    if (typeof w.balance === 'number' && isFinite(w.balance)) return Math.max(0, Math.floor(w.balance));
  }
  var c = jparse(LS.getItem(CKEY));
  var cs = c && typeof c.moyu_solo_v1 === 'string' ? jparse(c.moyu_solo_v1) : null;
  if (cs && typeof cs.balance === 'number' && isFinite(cs.balance)) return Math.max(0, Math.floor(cs.balance));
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
    jset(WKEY, JSON.stringify(w));
  }
  var c = jparse(LS.getItem(CKEY)) || {};
  var cs = typeof c.moyu_solo_v1 === 'string' ? jparse(c.moyu_solo_v1) : null;
  if (cs && typeof cs === 'object') { cs.balance = nb; c.moyu_solo_v1 = JSON.stringify(cs); }
  else c.moyu_solo_v1 = JSON.stringify({ balance: nb });
  jset(CKEY, JSON.stringify(c));
}
var machine = Math.max(0, Math.floor(Number(jget(MKEY, '0')) || 0));
function setMachine(n) { machine = Math.max(0, Math.floor(n)); jset(MKEY, String(machine)); renderBal(); }

var SCORES = [51, 55, 55, 71, 68, 65, 40, 51];
var SYMS = ['coffee', 'paper', 'phone', 'headphones', 'tea', 'gamepad', 'pillow', 'clock'];
var ICON_ROW = ['🍒', '🧻', '📱', '🎧', '🧋', '🎮', '🛏️', '⏰', 'i'];
var FOOT = ['coffee', 'paper', 'phone', 'headphones', 'tea', 'gamepad', 'pillow', 'clock'];

var PAUSE_OPTS = ['连线奖', '全盘奖', '开心30秒', 'JP1', 'JP2', 'JP3', '水果轮', '叠叠乐', '一推到底'];
var paused = {};
try { (jparse(jget('moyu_arcade_pause_v1', '{}')) || {}); } catch (e) {}
paused = jparse(jget('moyu_arcade_pause_v1', '{}'), {}) || {};
var sndCfg = jparse(jget('moyu_arcade_sound_v1', 'null'), null) || { master: true, music: 100, sfx: 100 };
var SK = window.ArcadeSkins;
var SKIN_KEY = 'moyu_arcade_skin_v2';
var skinCfg = jparse(jget(SKIN_KEY, 'null'), null);
if (!skinCfg || typeof skinCfg !== 'object' || !skinCfg.leases) {
  var oldCfg = jparse(jget('moyu_arcade_skin_v1', 'null'), null) || {};
  var legacy = { watermelon: 'melon', default: 'cream' };
  var oldM = legacy[oldCfg.machine] || (oldCfg.machine === 'default' ? 'cream' : oldCfg.machine);
  skinCfg = {
    machine: SK.byId(SK.MACHINE, oldM).id,
    coin: 'silver',
    leases: { machine: { id: SK.byId(SK.MACHINE, oldM).id, until: oldCfg.until || 0 }, coin: { id: 'silver', until: 0 } }
  };
  jset(SKIN_KEY, JSON.stringify(skinCfg));
}
var trySkin = null;
function saveSkin() { jset(SKIN_KEY, JSON.stringify(skinCfg)); }
function effectiveId(kind) {
  var lease = skinCfg.leases && skinCfg.leases[kind];
  var id = kind === 'machine' ? skinCfg.machine : skinCfg.coin;
  if (!lease || lease.id !== id || !(lease.until > Date.now())) {
    return kind === 'machine' ? 'cream' : 'silver';
  }
  return id;
}

function syncSound() {
  sound.setMuted(!sndCfg.master);
  sound.setMusic(sndCfg.music > 0);
  sound.setEffects(sndCfg.sfx > 0);
  sound.setVolumes(sndCfg.music / 100, sndCfg.sfx / 100);
}
syncSound();

function renderBal() {
  $('machine-bal').textContent = fmt(machine);
  $('wallet-bal').textContent = fmt(walletBal());
  $('skin-bal').textContent = fmt(walletBal());
}
function jpPoints() {
  var pts = jparse(jget('moyu_w_jppts_v1', 'null'), null);
  return Array.isArray(pts) && pts.length === 4 ? pts : [500, 1000, 2000, 3000];
}
function renderJP() {
  var p = jpPoints();
  $('jp1').textContent = fmt(p[0]); $('jp2').textContent = fmt(p[1]);
  $('jp3').textContent = fmt(p[2]); $('jpa').textContent = fmt(p[3]);
}
function renderGrid(grid, wins) {
  var box = $('grid3x3'); box.innerHTML = '';
  (grid || SYMS.concat(['fish', 'boss']).slice(0, 9)).forEach(function (name, i) {
    var d = document.createElement('div'); d.className = 'cell';
    if (wins && wins.indexOf(i) >= 0) d.classList.add('win');
    var img = document.createElement('img');
    img.src = './sym-' + (name === 'happy30' ? 'fish' : name) + '.webp';
    img.alt = name; img.draggable = false;
    d.appendChild(img); box.appendChild(d);
  });
}
function renderFoot() {
  $('grid-foot').innerHTML = FOOT.map(function (s, i) {
    return '<span><img src="./sym-' + s + '.webp" alt="">' + SCORES[i] + '</span>';
  }).join('');
  $('icon-row').innerHTML = ICON_ROW.map(function (e, i) {
    return '<i class="' + (i === 0 || i === 1 ? 'on' : '') + '">' + e + '</i>';
  }).join('');
}
function renderBonus(v) {
  $('st-bonus').textContent = fmt(v);
}
function setStatus(fall, due, clear, wait) {
  $('st-fall').textContent = fall;
  $('st-due').textContent = due;
  $('st-clear').textContent = clear;
  $('st-wait').textContent = wait;
}
function msg(text) {
  var el = $('st-wait'); el.textContent = text;
  clearTimeout(msg._t);
  msg._t = setTimeout(function () { el.textContent = '待转'; }, 1800);
}

var FX = null;
function initFx() {
  FX = initArcadeFx({
    sound: sound,
    coinPalette: function () {
      var id = effectiveId('coin');
      return id === 'silver' ? null : SK.coinPalette(id);
    }
  });
}

var P = initPlay({
  sound: sound,
  scores: SCORES,
  getBalance: function () { return machine; },
  getSpent: function () {
    var pub = jparse(jget('moyu_public_pool_v1', 'null'), null);
    return pub && typeof pub.spent === 'number' ? pub.spent : 0;
  },
  addCoins: function (n) { if (n > 0) { setMachine(machine + n); renderBal(); renderJP(); } },
  takeCoins: function (n) { setMachine(Math.max(0, machine - n)); renderBal(); },
  msg: msg,
  onPlay: function (kind, val) { if (EX) EX.record(kind, val); }
});
var EX = initArcadeExtra({
  sound: sound,
  skins: SK,
  addWallet: function (n) { walletSet(walletBal() + n); renderBal(); }
});

/* 连投状态机：定量 / 无限次数条、停投、加速、派奖期间暂停 */
var auto = { active: false, count: 0, total: 0, fast: false, paused: false, timer: null };
function renderAuto() {
  P.setAutoBar({
    active: auto.active, count: auto.count, total: auto.total, paused: auto.paused, fast: auto.fast,
    onStop: stopAuto,
    onFast: function () { auto.fast = !auto.fast; renderAuto(); }
  });
}
function stopAuto() {
  auto.active = false; auto.paused = false;
  clearTimeout(auto.timer); auto.timer = null; renderAuto();
}
function startAuto(n) {
  stopPause();
  auto.active = true; auto.count = n; auto.total = n; auto.fast = false; auto.paused = false;
  clearTimeout(auto.timer); renderAuto(); loopAuto();
}
function loopAuto() {
  if (!auto.active) return;
  if (auto.count <= 0 && auto.count !== Infinity) { stopAuto(); msg('连投结束'); return; }
  if (auto.paused || P.isDialogOpen || spinning) { auto.timer = setTimeout(loopAuto, 220); return; }
  if (machine < 100) {
    if (walletBal() > 0) insertCoin(Math.min(100 - machine, walletBal()));
    else { stopAuto(); msg('钱包不足'); return; }
    auto.timer = setTimeout(loopAuto, 160); return;
  }
  doSpin().then(function () {
    if (!auto.active) return;
    if (auto.count !== Infinity) auto.count = Math.max(0, auto.count - 1);
    renderAuto();
    auto.timer = setTimeout(loopAuto, auto.fast ? 100 : 320);
  });
}

function applySkin() {
  var m = effectiveId('machine'), c = effectiveId('coin');
  if (m !== skinCfg.machine) { skinCfg.machine = m; saveSkin(); }
  if (c !== skinCfg.coin) { skinCfg.coin = c; saveSkin(); }
  var shownM = (trySkin && trySkin.machine) || m;
  var shownC = (trySkin && trySkin.coin) || c;
  var cab = $('cab');
  cab.dataset.skin = shownM;
  cab.dataset.coin = shownC;
  var cal = document.querySelector('.desk-calendar');
  if (cal) cal.hidden = shownM !== 'cream';
  var ms = SK.byId(SK.MACHINE, shownM);
  cab.dataset.fx = ms.tier >= 4 ? 'particle' : (ms.tier === 3 ? 'flow' : '');
  if (shownC === 'silver') cab.style.removeProperty('--coin-img');
  else {
    var coinSvg = SK.coinPreview(shownC);
    cab.style.setProperty('--coin-img', 'url("data:image/svg+xml,' + encodeURIComponent(coinSvg) + '")');
  }
  var name = SK.byId(SK.MACHINE, m).title;
  $('skin-note').textContent = '保留 500 星币后可用 · 当前 ' + name;
  if (FX) FX.setSkin();
}

function updateCalendar() {
  var d = new Date();
  var week = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'][d.getDay()];
  $('cal-date').textContent = d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日';
  $('cal-clock').textContent = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  $('cal-week').textContent = week;
  // 以 2026-12-25 = 农历冬月十七 为基准近似推算（按自然日，不含时分）
  var diff = Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 11, 25)) / 86400000);
  var day = 17 + diff;
  var month = 11, mdays = [30, 29, 30, 29, 30, 29, 30, 30, 29, 30, 29, 30];
  while (day > mdays[month - 1]) { day -= mdays[month - 1]; month = month > 1 ? month - 1 : 12; }
  while (day <= 0) { month = month < 12 ? month + 1 : 1; day += mdays[month - 1]; }
  var cns = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊'];
  var dns = ['初一','初二','初三','初四','初五','初六','初七','初八','初九','初十','十一','十二','十三','十四','十五','十六','十七','十八','十九','二十','廿一','廿二','廿三','廿四','廿五','廿六','廿七','廿八','廿九','三十'];
  $('cal-lunar').textContent = '农历' + cns[month - 1] + '月' + dns[Math.min(29, Math.max(0, day - 1))];
}

var spinning = false, wiper = false, wiperTimer = null;
function insertCoin(n) {
  var w = walletBal();
  n = Math.min(n || 1, w, 100000 - machine);
  if (n <= 0) { msg('钱包不足'); return false; }
  walletSet(w - n); setMachine(machine + n);
  sound.play('insert');
  if (FX) FX.insert(n);
  if (EX) EX.record('insert', n);
  return true;
}
function stopPause() {
  if (wiper) { wiper = false; clearInterval(wiperTimer); wiperTimer = null; $('wiper-btn').classList.remove('on'); $('wiper-ico').textContent = 'Ⅱ'; if (FX) FX.setWiping(false); }
}
async function checkPause(pay, bonus) {
  var hit = [];
  if (pay.winningLines && pay.winningLines.length) hit.push('连线奖');
  if (pay.fullBoard || pay.gp) hit.push('一推到底', '全盘奖');
  if (pay.happy30) hit.push('开心30秒');
  if (pay.boss) hit.push('全盘奖');
  (pay.jackpotIndices || []).forEach(function (i) {
    if (i === 0) hit.push('JP2'); else if (i === 1) hit.push('JP1');
    else if (i === 2) hit.push('JP3'); else hit.push('全盘奖');
  });
  if (bonus === 'fruit') hit.push('水果轮');
  if (bonus === 'stack') hit.push('叠叠乐');
  var reason = hit.filter(function (k) { return paused[k]; })[0];
  if (!reason) return;
  stopPause();
  if (auto.active) {
    auto.paused = true; renderAuto();
    var choice = await P.showPauseChoice(reason);
    if (choice === 'takeover') stopAuto();
    else { auto.paused = false; renderAuto(); }
  }
}
async function doSpin() {
  if (spinning) return;
  if (machine < 100) { if (!wiper) msg('需100币'); return; }
  spinning = true;
  if (auto.active) { auto.paused = true; renderAuto(); }
  setMachine(machine - 100);
  setStatus(1, 0, 1, '转动中');
  var before = jpPoints();
  sound.play('push');
  if (FX) FX.spin();
  if (EX) EX.record('spin');
  try {
    var res = await fetch('https://bz.api.cd2.cn/sbmyj/play/draw', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scores: SCORES, id: 'arcade' + Date.now() })
    });
    var data = await res.json();
    var pay = data.pay || {}, win = pay.winningCells || [];
    if (EX) EX.record('grid', data.grid);
    await P.spinReels(data.grid, win);
    var pts = jpPoints();
    var jpWin = 0;
    (pay.jackpotIndices || []).forEach(function (i) {
      var idx = i === 0 ? 1 : i === 1 ? 0 : i === 2 ? 2 : 3;
      jpWin += before[idx] || pts[idx];
      if (idx === 3 && data.publicPool) jpWin = Math.max(jpWin, data.publicPool);
    });
    var total = (pay.coins || 0) + jpWin;
    renderBonus(pay.coins || 0);
    setStatus(0, 0, 1, total ? '+' + fmt(total) : '待转');
    if (total > 0) {
      setMachine(machine + total);
      if (EX) EX.record('payout', total);
      if (FX) FX.payout(total);
      if (pay.winningLines && pay.winningLines.length && EX) EX.record('line');
      if ((pay.jackpotIndices || []).length && EX) EX.record('jp');
      if (pay.fullBoard || pay.gp) { if (FX) FX.celebrate(2); if (EX) EX.record('fullBoard'); }
      if (pay.happy30 && EX) EX.record('play_happy');
      if (pay.boss && EX) EX.record('play_boss');
      (pay.jackpotIndices || []).forEach(function (i) { if (FX) FX.jpHit(i); });
      sound.play(total >= 500 ? 'bigWin' : 'coins');
      if (total >= 1000) sound.play('confetti');
    } else sound.play('stamp');
    renderJP(); renderBal();
    await checkPause(pay, data.bonus);
    await P.showPayout({ pay: pay, total: total, jpWin: jpWin, bonus: data.bonus });
    if (total) msg('+' + fmt(total));
  } catch (e) {
    setMachine(machine + 100); msg('重试'); renderGrid();
  } finally {
    spinning = false;
    if (auto.active) { auto.paused = false; renderAuto(); }
  }
}
function toggleWiper() {
  if (wiper) { stopPause(); return; }
  stopAuto();
  wiper = true; $('wiper-btn').classList.add('on'); $('wiper-ico').textContent = '▶'; if (FX) FX.setWiping(true);
  doSpin();
  wiperTimer = setInterval(function () {
    if (!wiper) return;
    if (machine < 100) { sound.play('insert'); if (walletBal() > 0) insertCoin(1); else stopPause(); return; }
    doSpin();
  }, 1100);
}
function cashout() {
  stopAuto(); stopPause();
  if (machine <= 0) { msg('机器无余额'); return; }
  var n = machine;
  walletSet(walletBal() + n); setMachine(0);
  if (FX) FX.cashout();
  sound.play('coins'); msg('已下机 ' + fmt(n));
}

/* 长按连投选择 */
var pressTimer = null;
function startInsert(e) {
  e.preventDefault();
  insertCoin(1);
  pressTimer = setTimeout(function () {
    P.showPicker(function (n) { if (n > 0) startAuto(n); });
  }, 320);
}
function stopInsert() { clearTimeout(pressTimer); pressTimer = null; }

/* 设置弹窗 */
function renderPauseOpts() {
  $('pause-grid').innerHTML = PAUSE_OPTS.map(function (k) {
    return '<label><input type="checkbox" value="' + k + '"' + (paused[k] ? ' checked' : '') + '>' + k + '</label>';
  }).join('');
  $('pause-grid').querySelectorAll('input').forEach(function (inp) {
    inp.onchange = function () { paused[inp.value] = inp.checked; jset('moyu_arcade_pause_v1', JSON.stringify(paused)); };
  });
}
function renderSoundPane() {
  $('snd-master').classList.toggle('on', !!sndCfg.master);
  $('snd-master').setAttribute('aria-pressed', String(!!sndCfg.master));
  $('music-range').value = sndCfg.music;
  $('sfx-range').value = sndCfg.sfx;
  $('music-val').textContent = sndCfg.music + '%';
  $('sfx-val').textContent = sndCfg.sfx + '%';
  $('music-range').style.background = 'linear-gradient(90deg,#25cfb1 ' + sndCfg.music + '%,#d6e3e4 ' + sndCfg.music + '%)';
  $('sfx-range').style.background = 'linear-gradient(90deg,#25cfb1 ' + sndCfg.sfx + '%,#d6e3e4 ' + sndCfg.sfx + '%)';
}
var curKind = 'machine', curTier = 0, curIndex = 1;
function skinListOf(kind) { return kind === 'machine' ? SK.MACHINE : SK.COIN; }
function selectSkin(kind, tier, index) {
  curKind = kind;
  curTier = Math.max(0, Math.min(4, tier));
  var list = skinListOf(kind);
  var worn = kind === 'machine' ? effectiveId('machine') : effectiveId('coin');
  var wi = list.findIndex(function (x) { return x.id === worn; });
  curIndex = (index !== undefined) ? index : (wi >= 0 && list[wi].tier === curTier ? wi : curTier * 3 + 1);
  if (!list[curIndex]) curIndex = curTier * 3 + 1;
}
function skinOwned(kind, sk) {
  var lease = skinCfg.leases && skinCfg.leases[kind];
  return !!(lease && lease.id === sk.id && lease.until > Date.now());
}
function renderSkins() {
  var list = skinListOf(curKind);
  var items = SK.byTier(list, curTier);
  var worn = curKind === 'machine' ? effectiveId('machine') : effectiveId('coin');
  $('skin-list').innerHTML = items.map(function (sk) {
    var idx = list.indexOf(sk);
    var owned = skinOwned(curKind, sk);
    var on = idx === curIndex;
    var preview = curKind === 'machine' ? SK.machinePreview(sk.id) : SK.coinPreview(sk.id);
    var label = owned ? (worn === sk.id ? '穿戴中' : '已拥有') : '🪙 ' + fmt(sk.price) + ' / 月';
    return '<div class="skin-card' + (on ? ' on' : '') + (owned ? ' owned' : '') + '" data-id="' + sk.id + '" data-index="' + idx + '" data-tier="' + sk.tier + '">'
      + (sk.tier >= 3 ? '<span class="tag">特效</span>' : '')
      + '<div class="prev">' + preview + '</div><b>' + sk.title + '</b><span>' + label + '</span></div>';
  }).join('');
  $('skin-list').querySelectorAll('.skin-card').forEach(function (el) {
    el.onclick = function () { curIndex = Number(el.dataset.index); renderSkins(); sound.play('tap'); };
  });
  var chosen = list[curIndex] || items[0];
  var desc = SK.FX_DESC[chosen.id] || SK.TIER_DESC[Math.max(0, chosen.tier)] || '原装外观';
  var lease = skinCfg.leases && skinCfg.leases[curKind];
  var leaseTxt = (lease && lease.id === chosen.id && lease.until > Date.now())
    ? '北京时间 ' + new Date(lease.until).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }) + ' 到期'
    : desc + ' · 月租 30 天';
  $('skin-lease-txt').textContent = leaseTxt;
  var isWorn = chosen.id === worn;
  $('skin-try').disabled = isWorn;
  $('skin-rent-btn').textContent = isWorn ? '当前已穿戴' : (skinOwned(curKind, chosen) ? '立即换装' : '租用 30 天并穿戴');
  $('skin-rent-btn').disabled = isWorn;
  $('settings-mask').querySelectorAll('.rarity-tabs button').forEach(function (b) {
    b.classList.toggle('on', Number(b.dataset.rarity) === curTier);
  });
  $('settings-mask').querySelectorAll('.skin-tabs button').forEach(function (b) {
    b.classList.toggle('on', b.dataset.kind === curKind);
  });
}
function syncSkinTabs() {
  var worn = curKind === 'machine' ? effectiveId('machine') : effectiveId('coin');
  var wi = skinListOf(curKind).findIndex(function (x) { return x.id === worn; });
  selectSkin(curKind, wi >= 0 ? Math.max(0, skinListOf(curKind)[wi].tier) : 0, curIndex);
  renderSkins();
}
function openSettings(tab) {
  $('settings-mask').hidden = false;
  renderBal(); renderPauseOpts(); renderSoundPane(); syncSkinTabs();
  if (EX) EX.render();
  switchTab(tab || 'auto');
  sound.play('tap');
}
function closeSettings() { $('settings-mask').hidden = true; trySkin = null; applySkin(); }
function switchTab(name) {
  $('settings-mask').querySelectorAll('.tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === name); });
  $('settings-mask').querySelectorAll('.tab-pane').forEach(function (p) { p.hidden = p.dataset.pane !== name; });
}

$('arcade-back').onclick = function () { sound.play('tap'); location.href = '../index.html'; };
$('spin-btn').onclick = function () { doSpin(); };
$('insert-btn').addEventListener('pointerdown', startInsert);
['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { $('insert-btn').addEventListener(ev, stopInsert); });
$('wiper-btn').onclick = toggleWiper;
$('cashout-btn').onclick = cashout;
$('settings-btn').onclick = function () { openSettings('auto'); };
$('settings-close').onclick = closeSettings;
$('settings-mask').onclick = function (e) { if (e.target === $('settings-mask')) closeSettings(); };
$('settings-mask').querySelectorAll('.tabs button').forEach(function (b) {
  b.onclick = function () { sound.play('tap'); switchTab(b.dataset.tab); };
});
$('pause-all').onclick = function () {
  var all = $('pause-grid').querySelectorAll('input');
  var next = Array.from(all).some(function (i) { return !i.checked; });
  all.forEach(function (i) { i.checked = next; paused[i.value] = next; });
  jset('moyu_arcade_pause_v1', JSON.stringify(paused));
  sound.play('tap');
};
$('snd-master').onclick = function () {
  sndCfg.master = !sndCfg.master; jset('moyu_arcade_sound_v1', JSON.stringify(sndCfg));
  syncSound(); renderSoundPane(); sound.play('tap');
};
['music', 'sfx'].forEach(function (k) {
  $(k + '-range').oninput = function () {
    sndCfg[k] = Number(this.value); jset('moyu_arcade_sound_v1', JSON.stringify(sndCfg));
    syncSound(); renderSoundPane();
  };
});
$('settings-mask').querySelectorAll('.skin-tabs button').forEach(function (b) {
  b.onclick = function () {
    var worn = b.dataset.kind === 'machine' ? effectiveId('machine') : effectiveId('coin');
    var wi = skinListOf(b.dataset.kind).findIndex(function (x) { return x.id === worn; });
    selectSkin(b.dataset.kind, wi >= 0 ? Math.max(0, skinListOf(b.dataset.kind)[wi].tier) : 0);
    sound.play('tap'); renderSkins();
  };
});
$('settings-mask').querySelectorAll('.rarity-tabs button').forEach(function (b) {
  b.onclick = function () {
    var tier = Number(b.dataset.rarity);
    selectSkin(curKind, tier, tier * 3 + 1);
    sound.play('tap'); renderSkins();
  };
});
$('skin-try').onclick = function () {
  var sk = skinListOf(curKind)[curIndex];
  if (!sk) return;
  trySkin = trySkin || {};
  trySkin[curKind] = sk.id;
  applySkin(); sound.play('tap'); msg('试穿中');
};
$('skin-rent-btn').onclick = function () {
  var sk = skinListOf(curKind)[curIndex];
  if (!sk) return;
  var owned = skinOwned(curKind, sk);
  if (!owned) {
    if (walletBal() - sk.price < 500) { msg('需保留 500 星币'); return; }
    walletSet(walletBal() - sk.price);
    skinCfg.leases[curKind] = { id: sk.id, until: Date.now() + 30 * 86400000 };
  }
  skinCfg[curKind] = sk.id;
  if (trySkin) delete trySkin[curKind];
  saveSkin(); applySkin(); renderBal(); renderSkins();
  if (EX) EX.record('skin', sk.id);
  sound.play('unlock'); msg(owned ? '已换装' : '已租用并穿戴');
};
$('skin-reset').onclick = function () {
  skinCfg.machine = 'cream'; skinCfg.coin = 'silver';
  skinCfg.leases = { machine: { id: 'cream', until: 0 }, coin: { id: 'silver', until: 0 } };
  trySkin = null; saveSkin(); applySkin(); renderBal(); renderSkins(); sound.play('tap'); msg('已还原默认');
};

document.addEventListener('keydown', function (e) {
  if (e.code === 'Escape') { stopAuto(); P.hidePicker(); return; }
  if (e.code === 'Space' && !P.isDialogOpen && $('settings-mask').hidden && $('ap-picker').hidden) {
    if (document.activeElement && /INPUT|BUTTON|TEXTAREA/.test(document.activeElement.tagName)) return;
    e.preventDefault(); insertCoin(1);
  }
});

initFx(); renderFoot(); renderGrid(); renderBal(); renderJP(); applySkin(); updateCalendar();
setInterval(updateCalendar, 20000);
sound.unlock();
