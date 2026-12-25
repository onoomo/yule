/* 电玩城（霓虹摩天轮）离线页面：直接呈现图1机台，复用本地已移植的新版权重抽盘算法 */
import sound from './dock-sound.js';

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
var skinCfg = jparse(jget('moyu_arcade_skin_v1', 'null'), null) || { machine: 'default', coin: 'default', until: 0 };
var trySkin = null;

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

function applySkin() {
  var cur = trySkin || (skinCfg.until > Date.now() ? skinCfg.machine : 'default');
  $('cab').dataset.skin = cur === 'default' ? 'mint' : cur;
  $('cab').dataset.coin = skinCfg.coin === 'default' ? 'gold' : skinCfg.coin;
  var name = { default: '霓虹电玩城', mint: '薄荷汽水', watermelon: '西瓜放假', sakura: '樱花假期' }[cur] || '霓虹电玩城';
  $('skin-note').textContent = '保留 500 星币后可用 · 当前 ' + name;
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
  return true;
}
function stopPause() {
  if (wiper) { wiper = false; clearInterval(wiperTimer); wiperTimer = null; $('wiper-btn').classList.remove('on'); $('wiper-ico').textContent = 'Ⅱ'; }
}
function checkPause(pay) {
  var hit = [];
  if (pay.winningLines && pay.winningLines.length) hit.push('连线奖');
  if (pay.fullBoard || pay.gp) hit.push('一推到底', '全盘奖');
  if (pay.happy30) hit.push('开心30秒');
  if (pay.boss) hit.push('全盘奖');
  (pay.jackpotIndices || []).forEach(function (i) {
    if (i === 0) hit.push('JP2'); else if (i === 1) hit.push('JP1');
    else if (i === 2) hit.push('JP3'); else hit.push('全盘奖');
  });
  if (pay.bonus === 'fruit') hit.push('水果轮');
  if (pay.bonus === 'stack') hit.push('叠叠乐');
  if (hit.some(function (k) { return paused[k]; })) stopPause();
}
async function doSpin() {
  if (spinning) return;
  if (machine < 100) { if (!wiper) msg('需100币'); return; }
  spinning = true;
  setMachine(machine - 100);
  setStatus(1, 0, 1, '转动中');
  var before = jpPoints();
  sound.play('push');
  try {
    var res = await fetch('https://bz.api.cd2.cn/sbmyj/play/draw', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scores: SCORES, id: 'arcade' + Date.now() })
    });
    var data = await res.json();
    var pay = data.pay || {}, win = pay.winningCells || [];
    var pts = jpPoints();
    var jpWin = 0;
    (pay.jackpotIndices || []).forEach(function (i) {
      var idx = i === 0 ? 1 : i === 1 ? 0 : i === 2 ? 2 : 3;
      jpWin += before[idx] || pts[idx];
      if (idx === 3 && data.publicPool) jpWin = Math.max(jpWin, data.publicPool);
    });
    var total = (pay.coins || 0) + jpWin;
    renderGrid(data.grid, win);
    renderBonus(pay.coins || 0);
    setStatus(0, 0, 1, total ? '+' + fmt(total) : '待转');
    if (total > 0) {
      setMachine(machine + total);
      sound.play(total >= 500 ? 'bigWin' : 'coins');
      if (total >= 1000) sound.play('confetti');
    } else sound.play('stamp');
    renderJP();
    checkPause(pay);
    if (total) msg('+' + fmt(total));
  } catch (e) {
    setMachine(machine + 100); msg('重试');
  } finally { spinning = false; }
}
function toggleWiper() {
  if (wiper) { stopPause(); return; }
  wiper = true; $('wiper-btn').classList.add('on'); $('wiper-ico').textContent = '▶';
  doSpin();
  wiperTimer = setInterval(function () {
    if (!wiper) return;
    if (machine < 100) { sound.play('insert'); if (walletBal() > 0) insertCoin(1); else stopPause(); return; }
    doSpin();
  }, 1100);
}
function cashout() {
  stopPause();
  if (machine <= 0) { msg('机器无余额'); return; }
  var n = machine;
  walletSet(walletBal() + n); setMachine(0);
  sound.play('coins'); msg('已下机 ' + fmt(n));
}

/* 长按连投 */
var pressTimer = null, pressRepeat = null;
function startInsert(e) {
  e.preventDefault();
  insertCoin(1);
  pressTimer = setTimeout(function () {
    pressRepeat = setInterval(function () { if (!insertCoin(1)) stopInsert(); }, 110);
  }, 320);
}
function stopInsert() { clearTimeout(pressTimer); clearInterval(pressRepeat); pressTimer = pressRepeat = null; }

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
var SKINS = [
  { id: 'mint', name: '薄荷汽水', rarity: 0, price: 1000 },
  { id: 'watermelon', name: '西瓜放假', rarity: 0, price: 1000 },
  { id: 'sakura', name: '樱花假期', rarity: 0, price: 1000 }
];
var curSkin = 'mint', curCoinKind = 'machine';
function renderSkins() {
  $('skin-list').innerHTML = SKINS.map(function (s) {
    return '<div class="skin-card' + (s.id === curSkin ? ' on' : '') + '" data-id="' + s.id + '">'
      + '<div class="prev"><div class="mini-cab"></div></div><b>' + s.name + '</b><span>🪙 1,000 / 月</span></div>';
  }).join('');
  $('skin-list').querySelectorAll('.skin-card').forEach(function (el) {
    el.onclick = function () { curSkin = el.dataset.id; renderSkins(); sound.play('tap'); };
  });
}
function openSettings(tab) {
  $('settings-mask').hidden = false;
  renderBal(); renderPauseOpts(); renderSoundPane(); renderSkins();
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
    curCoinKind = b.dataset.kind; sound.play('tap');
    $('settings-mask').querySelectorAll('.skin-tabs button').forEach(function (x) { x.classList.toggle('on', x === b); });
    renderSkins();
  };
});
$('settings-mask').querySelectorAll('.rarity-tabs button').forEach(function (b) {
  b.onclick = function () {
    sound.play('tap');
    $('settings-mask').querySelectorAll('.rarity-tabs button').forEach(function (x) { x.classList.toggle('on', x === b); });
  };
});
$('skin-try').onclick = function () { trySkin = curSkin; applySkin(); sound.play('tap'); msg('试穿 ' + curSkin); };
$('skin-rent-btn').onclick = function () {
  if (curCoinKind === 'coin') {
    skinCfg.coin = skinCfg.coin === 'gold' ? 'silver' : 'gold';
    jset('moyu_arcade_skin_v1', JSON.stringify(skinCfg)); applySkin(); sound.play('unlock'); return;
  }
  if (walletBal() - 1000 < 500) { msg('需保留 500 星币'); return; }
  walletSet(walletBal() - 1000);
  skinCfg.machine = curSkin; skinCfg.until = Date.now() + 30 * 86400000;
  trySkin = null; jset('moyu_arcade_skin_v1', JSON.stringify(skinCfg));
  applySkin(); renderBal(); sound.play('unlock'); msg('已租用并穿戴');
};
$('skin-reset').onclick = function () {
  skinCfg.machine = 'default'; skinCfg.coin = 'default'; skinCfg.until = 0; trySkin = null;
  jset('moyu_arcade_skin_v1', JSON.stringify(skinCfg)); applySkin(); sound.play('tap');
};

renderFoot(); renderGrid(); renderBal(); renderJP(); applySkin(); updateCalendar();
setInterval(updateCalendar, 20000);
sound.unlock();
