/* 在线版官方音效与音乐：arcade-clips 全量切片 + hall/scratch 频道主题曲
 * 偏移/音量/冷却/稀有序列/压低规则与 arcade-sound-MAYFEDUX.js 完全一致 */
const CLIPS_URL = './arcade-clips-22c2890d2a4d.mp3';
const MUSIC_URLS = {
  scratch: './theme-scratch-ec0098870a6c.mp3',
  hall: './theme-hall-15c10aa28569.mp3',
  pusher: './theme-pusher-e1d3e4750da9.mp3'
};
const CUES = {
  welcome:[0,13581],
  pushStart:[13581,10413],
  shower:[23994,11277],
  fullBoard:[35271,18189],
  freeStart:[53460,12717],
  bigWin:[66177,13293],
  superWin:[79470,15021],
  raceStart:[94491,6957],
  sprint:[101448,7533],
  scratchStart:[108981,14445],
  scratchWin:[123426,12717],
  flip:[136143,4077],
  insert:[140220,5229],
  coins:[145449,16461],
  gate:[161910,4941],
  bell:[166851,8685],
  ball:[175536,4365],
  tear:[179901,9837],
  confetti:[189738,10989],
  push:[200727,6957],
  feeder:[207684,8109],
  cascade:[215793,12141],
  rollOut:[227934,10989],
  receipt:[238923,12429],
  machine:[251352,17901],
  print:[269253,9261],
  stamp:[278514,6093],
  unlock:[284607,10413],
  page:[295020,3501],
  tap:[298521,3213],
  pop:[301734,3213],
  drawer:[304947,4941],
  task:[309888,5805],
  album:[315693,7245],
  medal:[322938,9549],
  level:[332487,19053],
  daily:[351540,10413],
  champion1:[361953,13869],
  champion2:[375822,14157],
  champion3:[389979,14733],
  champion4:[404712,15885],
  champion5:[420597,15597],
  champion6:[436194,15597],
  champion7:[451791,16173],
  champion8:[467964,15885],
  champion9:[483849,15309],
  champion10:[499158,16461],
  chickRun:[515619,29133],
  cargoReveal:[544752,3753],
  cargoGold:[548505,32227],
  cargoRed:[580732,34055],
  cargoOffice:[614787,12583],
  cargoFigure:[627370,9449],
  cargoRetro:[636819,9449],
  cargoMotor:[646268,17599],
  cargoJade:[663867,7254],
  flashCard:[671121,40173],
  cargoGoldMusic:[711294,27693],
  cargoRedMusic:[738987,31149],
  flashCardMusic:[770136,40221]
};
const VOL = {
tap:.53,pop:.51,drawer:.47,flip:.35,insert:.39,coins:.41,gate:.5,cargoReveal:.41,cargoGold:.83,cargoRed:.78,cargoOffice:.95,cargoFigure:.68,cargoRetro:.94,cargoMotor:.48,cargoJade:.7,chickRun:.29,bell:.44,ball:.25,tear:.43,confetti:.48,push:.23,feeder:.42,cascade:.49,rollOut:.35,receipt:.32,machine:.24,print:.38,stamp:.36,unlock:.37,page:.48,level:.59,album:.5,flashCard:.9,task:.56,daily:.57,medal:.62};
const COOL = {
tap:.065,pop:.09,insert:.16,ball:.18,coins:2.3,push:1.35,feeder:1.35,cascade:2,rollOut:1.8,machine:2.5,confetti:.8,gate:.3,cargoReveal:.22,cargoGold:.22,cargoRed:.22,flashCard:.22,cargoOffice:.96,cargoFigure:.72,cargoRetro:.72,cargoMotor:1.4,cargoJade:.52};
const RARE = ['cargoGold', 'cargoRed', 'flashCard'];
const THEME_SFX = ['cargoOffice', 'cargoFigure', 'cargoRetro', 'cargoMotor', 'cargoJade'];
const SPECIAL = new Set(['shower','fullBoard','freeStart','bigWin','superWin','raceStart','sprint',
  'scratchWin','coins','confetti','bell','stamp','unlock','level','medal','album','cargoGold',
  'cargoRed','flashCard',...Array.from({length:10},(_,i)=>'champion'+(i+1))]);

let ctx = null, raw = null, musicSrc = null, musicGain = null;
let theme = 'scratch', musicBufs = new Map();
let muted = false, musicOn = true, effectsOn = true;
let musicVol = 1, effectsVol = 1;
let active = new Set(), decoded = new Map(), last = new Map();
let rareSeq = 0, activeRare = null, duckTimer = null;

function ensure() {
  if (ctx) return ctx;
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return null;
  ctx = new C();
  return ctx;
}
function clips() {
  if (!raw) raw = fetch(CLIPS_URL).then(r => {
    if (!r.ok) throw new Error('clips');
    return r.arrayBuffer();
  });
  return raw;
}
function decode(name) {
  if (!decoded.has(name)) {
    const [offset, length] = CUES[name];
    decoded.set(name, clips().then(buf => ctx.decodeAudioData(buf.slice(offset, offset + length)))
      .catch(() => null));
  }
  return decoded.get(name);
}
function buffer() {
  const url = MUSIC_URLS[theme] || MUSIC_URLS.scratch;
  if (!musicBufs.has(url)) {
    musicBufs.set(url, fetch(url).then(r => {
      if (!r.ok) throw new Error('music');
      return r.arrayBuffer();
    }).then(b => ctx.decodeAudioData(b)).catch(() => null));
  }
  return musicBufs.get(url);
}
function setTheme(name) {
  if (!MUSIC_URLS[name]) return theme;
  if (name === theme) return theme;
  theme = name;
  stopMusic();
  if (!muted && musicOn) unlock();
  return theme;
}
function gainTarget() { return muted || !musicOn ? 0 : .31 * musicVol; }
function duck(seconds, val) {
  if (!ctx || !musicGain) return;
  const now = ctx.currentTime, g = musicGain.gain;
  g.cancelScheduledValues(now);
  g.setTargetAtTime(val ?? gainTarget() * .39, now, .04);
  g.setTargetAtTime(gainTarget(), now + seconds, .2);
}
function stopKind(prefix) {
  for (const it of [...active]) {
    if (it.kind && it.kind.startsWith(prefix)) kill(it);
  }
}
function kill(it) {
  active.delete(it);
  try { it.src.stop(); } catch (e) {}
}
function node(buf, gain, kind) {
  const src = ctx.createBufferSource(), g = ctx.createGain();
  src.buffer = buf; g.gain.value = gain;
  src.connect(g).connect(ctx.destination);
  const item = { src, g, kind };
  src.onended = () => {
    active.delete(item);
    if (activeRare === item) activeRare = null;
    try { src.disconnect(); g.disconnect(); } catch (e) {}
  };
  active.add(item);
  src.start();
  return item;
}
function play(name, scale = 1) {
  if (muted || !effectsOn || !CUES[name]) return Promise.resolve(false);
  const c = ensure(); if (!c) return Promise.resolve(false);
  if (c.state === 'suspended') c.resume().catch(() => {});
  const rare = RARE.includes(name), isCargo = name.startsWith('cargo') || name === 'flashCard';
  const priority = rare ? RARE.indexOf(name) + 1 : 0;
  const curPriority = activeRare ? RARE.indexOf(activeRare.kind) + 1 : 0;
  const now = c.currentTime;
  const cooldown = COOL[name] ?? (SPECIAL.has(name) ? 8 : .14);
  if (now - (last.get(name) ?? -Infinity) < cooldown) return Promise.resolve(true);
  if (isCargo && curPriority && priority <= curPriority) return Promise.resolve(false);
  last.set(name, now);
  const seq = rare ? ++rareSeq : rareSeq;
  if (rare) {
    stopKind('cargoGold'); stopKind('cargoRed'); stopKind('flashCard');
    for (const it of [...active]) {
      if (it.kind && it.kind.startsWith('cargo') && !RARE.includes(it.kind)) {
        const low = VOL[it.kind] * effectsOn * .53;
        if (it.g.gain.value > low) it.g.gain.setTargetAtTime(low, now, .04);
      }
    }
  }
  return decode(name).then(buf => {
    if (!buf || muted || !effectsOn || (rare && seq !== rareSeq)) return false;
    let vol = (VOL[name] ?? .82) * effectsOn * effectsVol * scale;
    if (isCargo && !rare && curPriority) vol = Math.min(vol, vol * .53);
    const item = node(buf, vol, name);
    if (rare) {
      activeRare = item;
      duck(3.8, gainTarget() * .39);
      if (duckTimer) clearTimeout(duckTimer);
      duckTimer = setTimeout(() => { duckTimer = null; }, 3800);
      const mName = name + 'Music';
      if (CUES[mName] && musicOn) {
        decode(mName).then(mb => {
          if (!mb || muted || !musicOn || seq !== rareSeq) return;
          const mitem = node(mb, name === 'flashCard' ? .8 : .46, mName);
          setTimeout(() => kill(mitem), 4000);
        }).catch(() => {});
      }
    }
    return true;
  }).catch(() => false);
}
function startMusic() {
  if (muted || !musicOn) return;
  const c = ensure(); if (!c) return;
  if (c.state === 'suspended') c.resume().catch(() => {});
  if (musicSrc) return;
  buffer().then(buf => {
    if (!buf || muted || !musicOn || musicSrc) return;
    musicGain = c.createGain(); musicGain.gain.value = 0;
    musicSrc = c.createBufferSource();
    musicSrc.buffer = buf; musicSrc.loop = true;
    musicSrc.connect(musicGain).connect(c.destination);
    musicSrc.start();
    musicGain.gain.setTargetAtTime(gainTarget(), c.currentTime, .5);
  }).catch(() => {});
}
function stopMusic() {
  if (musicSrc) {
    try { musicSrc.stop(); musicSrc.disconnect(); } catch (e) {}
    musicSrc = null; musicGain = null;
  }
}
function unlock() {
  if (muted) return;
  const c = ensure(); if (!c) return;
  if (c.state === 'suspended') c.resume().then(() => startMusic()).catch(() => {});
  else startMusic();
}
function setMuted(v) {
  muted = !!v;
  if (muted) { stopMusic(); for (const it of [...active]) kill(it); }
  else unlock();
  return muted;
}
function toggle() { return setMuted(!muted); }
function setMusic(v) {
  musicOn = !!v;
  if (musicOn) { if (!muted) unlock(); }
  else stopMusic();
  return musicOn;
}
function setEffects(v) {
  effectsOn = !!v;
  if (!effectsOn) for (const it of [...active]) kill(it);
  return effectsOn;
}
function toggleMusic() { return setMusic(!musicOn); }
function toggleEffects() { return setEffects(!effectsOn); }
function bindUnlock() {
  const fn = () => {
    if (!muted) unlock();
    window.removeEventListener('pointerdown', fn, true);
    window.removeEventListener('keydown', fn, true);
  };
  window.addEventListener('pointerdown', fn, true);
  window.addEventListener('keydown', fn, true);
}
bindUnlock();
function setVolumes(music, effects) {
  if (typeof music === 'number') {
    musicVol = Math.max(0, Math.min(1, music));
    if (musicGain && ctx) musicGain.gain.setTargetAtTime(gainTarget(), ctx.currentTime, .08);
  }
  if (typeof effects === 'number') effectsVol = Math.max(0, Math.min(1, effects));
}
export default { play, unlock, toggle, setMuted, isMuted: () => muted,
  setMusic, setEffects, toggleMusic, toggleEffects, setTheme, setVolumes,
  theme: () => theme,
  isMusicOn: () => musicOn && !muted, isEffectsOn: () => effectsOn && !muted,
  clip: (name, gain) => play(name, gain ?? 1), THEME_SFX };
