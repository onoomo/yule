/* 码头寻宝离线音效：复用在线版官方音频精灵与主题曲（字节切片解码） */
const CLIPS_URL = './arcade-clips-22c2890d2a4d.mp3';
const MUSIC_URL = './theme-hall-15c10aa28569.mp3';

// 与在线 arcade-sound 模块完全一致的音效字节偏移与长度
const CUES = {
  tap: [298521, 3213], pop: [301734, 3213], page: [295020, 3501],
  drawer: [304947, 4941], coins: [145449, 16461], bell: [166851, 8685],
  confetti: [189738, 10989], stamp: [278514, 6093], unlock: [284607, 10413],
  album: [315693, 7245], medal: [322938, 9549], level: [332487, 19053],
  cargoReveal: [544752, 3753], cargoGold: [548505, 32227],
  cargoRed: [580732, 34055], flashCard: [671121, 40173],
  cargoGoldMusic: [711294, 27693], cargoRedMusic: [738987, 31149],
  flashCardMusic: [770136, 40221]
};
const VOL = {
  tap: .52, pop: .48, page: .46, drawer: .44, coins: .40, bell: .42,
  confetti: .46, stamp: .36, unlock: .38, album: .48, medal: .58, level: .55,
  cargoReveal: .42, cargoGold: .82, cargoRed: .80, flashCard: .86,
  cargoGoldMusic: .34, cargoRedMusic: .34, flashCardMusic: .36
};
const RARE = ['cargoGold', 'cargoRed', 'flashCard'];

let ctx = null, raw = null, musicBuf = null, musicSrc = null, musicGain = null;
let muted = false, busy = null, active = new Set(), rareSeq = 0;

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
const decoded = new Map();
function decode(name) {
  if (!decoded.has(name)) {
    const [offset, length] = CUES[name];
    decoded.set(name, clips().then(buf => ctx.decodeAudioData(buf.slice(offset, offset + length)))
      .catch(() => null));
  }
  return decoded.get(name);
}
function buffer(name) {
  if (!musicBuf) {
    musicBuf = fetch(MUSIC_URL).then(r => {
      if (!r.ok) throw new Error('music');
      return r.arrayBuffer();
    }).then(b => ctx.decodeAudioData(b)).catch(() => null);
  }
  return musicBuf;
}
function node(buf, gain, kind) {
  const src = ctx.createBufferSource(), g = ctx.createGain();
  src.buffer = buf; g.gain.value = gain;
  src.connect(g).connect(ctx.destination);
  const item = { src, g, kind };
  src.onended = () => {
    active.delete(item);
    try { src.disconnect(); g.disconnect(); } catch (e) {}
  };
  active.add(item);
  src.start();
  return item;
}
function stopKind(prefix) {
  for (const it of [...active]) {
    if (it.kind && it.kind.startsWith(prefix)) {
      active.delete(it);
      try { it.src.stop(); } catch (e) {}
    }
  }
}
function duck(seconds) {
  if (!ctx || !musicGain) return;
  const now = ctx.currentTime;
  musicGain.gain.cancelScheduledValues(now);
  musicGain.gain.setTargetAtTime(muted ? 0 : .09, now, .04);
  musicGain.gain.setTargetAtTime(muted ? 0 : .22, now + seconds, .2);
}
function play(name, scale = 1) {
  if (muted || !CUES[name]) return Promise.resolve(false);
  const c = ensure();
  if (!c) return Promise.resolve(false);
  if (c.state === 'suspended') c.resume().catch(() => {});
  const rare = RARE.includes(name);
  if (rare) { rareSeq++; stopKind('cargoGold'); stopKind('cargoRed'); stopKind('flashCard'); }
  const seq = rareSeq;
  return decode(name).then(buf => {
    if (!buf || muted || (rare && seq !== rareSeq)) return false;
    node(buf, (VOL[name] ?? .6) * scale, name);
    const musicName = name + 'Music';
    if (rare && CUES[musicName]) {
      decode(musicName).then(mb => {
        if (!mb || muted || seq !== rareSeq) return;
        node(mb, VOL[musicName], musicName);
        duck(3.8);
      }).catch(() => {});
    }
    return true;
  }).catch(() => false);
}
function startMusic() {
  if (muted) return;
  const c = ensure();
  if (!c) return;
  if (c.state === 'suspended') c.resume().catch(() => {});
  if (musicSrc) return;
  buffer().then(buf => {
    if (!buf || muted || musicSrc) return;
    musicGain = c.createGain();
    musicGain.gain.value = 0;
    musicSrc = c.createBufferSource();
    musicSrc.buffer = buf;
    musicSrc.loop = true;
    musicSrc.connect(musicGain).connect(c.destination);
    musicSrc.start();
    musicGain.gain.setTargetAtTime(.22, c.currentTime, .5);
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
  const c = ensure();
  if (!c) return;
  if (c.state === 'suspended') c.resume().then(() => startMusic()).catch(() => {});
  else startMusic();
}
function setMuted(v) {
  muted = !!v;
  if (muted) {
    stopMusic();
    for (const it of [...active]) {
      active.delete(it);
      try { it.src.stop(); } catch (e) {}
    }
  } else unlock();
  return muted;
}
function toggle() { return setMuted(!muted); }

// 首次交互解锁音频（浏览器自动播放策略）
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

export default { play, unlock, toggle, setMuted, isMuted: () => muted, clip: (name, gain) => play(name, gain ?? 1) };
