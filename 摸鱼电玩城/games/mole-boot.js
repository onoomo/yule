/* 打地鼠离线启动器：复用线上原版 mole-game 模块，接入官方 hall 频道音乐与音效，结算改为本地共享摸鱼币钱包 */
import { playMole } from './mole-game-5FPXAH4Q.js';
import { a as enterAudio } from './chunk-U4FL2247.js';
import { a as isMasterMuted } from './chunk-JPDLIQQQ.js';
import sound from './dock-sound.js';

enterAudio({
  enter(cfg) {
    sound.setTheme('hall');
    sound.setMuted(isMasterMuted());
    sound.setMusic(!cfg || cfg.music !== 0);
    sound.setEffects(!cfg || cfg.effects !== 0);
    sound.unlock();
  },
  cue(kind, value) {
    if (kind === 'music') return sound.setMusic(!!value);
    if (kind === 'effects') return sound.setEffects(!!value);
    if (kind === 'reveal') { sound.play('cargoGold'); return true; }
    sound.play(kind);
    return true;
  },
  refresh() {}
});

var LS = window.localStorage;
var WKEY = 'moyu_wallet_state_v1', CKEY = 'moyu_local_cloud_v1';
function jparse(s) { try { return s ? JSON.parse(s) : null; } catch (e) { return null; } }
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
var mask = document.getElementById('lite-bootmask');
function hideMask() { if (mask) { mask.style.opacity = '0'; setTimeout(function () { if (mask.parentNode) mask.remove(); }, 220); } }
try {
  var ac = new AbortController();
  var round = null;
  var bridge = async function (payload) {
    payload = payload || {};
    if (payload.action === 'moleStart' || !payload.action) {
      if (!round) {
        var seed = 1 + Math.floor(Math.random() * 4294967294);
        round = { seed: seed, started: Date.now() - 1000, revision: 1 };
      }
      return { round: round, assets: 0 };
    }
    if (payload.action === 'moleFinish') {
      var hits = Array.isArray(payload.hits) ? payload.hits.length : 0;
      var earned = hits * 10;
      if (earned > 0) walletSet(walletBal() + earned);
      return { earned: earned, hits: hits };
    }
    return { assets: 0 };
  };
  var done = playMole({ assets: 0, revision: 1 }, bridge, ac.signal);
  hideMask();
  if (done && typeof done.then === 'function') done.then(goHome, goHome);
} catch (e) {
  console.error('mole boot failed', e);
  hideMask();
  setTimeout(goHome, 700);
}
