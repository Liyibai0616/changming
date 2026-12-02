/* 长明自习室 · 状态与工具 */
const KEY = 'changming_seat_v1';
const RESET_HASH = '#reset';

const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[(Math.random() * arr.length) | 0];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const hhmm = d => pad(d.getHours()) + ':' + pad(d.getMinutes());

function fresh() {
  return {
    lv: 0,
    acts: 0,
    name: '',
    from: '',
    booked: false,
    seat: '',
    chat: 0,
    lvAt: Date.now(),
    actsAt: 0,
    start: Date.now(),
    ended: false,
    seenPack: false,
    tip: false,
    forced: false,
    dialogs: 0,
    clues: [],
    otherViews: 0,
    cctvSeen: 0,
    agentNudged: false,
    muted: false,
    notebook: 0,
    day2: false,
    day2Choice: ''
  };
}

let S = fresh();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return;
    const o = JSON.parse(raw);
    if (o && typeof o === 'object') S = Object.assign(fresh(), o);
  } catch (e) {}
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
}
function resetAll() {
  try { localStorage.removeItem(KEY); } catch (e) {}
  S = fresh(); save();
}

/* 名字清洗：防 XSS，限长 */
function cleanName(v) {
  return String(v || '')
    .replace(/[<>&"'`\\/]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 8);
}

const shownName = () => S.name || '自习者';

/* 城市（纯本地，不联网） */
const CITY_KEY = 'changming_city';
let CITY = '同城';
function loadCity() {
  try { CITY = sessionStorage.getItem(CITY_KEY) || '同城'; } catch (e) {}
}
function setCity(c) {
  CITY = c;
  try { sessionStorage.setItem(CITY_KEY, c); } catch (e) {}
}
const cityAddr = () => CITY === '同城' ? '老城区文昌路' : `${CITY}市老城区文昌路`;

/* 线索 */
const CLUES = {
  photo: { n: '照片', d: '相册里有几张不太对劲的照片。' },
  review: { n: '评价', d: '评论区有人一直在重复同一句话。' },
  seat: { n: '17 号座', d: '首页说它故障，可那盏灯一直亮着。' },
  cctv: { n: '监控', d: '监控画面里，B 区坐满了人。' },
  missing: { n: '寻人启事', d: '陈默，24 岁，最后一次出现在文昌路 44 号。' },
  chat: { n: '客服', d: '客服说：他还坐着。' },
  rule: { n: '入座须知', d: '「23:00 后请勿离开座位。」' },
  notebook: { n: '笔记本', d: '17 号桌板底下的本子，最后一页换了一只手在写。' }
};
function addClue(k) {
  if (!k || S.clues.includes(k)) return false;
  S.clues.push(k);
  save();
  /* 集齐的那一刻，轻轻提醒一句——奖励在结局的协议上，别在这里说破 */
  if (allClues()) setTimeout(() => toast('线索已集齐 · 结局时，请再看一遍协议'), 1900);
  return true;
}
const allClues = () => Object.keys(CLUES).every(k => S.clues.includes(k));
