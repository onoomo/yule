const assetVersion = "symbols-clean-20260709-0550";
const asset = (name) => `assets/generated/symbols/${name}.png?v=${assetVersion}`;
const singleSevenAsset = () => "assets/generated/symbols/seven-single.png?v=single-seven-original-20260711";

const bets = [
  { id: "bar", label: "BAR", icon: asset("bar-50"), stake: 100, color: "#51c841" },
  { id: "seven2", label: "77", icon: asset("seven-double"), stake: 40, color: "#f1512f" },
  { id: "star", label: "\u53cc\u661f", icon: asset("star-double"), stake: 30, color: "#f6c646" },
  { id: "bigMelon", label: "\u897f\u74dc", icon: asset("watermelon-big"), stake: 20, color: "#35c96d" },
  { id: "bell", label: "\u94c3\u94db", icon: asset("bell-big"), stake: 20, color: "#ffd34c" },
  { id: "papaya", label: "\u6728\u74dc", icon: asset("papaya"), stake: 15, color: "#6fb648" },
  { id: "orange", label: "\u6a59\u5b50", icon: asset("orange"), stake: 10, color: "#ff9b28" },
  { id: "apple", label: "\u82f9\u679c", icon: asset("apple"), stake: 5, color: "#f0442f" },
];

const cells = [
  // Top row, left to right, matching the reference panel.
  { r: 1, c: 1, bet: "orange", label: "\u6a59\u5b50", icon: asset("orange"), multi: 10 },
  { r: 1, c: 2, bet: "jp", label: "\u7eff\u65d7", icon: asset("flag-green"), multi: 0, jackpot: true, feature: "flag", flagColor: "green" },
  { r: 1, c: 3, bet: "bar", label: "BAR 50", icon: asset("bar-50"), multi: 50, bar: true },
  { r: 1, c: 4, bet: "jp", label: "\u5f69\u91d1", icon: asset("cash"), multi: 0, jackpot: true, feature: "cash" },
  { r: 1, c: 5, bet: "bar", label: "BAR 100", icon: asset("bar-100"), multi: 100, bar: true },
  { r: 1, c: 6, bet: "jp", label: "\u7ea2\u65d7", icon: asset("flag-red"), multi: 0, jackpot: true, feature: "flag", flagColor: "red" },
  { r: 1, c: 7, bet: "papaya", label: "\u6728\u74dc", icon: asset("papaya"), multi: 15 },

  // Right column, top to bottom.
  { r: 2, c: 7, bet: "bigMelon", label: "\u5927\u897f\u74dc", icon: asset("watermelon-big"), multi: 20 },
  { r: 3, c: 7, bet: "bigMelon", label: "\u5c0f\u897f\u74dc", icon: asset("watermelon-small"), multi: 2 },
  { r: 4, c: 7, bet: "jp", label: "\u7ea2\u65d7", icon: asset("flag-red"), multi: 0, jackpot: true, feature: "flag", flagColor: "red" },
  { r: 5, c: 7, bet: "apple", label: "\u82f9\u679c", icon: asset("apple"), multi: 5 },
  { r: 6, c: 7, bet: "orange", label: "\u6a59\u5b50", icon: asset("orange"), multi: 10 },
  { r: 7, c: 7, bet: "orange", label: "\u5c0f\u6a59\u5b50", icon: asset("orange-small"), multi: 2 },

  // Bottom row, right to left.
  { r: 7, c: 6, bet: "bell", label: "\u5927\u94c3\u94db", icon: asset("bell-big"), multi: 20 },
  { r: 7, c: 5, bet: "seven2", label: "\u53557", icon: singleSevenAsset(), multi: 2 },
  { r: 7, c: 4, bet: "jp", label: "\u767d\u65d7", icon: asset("flag-white"), multi: 0, jackpot: true, feature: "flag", flagColor: "white" },
  { r: 7, c: 3, bet: "seven2", label: "77", icon: asset("seven-double"), multi: 40 },
  { r: 7, c: 2, bet: "papaya", label: "\u5c0f\u6728\u74dc", icon: asset("papaya-small"), multi: 2 },
  { r: 7, c: 1, bet: "papaya", label: "\u5927\u6728\u74dc", icon: asset("papaya"), multi: 15 },

  // Left column, bottom to top.
  { r: 6, c: 1, bet: "star", label: "\u53cc\u661f", icon: asset("star-double"), multi: 30 },
  { r: 5, c: 1, bet: "star", label: "\u5355\u661f", icon: asset("star"), multi: 2 },
  { r: 4, c: 1, bet: "jp", label: "\u9ec4\u65d7", icon: asset("flag-yellow"), multi: 0, jackpot: true, feature: "flag", flagColor: "yellow" },
  { r: 3, c: 1, bet: "bell", label: "\u5927\u94c3\u94db", icon: asset("bell-big"), multi: 20 },
  { r: 2, c: 1, bet: "bell", label: "\u5c0f\u94c3\u94db", icon: asset("bell-small"), multi: 2 },
];

const machineMaxScore = 9_999_999;
const jackpotMaxScore = 999_999;
let maxBetPerCell = 99;
const jackpotAwards = [30, 60, 120, 300, 800];
const centerBonusNumbers = [2, 3, 4, 5];
const flagLights = [
  { className: "flag-yellow", label: "\u9ec4\u65d7" },
  { className: "flag-green", label: "\u7eff\u65d7" },
  { className: "flag-red", label: "\u7ea2\u65d7" },
  { className: "flag-white", label: "\u767d\u65d7" },
];
const emptyWagers = () => Object.fromEntries(bets.map((bet) => [bet.id, 0]));

const state = {
  credit: 0,
  bonus: 0,
  current: 0,
  running: false,
  jackpotMode: false,
  jackpotIndex: 0,
  jackpotGame: null,
  centerBonusActive: false,
  centerBonusIndex: 0,
  centerBonusDirection: 1,
  betLampActive: false,
  betLampIndex: 0,
  betLampDirection: 1,
  ambientLightsActive: false,
  ambientLightsTimer: null,
  ambientOuterIndex: 0,
  flagLightFlashTimer: null,
  flagLightFlashTargets: null,
  flagLightFlashPhase: 0,
  resultHoldIndex: null,
  resultHoldWin: false,
  attractDelayActive: false,
  lastJackpotDisplay: 1000,
  wagers: emptyWagers(),
  lastWagers: emptyWagers(),
};

const lampGrid = document.querySelector("#lampGrid");
const jpPath = document.querySelector("#jpPath");
const betLabels = document.querySelector("#betLabels");
const betValues = document.querySelector("#betValues");
const betButtons = document.querySelector("#betButtons");
const bonusWin = document.querySelector("#bonusWin");
const credit = document.querySelector("#credit");
const jackpotCounter = document.querySelector("#jackpotCounter");
const statusText = document.querySelector("#statusText");
const machineSeatBadge = document.querySelector("#machineSeatBadge");
const go = document.querySelector("#go");
const creditToBonusButton = document.querySelector("#collectBonus");
const collectAllBonusButton = document.querySelector("#collectAllBonus");
const bonusToCreditButton = document.querySelector("#moveToBonus");
const machine = document.querySelector(".machine");
const lampNodes = [];
const jackpotNodes = [];
const centerBonusNodes = [];
const betValueNodes = new Map();
const betButtonNodes = new Map();
const wagerHoldStates = new Map();
const activeBetRequests = new Set();
const insertCoin = document.querySelector("#insertCoin");
const depositCreditButton = document.querySelector("#depositCredit");
const withdrawCreditButton = document.querySelector("#withdrawCredit");
const depositAllCreditButton = document.querySelector("#depositAllCredit");
const withdrawAllCreditButton = document.querySelector("#withdrawAllCredit");

const ledDigitAsset = (digit) => `assets/generated/led-digits/${digit}.png`;
function clampScore(value, maximum = machineMaxScore) {
  return Math.min(maximum, Math.max(0, Math.floor(Number(value) || 0)));
}

function renderLed(target, value, size = 4, maximum = machineMaxScore) {
  const digits = String(clampScore(value, maximum)).padStart(size, "0").slice(-size);
  target.classList.add("led-display");
  target.setAttribute("aria-label", digits);
  if (target.childElementCount !== digits.length || [...target.children].some((node) => !node.matches("img.led-digit"))) {
    target.replaceChildren(...digits.split("").map(() => {
      const image = document.createElement("img");
      image.className = "led-digit";
      image.alt = "";
      image.setAttribute("aria-hidden", "true");
      image.draggable = false;
      return image;
    }));
  }
  [...target.children].forEach((image, index) => {
    const source = ledDigitAsset(digits[index]);
    if (image.getAttribute("src") !== source) image.src = source;
  });
}

const Sound = (() => {
  let ctx;
  const betScale = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5];
  const volumeLevels = [
    { label: "关", value: 0 },
    { label: "小", value: 0.45 },
    { label: "中", value: 0.75 },
    { label: "大", value: 1 },
  ];
  let volumeLevel = Math.max(0, Math.min(volumeLevels.length - 1, Number(localStorage.getItem("fruit-sfx-volume-level") ?? 2)));
  let stepBuffer = null;
  let stepDecodePromise = null;
  const stepSampleBytes = fetch("assets/audio/step.wav", { cache: "force-cache" })
    .then((response) => {
      if (!response.ok) throw new Error("step sound unavailable");
      return response.arrayBuffer();
    })
    .catch(() => null);

  function volumeFactor() {
    return volumeLevels[volumeLevel]?.value ?? 0.75;
  }

  function context() {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function prepareStepSample(audio = context()) {
    if (stepBuffer || stepDecodePromise) return;
    stepDecodePromise = stepSampleBytes
      .then((bytes) => bytes ? audio.decodeAudioData(bytes.slice(0)) : null)
      .then((buffer) => { stepBuffer = buffer; })
      .catch(() => { stepBuffer = null; });
  }

  function playStepSample() {
    const factor = volumeFactor();
    if (factor <= 0) return true;
    const audio = context();
    if (!stepBuffer) {
      prepareStepSample(audio);
      return false;
    }
    const source = audio.createBufferSource();
    const gain = audio.createGain();
    source.buffer = stepBuffer;
    gain.gain.setValueAtTime(0.085 * factor, audio.currentTime);
    source.connect(gain).connect(audio.destination);
    source.addEventListener("ended", () => {
      source.disconnect();
      gain.disconnect();
    }, { once: true });
    source.start();
    return true;
  }

  function tone(freq, duration = 0.08, type = "square", volume = 0.06, when = 0) {
    const factor = volumeFactor();
    if (factor <= 0 || volume <= 0) return;
    const audio = context();
    const start = audio.currentTime + when;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume * factor, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain).connect(audio.destination);
    osc.addEventListener("ended", () => {
      osc.disconnect();
      gain.disconnect();
    }, { once: true });
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  function pitchBend(freq, toFreq, duration = 0.1, type = "square", volume = 0.045, when = 0) {
    const factor = volumeFactor();
    if (factor <= 0 || volume <= 0) return;
    const audio = context();
    const start = audio.currentTime + when;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    osc.frequency.exponentialRampToValueAtTime(toFreq, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume * factor, start + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain).connect(audio.destination);
    osc.addEventListener("ended", () => {
      osc.disconnect();
      gain.disconnect();
    }, { once: true });
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  function noise(duration = 0.08, volume = 0.04, when = 0) {
    const factor = volumeFactor();
    if (factor <= 0 || volume <= 0) return;
    const audio = context();
    const start = audio.currentTime + when;
    const buffer = audio.createBuffer(1, audio.sampleRate * duration, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    const source = audio.createBufferSource();
    const gain = audio.createGain();
    source.buffer = buffer;
    gain.gain.setValueAtTime(volume * factor, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(gain).connect(audio.destination);
    source.addEventListener("ended", () => {
      source.disconnect();
      gain.disconnect();
    }, { once: true });
    source.start(start);
  }

  function ding(freq, when = 0, volume = 0.034) {
    tone(freq, 0.038, "square", volume, when);
    tone(freq * 2.01, 0.018, "triangle", volume * 0.26, when + 0.006);
  }

  function betTone(index = 0, when = 0, volume = 0.034) {
    const freq = betScale[((index % betScale.length) + betScale.length) % betScale.length];
    ding(freq, when, volume);
  }

  function arp(notes, gap = 0.055, duration = 0.085, volume = 0.042) {
    notes.forEach((freq, index) => {
      tone(freq, duration, "square", volume, index * gap);
      tone(freq * 2, duration * 0.5, "triangle", volume * 0.22, index * gap + 0.018);
    });
  }

  return {
    unlock: () => {
      const audio = context();
      prepareStepSample(audio);
    },
    cycleVolume() {
      volumeLevel = (volumeLevel + 1) % volumeLevels.length;
      localStorage.setItem("fruit-sfx-volume-level", String(volumeLevel));
      return volumeLevels[volumeLevel];
    },
    volumeLabel() {
      return volumeLevels[volumeLevel]?.label ?? "中";
    },
    suspend() {
      if (ctx?.state === "running") ctx.suspend().catch(() => {});
    },
    bet(index = 0) {
      betTone(index, 0, 0.034);
    },
    coin() {
      pitchBend(980, 1480, 0.08, "square", 0.035);
      tone(1760, 0.045, "square", 0.026, 0.055);
    },
    allBet() {
      betScale.forEach((_, index) => betTone(index, index * 0.026, 0.029));
    },
    tick() {
      tone(470, 0.024, "triangle", 0.012);
      tone(1370, 0.038, "square", 0.019, 0.001);
      tone(2740, 0.021, "triangle", 0.011, 0.003);
      noise(0.010, 0.007);
    },
    spin() {
      if (!playStepSample()) {
        tone(470, 0.024, "triangle", 0.012);
        tone(1370, 0.038, "square", 0.019, 0.001);
        tone(2740, 0.021, "triangle", 0.011, 0.003);
        noise(0.010, 0.007);
      }
    },
    stop() {
      pitchBend(960, 420, 0.11, "square", 0.042);
      tone(420, 0.055, "triangle", 0.024, 0.07);
    },
    win() {
      arp([659.25, 783.99, 987.77, 1318.51, 1567.98], 0.055, 0.09, 0.045);
    },
    lose() {
      pitchBend(420, 210, 0.16, "square", 0.032);
      tone(190, 0.09, "triangle", 0.02, 0.11);
    },
    jackpot() {
      arp([523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093], 0.045, 0.095, 0.048);
      pitchBend(1567.98, 2349.32, 0.16, "square", 0.028, 0.24);
    },
    collect() {
      arp([587.33, 783.99, 1174.66], 0.05, 0.075, 0.037);
    },
    error() {
      tone(196, 0.055, "square", 0.03);
      tone(196, 0.055, "square", 0.025, 0.075);
    },
    shot() {
      pitchBend(1480, 740, 0.07, "square", 0.045);
      tone(2220, 0.032, "square", 0.026, 0.03);
    },
  };
})();

const IdleAttract = (() => {
  let timer = null;
  let active = false;

  function clearTimer() {
    if (timer) {
      window.clearTimeout(timer);
      timer = null;
    }
  }

  function start() {
    clearTimer();
    if (state.running || state.jackpotMode) return;
    active = true;
    state.attractDelayActive = false;
    if (!state.flagLightFlashTimer && !state.flagLightFlashTargets) {
      startAmbientLights();
    }
  }

  function stop() {
    active = false;
    clearTimer();
    if (state.bonus > 0) stopAmbientLights();
  }

  function schedule(delay = 0, resetDelay = false) {
    if (state.running || state.jackpotMode) {
      stop();
      return;
    }

    if (delay <= 0) {
      start();
      return;
    }

    if (active && !resetDelay) return;
    if (timer && !resetDelay) return;
    active = false;
    clearTimer();
    timer = window.setTimeout(() => {
      timer = null;
      start();
    }, delay);
  }

  function sync(resetDelay = false) {
    if (state.running || state.jackpotMode) {
      stop();
      return;
    }

    schedule((state.bonus > 0 || state.attractDelayActive) ? 30_000 : 0, resetDelay);
  }

  function noteInteraction() {
    if (state.running || state.jackpotMode) return;
    if (state.bonus > 0 || state.attractDelayActive) {
      active = false;
      stopAmbientLights();
      sync(true);
      return;
    }
    sync();
  }

  function isActive() {
    return active;
  }

  return { stop, sync, noteInteraction, isActive };
})();

function pad(value, size) {
  return String(Math.max(0, Math.floor(value))).padStart(size, "0");
}

function totalWager(wagers = state.wagers) {
  return Object.values(wagers).reduce((sum, value) => sum + value, 0);
}

function activateAttractDelay() {
  state.attractDelayActive = true;
}

function clearAttractDelay() {
  state.attractDelayActive = false;
}

function updateMeters() {
  const activeAwards = state.jackpotGame?.awards || jackpotAwards;
  state.bonus = clampScore(state.bonus);
  state.credit = clampScore(state.credit);
  renderLed(bonusWin, state.bonus, 7);
  renderLed(credit, state.credit, 7);
  renderLed(jackpotCounter, state.jackpotMode ? activeAwards[state.jackpotIndex] : state.lastJackpotDisplay, 6, jackpotMaxScore);

  bets.forEach((bet) => {
    const wager = Math.min(maxBetPerCell, state.wagers[bet.id]);
    renderLed(betValueNodes.get(bet.id), wager, 2);
    betButtonNodes.get(bet.id).classList.toggle("active", wager > 0);
  });

  jackpotNodes.forEach((node, index) => {
    node.classList.toggle("active", state.jackpotMode && index === state.jackpotIndex);
  });

  renderCenterBonusLights();
  renderBetLights();
  renderTransferButtons();
  syncAmbientLights();
  IdleAttract.sync();
}

function iconMarkup(icon, label, className = "symbol-art") {
  return `<img class="${className}" src="${icon}" alt="${label}" draggable="false" />`;
}

function renderLamp(cell, index) {
  const node = document.createElement("button");
  node.type = "button";
  node.tabIndex = -1;
  node.setAttribute("aria-disabled", "true");
  node.className = `lamp-cell ${cell.bar ? "bar" : ""} ${cell.jackpot ? "special" : ""} ${cell.bet === "seven2" && cell.multi === 2 ? "single-seven" : ""}`;
  node.style.gridRow = cell.r;
  node.style.gridColumn = cell.c;
  node.innerHTML = `
    <span class="icon">${iconMarkup(cell.icon, cell.label)}</span>
    ${cell.multi ? `<span class="multi">×${cell.multi}</span>` : ""}
  `;
  lampGrid.appendChild(node);
  lampNodes[index] = node;
}

function renderBets() {
  bets.forEach((bet) => {
    const label = document.createElement("div");
    label.className = "stake-label";
    label.textContent = bet.stake;
    betLabels.appendChild(label);

    const value = document.createElement("output");
    value.textContent = "00";
    betValues.appendChild(value);
    betValueNodes.set(bet.id, value);

    const button = document.createElement("button");
    button.type = "button";
    button.className = `bet-icon ${bet.id === "bar" ? "bar-icon" : ""}`;
    button.style.setProperty("--bet-color", bet.color);
    button.innerHTML = iconMarkup(bet.icon, bet.label, "bet-art");
    button.addEventListener("click", async (event) => {
      event.preventDefault();
      await addWager(bet.id);
    });
    button.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        addWager(bet.id);
      }
    });
    betButtons.appendChild(button);
    betButtonNodes.set(bet.id, button);
  });
}

function renderJackpotPath() {
  flagLights.forEach((flag, index) => {
    const node = document.createElement("span");
    node.className = `jp-flag ${flag.className}`;
    node.title = flag.label;
    jpPath.appendChild(node);
    jackpotNodes[index] = node;
  });

  centerBonusNumbers.forEach((number, index) => {
    const node = document.createElement("span");
    node.className = `center-bonus-light ${index < 2 ? "red-lamps" : "green-lamps"}`;
    node.innerHTML = `
      <span class="center-bonus-number">${number}</span>
      <span class="center-bonus-dot upper"></span>
      <span class="center-bonus-dot lower"></span>
    `;
    jpPath.appendChild(node);
    centerBonusNodes[index] = node;
  });
}

function lightCurrent(trail = 1) {
  lampNodes.forEach((node, index) => {
    const distance = (state.current - index + cells.length) % cells.length;
    node.classList.toggle("lit", distance < trail);
    node.classList.remove("shot-hit");
    node.classList.remove("win");
  });
}

function lightShot(activeIndex, lockedIndexes) {
  lampNodes.forEach((node, index) => {
    const locked = lockedIndexes.has(index);
    node.classList.toggle("lit", index === activeIndex || locked);
    node.classList.toggle("shot-hit", locked);
    node.classList.remove("win");
  });
}

function lightShotWarning(phase, lockedIndexes) {
  lampNodes.forEach((node, index) => {
    const locked = lockedIndexes.has(index);
    const alternate = index % 2 === phase;
    node.classList.toggle("lit", locked || alternate);
    node.classList.toggle("shot-hit", locked);
    node.classList.remove("win");
  });
}

function clearResultHold(clearLamps = false) {
  state.resultHoldIndex = null;
  state.resultHoldWin = false;
  if (clearLamps) {
    lampNodes.forEach((node) => {
      node.classList.remove("lit");
      node.classList.remove("shot-hit");
      node.classList.remove("win");
    });
  }
}

function holdResultLight(index, win = false) {
  if (!Number.isInteger(index) || !lampNodes[index]) return;
  state.resultHoldIndex = index;
  state.resultHoldWin = Boolean(win);
  lampNodes.forEach((node, nodeIndex) => {
    const active = nodeIndex === index;
    node.classList.toggle("lit", active);
    node.classList.remove("shot-hit");
    node.classList.toggle("win", active && state.resultHoldWin);
  });
}

function restoreResultHold() {
  if (state.resultHoldIndex === null) return false;
  holdResultLight(state.resultHoldIndex, state.resultHoldWin);
  return true;
}

function stopFlagLightFlash(clearLamps = true) {
  if (state.flagLightFlashTimer) {
    window.clearTimeout(state.flagLightFlashTimer);
    state.flagLightFlashTimer = null;
  }
  state.flagLightFlashTargets = null;
  state.flagLightFlashPhase = 0;
  if (clearLamps) {
    lampNodes.forEach((node) => {
      node.classList.remove("shot-hit");
      node.classList.remove("win");
    });
  }
}

function startPersistentPrizeFlash(targetIndexes) {
  const targets = Array.isArray(targetIndexes) ? targetIndexes.filter((index) => Number.isInteger(index)) : [];
  clearResultHold(false);
  stopFlagLightFlash(false);
  state.flagLightFlashTargets = new Set(targets);
  state.centerBonusActive = true;
  state.betLampActive = true;
  state.flagLightFlashPhase = 0;

  const pulse = () => {
    const visible = state.flagLightFlashPhase % 2 === 0;
    lampNodes.forEach((node, index) => {
      const isHit = state.flagLightFlashTargets?.has(index);
      node.classList.toggle("lit", Boolean(isHit && visible));
      node.classList.remove("shot-hit");
      node.classList.toggle("win", Boolean(isHit && visible));
    });

    stepCenterBonusLights();
    stepBetLights();
    renderCenterBonusLights(true);
    renderBetLights(true);
    state.flagLightFlashPhase += 1;
    state.flagLightFlashTimer = window.setTimeout(pulse, 170);
  };

  pulse();
}

function stepCenterBonusLights() {
  state.centerBonusIndex += state.centerBonusDirection;

  if (state.centerBonusIndex >= centerBonusNodes.length - 1) {
    state.centerBonusIndex = centerBonusNodes.length - 1;
    state.centerBonusDirection = -1;
  } else if (state.centerBonusIndex <= 0) {
    state.centerBonusIndex = 0;
    state.centerBonusDirection = 1;
  }
}

function renderCenterBonusLights(active = state.jackpotMode || state.centerBonusActive || state.ambientLightsActive) {
  centerBonusNodes.forEach((node, index) => {
    node.classList.toggle("active", active && index === state.centerBonusIndex);
  });
}

function stepBetLights() {
  state.betLampIndex += state.betLampDirection;

  if (state.betLampIndex >= betButtonNodes.size - 1) {
    state.betLampIndex = betButtonNodes.size - 1;
    state.betLampDirection = -1;
  } else if (state.betLampIndex <= 0) {
    state.betLampIndex = 0;
    state.betLampDirection = 1;
  }
}

function renderBetLights(active = state.running || state.jackpotMode || state.ambientLightsActive) {
  bets.forEach((bet, index) => {
    betButtonNodes.get(bet.id).classList.toggle("lamp-active", active && index === state.betLampIndex);
  });
}

function renderAmbientOuterLights(active = state.ambientLightsActive) {
  const attractMode = IdleAttract.isActive();
  if (state.resultHoldIndex !== null && !attractMode) {
    restoreResultHold();
    return;
  }

  const keepResultLight = !attractMode && lampNodes.some((node) => node.classList.contains("win") || node.classList.contains("shot-hit"));

  if (!active || keepResultLight) {
    if (!active) {
      if (!restoreResultHold()) {
        lampNodes.forEach((node) => node.classList.remove("lit"));
      }
    }
    return;
  }

  if (attractMode) clearResultHold(false);
  lampNodes.forEach((node, index) => {
    const distance = (state.ambientOuterIndex - index + cells.length) % cells.length;
    node.classList.toggle("lit", distance < 2);
    node.classList.remove("shot-hit");
    if (attractMode) node.classList.remove("win");
  });
}

function renderTransferButtons() {
  creditToBonusButton.classList.toggle("ready", state.credit > 0 && !state.running && !state.jackpotMode);
  bonusToCreditButton.classList.toggle("ready", state.bonus > 0 && !state.running && !state.jackpotMode);
  if (collectAllBonusButton) collectAllBonusButton.classList.toggle("ready", state.bonus > 0 && !state.running && !state.jackpotMode);
}

function syncAmbientLights() {
  if (state.running || state.jackpotMode) return;
  if (state.flagLightFlashTimer || state.flagLightFlashTargets) return;
  if ((state.bonus > 0 || state.attractDelayActive) && !IdleAttract.isActive()) {
    stopAmbientLights();
    return;
  }
  if (!state.ambientLightsActive) {
    startAmbientLights();
  }
}

function resetCenterBonusLights(active = false) {
  state.centerBonusActive = active;
  state.centerBonusIndex = 0;
  state.centerBonusDirection = 1;
  renderCenterBonusLights(active);
}

function resetBetLights(active = false) {
  state.betLampActive = active;
  state.betLampIndex = 0;
  state.betLampDirection = 1;
  renderBetLights(active);
}

function stopAmbientLights() {
  state.ambientLightsActive = false;
  if (state.ambientLightsTimer) {
    window.clearTimeout(state.ambientLightsTimer);
    state.ambientLightsTimer = null;
  }
  renderAmbientOuterLights(false);
  renderCenterBonusLights(state.centerBonusActive);
  renderBetLights(false);
}

function startAmbientLights(delay = document.documentElement.classList.contains("app-power-save") ? 240 : 120) {
  if (state.running) return;
  state.ambientLightsActive = true;
  if (state.ambientLightsTimer) {
    window.clearTimeout(state.ambientLightsTimer);
  }

  const tick = () => {
    if (!state.ambientLightsActive || state.running) return;
    state.ambientOuterIndex = (state.ambientOuterIndex + 1) % cells.length;
    stepCenterBonusLights();
    stepBetLights();
    renderAmbientOuterLights(true);
    renderCenterBonusLights(true);
    renderBetLights(true);
    state.ambientLightsTimer = window.setTimeout(tick, delay);
  };

  tick();
}

window.addEventListener("app:pause", () => {
  IdleAttract.stop();
  stopAmbientLights();
  Sound.suspend();
});

window.addEventListener("app:resume", () => {
  IdleAttract.sync(true);
});

window.addEventListener("app:performance-mode", () => {
  if (!state.ambientLightsActive || state.running) return;
  startAmbientLights();
});

let gameReady = false;
let pendingGameSnapshot = null;
let animationWatchdog = 0;

function clearAnimationWatchdog() {
  if (animationWatchdog) window.clearTimeout(animationWatchdog);
  animationWatchdog = 0;
}

function armAnimationWatchdog(label, timeout = 45000) {
  clearAnimationWatchdog();
  animationWatchdog = window.setTimeout(() => {
    if (!state.running) return;
    state.running = false;
    go.disabled = false;
    statusText.textContent = `${label}动画超时，正在恢复游戏...`;
    flushPendingGameSnapshot();
    window.setTimeout(() => window.location.reload(), 700);
  }, timeout);
}

function applyGameSnapshot(snapshot, includeWagers = true) {
  if (!snapshot) return;
  if (Number.isFinite(snapshot.credit)) state.credit = snapshot.credit;
  if (Number.isFinite(snapshot.bonus)) state.bonus = snapshot.bonus;
  if (Number.isFinite(snapshot.maxBet)) maxBetPerCell = Math.max(1, Math.floor(snapshot.maxBet));
  if (includeWagers && snapshot.wagers) state.wagers = { ...emptyWagers(), ...snapshot.wagers };
  if (snapshot.lastWagers) state.lastWagers = { ...emptyWagers(), ...snapshot.lastWagers };
  if (snapshot.jackpotGame !== undefined) {
    state.jackpotGame = snapshot.jackpotGame;
    state.jackpotMode = Boolean(snapshot.jackpotGame);
  }
  if (machineSeatBadge && snapshot.machine) {
    machineSeatBadge.textContent = snapshot.machine.occupiedByMe
      ? `${snapshot.machine.label} · 已入座，沿用本机台彩金与赔率累计`
      : "未入座 · 到联机大厅选择机台";
  }
  gameReady = true;
  updateMeters();
}

function flushPendingGameSnapshot() {
  if (!pendingGameSnapshot || state.running) return;
  const snapshot = pendingGameSnapshot;
  pendingGameSnapshot = null;
  applyGameSnapshot(snapshot);
}

async function gameRequest(path, payload = {}) {
  let requestTimeout = 0;
  const response = await Promise.race([fetch(path, {
    method: "POST",
    headers: window.fruitIdempotencyHeaders({ "Content-Type": "application/json" }),
    credentials: "same-origin",
    body: JSON.stringify(payload),
  }), new Promise((_, reject) => {
    requestTimeout = window.setTimeout(() => reject(new Error("服务器响应超时，请稍后重试")), 15000);
  })]);
  window.clearTimeout(requestTimeout);
  const result = await response.json();
  if (response.status === 401) {
    throw new Error("登录已过期");
  }
  if (!response.ok) throw new Error(result.error || "操作失败");
  return result;
}

async function publishWinAnnouncement(result) {
  // 离线单机版：不发联机喜报、不刷新联机大厅
}

function showGameError(error) {
  statusText.textContent = error.message || "网络连接失败，请重试。";
  Sound.error();
}

window.addEventListener("fruit:game-state", (event) => {
  if (state.running) {
    pendingGameSnapshot = event.detail;
    return;
  }
  applyGameSnapshot(event.detail);
});
window.addEventListener("fruit:jackpot-pool", (event) => {
  renderLed(document.querySelector(".jackpot-big"), event.detail, 6, jackpotMaxScore);
});

async function addWager(id) {
  Sound.unlock();
  if (!gameReady || state.running || state.jackpotMode) return false;
  if (activeBetRequests.has(id)) return false;
  activeBetRequests.add(id);
  try {
    const result = await gameRequest("/api/game/bet", { id });
    applyGameSnapshot(result);
    const betIndex = bets.findIndex((bet) => bet.id === id);
    statusText.textContent = `${bets[betIndex].label} +1 注`;
    Sound.bet(betIndex);
    return true;
  } catch (error) {
    showGameError(error);
    return false;
  } finally {
    activeBetRequests.delete(id);
  }
}

function stopWagerHold(id) {
  const session = wagerHoldStates.get(id);
  if (!session) return;
  session.active = false;
  if (session.timer) {
    window.clearTimeout(session.timer);
  }
  wagerHoldStates.delete(id);
}

function startWagerHold(id) {
  stopWagerHold(id);
  const session = {
    active: true,
    delay: 240,
    timer: null,
  };
  wagerHoldStates.set(id, session);

  const step = async () => {
    if (!session.active) return;
    if (!(await addWager(id))) {
      stopWagerHold(id);
      return;
    }

    session.delay = Math.max(35, Math.floor(session.delay * 0.84));
    session.timer = window.setTimeout(step, session.delay);
  };

  session.timer = window.setTimeout(step, session.delay);
}

async function addCoin() {
  Sound.unlock();
  try {
    const result = await gameRequest("/api/daily");
    applyGameSnapshot(result);
    statusText.textContent = result.message;
    Sound.coin();
  } catch (error) {
    showGameError(error);
  }
}

async function depositCredit(all = false) {
  Sound.unlock();
  if (state.running || state.jackpotMode) return;
  try {
    const result = await gameRequest("/api/game/deposit", { mode: all ? "all" : "step" });
    applyGameSnapshot(result);
    statusText.textContent = result.message || "上分成功";
    Sound.coin();
  } catch (error) {
    showGameError(error);
  }
}

async function withdrawCredit(all = false) {
  Sound.unlock();
  if (state.running || state.jackpotMode) return;
  try {
    const result = await gameRequest("/api/game/withdraw", { mode: all ? "all" : "step" });
    applyGameSnapshot(result);
    statusText.textContent = result.message || "下分成功";
    Sound.collect();
  } catch (error) {
    showGameError(error);
  }
}

async function addAll(amount) {
  Sound.unlock();
  if (!gameReady || state.running || state.jackpotMode) return;
  try {
    applyGameSnapshot(await gameRequest("/api/game/bet-all", { amount }));
    statusText.textContent = `全部图标各加 ${amount} 注。`;
    Sound.allBet();
  } catch (error) {
    showGameError(error);
  }
}

function clearWagers() {
  state.wagers = emptyWagers();
}

async function clearBets() {
  Sound.unlock();
  if (!gameReady || state.running || state.jackpotMode) return;
  try {
    const result = await gameRequest("/api/game/clear-bets", {});
    applyGameSnapshot(result);
    statusText.textContent = result.message || "已清空所有下注，押注分已退回。";
    Sound.collect();
  } catch (error) {
    showGameError(error);
  }
}

async function collectBonus() {
  Sound.unlock();
  if (state.running || state.jackpotMode || state.bonus <= 0) return;
  try {
    const before = state.bonus;
    applyGameSnapshot(await gameRequest("/api/game/collect"));
    statusText.textContent = `已把 ${Math.min(10, before)} 分转入 CREDIT。`;
    Sound.collect();
  } catch (error) {
    showGameError(error);
  }
}

async function moveCreditToBonus() {
  Sound.unlock();
  if (state.running || state.jackpotMode) return;
  try {
    const amount = Math.min(10, state.credit);
    applyGameSnapshot(await gameRequest("/api/game/move-to-bonus"));
    statusText.textContent = `已从 CREDIT 转 ${amount} 分到 BOUNS-WIN。`;
    Sound.bet();
  } catch (error) {
    showGameError(error);
  }
}

async function collectAllBonus() {
  Sound.unlock();
  if (state.running || state.jackpotMode || state.bonus <= 0) return;
  try {
    const before = Math.floor(state.bonus);
    const result = await gameRequest("/api/game/collect-all");
    applyGameSnapshot(result);
    statusText.textContent = `已把 BOUNS-WIN 全部 ${before} 分转入 CREDIT。`;
    Sound.collect();
  } catch (error) {
    showGameError(error);
  }
}

async function guessSize(kind) {
  Sound.unlock();
  if (state.running || state.jackpotMode) return;
  if (state.bonus <= 0) {
    statusText.textContent = "BOUNS-WIN 有分数时才能猜大小。";
    Sound.error();
    return;
  }

  const guessLabel = kind === "small" ? "小" : "大";
  state.running = true;
  armAnimationWatchdog("猜大小动画", 35000);
  go.disabled = true;
  IdleAttract.stop();
  clearAttractDelay();
  clearResultHold(true);
  stopAmbientLights();
  stopFlagLightFlash();
  resetCenterBonusLights(true);
  resetBetLights(true);
  statusText.textContent = `猜${guessLabel}，中间 2/3/4/5 灯开始跑动...`;
  updateMeters();

  let result;
  try {
    result = await gameRequest("/api/game/guess", { kind });
  } catch (error) {
    clearAnimationWatchdog();
    state.running = false;
    go.disabled = false;
    showGameError(error);
    return;
  }

  const target = Number.isFinite(result.target)
    ? Math.max(0, Math.min(centerBonusNodes.length - 1, result.target))
    : Math.max(0, centerBonusNumbers.indexOf(result.roll));
  const rounds = Number.isFinite(result.rounds) ? result.rounds : 4;
  const distance = rounds * centerBonusNodes.length + ((target - state.centerBonusIndex + centerBonusNodes.length) % centerBonusNodes.length);
  let step = 0;

  function finishGuess() {
    clearAnimationWatchdog();
    state.centerBonusIndex = target;
    state.centerBonusActive = true;
    state.betLampActive = false;
    renderCenterBonusLights(true);
    applyGameSnapshot(result);
    state.running = false;
    go.disabled = false;
    activateAttractDelay();
    renderCenterBonusLights(true);
    renderBetLights(false);

    statusText.textContent = result.win
      ? `停到 ${result.roll}，猜${guessLabel}成功，BOUNS 翻倍！`
      : `停到 ${result.roll}，猜${guessLabel}失败，BOUNS 清零。`;
    result.win ? Sound.win() : Sound.lose();
    flushPendingGameSnapshot();
  }

  function tick() {
    state.centerBonusIndex = (state.centerBonusIndex + 1) % centerBonusNodes.length;
    stepBetLights();
    renderCenterBonusLights(true);
    renderBetLights(true);
    Sound.tick(step + 5);
    step += 1;

    if (step >= distance) {
      finishGuess();
      return;
    }

    const progress = step / distance;
    window.setTimeout(tick, 42 + Math.floor(progress * progress * progress * 260));
  }

  window.setTimeout(tick, 160);
}
function startRandomShot(triggerCell, result) {
  const shotWagers = { ...result.usedWagers };
  const shotCount = result.shotTargets.length;
  const lockedIndexes = new Set([state.current]);
  const hits = [];
  let totalWin = 0;
  let shot = 0;

  state.running = true;
  armAnimationWatchdog("打枪动画", 75000);
  go.disabled = true;
  state.bonus = 0;
  IdleAttract.stop();
  clearAttractDelay();
  clearResultHold(true);
  stopAmbientLights();
  lightShot(state.current, lockedIndexes);
  statusText.textContent = `${triggerCell.label} 触发打枪预告，准备打 ${shotCount} 枪！`;
  Sound.jackpot();
  updateMeters();

  function finish() {
    clearAnimationWatchdog();
    state.running = false;
    go.disabled = false;
    activateAttractDelay();
    clearWagers();
    state.bonus = result.bonus;
    startPersistentPrizeFlash(result.shotTargets);
    updateMeters();
    publishWinAnnouncement(result);
    flushPendingGameSnapshot();

    if (totalWin > 0) {
      statusText.textContent = `随机打枪结束：${hits.join(" / ")}，共赢 ${totalWin}。可猜大/小或收分。`;
      Sound.win();
    } else {
      statusText.textContent = `随机打枪结束：${hits.join(" / ")}，没有押中。`;
      Sound.lose();
    }
  }

  function playWarning(done) {
    const duration = 1000 + Math.floor(Math.random() * 2000);
    const startedAt = performance.now();
    let phase = 0;
    let flashStep = 0;

    function flash(now) {
      lightShotWarning(phase, lockedIndexes);
      Sound.tick(flashStep);
      flashStep += 1;
      phase = 1 - phase;

      if (now - startedAt < duration) {
        window.setTimeout(() => flash(performance.now()), 95);
        return;
      }

      lightShot(state.current, lockedIndexes);
      done();
    }

    flash(startedAt);
  }

  function fireOne() {
    const target = result.shotTargets[shot];
    const rounds = result.shotRounds[shot];
    const distance = rounds * cells.length + ((target - state.current + cells.length) % cells.length);
    let step = 0;

    function runAround() {
      state.current = (state.current + 1) % cells.length;
      lightShot(state.current, lockedIndexes);
      Sound.tick(step + shot * 4);
      step += 1;

      if (step < distance) {
        window.setTimeout(runAround, 10 + Math.floor((step / distance) * 10));
        return;
      }

      state.current = target;
      lockedIndexes.add(target);
      lightShot(target, lockedIndexes);

      const hitCell = cells[target];
      const win = result.shotWins[shot];
      totalWin += win;
      state.bonus = totalWin;
      hits.push(`${hitCell.label}${win > 0 ? ` +${win}` : ""}`);
      statusText.textContent = `第 ${shot + 1}/${shotCount} 枪：打到 ${hitCell.label}${win > 0 ? `，赢 ${win}` : "，未得分"}`;
      Sound.shot();
      updateMeters();

      shot += 1;
      window.setTimeout(shot < shotCount ? fireOne : finish, 420);
    }

    runAround();
  }

  window.setTimeout(() => playWarning(fireOne), 260);
}

function startRedFlagLights(triggerCell, result) {
  const targets = Array.isArray(result.redTargets) ? result.redTargets : [];
  const wins = Array.isArray(result.redWins) ? result.redWins : [];
  const lockedIndexes = new Set([state.current]);
  const hits = [];
  const flagName = result.flagLabel || triggerCell.label;
  let totalWin = 0;
  let step = 0;

  state.running = true;
  armAnimationWatchdog("彩旗连灯动画", 75000);
  go.disabled = true;
  state.bonus = 0;
  IdleAttract.stop();
  clearAttractDelay();
  clearResultHold(true);
  stopAmbientLights();
  stopFlagLightFlash(false);
  lightShot(state.current, lockedIndexes);
  statusText.textContent = `${flagName}触发连灯奖，马上开始亮 ${targets.length} 个灯！`;
  Sound.jackpot();
  updateMeters();

  function startPersistentFlash() {
    startPersistentPrizeFlash(targets);
  }

  function finish() {
    clearAnimationWatchdog();
    state.running = false;
    go.disabled = false;
    activateAttractDelay();
    clearWagers();
    state.bonus = result.bonus;
    startPersistentFlash();
    updateMeters();
    publishWinAnnouncement(result);
    flushPendingGameSnapshot();

    if (totalWin > 0) {
      statusText.textContent = `${flagName}连灯结算：${hits.join(" / ")}，共赢 ${totalWin}。没按开始前中奖灯会一直闪。`;
      Sound.win();
    } else {
      statusText.textContent = `${flagName}连灯结算：${hits.join(" / ")}，没有押中。没按开始前这些灯会一直闪。`;
      Sound.lose();
    }
  }

  function revealNext() {
    const target = targets[step];
    const win = wins[step] || 0;
    const hitCell = cells[target];

    if (!hitCell) {
      step += 1;
      if (step < targets.length) {
        window.setTimeout(revealNext, 180);
      } else {
        finish();
      }
      return;
    }

    lockedIndexes.add(target);
    state.current = target;
    lightShot(target, lockedIndexes);
    totalWin += win;
    state.bonus = totalWin;
    hits.push(`${hitCell.label}${win > 0 ? ` +${win}` : ""}`);
    statusText.textContent = `${flagName}连灯 ${step + 1}/${targets.length}：亮到 ${hitCell.label}${win > 0 ? `，赢 ${win}` : "，未得分"}`;
    Sound.shot();
    updateMeters();

    step += 1;
    window.setTimeout(step < targets.length ? revealNext : finish, 520);
  }

  lockedIndexes.add(state.current);
  lightShot(state.current, lockedIndexes);
  window.setTimeout(revealNext, 180);
}

function settle(cell, result) {
  if (result.type === "redFlag") {
    startRedFlagLights(cell, result);
    return;
  }

  if (result.type === "shot") {
    startRandomShot(cell, result);
    return;
  }

  clearWagers();
  activateAttractDelay();
  state.bonus = result.bonus;

  if (result.type === "cash") {
    state.lastJackpotDisplay = 1000;
    holdResultLight(state.current, true);
    statusText.textContent = `停到 ${cell.label}，中彩金 ${result.win}！`;
    Sound.jackpot();
    updateMeters();
    publishWinAnnouncement(result);
    flushPendingGameSnapshot();
    return;
  }

  if (result.type === "flag") {
    state.jackpotGame = result.jackpotGame;
    state.jackpotMode = true;
    state.jackpotIndex = 0;
    stopAmbientLights();
    resetCenterBonusLights(true);
    resetBetLights(true);
    state.running = false;
    go.disabled = false;
    statusText.textContent = `停到 ${cell.label}，进入 ${state.jackpotGame.label}。再按开始停中间灯。`;
    Sound.jackpot();
    updateMeters();
    publishWinAnnouncement(result);
    flushPendingGameSnapshot();
    return;
  }

  const wager = result.usedWagers[cell.bet] || 0;
  const win = result.win;

  if (win > 0) {
    holdResultLight(state.current, true);
    statusText.textContent = `停在 ${cell.label} ×${cell.multi}，押 ${wager}，赢 ${win}。可猜大/小或收分。`;
    Sound.win();
  } else {
    holdResultLight(state.current, false);
    statusText.textContent = `停在 ${cell.label} ×${cell.multi}，没有押中。`;
    Sound.lose();
  }

  updateMeters();
  publishWinAnnouncement(result);
  flushPendingGameSnapshot();
}

async function spinOuter() {
  Sound.unlock();
  if (!gameReady || state.running) return;
  stopFlagLightFlash();
  IdleAttract.stop();
  clearAttractDelay();
  clearResultHold(true);
  stopAmbientLights();
  state.running = true;
  armAnimationWatchdog("外圈转动", 50000);
  go.disabled = true;
  statusText.textContent = "服务器正在生成本局结果...";
  let result;
  try {
    result = await gameRequest("/api/game/spin");
  } catch (error) {
    clearAnimationWatchdog();
    state.running = false;
    go.disabled = false;
    showGameError(error);
    return;
  }

  state.credit = result.credit;
  state.bonus = 0;
  state.wagers = { ...result.usedWagers };
  state.lastWagers = { ...result.lastWagers };
  resetCenterBonusLights(true);
  resetBetLights(true);
  updateMeters();

  const target = result.target;
  const rounds = result.rounds;
  const distance = rounds * cells.length + ((target - state.current + cells.length) % cells.length);
  let step = 0;

  function tick() {
    state.current = (state.current + 1) % cells.length;
    stepCenterBonusLights();
    stepBetLights();
    renderCenterBonusLights(true);
    renderBetLights(true);
    const progress = step / distance;
    const trail = progress < 0.72 ? 3 : progress < 0.9 ? 2 : 1;
    lightCurrent(trail);
    try {
      Sound.spin(step);
    } catch {
      // Sound must never interrupt the reel animation.
    }
    step += 1;

    if (step >= distance) {
      clearAnimationWatchdog();
      state.running = false;
      go.disabled = false;
      state.centerBonusActive = false;
      state.betLampActive = false;
      lightCurrent(1);
      renderCenterBonusLights(false);
      renderBetLights(false);
      try { Sound.stop(); } catch {}
      settle(cells[state.current], result);
      return;
    }

    const curve = Math.abs(progress - 0.5) * 2;
    const delay = 14 + Math.floor(curve * curve * 130);
    window.setTimeout(tick, delay);
  }

  statusText.textContent = "外圈灯开始跑动...";
  window.setTimeout(tick, 90);
}

async function spinJackpot() {
  Sound.unlock();
  if (state.running) return;
  IdleAttract.stop();
  clearAttractDelay();
  clearResultHold(true);
  stopAmbientLights();
  resetCenterBonusLights(true);
  resetBetLights(true);
  const game = state.jackpotGame;
  if (!game || !Array.isArray(game.awards) || game.awards.length === 0) {
    statusText.textContent = "彩金数据已失效，请刷新后重试。";
    return;
  }
  const awards = game.awards;
  state.running = true;
  armAnimationWatchdog("彩金动画", 40000);
  go.disabled = true;
  statusText.textContent = `${game.label} 正在请求服务器结果...`;

  let result;
  try {
    result = await gameRequest("/api/game/jackpot");
  } catch (error) {
    clearAnimationWatchdog();
    state.running = false;
    go.disabled = false;
    showGameError(error);
    return;
  }
  statusText.textContent = `${game.label} 中间灯开始跑动...`;

  const target = result.target;
  const rounds = result.rounds;
  const distance = rounds * awards.length + ((target - state.jackpotIndex + awards.length) % awards.length);
  let step = 0;

  function tick() {
    state.jackpotIndex = (state.jackpotIndex + 1) % awards.length;
    stepCenterBonusLights();
    stepBetLights();
    Sound.tick(step + 3);
    updateMeters();
    step += 1;

    if (step >= distance) {
      clearAnimationWatchdog();
      const award = result.award;
      state.bonus = award;
      state.lastJackpotDisplay = award;
      state.jackpotMode = false;
      state.jackpotGame = null;
      state.centerBonusActive = false;
      state.betLampActive = false;
      state.running = false;
      go.disabled = false;
      activateAttractDelay();
      statusText.textContent = `${game.label} 停在 ${award}，可猜大/小或收分。`;
      Sound.jackpot();
      updateMeters();
      publishWinAnnouncement(result);
      flushPendingGameSnapshot();
      return;
    }

    const progress = step / distance;
    window.setTimeout(tick, 35 + Math.floor(progress * progress * 95));
  }

  tick();
}
function handleGo() {
  if (state.running) return;
  stopFlagLightFlash();
  if (state.jackpotMode) spinJackpot();
  else spinOuter();
}

function unlockSoundOnUserGesture() {
  Sound.unlock();
  IdleAttract.noteInteraction();
}

cells.forEach(renderLamp);
renderBets();
renderJackpotPath();
renderLed(document.querySelector(".jackpot-big"), 2000, 6, jackpotMaxScore);
lightCurrent();
updateMeters();
IdleAttract.sync();

insertCoin.addEventListener("click", addCoin);
depositCreditButton?.addEventListener("click", () => depositCredit(false));
depositAllCreditButton?.addEventListener("click", () => depositCredit(true));
withdrawCreditButton?.addEventListener("click", () => withdrawCredit(false));
withdrawAllCreditButton?.addEventListener("click", () => withdrawCredit(true));
document.querySelector("#allFive").addEventListener("click", () => addAll(5));
document.querySelector("#allTen").addEventListener("click", () => addAll(10));
document.querySelector("#clearBets").addEventListener("click", clearBets);
// ◀ ▶ 按钮：按住连续转账（连加连减）。首次立即执行，长按后每 260ms 一次，松手停止。
function bindHoldTransfer(selector, fn) {
  const el = document.querySelector(selector);
  if (!el) return;
  let timer = null, interval = null, busy = false;
  const run = () => {
    if (busy) return;
    busy = true;
    try { Promise.resolve(fn()).finally(() => { busy = false; }); }
    catch (e) { busy = false; }
  };
  const stop = () => {
    if (timer) { clearTimeout(timer); timer = null; }
    if (interval) { clearInterval(interval); interval = null; }
  };
  el.addEventListener("pointerdown", (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    stop();
    run();
    timer = setTimeout(() => { interval = setInterval(run, 260); }, 420);
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach((evt) => el.addEventListener(evt, stop));
  window.addEventListener("pointerup", stop);
}
// ◀ 收分(bonus→credit)；▶ 存分(credit→bonus)。按住可连续转账。
bindHoldTransfer("#collectBonus", collectBonus);
bindHoldTransfer("#moveToBonus", moveCreditToBonus);
// ◀◀ 一键全收：单击把 BONUS-WIN 全部转入 CREDIT
document.querySelector("#collectAllBonus")?.addEventListener("click", collectAllBonus);
document.querySelector("#guessSmall").addEventListener("click", () => guessSize("small"));
document.querySelector("#guessBig").addEventListener("click", () => guessSize("big"));
go.addEventListener("click", handleGo);
window.addEventListener("pointerdown", unlockSoundOnUserGesture, { passive: true });
window.addEventListener("keydown", unlockSoundOnUserGesture);
