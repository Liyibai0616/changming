/* 长明自习室 · 主程序：路由 / 视图 / 异化 */

/* ---------------- 运行态 ---------------- */
const R = {
  photoIdx: 0,
  photoClicks: 0,
  revOpen: false,
  cctvIdx: 0,
  chatLines: [],
  idleTimer: null,
  lastAct: Date.now(),
  timers: [],
  corruptOn: false
};

function act() {
  S.acts++;
  R.lastAct = Date.now();
  save();
}
function bump() { R.lastAct = Date.now(); }

/* 系统开了「减少动态效果」的人：闪屏变淡、不抖屏（样式里另有对应规则） */
const REDUCED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

/* 相册：异化（lv2）之后换成另一组照片 */
const galleryPics = () => (S.lv >= 2 ? PICS_BAD : DATA.store.pics);

/* ---------------- 提示 ---------------- */
let toastEl = null, toastT = null;
function toast(msg, ms) {
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.className = 'toast';
    toastEl.setAttribute('role', 'status');
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = msg;
  requestAnimationFrame(() => toastEl.classList.add('on'));
  clearTimeout(toastT);
  toastT = setTimeout(() => toastEl.classList.remove('on'), ms || 1900);
}

/* ---------------- 弹窗 ---------------- */
let modalReturnFocus = null;
function openModal(html, opts) {
  const m = $('#modalMask'), box = $('#modal');
  const sticky = !!(opts && opts.sticky);
  if (!m.classList.contains('open')) modalReturnFocus = document.activeElement;
  box.innerHTML = html;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.tabIndex = -1;
  m.classList.add('open');
  m.dataset.sticky = sticky ? '1' : '';
  m.onclick = sticky ? null : (e => { if (e.target === m) closeModal(); });
  /* 焦点落在弹窗本身（不落在输入框上，免得手机键盘无故弹出） */
  try { box.focus({ preventScroll: true }); } catch (e) {}
  return box;
}
function closeModal() {
  const m = $('#modalMask');
  const was = m.classList.contains('open');
  m.classList.remove('open');
  $('#modal').innerHTML = '';
  if (was && modalReturnFocus && document.contains(modalReturnFocus)) {
    try { modalReturnFocus.focus({ preventScroll: true }); } catch (e) {}
  }
  modalReturnFocus = null;
}
function modalCloseBtn() { return '<button class="x" data-x="1">×</button>'; }

document.addEventListener('click', e => {
  const x = e.target.closest('[data-x]');
  if (x) { closeModal(); return; }
  if (e.target.closest('#modal a[href^="#/"]')) { closeModal(); return; }   /* 弹窗里的站内链接：先收起弹窗再跳转 */
  const t = e.target.closest('[data-close]');
  if (t) { closeModal(); return; }
});
document.addEventListener('keydown', e => {
  const m = $('#modalMask');
  if (e.key === 'Escape' && m.classList.contains('open') && !m.dataset.sticky) { closeModal(); return; }
  /* 用 div 做的按钮，键盘也能按 */
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[role="button"]')) {
    e.preventDefault();
    e.target.click();
  }
});

/* ---------------- 顶栏 / 底栏 ---------------- */
function topbarHTML() {
  const bad = S.lv >= 3;
  return `
    <div class="brandmini"><b>${bad ? '长明' : '长明自习室'}</b><span>${bad ? '永不打烊 · 永不空座' : '24H STUDY ROOM'}</span></div>
    <div class="citybtn" data-city role="button" tabindex="0" aria-label="选择城市">${bad ? '你的身后' : CITY}</div>
    <div class="searchbox"><span>${bad ? '你已经坐下了' : '搜索自习室 / 座位号'}</span></div>
    <div class="tbico" data-mute role="button" tabindex="0" aria-label="${SFX.isMuted() ? '开启声音' : '关闭声音'}">${SFX.isMuted() ? '🔇' : '🔊'}</div>`;
}

/* 顶栏每秒都会被刷新一次。以前是整块 innerHTML 重写，顶栏按钮上的点击事件
   因此在页面打开 1 秒后就失效了。现在只在内容变化时才重写，点击改成事件委托。 */
let _tbHTML = '', _sbTime = '';
function updateChrome() {
  const html = topbarHTML();
  if (html !== _tbHTML) { $('#topbar').innerHTML = html; _tbHTML = html; }
  const r = location.hash || '#/';
  $$('#tabbar a').forEach(a => {
    const href = a.getAttribute('href');
    a.classList.toggle('on', href === '#/' ? (r === '#/' || r === '' || r === '#') : r.startsWith(href));
  });
  const tm = S.lv >= 3 ? '23:59' : hhmm(new Date());
  if (tm !== _sbTime) { $('#sbTime').textContent = tm; _sbTime = tm; }
  document.body.classList.toggle('bad', S.lv >= 3);
}

function openCityPicker() {
  if (S.lv >= 3) return toast('你已经在里面了');
  openModal(`${modalCloseBtn()}<h4>选择城市</h4>
    <div class="opts">${['同城', '北京', '上海', '广州', '成都', '杭州'].map(c =>
      `<button class="opt${c === CITY ? ' sel' : ''}" data-setcity="${c}">${c}</button>`).join('')}</div>`);
  $$('#modal [data-setcity]').forEach(b => b.onclick = () => {
    setCity(b.dataset.setcity); closeModal(); route();
  });
}

/* ---------------- 首页 ---------------- */
function viewHome() {
  const d = DATA.store;
  const bad = S.lv >= 3;
  const pics = DATA.store.pics;
  const cover = R.photoIdx ? pics[R.photoIdx] : pics[0];

  return `
    <div class="hero">
      <h1>${bad ? '长明自习室 · 已满座' : '长明自习室'}</h1>
      <p>${bad ? '48 个座位，48 个人。第 49 个是你。' : '24 小时无人值守，扫码选座，随时开始。'}</p>
      <div class="tagrow">
        ${d.tags.map(t => `<span class="tag">${t}</span>`).join('')}
      </div>
    </div>

    ${S.lv >= 1 ? `<div class="marquee"><span class="lb">实时</span><div class="track"><span id="marqText">用户 138****0417 刚刚入座 · B 区 17 号 · 至今未离座 · 用户 138****0417 刚刚入座 · B 区 17 号 · 至今未离座</span></div></div>` : ''}

    <div class="announce rumor">
      <i>📢</i><div>平台提醒：网传「长明自习室有自习者长期未离座」为不实信息，该店已通过 24 小时监控自查，一切正常。</div>
    </div>

    ${day2EntryHTML()}

    <div class="hotrow">
      <a class="hotcard" href="#/shop"><b>通宵自习</b><span>9.9 元起</span></a>
      <a class="hotcard" href="#/seats"><b>余位查询</b><span>${bad ? '0 座' : '1 座'}</span></a>
      <a class="hotcard odd" href="#/shop"><b>B 区 17 号</b><span>灯一直亮着</span></a>
      <a class="hotcard" href="#/cctv"><b>实时监控</b><span>3 路在线</span></a>
    </div>

    <div class="shop">
      <div class="cover">
        <img id="gImg" src="${IMG(cover)}" alt="自习室" role="button" tabindex="0" aria-label="自习室照片，点击切换" fetchpriority="high" decoding="async">
        <div class="badge">${bad ? '本店 24 小时营业' : '实拍 · ' + d.dist}</div>
        <div class="dots">${pics.map((p, i) => `<i class="${i === 0 ? 'on' : ''}"></i>`).join('')}</div>
      </div>
      <div class="body">
        <a href="#/shop"><h2>${d.name}</h2></a>
        <div class="meta"><span>⭐ ${d.score}</span><span>·</span><span>${d.seats} 座</span><span>·</span><span>${d.dist}</span><span>·</span><span>${bad ? '满座' : '余 1 座'}</span></div>
        <div class="price"><b>${bad ? '0' : d.price}<small>元</small></b><span class="unit">/ 通宵</span><s>¥${d.oldPrice}</s><span class="only">${bad ? '永久' : '限时'}</span></div>
        <div class="tagline"><span class="tag">${d.open}</span><span class="tag gray">静音区</span><span class="tag gray">监控全覆盖</span></div>
        <div class="btnline">
          <a class="btn" href="#/seats">立即选座</a>
          <a class="btn ghost" href="#/shop">查看详情</a>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-hd"><h3>附近的自习室</h3><span class="more">共 3 家</span></div>
      <div class="list" style="box-shadow:none;margin:0;border-radius:0">
        ${DATA.nearby.map(n => `
          <a href="#/shop">
            <span class="ico">📚</span>
            <span><b style="font-size:13.5px">${n.name}</b><br><span style="font-size:11.5px;color:var(--ink3)">${n.dist} · ⭐${n.score} · ¥${n.price}/通宵</span></span>
            <span class="rhs">${n.note}</span>
          </a>`).join('')}
      </div>
    </div>

    <div class="foot">
      <b>长 明 自 习 室</b>
      24 小时无人值守 · 自助扫码 · 全程监控<br>
      ${cityAddr()} 44 号 3 楼 · 暂无分店<br>
      <span style="opacity:.7">© 2025 长明自习室　|　<a href="#/rules">入座须知</a>　|　<a href="#/me">清除记录</a></span>
    </div>`;
}

/* ---------------- 店铺详情 ---------------- */
function viewShop() {
  const d = DATA.store;
  const bad = S.lv >= 2;
  const dead = S.lv >= 3;
  const pics = galleryPics();
  const cover = pics[R.photoIdx % pics.length];

  const rules = dead
    ? [['入座请刷卡，离座请刷卡。', ''], ['请勿关闭座位台灯。长明灯整夜不熄。', 'd'], ['23:00 后请勿离开座位。', 'd'], ['管理员每晚 23:00 巡查，只数灯，不数人。', ''], ['若听见身后有人翻书，请不要回头。', 'd'], ['本店不设退座。', 'd']]
    : d.rule;

  return `
    <div class="detail-cover">
      <img id="gImg" src="${IMG(cover)}" alt="" role="button" tabindex="0" aria-label="自习室照片，点击切换" decoding="async">
      <div class="back" data-back role="button" tabindex="0" aria-label="返回">‹</div>
      <div class="cnt">${R.photoIdx + 1} / ${pics.length}</div>
    </div>

    <div class="detail-body">
      <h1>${bad ? (dead ? '长明自习室 · 你的座位已经留好了' : '长明自习室 · 24H 通宵 · 原自习者急走 座位空出') : '长明自习室 · 24H 通宵自习 · 静音区单人座'}</h1>
      <div class="dprice">
        <b>${dead ? '永久' : bad ? '0.9' : '9.9'}<small>${dead ? '' : '元'}</small></b>
        <span style="font-size:12px;color:var(--ink3)">/ 通宵</span>
        <s>¥${bad ? '38' : d.oldPrice}</s>
        <span class="off">${dead ? '不再收费' : bad ? '直降 97%' : '新客首单'}</span>
      </div>
      <div class="dmeta">
        <div><b>营业时间</b><span>${bad ? '24 小时 · 永不打烊，也从不空座' : '24 小时　（无人值守）'}</span></div>
        <div><b>余　　位</b><span>${dead ? '0 座（除你之外，全部已占用）' : bad ? '1 座 · B 区 17 号' : '1 座 / 共 48 座'}</span></div>
        <div><b>门　　禁</b><span>${dead ? '门已经从里面锁上了' : '扫码获取临时门禁码'}</span></div>
        <div><b>管 理 员</b><span>${bad ? '沈玉兰（1971 — 2025）' : '沈阿姨 · 好评率 100% · 近 30 天巡查 13 次，0 人离座'}</span></div>
      </div>
      <div class="tagrow" style="margin-top:12px">${['24小时', '静音区', bad ? '满座' : '余位 1', '监控全覆盖'].map(t => `<span class="tag">${t}</span>`).join('')}</div>
    </div>

    <div class="sec">
      <h3>座位与设施<em>${bad ? 'B 区已满' : 'B 区 17 号可预约'}</em></h3>
      <div class="kv">
        ${d.facilities.map(f => `<div><span>·</span>${f}</div>`).join('')}
      </div>
      <div class="in">
        <p>${bad ? '<b>B 区 17 号</b>的台灯为本店最后一盏长明灯，无法关闭。入座后请勿尝试拔掉电源。' : '全店 48 座，一人一格，隔断到顶，绝对私密。<b>B 区 17 号</b>为靠窗单人隔间，独立台灯、独立插座。'}</p>
      </div>
    </div>

    <div class="sec">
      <h3>本店须知<em>入座前请阅读</em></h3>
      <div class="in" style="padding-top:4px">
        <ul class="rulelist">
          ${rules.map((r, i) => `<li class="${r[1] || ''}"><b>${i + 1}</b><span>${r[0]}</span></li>`).join('')}
        </ul>
      </div>
    </div>

    <div class="sec">
      <h3>环境照片<em>实拍 ${pics.length} 张 · 点击切换</em></h3>
      <div class="picstrip">
        ${pics.map((p, i) => `<img src="${THUMB(p)}" data-pic="${i}" alt="环境照片 ${i + 1}" role="button" tabindex="0" decoding="async">`).join('')}
      </div>
      <div class="in" style="padding-top:0;font-size:12px;color:var(--ink3)">
        ${bad ? '提示：照片里的自习者，请您自己数。' : '照片由店员于营业时间内拍摄。'}
      </div>
    </div>

    <div class="sec">
      <h3>位置与周边</h3>
      <div class="mapbox">
        <div class="dotme" style="left:44%;top:48%"></div>
        <div class="pin me" style="left:50%;top:40%">${dead ? '你在这里' : '长明自习室'}</div>
        <div class="pin" style="left:12%;top:72%">文昌路地铁站 600m</div>
        <div class="pin odd" style="left:58%;top:78%">${bad ? '市第三殡仪馆 400m' : '24h 便利店 120m'}</div>
      </div>
      <div class="in" style="font-size:12.5px">${cityAddr()} 44 号 3 楼（一楼卷帘门内上楼梯，3 楼右手边第一间）。</div>
    </div>

    <div class="sec">
      <h3>自习者评价<em>${bad ? '48 条' : '128 条'}</em></h3>
      <div class="in" style="padding-top:0">
        ${renderReviews(bad)}
        ${!R.revOpen ? `<button class="morerev" id="moreRev">展开全部 ${bad ? '48' : '128'} 条评价</button>` : ''}
      </div>
    </div>

    ${bad ? `
    <div class="sec">
      <h3>寻人启事<em>张贴于本店门口</em></h3>
      <div class="missing">
        <img src="${THUMB('missing')}" alt="寻人启事照片" loading="lazy" decoding="async">
        <div class="t">
          <b>${DATA.lost.name} · ${DATA.lost.age} 岁 · 失联 ${DATA.lost.date}</b>
          ${DATA.lost.text}
          <span class="q">最后一条消息：${DATA.lost.last}</span>
        </div>
      </div>
    </div>` : ''}

    <div class="dock">
      <a class="btn ghost" href="#/chat">联系客服</a>
      ${S.lv >= 3
        ? `<button class="btn" data-vr>进入 24 小时实景</button>`
        : `<button class="btn" data-book>${bad ? '预约 17 号座' : '立即预约'}</button>`}
    </div>`;
}

function renderReviews(bad) {
  const list = DATA.reviews.slice(0, R.revOpen ? DATA.reviews.length : 4);
  let html = list.map(r => `
    <div class="rev">
      <div class="top">
        <div class="av">${r.u.slice(0, 1)}</div>
        <span class="nm">${r.u}</span>
        <span class="stars">${'★'.repeat(r.s)}${'☆'.repeat(5 - r.s)}</span>
        <span class="date">${r.d}</span>
      </div>
      <p>${r.t}</p>
    </div>`).join('');
  if (bad) {
    html += `
    <div class="rev">
      <div class="top"><div class="av"><img src="${THUMB('missing')}" alt="" loading="lazy" decoding="async"></div><span class="nm">陈默</span><span class="stars">★★★★★</span><span class="date">2025-12-25</span></div>
      <p>我起来了。位子给你。灯别关。</p>
    </div>`;
    if (S.from) {
      html += `
      <div class="rev">
        <div class="top"><div class="av">${esc(S.from.slice(0, 1))}</div><span class="nm">${esc(S.from)}</span><span class="stars">★★★★★</span><span class="date">刚刚</span></div>
        <p>我坐下了，这里挺好的，灯很亮。你也来吧。</p>
      </div>`;
    }
  }
  return html;
}

/* ---------------- 选座 ---------------- */
function viewSeats() {
  const bad = S.lv >= 2;
  const dead = S.lv >= 3;
  let seats = '';
  for (let i = 1; i <= 48; i++) {
    let cls = 'free', sub = '空闲';
    const mine = String(S.seat) === String(i) && S.booked;
    if (i === 17) { cls = 'broken'; sub = '故障'; }
    else if (bad) { cls = 'used'; sub = '占用'; }
    if (mine && i !== 17) cls = 'mine';
    if (i === 17 && S.lv >= 1) cls = mine ? 'mine pulse' : 'broken pulse';
    if (mine) sub = '已预约';
    const area = i <= 16 ? 'A' : i <= 32 ? 'B' : 'C';
    seats += `<button class="seat ${cls}" data-seat="${i}"><span>${i}</span><small>${area} 区 · ${sub}</small></button>`;
  }
  return `
    <div class="hero" style="padding-top:6px">
      <h1 style="font-size:20px">选座</h1>
      <p>${dead ? '全部座位已被占用。只剩 17 号，它在等你。' : bad ? 'B 区 17 号仍可选。其余座位状态异常。' : '实时余位 · 点击座位查看。'}</p>
    </div>
    <div class="seatwrap">
      <div style="display:flex;justify-content:space-between;font-size:12.5px;color:var(--ink2)">
        <b>B 区 · 靠窗</b><span>${dead ? '48 / 48 已占用' : bad ? '47 / 48 已占用' : '47 / 48 空闲'}</span>
      </div>
      <div class="seatgrid">${seats}</div>
      <div class="legend">
        <span><i style="background:#eef2f0"></i>空闲</span>
        <span><i style="background:#f4f4f2"></i>已占用</span>
        <span><i style="background:#faf4f4"></i>故障</span>
        <span><i style="background:#2f6f5e"></i>我的座位</span>
      </div>
    </div>
    <div class="card">
      <div class="card-hd"><h3>17 号座</h3><span class="more">${bad ? '灯亮着' : '检修中'}</span></div>
      <div class="card-bd" style="font-size:13px;color:var(--ink2);line-height:1.75">
        ${bad
          ? '系统显示该座位<b class="creep">正在使用中</b>，但所有监控画面里都没有人。<br>台灯功率：<b>无法关闭</b>。'
          : '该座位台灯故障，已报修。预计 2026 年 1 月恢复。<br>如需入座，请联系管理员。'}
      </div>
      <a class="card-bd" href="#/notebook" style="display:block;border-top:1px solid var(--line);font-size:12.5px;color:var(--ink2);text-decoration:none">
        📓 桌板夹层里有本摊开的本子<span style="float:right;color:var(--ink3)">陈默的笔记本 ›</span>
      </a>
    </div>
    <div class="dock" style="position:static;margin-top:14px">
      <a class="btn ghost" href="#/shop">查看店铺</a>
      <button class="btn" data-book>${S.booked ? '我的预约' : '预约座位'}</button>
    </div>`;
}

/* ---------------- 监控 ---------------- */
function viewCctv() {
  const i = R.cctvIdx;
  const c = DATA.cctv[i];
  const dead = S.lv >= 3;
  return `
    <div class="hero" style="padding-top:6px">
      <h1 style="font-size:20px">实时监控</h1>
      <p>${dead ? '3 路在线 · 画面里的人数与系统记录不一致' : '3 路在线 · 仅管理员可回放'}</p>
    </div>
    <div class="cctvwrap">
      <div class="cctv">
        <img src="${IMG(c.img)}" alt="${c.name} 监控画面" decoding="async">
        <div class="scan"></div>
        <div class="live"><i></i>LIVE</div>
        <div class="stamp">${dead ? '2025-12-24 23:59:59' : c.stamp}</div>
        <div class="cap">CAM-0${i + 1} ${c.name}</div>
      </div>
      <div style="display:flex;gap:8px;margin-top:10px">
        ${DATA.cctv.map((x, k) => `<button class="btn ${k === i ? '' : 'ghost'}" style="padding:8px;font-size:12px" data-cam="${k}">${x.name}</button>`).join('')}
      </div>
    </div>
    <div class="card">
      <div class="card-hd"><h3>系统记录</h3><span class="more">每 15 秒刷新</span></div>
      <div class="card-bd" style="font-size:12.5px;color:var(--ink2);line-height:2">
        <div>在座人数：<b>${dead ? '48' : S.lv >= 2 ? '2' : '1'}</b></div>
        <div>系统余位：<b>${dead ? '0' : '1'}</b></div>
        <div>B 区 17 号：<b class="${dead ? 'blood-red' : ''}">${dead ? '有 1 人在座 · 记录为 0 人' : '空'}</b></div>
        <div>最近一次人员离开：<b>${dead ? '2025-12-24 23:59（未刷卡）' : '今天 22:41'}</b></div>
      </div>
    </div>
    <div class="dock" style="position:static;margin-top:6px">
      <a class="btn ghost" href="#/chat">报告异常</a>
      <a class="btn" href="#/seats">去选座</a>
    </div>`;
}

/* ---------------- 我的 ---------------- */
function viewMe() {
  const bad = S.lv >= 3;
  return `
    <div class="mine-hd">
      <div class="av">${bad ? '17' : (S.name ? esc(S.name[0]) : '学')}</div>
      <div class="info">
        <b>${bad ? '17 号' : esc(S.name || '未登录自习者')}</b>
        <span>${bad ? '入座时间：2025-12-24 23:59 · 尚未离座' : S.booked ? '已预约 · B 区 17 号' : '未预约 · 点击选座'}</span>
      </div>
    </div>
    <div class="list">
      <a href="#/seats"><span class="ico">▦</span>我的座位<span class="rhs">${S.seat ? 'B 区 ' + S.seat + ' 号' : '未选择'} ›</span></a>
      <a href="#/chat"><span class="ico">💬</span>联系客服<span class="rhs">${bad ? '1 条新消息' : '在线'} ›</span></a>
      <a href="#/rules"><span class="ico">📄</span>入座须知<span class="rhs">6 条 ›</span></a>
      <a href="#/cctv"><span class="ico">▣</span>实时监控<span class="rhs">3 路 ›</span></a>
      <a href="#/notebook"><span class="ico">📓</span>陈默的笔记本<span class="rhs">${S.clues.includes('notebook') ? '已读完' : (S.notebook ? S.notebook + ' / 10' : '未拆封')} ›</span></a>
      ${S.ended ? `<a href="#/day2"><span class="ico">🌅</span>第二天<span class="rhs">${S.day2 ? (S.day2Choice === 'on' ? '留下的那晚' : '离开的那天') : '06:41'} ›</span></a>` : ''}
      <button data-clues><span class="ico">🔍</span>线索<span class="rhs">${S.clues.length} / ${Object.keys(CLUES).length} ›</span></button>
      <button data-mute><span class="ico">${SFX.isMuted() ? '🔇' : '🔊'}</span>声音<span class="rhs">${SFX.isMuted() ? '已关闭' : '开启'} ›</span></button>
      <button data-clear><span class="ico">🗑</span>清除浏览记录<span class="rhs">›</span></button>
    </div>
    <div class="foot">
      当前版本 v1.0.4<br>
      座位一经预约，恕不退换
    </div>`;
}

/* ---------------- 须知 ---------------- */
function viewRules() {
  const dead = S.lv >= 3;
  const rules = dead
    ? [['入座请刷卡。离座，不必刷卡。', 'd'], ['请勿关闭座位台灯。长明灯整夜不熄。', 'd'], ['23:00 后请勿离开座位。', 'd'], ['管理员每晚 23:00 巡查。她只数灯。', ''], ['若听见身后有人翻书，请不要回头。', 'd'], ['本店不设退座。坐下，就是永久。', 'd']]
    : DATA.store.rule;
  return `
    <div class="hero" style="padding-top:6px"><h1 style="font-size:20px">入座须知</h1><p>${dead ? '（本页内容已由本店单方面修订）' : '请在预约前仔细阅读'}</p></div>
    <div class="sec" style="margin-top:6px">
      <h3>本店规定<em>${dead ? '修订于 2025-12-24' : '2025 年 11 月版'}</em></h3>
      <div class="in" style="padding-top:6px">
        <ul class="rulelist">
          ${rules.map((r, i) => `<li class="${r[1] || ''}"><b>${i + 1}</b><span>${r[0]}</span></li>`).join('')}
        </ul>
      </div>
    </div>
    <div class="sec">
      <h3>关于长明灯</h3>
      <div class="in">
        <p>本店每一张桌子都配有一盏长明灯。它不是为了照亮你，是为了让人知道<b>这里还坐着人</b>。</p>
        <p>灯亮着，位子就意味着有人。灯灭了，位子就空出来了。</p>
        <p style="color:#8a6a12">空出来的位子，总要有人坐。</p>
      </div>
    </div>
    <div class="dock" style="position:static"><a class="btn ghost" href="#/">返回首页</a><button class="btn" data-book>预约入座</button></div>`;
}

/* ---------------- 客服聊天 ---------------- */
function chatKey() { return 'changming_chat'; }

function viewChat() {
  const dead = S.lv >= 3;
  return `
    <div class="hero" style="padding-top:6px;display:flex;align-items:center;gap:8px">
      <div class="back" data-back role="button" tabindex="0" aria-label="返回" style="position:static;background:#f1f0ec;color:var(--ink);width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center">‹</div>
      <div><h1 style="font-size:17px;margin:0">长明自习室 · 客服</h1>
      <p style="font-size:11.5px">${dead ? '沈玉兰 · 正在输入…' : '沈阿姨 · 通常几分钟内回复'}</p></div>
    </div>
    <div class="chat">
      <div class="chat-hd"><span class="dot"></span>${dead ? '沈玉兰（1971 — 2025）' : '在线客服'}<span style="margin-left:auto;font-size:11px;color:var(--ink3);font-weight:400">${dead ? '最后在线：23:59' : '09:00 - 22:00'}</span></div>
      <div class="chat-bd" id="chatBd"></div>
      <div class="chat-ft">
        <input id="chatIn" placeholder="${dead ? '她已经知道你要说什么了' : '输入问题…'}" maxlength="60" autocomplete="off" enterkeyhint="send" aria-label="给客服留言">
        <button id="chatSend">发送</button>
      </div>
    </div>
    <div class="dock" style="position:static;margin-top:14px"><a class="btn ghost" href="#/shop">返回店铺</a><a class="btn" href="#/seats">去选座</a></div>`;
}

function chatPush(who, text) {
  R.chatLines.push({ who, t: text, time: S.lv >= 3 ? '23:59' : hhmm(new Date()) });
  renderChatBody();
}
function renderChatBody() {
  const bd = $('#chatBd');
  if (!bd) return;
  bd.innerHTML = R.chatLines.map(m =>
    `<div class="msg ${m.who}">${esc(m.t)}<span class="tm">${m.time}</span></div>`).join('');
  bd.scrollTop = bd.scrollHeight;
}

function bindChat() {
  if (!R.chatLines.length) {
    R.chatLines = DATA.chatSeed.map(x => Object.assign({}, x));
  }
  renderChatBody();
  const inp = $('#chatIn'), btn = $('#chatSend');
  const send = () => {
    const v = (inp.value || '').trim();
    if (!v) return;
    inp.value = '';
    chatPush('user', v);
    SFX.tap(); act();
    S.chat++;
    save();
    setTimeout(() => {
      /* 第 N 次发言 → 客服按剧本回第 N 句；剧本说完后随机补一句。
         （以前是拿“用户+客服交替”的整张台词表按下标取，奇数次发言会落在用户台词上，
           只能退回随机句，剧本被打乱，「他还坐着」也出现得比线索早。） */
      const n = S.chat;
      const line = n <= BOT_SCRIPT.length ? BOT_SCRIPT[n - 1] : pick([
        '你今天也来得很晚。',
        '17 号一直给你留着。',
        '灯别关，好吗。',
        '你身后那个位子，本来是空的。'
      ]);
      chatPush('bot', line);
      /* 「他还坐着。」是剧本第 5 句，听到之后才算拿到线索 */
      if (n >= 5) { addClue('chat'); SFX.whisper(); }
      if (S.chat >= 6 && S.lv >= 2) {
        chatPush('bot', '你已经在店里了。不用再问了。');
        SFX.heartbeat(2);
      }
      checkLv();
    }, 700 + Math.random() * 700);
  };
  btn.onclick = send;
  /* 中文输入法里按回车是“确认拼音候选”，不是发送 */
  inp.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) send(); };
}
const BOT_SCRIPT = DATA.chatLines.filter(x => x.who === 'bot').map(x => x.t);

/* ---------------- 预约流程 ---------------- */
const BOOK_Q = [
  { q: '你今晚一个人来吗？', a: ['一个人', '和朋友一起', '有人陪我，但他不上楼'] },
  { q: '如果半夜台灯自己灭了，你会去关它吗？', a: ['不会，我会打开', '会，太亮了睡不着', '我不敢动'] },
  { q: '你打算几点离开？', a: ['天亮就走', '看情况', '不走了'] },
  { q: '最后一个问题：此刻，你确定身后没有人吗？', a: ['确定', '……', '不回头'] }
];

function startBooking() {
  if (S.booked) return showBooked();
  SFX.tap(); act();
  let step = 0;
  const answers = [];
  const draw = () => {
    const q = BOOK_Q[step];
    openModal(`
      ${modalCloseBtn()}
      <h4>预约入座 · ${step + 1} / ${BOOK_Q.length}</h4>
      <div class="q">${q.q}</div>
      <div class="mbtns" style="flex-direction:column">
        ${q.a.map((a, i) => `<button class="mbtn${i === 0 ? ' primary' : ''}" data-ans="${i}">${a}</button>`).join('')}
      </div>
      <p style="font-size:11px;color:var(--ink3);margin:12px 0 0;text-align:center">回答仅用于安排座位，不会记录</p>
    `);
    $$('#modal [data-ans]').forEach(b => b.onclick = () => {
      answers.push(+b.dataset.ans);
      SFX.tap();
      step++;
      if (step < BOOK_Q.length) draw(); else finishBook(answers);
    });
  };
  draw();
}

function finishBook(answers) {
  S.booked = true;
  S.seat = '17';
  const nameIn = `<input class="name" id="bkName" placeholder="怎么称呼你？（用于门禁）" maxlength="8" autocomplete="off" aria-label="称呼" value="${esc(S.name)}">`;
  if (answers[3] !== 0 || answers[1] === 1) {
    openModal(`
      ${modalCloseBtn()}
      <h4>预约已提交</h4>
      <p>你的回答已收到。系统显示：<b>你身后的那个座位，也已经预订了。</b></p>
      <p style="font-size:12px;color:var(--ink3)">预约号 CM-0417 · B 区 17 号 · 今晚 23:00 生效</p>
      <div class="mbtns"><button class="mbtn primary" data-close>知道了</button></div>
    `);
    SFX.knock(1); addClue('rule'); save(); checkLv(); applyLv(); return;
  }
  openModal(`
    <h4>预约成功</h4>
    ${nameIn}
    <div class="sharelink" style="text-align:center;font-size:13px">
      门禁码 <b style="font-size:20px;letter-spacing:4px;color:var(--brand)">0417</b><br>
      <span style="font-size:11px">B 区 17 号 · 今晚 23:00 生效 · 有效期至离座</span>
    </div>
    <p>沈阿姨今晚 <b>23:00</b> 准时巡场。届时请<b>不要离开座位</b>，也<b>不要关灯</b>。</p>
    <div class="mbtns"><button class="mbtn primary" id="bkOk">我记住了</button></div>
  `, { sticky: true });
  $('#bkOk').onclick = () => {
    S.name = cleanName($('#bkName').value) || S.name;
    save(); closeModal(); SFX.ding();
    addClue('seat');
    toast('已预约 · 门禁码 0417');
    checkLv(); applyLv();
  };
}

function showBooked() {
  openModal(`
    ${modalCloseBtn()}
    <h4>我的预约</h4>
    <div class="sharelink" style="text-align:center;font-size:13px">
      门禁码 <b style="font-size:20px;letter-spacing:4px;color:var(--brand)">0417</b><br>
      <span style="font-size:11px">B 区 17 号 · ${S.name ? esc(S.name) : '自习者'} · 状态：入座中</span>
    </div>
    <p>${S.lv >= 3 ? '状态：<b class="blood-red">仍在座</b>　离座记录：<b class="blood-red">无</b>' : '如需退座请到前台办理。本店不设退座。'}</p>
    <div class="mbtns"><button class="mbtn" data-close>关闭</button></div>
  `);
}

/* ---------------- 线索面板 ---------------- */
function showClues() {
  const keys = Object.keys(CLUES);
  openModal(`
    ${modalCloseBtn()}
    <h4>线索 ${S.clues.length} / ${keys.length}</h4>
    <div style="display:flex;flex-direction:column;gap:9px;margin-top:6px">
      ${keys.map(k => {
        const got = S.clues.includes(k);
        const c = CLUES[k];
        return `<div style="display:flex;gap:9px;font-size:12.5px;line-height:1.55;${got ? '' : 'opacity:.38'}">
          <span style="flex:0 0 18px">${got ? '●' : '○'}</span>
          <span><b>${c.n}</b><br><span style="color:var(--ink2)">${got ? c.d : '尚未发现'}</span></span>
        </div>`;
      }).join('')}
    </div>
    <p style="font-size:11px;color:var(--ink3);margin-top:14px">${
      allClues() ? '线索已集齐。结局时，请再看一遍协议。'
      : S.lv < 2 ? '收集到 2 条线索后，店铺信息会发生变化。'
      : `还有 ${keys.length - S.clues.length} 条线索没有找到。`}</p>
    ${S.clues.includes('notebook') ? `<p style="font-size:11.5px;color:var(--ink2);margin-top:6px">笔记本第 10 页的字迹不是陈默的。<a href="#/notebook" data-nb style="color:var(--brand)">再去翻一遍 ›</a></p>` : ''}
  `);
}

/* ---------------- 路由 ---------------- */
let currentRoute = '';

const ROUTES = {
  '#/': { v: viewHome, tab: 'home' },
  '#/shop': { v: viewShop, tab: 'home' },
  '#/seats': { v: viewSeats, tab: 'seats' },
  '#/cctv': { v: viewCctv, tab: 'cctv' },
  '#/me': { v: viewMe, tab: 'me' },
  '#/rules': { v: viewRules, tab: 'me' },
  '#/chat': { v: viewChat, tab: 'me' },
  '#/notebook': { v: viewNotebook, tab: 'seats' },
  '#/day2': { v: viewDay2, tab: 'home' }
};

function route() {
  let h = location.hash || '#/';
  if (!ROUTES[h]) h = '#/';
  /* 第二天是结局之后才存在的东西，没走到结局就不该有这一页 */
  if (h === '#/day2' && !S.ended) { location.replace('#/'); return; }
  /* 异化后：首页已经不存在了，任何指向首页的导航都会被拉回店里 */
  if (S.lv >= 3 && S.lv < 5 && h === '#/') {
    if (!R.forcedNav) {
      R.forcedNav = true;
      setTimeout(() => { R.forcedNav = false; }, 500);
      location.replace('#/shop');
      return;
    }
  }
  currentRoute = h;
  /* 支线页面是安静的，捡漏卡不跟着进去 */
  if ((h === '#/day2' || h === '#/notebook') && floatEl) { floatEl.remove(); floatEl = null; }
  const r = ROUTES[h];
  $('#view').innerHTML = r.v();
  updateChrome();
  bindRoute(h);
  window.scrollTo(0, 0);
}

function bindRoute(h) {
  /* 顶栏的城市 / 静音按钮在 boot() 里用事件委托绑定；这里只管页面内容里的静音项 */
  $$('#view [data-mute]').forEach(el => el.onclick = toggleMute);

  const back = $('[data-back]');
  if (back) back.onclick = () => history.length > 1 ? history.back() : (location.hash = '#/');

  /* 首页/详情 图片点击机关 */
  const gi = $('#gImg');
  if (gi) gi.onclick = () => {
    const pics = galleryPics();
    R.photoIdx = (R.photoIdx + 1) % pics.length;
    R.photoClicks++;
    gi.src = IMG(pics[R.photoIdx]);
    preload(pics[(R.photoIdx + 1) % pics.length]);   /* 下一张提前解码，连点不卡 */
    act(); SFX.tap();
    if (R.photoClicks === 2) toast('……这张照片里，是不是多了一个人？');
    if (R.photoClicks >= 3) {
      if (addClue('photo')) { toast('获得线索：照片'); SFX.whisper(); }
      checkLv();
    }
    if (h === '#/shop') {
      const cnt = $('.detail-cover .cnt');
      if (cnt) cnt.textContent = `${R.photoIdx + 1} / ${pics.length}`;
      $$('.detail-cover .dots i').forEach((d, i) => d.classList.toggle('on', i === R.photoIdx));
    }
    if (R.photoClicks > 4 && S.lv < 2) { /* 轻推 */ }
  };

  $$('[data-pic]').forEach(im => im.onclick = () => {
    const pics = galleryPics();
    R.photoIdx = +im.dataset.pic;
    const g = $('#gImg');
    if (g) g.src = IMG(pics[R.photoIdx]);
    act(); SFX.tap();
    if (R.photoIdx >= 3) { if (addClue('photo')) toast('获得线索：照片'); checkLv(); }
  });

  /* 寻人启事：点一下，或者在屏幕里停留片刻（认真看过了）就算拿到线索。
     （这条线索此前没有任何地方会授予，所以“集齐 8 条”本来是不可能的） */
  if (R.io) { R.io.disconnect(); R.io = null; }
  const lost = $('.missing');
  if (lost) {
    const got = () => {
      if (addClue('missing')) { toast('获得线索：寻人启事'); SFX.whisper(); checkLv(); }
    };
    lost.onclick = got;
    if ('IntersectionObserver' in window) {
      let t = 0;
      R.io = new IntersectionObserver(es => es.forEach(e => {
        clearTimeout(t);
        if (e.isIntersecting && e.intersectionRatio >= 0.6) t = setTimeout(got, 1400);
      }), { threshold: [0, 0.6, 1] });
      R.io.observe(lost);
    }
  }

  /* 展开评价 */
  const mr = $('#moreRev');
  if (mr) mr.onclick = () => {
    R.revOpen = true; act(); SFX.tap();
    if (addClue('review')) toast('获得线索：评价');
    route();
    checkLv();
  };

  /* 选座 */
  $$('[data-seat]').forEach(b => b.onclick = () => {
    const n = b.dataset.seat;
    act(); SFX.tap();
    if (b.classList.contains('used')) {
      toast('该座位已被占用');
      SFX.deny();
      if (S.lv >= 2) setTimeout(() => toast('……可那个座位上没有人'), 1200);
      return;
    }
    if (n === '17') {
      openModal(`${modalCloseBtn()}
        <h4>B 区 17 号</h4>
        <p>系统状态：<b>故障（灯具无法关闭）</b><br>实际状态：<b class="creep">使用中</b></p>
        <p style="font-size:12px;color:var(--ink3)">如果你坐下，他会把位子让给你。你坐下之后，也要让给下一个人。</p>
        <a class="opt" href="#/notebook" data-nb style="display:block;margin-bottom:10px">📓 桌板底下压着一本摊开的本子 ›</a>
        <div class="mbtns"><button class="mbtn" data-close>再想想</button><button class="mbtn primary" data-booknow>就坐这里</button></div>`);
      const bb = $('#modal [data-booknow]');
      if (bb) bb.onclick = () => { closeModal(); startBooking(); };
      const nb = $('#modal [data-nb]');
      if (nb) nb.onclick = () => { closeModal(); };
      addClue('seat'); checkLv();
      return;
    }
    startBooking();
  });

  /* 监控切换 */
  $$('[data-cam]').forEach(b => b.onclick = () => {
    R.cctvIdx = +b.dataset.cam;
    S.cctvSeen = (S.cctvSeen || 0) + 1;
    act(); SFX.tap(); route();
    if (S.cctvSeen >= 2) { if (addClue('cctv')) toast('获得线索：监控'); }
    if (S.lv >= 2) setTimeout(() => SFX.whisper(), 600);
    checkLv();
  });

  /* 预约 / VR */
  $$('[data-book]').forEach(b => b.onclick = () => { if (S.lv >= 3) enterVR(); else startBooking(); });
  $$('[data-vr]').forEach(b => b.onclick = enterVR);

  $$('[data-clues]').forEach(b => b.onclick = showClues);
  $$('[data-nb]').forEach(b => b.addEventListener('click', closeModal));
  $$('[data-clear]').forEach(b => b.onclick = () => {
    if (confirm('确定清除本机浏览记录？（座位信息将一并丢失）')) {
      resetAll();
      location.hash = '#/';
      location.reload();
    }
  });

  if (h === '#/cctv') preload(DATA.cctv.map(c => c.img));
  if (h === '#/chat') bindChat();
  if (h === '#/notebook') bindNotebook();
  if (h === '#/day2') bindDay2();
  if (h === '#/cctv' && S.lv >= 2 && !S.clues.includes('cctv')) { /* 需点两次 */ }

  /* 停在详情页 → 直接进入 lv2 */
  if (h === '#/shop' && S.lv < 2) {
    setTimeout(() => {
      if (S.lv < 2) { setLv(2); }
    }, 1800);
  }
}

function toggleMute() {
  const m = !SFX.isMuted();
  SFX.mute(m);
  S.muted = m;
  save();
  toast(m ? '已静音' : '声音已开启');
  if (!m) SFX.tap();
  if (currentRoute === '#/me') route(); else updateChrome();
}

/* ---------------- 等级 ---------------- */
function setLv(n) {
  if (n <= S.lv) return;
  S.lv = n;
  S.lvAt = Date.now();
  S.actsAt = S.acts;
  save();
  applyLv();
}

function applyLv() {
  const lv = S.lv;
  document.body.classList.toggle('bad', lv >= 3);
  updateChrome();

  if (lv === 1) {
    SFX.ding();
    showFloatCard();
    startMarquee();
  }
  if (lv === 2) {
    preload(['hall_night', 'hall_sitting', 'corridor_b', 'booth']);
    SFX.lampOff();
    setTimeout(() => SFX.droneOn(), 300);
    addClue('rule');
    toast('店铺信息已更新：余 1 座');
  }
  if (lv === 3) {
    preload(VR_IMAGES);   /* 进入实景 / 跳吓要用的图，提前就位 */
    SFX.staticBurst(0.9);
    setTimeout(() => { SFX.whisper(); SFX.droneOn(); }, 900);
    if (floatEl) { floatEl.remove(); floatEl = null; }
    startCorruption();
    startLurk();
    startIdleWatch();
    setTimeout(() => { SFX.musicBox(); }, 2600);
    toast('欢迎入座');
  }
  /* 重渲染当前页 */
  if (ROUTES[currentRoute]) {
    $('#view').innerHTML = ROUTES[currentRoute].v();
    updateChrome();
    bindRoute(currentRoute);
  }
  updateChrome();
}

/* 续章「第二天」是整个故事已经讲完之后的页面。走完结局后游戏会回到 lv0 重新计时，
   以前人停在续章里，15 秒会弹出捡漏卡，80 秒左右整个页面就切成异化模式，把续章打断。
   现在待在续章里时，停留时间和点击都不计入下一轮；离开之后才继续。 */
const inEpilogue = () => currentRoute === '#/day2';

function checkLv() {
  if (inEpilogue()) return;
  const dwell = (Date.now() - S.start) / 1000;
  if (S.lv === 0) {
    if (S.acts >= 2 || dwell > 15) setLv(1);
  } else if (S.lv === 1) {
    /* 线索面板里写着“收集到 2 条线索后，店铺信息会发生变化”——以前这句话没有对应的逻辑，现在有了 */
    if (currentRoute === '#/shop' || location.hash === '#/shop' || S.clues.length >= 2) setLv(2);
    else if (dwell > 45) setLv(2);
  } else if (S.lv === 2) {
    if (S.booked || S.chat >= 4 || dwell > 80 || (S.acts - S.actsAt) >= 12) setLv(3);
  }
}

/* 全局定时检查 */
let _tickAt = Date.now();
setInterval(() => {
  const now = Date.now(), dt = now - _tickAt;
  _tickAt = now;
  if (inEpilogue()) S.start += dt;   /* 在续章里度过的时间，从“停留时间”里扣掉 */
  checkLv();
  updateChrome();
}, 1000);

/* ------------- lv1 浮动卡 & 跑马灯 ------------- */
let floatEl = null;
function showFloatCard() {
  if (floatEl || currentRoute === '#/day2' || currentRoute === '#/notebook') return;
  floatEl = document.createElement('div');
  floatEl.className = 'floatcard';
  floatEl.innerHTML = `
    <span class="em">🔥</span>
    <div><b>捡漏提醒</b><span>长明自习室 B 区 17 号刚空出 · 9.9 元通宵</span></div>
    <a class="go" href="#/shop">去看看</a>`;
  document.body.appendChild(floatEl);
  const close = () => { if (floatEl) { floatEl.remove(); floatEl = null; } };
  floatEl.querySelector('.go').addEventListener('click', close);
  setTimeout(close, 20000);
}
function startMarquee() {}

/* ------------- lv3 全局异化 ------------- */
const CORRUPT_ATTR = '.glitch';
let corruptTimer = null;

/* 以前是直接改 el.textContent：带 <em>/<span> 的元素被拍平成纯文字，
   恢复时也只恢复文字，页面结构就永久坏了；同一处连续被选中两次，
   还会把“被篡改后的文字”当成原文存下来。现在只替换元素自己的文字节点。 */
const corrupting = new WeakSet();
function corruptText() {
  if (S.lv < 3 || S.lv >= 5) return;
  const targets = $$('#view h1, #view h2, #view h3, #view p, #view .meta span, #view .rhs, .tabbar span, .brandmini b');
  if (!targets.length) return;
  const el = pick(targets);
  const tn = el && Array.from(el.childNodes).find(n => n.nodeType === 3 && n.nodeValue.trim());
  if (!tn || corrupting.has(tn)) return;
  const orig = tn.nodeValue;
  if (orig.length > 40) return;
  corrupting.add(tn);
  tn.nodeValue = pick(DATA.corrupt);
  setTimeout(() => { tn.nodeValue = orig; corrupting.delete(tn); }, 900 + Math.random() * 900);
}

function randomClick() {
  if (S.lv < 3) return;
  document.body.classList.add('shake');
  setTimeout(() => document.body.classList.remove('shake'), 420);
  SFX.knock(2);
}

function startCorruption() {
  if (corruptTimer) return;
  R.corruptOn = true;
  corruptTimer = setInterval(() => {
    if (S.lv < 3 || S.lv >= 5) return;
    if (typeof VR !== 'undefined' && VR.on) return;
    const r = Math.random();
    if (r < 0.16) corruptText();
    else if (r < 0.21) randomClick();
    else if (r < 0.25) { flashScreen(0.06); SFX.staticBurst(0.16); }
    else if (r < 0.28 && S.lv >= 3) {
      if ($('#modalMask').classList.contains('open')) return;
      const t = pick(DATA.popups);
      if (S.dialogs < 4) {
        S.dialogs++; save();
        openModal(`${modalCloseBtn()}<h4 style="color:#a3261c">系统提示</h4><p>${t}</p>
          <div class="mbtns"><button class="mbtn primary" data-close>我知道了</button></div>`);
      }
    }
    /* 偶尔，身后传来翻书声（入座须知第 5 条）。极少触发，且只在耳机/外放里听得到方位 */
    else if (r < 0.305 && !document.hidden) SFX.pageTurn();
  }, 1400);
  document.title = pick(DATA.titleBad);
  document.addEventListener('visibilitychange', () => {
    if (S.lv < 3) return;
    document.title = document.hidden ? pick(['(1) 您有一条新消息', '别走', '你还在吗', '我在你后面', '回来']) : pick(DATA.titleBad);
  });
  setInterval(() => { if (S.lv >= 3 && S.lv < 5 && Math.random() < 0.35) document.title = pick(DATA.titleBad); }, 4000);
}

/* ------------- 空闲鬼影 / 强制 VR ------------- */
let lurkTimer = null;
function startLurk() {
  if (lurkTimer) return;
  const el = $('#lurker');
  const li = el.querySelector('img');
  if (li && !li.getAttribute('src')) li.src = IMG('corridor_b');
  lurkTimer = setInterval(() => {
    if (S.lv < 3 || S.lv >= 5) return;
    if (Date.now() - R.lastAct > 7000 && Math.random() < 0.4) {
      el.classList.add('on');
      if (Math.random() < 0.3) SFX.whisper();
      setTimeout(() => el.classList.remove('on'), 2600);
    }
  }, 3000);
}

let idleWatch = null;
function startIdleWatch() {
  if (idleWatch) return;
  idleWatch = setInterval(() => {
    if (S.lv !== 3) return;
    if (S.forced) return;
    if (Date.now() - R.lastAct > 60000) {
      S.forced = true; save();
      forceVR();
    }
  }, 2000);
}

function forceVR() {
  let n = 5;
  openModal(`
    <h4 style="color:#a3261c">她决定直接带您进去看看</h4>
    <p>管理员认为您已经考虑得太久了。</p>
    <div style="text-align:center;font-size:34px;font-weight:800;color:var(--brand);margin:10px 0" id="cdNum">5</div>
    <p style="text-align:center;font-size:12px;color:var(--ink3)">即将进入 24 小时实景</p>
  `, { sticky: true });
  SFX.heartbeat(3);
  const t = setInterval(() => {
    n--;
    const el = $('#cdNum');
    if (el) el.textContent = n;
    SFX.tap();
    if (n <= 0) {
      clearInterval(t);
      closeModal();
      enterVR();
    }
  }, 1000);
}

/* ------------- 屏幕特效 ------------- */
let flashT = 0;
function flashScreen(v, color) {
  const fx = $('#fx');
  const f = fx.querySelector('.flash');
  if (REDUCED) v *= 0.35;
  clearTimeout(flashT);
  f.style.background = color || '#fff';
  fx.style.display = 'block';
  f.style.transition = 'none';
  f.style.opacity = v;
  requestAnimationFrame(() => {
    f.style.transition = 'opacity .5s';
    f.style.opacity = 0;
    flashT = setTimeout(() => { fx.style.display = 'none'; }, 560);
  });
}

/* 刷新页面后接着玩：异化阶段要把氛围系统重新跑起来；
   停在结局时刷新，回到结局页（以前会卡在“半异化”的首页里出不去） */
function resumeSession() {
  if (S.lv >= 5) { showEnding(); return; }
  if (S.lv >= 3) {
    preload(VR_IMAGES);
    startCorruption();
    startLurk();
    startIdleWatch();
  }
}

/* ------------- 启动 ------------- */
function boot() {
  load();
  loadCity();
  if (S.muted) SFX.mute(true);

  /* ?from= 传播参数 */
  const q = new URLSearchParams(location.search);
  const f = q.get('from');
  if (f) { S.from = cleanName(f); save(); }

  if (location.hash === RESET_HASH) {
    resetAll();
    history.replaceState(null, '', location.pathname + location.search);
  }

  /* 隔了很久再回来，别拿上次的停留时间算：否则一打开就被瞬间推到后面的阶段 */
  if (S.lv < 3) { S.start = Date.now(); save(); }

  /* 顶栏会被反复重绘，所以用事件委托 */
  $('#topbar').addEventListener('click', e => {
    if (e.target.closest('[data-mute]')) return toggleMute();
    if (e.target.closest('[data-city]')) return openCityPicker();
  });

  R.lastAct = Date.now();
  route();
  resumeSession();

  window.addEventListener('hashchange', () => {
    R.lastAct = Date.now();
    route();
    /* 异化后只有首页不存在了（route 里拉回店里）；
       其余标签页仍可打开，只是内容都已经不对劲了 */
  });

  ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(ev =>
    window.addEventListener(ev, bump, { passive: true }));

  /* 任意点击都算一次操作（节流），让 lv0→1 自然发生 */
  let lastActClick = 0;
  document.addEventListener('click', () => {
    const now = Date.now();
    if (now - lastActClick < 400) return;
    lastActClick = now;
    if (S.lv < 3 && !inEpilogue()) { act(); checkLv(); }
  }, true);

  setTimeout(checkLv, 1500);

  /* lv0 → 1 停留计时 */
  setInterval(() => { if (S.lv === 0 && !inEpilogue() && (Date.now() - S.start) > 15000) setLv(1); }, 3000);
}

window.addEventListener('DOMContentLoaded', boot);
