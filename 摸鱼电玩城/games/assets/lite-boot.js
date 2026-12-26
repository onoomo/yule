/* 独立轻量页启动器：摸鱼金 / 下班转盘 / 带薪暴富机
   绕过 414KB 大壳，只加载本游戏专属 CSS + sprite + toy-local + 对应模块。 */
import { d as we } from './chunk-ME35SWHJ.js';

const g = document.documentElement.dataset.liteGame;
const NAMES = { slots:'带薪暴富机', wheel:'下班转盘', gold:'摸鱼金' };
const title = NAMES[g] || '摸鱼电玩城';
document.title = title + ' · 摸鱼电玩城';

const mask = document.getElementById('lite-bootmask');
const subEl = mask && mask.querySelector('.sub');
const barEl = mask && mask.querySelector('.bar');
let pct = -1;
function step(p, text) {
  if (p <= pct) return;
  pct = p;
  if (barEl) barEl.style.width = Math.max(8, p) + '%';
  if (subEl && text) subEl.textContent = text;
}
function hideMask() {
  if (!mask) return;
  mask.style.opacity = '0';
  setTimeout(() => { if (mask.parentNode) mask.remove(); }, 240);
}
function goHome() {
  try { if (window.parent && window.parent !== window) { window.parent.postMessage('neo:back','*'); return; } } catch(e){}
  try { location.replace('../index.html'); } catch(e){}
}
function nextFrame(signal) {
  signal && signal.throwIfAborted();
  return new Promise((res, rej) => {
    const onAbort = () => rej(signal.reason);
    signal && signal.addEventListener('abort', onAbort, { once:true });
    requestAnimationFrame(() => {
      signal && signal.removeEventListener('abort', onAbort);
      try { signal && signal.throwIfAborted(); res(); } catch(e) { rej(e); }
    });
  });
}
async function preloadImages(urls, signal) {
  await Promise.all(urls.map(async u => {
    const im = new Image(); im.src = u; await im.decode(); signal && signal.throwIfAborted();
  }));
}
// 隐藏游戏自带返回按钮（退出改用手机物理返回键 / neo:back）
function hideBack() {
  const sels = ['#neo-back-btn','#back-hall','#gold-back','#mine-back','#wr-back','#slots-back','#back-modes','button:has(#back-hall)'];
  for (const sel of sels) {
    try { document.querySelectorAll(sel).forEach(el => { el.style.setProperty('display','none','important'); el.hidden = true; }); } catch(e){}
  }
  try {
    document.querySelectorAll('button').forEach(el => {
      const t = (el.textContent || '').trim();
      if (t === '返回' || t === '返回存档模式' || t === '返回大厅') {
        el.style.setProperty('display','none','important'); el.hidden = true;
      }
    });
  } catch(e){}
}
hideBack();
try { new MutationObserver(hideBack).observe(document.documentElement, { childList:true, subtree:true }); } catch(e){}

// 与大厅主引擎一致的本地 SDK 桥（storage 含钱包/存档/离线开奖）
let storage;
try {
  const sdk = we(window.toy);
  storage = sdk.storage;
  // 触发一次存档初始化（等价主引擎大厅 Oe/checkIdentity 流程），确保 account c 就绪
  if (storage && !storage.verified) { try { await storage.gold(); } catch(e) {} }
} catch(e) { console.error('lite storage', e); }

const ac = new AbortController();
const signal = ac.signal;
const entrance = document.getElementById('entrance');
const main = document.createElement('main');
main.id = (g === 'slots' ? 'slot' : g) + '-game';
main.setAttribute('aria-label', title);
if (entrance) entrance.replaceWith(main); else document.body.appendChild(main);

// 摸鱼金：裁掉背景图左侧装饰带、内容铺满 + 定时自动刷新行情
if (g === 'gold') {
  const css = document.createElement('style');
  css.textContent = [
    '#gold-game{padding-left:0!important;padding-right:0!important}',
    '#gold-game .au-shell{width:100%!important;max-width:none!important;margin:0!important}',
    '#gold-game .au-office,#gold-game:before{object-position:100% 50%!important}'
  ].join('');
  document.head.appendChild(css);
  setTimeout(() => {
    setInterval(() => {
      try { const rb = document.getElementById('gold-refresh'); if (rb && !document.querySelector('dialog[open]')) rb.click(); } catch(e){}
    }, 10000);
  }, 1500);
}

step(12, '正在打开机台');
let leave = goHome;
try {
  if (g === 'slots') {
    const [{ openSlotSession }, { mountSlots, prepareSlotAssets }] = await Promise.all([
      import('./slot-live-FYQ3SICQ.js'),
      import('./slot-ui-WQTFIP6L.js')
    ]);
    step(28, '准备画面和存档');
    const [session] = await Promise.all([
      openSlotSession({ storage, instant:false, signal }),
      prepareSlotAssets(signal).then(() => step(62, '同步游戏进度'))
    ]);
    signal.throwIfAborted();
    step(91, '绘制游戏画面');
    main.replaceChildren();
    await mountSlots(main, { session, signal, leave:goHome, instant:false });
  } else if (g === 'wheel') {
    const [{ mountWheel, sceneArt }, { openWheelSession }] = await Promise.all([
      import('./wheel-ui-2LRBL3DQ.js'),
      import('./wheel-session-SCJXYRMA.js')
    ]);
    step(28, '准备画面和存档');
    const [session] = await Promise.all([
      openWheelSession({ storage, instant:false, signal }),
      preloadImages(sceneArt, signal).then(() => step(62, '同步游戏进度'))
    ]);
    signal.throwIfAborted();
    step(91, '绘制游戏画面');
    leave = mountWheel(main, { session, instant:false, signal, leave:goHome, fromTask:false }) || goHome;
  } else if (g === 'gold') {
    const [{ mountGold, sceneArt }, { openGoldSession }] = await Promise.all([
      import('./gold-ui-4WR6H3WA.js'),
      import('./gold-session-6KCSP6VX.js')
    ]);
    step(28, '准备画面和存档');
    const [session] = await Promise.all([
      openGoldSession({ storage, signal }),
      preloadImages(sceneArt, signal).then(() => step(62, '同步游戏进度'))
    ]);
    signal.throwIfAborted();
    step(91, '绘制游戏画面');
    main.replaceChildren();
    leave = mountGold({ root:main, session, leave:goHome, signal }) || goHome;
  }
  await nextFrame(signal);
  step(100, '准备就绪');
  hideMask();
} catch(e) {
  console.error('lite boot', g, e);
  step(100, '加载失败，正在返回大厅');
  setTimeout(goHome, 900);
}
// 物理返回键 / 宿主关闭回调
try { window.toy && typeof window.toy.onPageClose === 'function' && window.toy.onPageClose(() => leave()); } catch(e){}
