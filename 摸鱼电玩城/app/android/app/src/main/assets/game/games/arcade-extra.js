/* 电玩城外围：任务 / 图鉴 / 成就（纯本地统计，按需求不做本地排行榜） */
var STAT_KEY = 'moyu_arcade_stats_v1';
var SYM_NAMES = {
  coffee:'摸鱼咖啡', paper:'辞职报告', phone:'工作手机', headphones:'降噪耳机',
  tea:'续命奶茶', gamepad:'摸鱼手柄', pillow:'工位抱枕', clock:'下班闹钟',
  fish:'黄金鱼', happy30:'开心30S', boss:'巡查老板'
};
var PLAY_INFO = [
  { id:'fruit', name:'水果轮', desc:'斜线三鱼触发，20 格转盘，OUT 保留累计分' },
  { id:'stack', name:'叠叠乐', desc:'反向斜线三鱼触发，6 枚免费投，倍率 1/3/6/10/20/30' },
  { id:'happy', name:'开心30S', desc:'五鱼十字触发，30 秒内穿盾每击 +50 枚' },
  { id:'boss', name:'老板巡逻', desc:'三老板触发，巡逻拿走台面币，0.5% 清台' },
  { id:'fullBoard', name:'一推到底', desc:'四角+中心全鱼，领走当前公共奖池' }
];
var TASKS = [
  { id:'dSpin', name:'今日转盘', desc:'SPIN 20 次', goal:20, reward:300, get:function(s){return s.dSpins||0}, daily:true },
  { id:'dCoin', name:'今日投币', desc:'投入 100 枚', goal:100, reward:200, get:function(s){return s.dCoins||0}, daily:true },
  { id:'lines', name:'连线达人', desc:'连线奖 5 次', goal:5, reward:500, get:function(s){return s.lines||0} },
  { id:'fruit', name:'水果轮初体验', desc:'触发 1 次水果轮', goal:1, reward:400, get:function(s){return s.seen&&s.seen.play_fruit?1:0} },
  { id:'stack', name:'叠叠乐初体验', desc:'触发 1 次叠叠乐', goal:1, reward:400, get:function(s){return s.seen&&s.seen.play_stack?1:0} },
  { id:'fullBoard', name:'一推到底', desc:'触发 1 次全盘奖', goal:1, reward:1000, get:function(s){return s.fullBoard||0} }
];
var ACHIEVES = [
  { id:'a10', name:'初入电玩城', desc:'累计 SPIN 10 次', reward:200, ok:function(s){return (s.spins||0)>=10} },
  { id:'aLine', name:'连线大师', desc:'连线奖 10 次', reward:600, ok:function(s){return (s.lines||0)>=10} },
  { id:'aJp', name:'手气不错', desc:'命中 JP 或 ALL 1 次', reward:500, ok:function(s){return (s.jp||0)>=1} },
  { id:'aFruit', name:'水果达人', desc:'水果轮单轮 ≥ 40 分', reward:800, ok:function(s){return (s.fruitBest||0)>=40} },
  { id:'aStack', name:'叠叠高手', desc:'叠叠乐单局 ≥ 20 枚', reward:800, ok:function(s){return (s.stackBest||0)>=20} },
  { id:'aHappy', name:'摸鱼王者', desc:'开心30S 穿盾 ≥ 8 次', reward:800, ok:function(s){return (s.happyBest||0)>=8} },
  { id:'aBoss', name:'老板克星', desc:'遭遇老板巡逻 3 次', reward:600, ok:function(s){return (s.bossCnt||0)>=3} },
  { id:'aFull', name:'全盘通吃', desc:'一推到底 1 次', reward:1500, ok:function(s){return (s.fullBoard||0)>=1} },
  { id:'aSkin', name:'涂装收藏家', desc:'累计租用 3 款皮肤', reward:1000, ok:function(s){return Object.keys(s.skins||{}).length>=3} }
];

function jparse(s, fb) { try { return s ? JSON.parse(s) : fb; } catch (e) { return fb; } }
function dayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function fmt(n) { return Math.floor(n || 0).toLocaleString('zh-CN'); }

export function initArcadeExtra(ctx) {
  var s = jparse(localStorage.getItem(STAT_KEY), null) || {};
  if (!s.seen) s.seen = {};
  if (!s.skins) s.skins = {};
  if (!s.claimed) s.claimed = {};
  if (!s.achieved) s.achieved = {};
  s.skins.cream = true;
  var tab = 'task';
  var body = document.getElementById('extra-body');
  var tabs = document.querySelectorAll('.extra-tabs button');

  function ensureDay() {
    var dk = dayKey();
    if (s.day !== dk) { s.day = dk; s.dSpins = 0; s.dCoins = 0; }
  }
  function save() { try { localStorage.setItem(STAT_KEY, JSON.stringify(s)); } catch (e) {} }
  ensureDay(); save();

  function record(kind, val) {
    ensureDay();
    switch (kind) {
      case 'spin': s.spins = (s.spins || 0) + 1; s.dSpins = (s.dSpins || 0) + 1; break;
      case 'insert': s.inserts = (s.inserts || 0) + (val || 1); s.dCoins = (s.dCoins || 0) + (val || 1); break;
      case 'payout': s.coinOut = (s.coinOut || 0) + (val || 0); break;
      case 'grid': (val || []).forEach(function (n) { s.seen[n] = true; }); break;
      case 'line': s.lines = (s.lines || 0) + 1; break;
      case 'jp': s.jp = (s.jp || 0) + 1; break;
      case 'fullBoard': s.fullBoard = (s.fullBoard || 0) + 1; s.seen.play_fullBoard = true; break;
      case 'boss': s.seen.play_boss = true; s.bossCnt = (s.bossCnt || 0) + 1; break;
      case 'fruit': s.seen.play_fruit = true; s.fruitBest = Math.max(s.fruitBest || 0, val || 0); break;
      case 'stack': s.seen.play_stack = true; s.stackBest = Math.max(s.stackBest || 0, val || 0); break;
      case 'happy': s.seen.play_happy = true; s.happyBest = Math.max(s.happyBest || 0, val || 0); break;
      case 'skin': s.skins[val] = true; break;
      default: if (kind && kind.indexOf('play_') === 0) s.seen[kind] = true; break;
    }
    save();
  }

  function renderTasks() {
    return '<div class="extra-list">' + TASKS.map(function (t) {
      var cur = Math.min(t.goal, t.get(s));
      var done = cur >= t.goal;
      var got = s.claimed[t.id] === (t.daily ? dayKey() : true);
      return '<div class="extra-task' + (got ? ' done' : '') + '">' +
        '<div class="extra-task-info"><b>' + t.name + '</b><span>' + t.desc + ' · 🪙 ' + fmt(t.reward) + '</span></div>' +
        '<div class="extra-progress"><i style="width:' + (cur / t.goal * 100).toFixed(1) + '%"></i>' +
        '<em>' + cur + '/' + t.goal + '</em></div>' +
        (got ? '<span class="extra-got">已领取</span>' :
          '<button type="button" class="extra-claim"' + (done ? '' : ' disabled') + ' data-claim="' + t.id + '">' +
          (done ? '领取' : '进行中') + '</button>') + '</div>';
    }).join('') + '</div>';
  }

  function renderAlbum() {
    var S = ctx.skins;
    var syms = Object.keys(SYM_NAMES).map(function (k) {
      var lit = !!s.seen[k];
      return '<div class="extra-card' + (lit ? ' lit' : '') + '" title="' + SYM_NAMES[k] + '">' +
        '<img src="./sym-' + (k === 'happy30' ? 'fish' : k) + '.webp" alt="">' +
        '<b>' + (lit ? SYM_NAMES[k] : '???') + '</b></div>';
    }).join('');
    var plays = PLAY_INFO.map(function (p) {
      var lit = !!s.seen['play_' + p.id];
      return '<div class="extra-card wide' + (lit ? ' lit' : '') + '" title="' + p.desc + '">' +
        '<span class="extra-ico">' + ({fruit:'轮',stack:'叠',happy:'30',boss:'老板',fullBoard:'全盘'}[p.id]) + '</span>' +
        '<b>' + (lit ? p.name : '???') + '</b></div>';
    }).join('');
    var skins = S.MACHINE.map(function (sk) {
      var lit = !!s.skins[sk.id];
      return '<div class="extra-card' + (lit ? ' lit' : '') + '" title="' + sk.title + '">' +
        '<div class="extra-skin">' + (lit ? S.machinePreview(sk.id) : '🔒') + '</div>' +
        '<b>' + (lit ? sk.title : '???') + '</b></div>';
    }).join('');
    return '<div class="extra-sub">图案图鉴 <small>' + Object.keys(SYM_NAMES).filter(function (k) { return s.seen[k]; }).length + '/' + Object.keys(SYM_NAMES).length + '</small></div>' +
      '<div class="extra-grid">' + syms + '</div>' +
      '<div class="extra-sub">玩法图鉴 <small>' + PLAY_INFO.filter(function (p) { return s.seen['play_' + p.id]; }).length + '/' + PLAY_INFO.length + '</small></div>' +
      '<div class="extra-grid play">' + plays + '</div>' +
      '<div class="extra-sub">机台皮肤 <small>' + Object.keys(s.skins).length + '/' + S.MACHINE.length + '</small></div>' +
      '<div class="extra-grid">' + skins + '</div>';
  }

  function renderAchieves() {
    return '<div class="extra-list">' + ACHIEVES.map(function (a) {
      var ok = a.ok(s), got = !!s.achieved[a.id];
      return '<div class="extra-task' + (got ? ' done' : '') + '">' +
        '<div class="extra-task-info"><b>🏅 ' + a.name + '</b><span>' + a.desc + ' · 🪙 ' + fmt(a.reward) + '</span></div>' +
        (got ? '<span class="extra-got">已达成</span>' :
          '<button type="button" class="extra-claim"' + (ok ? '' : ' disabled') + ' data-ach="' + a.id + '">' +
          (ok ? '领取' : '未达成') + '</button>') + '</div>';
    }).join('') + '</div>';
  }

  function render() {
    ensureDay();
    tabs.forEach(function (b) { b.classList.toggle('on', b.dataset.extra === tab); });
    body.innerHTML = tab === 'task' ? renderTasks() : (tab === 'album' ? renderAlbum() : renderAchieves());
    body.querySelectorAll('[data-claim]').forEach(function (b) {
      b.onclick = function () {
        var t = TASKS.filter(function (x) { return x.id === b.dataset.claim; })[0];
        if (!t || t.get(s) < t.goal) return;
        s.claimed[t.id] = t.daily ? dayKey() : true;
        save(); ctx.addWallet(t.reward);
        ctx.sound.play('task'); render();
      };
    });
    body.querySelectorAll('[data-ach]').forEach(function (b) {
      b.onclick = function () {
        var a = ACHIEVES.filter(function (x) { return x.id === b.dataset.ach; })[0];
        if (!a || !a.ok(s) || s.achieved[a.id]) return;
        s.achieved[a.id] = true; save(); ctx.addWallet(a.reward);
        ctx.sound.play('medal'); render();
      };
    });
  }

  tabs.forEach(function (b) {
    b.onclick = function () { tab = b.dataset.extra; ctx.sound.play('page'); render(); };
  });

  return { record: record, render: render };
}
