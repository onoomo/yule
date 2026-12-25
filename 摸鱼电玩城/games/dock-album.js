/* 藏品图鉴算法（在线版同款）：解锁计数、Lv.1-8 升级费用、五主题共享稀有概率加成 */
import DATA from './dock-data.js';

const AKEY = 'moyu_dock_album_v1';
const THEMES = DATA.themes, FOILS = DATA.foils, ITEMS = DATA.items;
const COUNT = [50, 40, 30, 20, 10, 1]; // 每主题各品质藏品数，含 1 张闪卡
const GRADES = ['普通', '精良', '卓越', '稀有', '传说', '闪卡'];
const STAGES = [[3, '银边'], [5, '金边'], [8, '星辉']];
const UPGRADE_BASE = [0, 600, 1200, 2400, 3600, 5400, 7800, 12000]; // 按当前等级
const UPGRADE_MULT = [4, 5, 6, 8, 12, 16]; // 按品质
const MAX_LEVEL = 8;
const KEEP_MIN = 500;
const BASE_ODDS = [0.6889, 0.20, 0.10, 0.01, 0.001, 0.0001];

function load() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(AKEY)) || {}; } catch (e) {}
  const clean = (o) => {
    const out = {};
    if (o && typeof o === 'object') {
      for (const k in o) {
        const n = Number(o[k]);
        if (String(Number(k)) === String(k) && Number.isSafeInteger(n) && n >= 0) out[k] = n;
      }
    }
    return out;
  };
  return { collected: clean(s.collected), levels: clean(s.levels) };
}
let state = load();
function save() {
  try { localStorage.setItem(AKEY, JSON.stringify(state)); } catch (e) {}
}

// 全部 755 种藏品（art 100..849 为 5×150 件，850..854 为 5 张闪卡）
const ALL = [];
for (let th = 0; th < 5; th++) {
  for (let g = 0; g < 5; g++) {
    for (let i = 0; i < COUNT[g]; i++) {
      const art = 100 + th * 150 + [0, 50, 90, 120, 140][g] + i;
      ALL.push({ art, grade: g, theme: th, name: ITEMS[th][[0, 50, 90, 120, 140][g] + i] });
    }
  }
  ALL.push({ art: 850 + th, grade: 5, theme: th, name: FOILS[th] });
}
const BY_ART = {};
ALL.forEach(it => { BY_ART[it.art] = it; });

function itemOf(art) { return BY_ART[art] || null; }
function levelOf(art) {
  return state.collected[art] >= 1 ? Math.min(MAX_LEVEL, state.levels[art] || 1) : 0;
}
function collectedCount(art) { return state.collected[art] || 0; }
function totalUnlocked() { return Object.keys(state.collected).filter(k => state.collected[k] >= 1).length; }
function unlockedBy(theme, grade) {
  return ALL.filter(it => (theme < 0 || it.theme === theme) &&
    (grade < 0 || it.grade === grade) && state.collected[it.art] >= 1).length;
}
function groupSize(theme, grade) {
  return ALL.filter(it => (theme < 0 || it.theme === theme) &&
    (grade < 0 || it.grade === grade)).length;
}
// 结算时点亮图鉴：重复获得不叠加解锁数，但累计获得件数
function collect(items) {
  (items || []).forEach(it => {
    const art = Number(it && it.art);
    if (art > 0) state.collected[art] = (state.collected[art] || 0) + 1;
  });
  save();
}
// 图鉴加成点数：每解锁 1 款 +1，每升 1 级再 +1（Lv.8 记 8 点），五主题共享
function ratePoints() {
  let sum = 0;
  for (const art in state.collected) {
    if (state.collected[art] < 1) continue;
    const lv = state.levels[art];
    sum += Number.isInteger(lv) && lv >= 2 && lv <= MAX_LEVEL ? lv : 1;
  }
  return sum;
}
// 稀有及以上总概率：1.11% + 点数 × 0.00001 个百分点，从绿色扣，按 100:10:1 分给金/红/闪卡
function odds(points) {
  const p = typeof points === 'number' ? points : ratePoints();
  const extra = p * 1e-7;
  return [
    BASE_ODDS[0] - extra,
    BASE_ODDS[1],
    BASE_ODDS[2],
    BASE_ODDS[3] + extra * 100 / 111,
    BASE_ODDS[4] + extra * 10 / 111,
    BASE_ODDS[5] + extra * 1 / 111
  ];
}
function rateText(points) {
  const p = typeof points === 'number' ? points : ratePoints();
  return (1.11 + p * 0.00001).toFixed(5) + '%';
}
function bonusText(points) {
  const p = typeof points === 'number' ? points : ratePoints();
  return '+' + (p * 0.00001).toFixed(5) + '%';
}
function upgradeCost(grade, level) {
  if (!Number.isInteger(grade) || grade < 0 || grade >= UPGRADE_MULT.length) return 0;
  if (!Number.isInteger(level) || level < 1 || level >= MAX_LEVEL) return 0;
  return UPGRADE_BASE[level] * UPGRADE_MULT[grade] / 4;
}
// 升级：余额升级后需保留 500；返回 {ok, cost, level, reason}
function upgrade(art, getBalance, setBalance) {
  const it = BY_ART[art];
  if (!it || state.collected[art] < 1) return { ok: false, reason: 'locked' };
  const lv = levelOf(art), cost = upgradeCost(it.grade, lv);
  if (!cost) return { ok: false, reason: 'max', level: lv };
  const bal = getBalance();
  if (bal - KEEP_MIN < cost) return { ok: false, reason: 'funds', cost, level: lv };
  setBalance(bal - cost);
  state.levels[art] = lv + 1;
  save();
  return { ok: true, cost, level: lv + 1 };
}
function stageOf(level) {
  let label = '基础';
  for (const [lv, name] of STAGES) if (level >= lv) label = name;
  return label;
}
function stageSteps(level) {
  const cap = STAGES[STAGES.length - 1][0];
  const cur = Math.min(level, cap);
  let out = '<div class="gr-stages"><div>等级 ' + cur + ' / ' + cap + '<span>' +
    (cur >= cap ? '星辉已解锁' : 'Lv.' + STAGES.find(s => s[0] > cur)[0] + ' 解锁' + STAGES.find(s => s[0] > cur)[1]) +
    '</span></div><div role="progressbar" aria-label="卡牌等级" aria-valuemin="1" aria-valuemax="' + cap + '" aria-valuenow="' + cur + '">';
  for (let i = 1; i <= cap; i++) out += '<b' + (i === cur ? ' aria-current="step"' : i < cur ? ' class="lit"' : '') + '>' + i + '</b>';
  return out + '</div></div>';
}

export default {
  ALL, BY_ART, COUNT, GRADES, STAGES, MAX_LEVEL, KEEP_MIN,
  itemOf, levelOf, collectedCount, totalUnlocked, unlockedBy, groupSize,
  collect, ratePoints, odds, rateText, bonusText, upgradeCost, upgrade,
  stageOf, stageSteps
};
