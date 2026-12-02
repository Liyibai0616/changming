/* 长明自习室 · 结局（lv5） */
const END = { shown: false };

/* 集齐全部线索的人，协议上会多出第五条，以及一行陈默的手写批注。
   他认真到会把每一页都读完——所以他最清楚“读得越仔细，越没法说自己不知道”。 */
const CLAUSE5 = '五、乙方已查阅本店全部公示材料及客服记录，视为知情，并自愿入座。';
const HAND5 = '我当时也全看完了。对不起。';

/* 逐字“写”出手写体，并配笔尖划纸声（不用 typeWriter：它靠固定 id，而且用的是敲键声） */
function handWrite(el, text, speed, done) {
  if (!el) return done && done();
  let i = 0;
  el.textContent = '';
  SFX.scratch();
  const t = setInterval(() => {
    el.textContent = text.slice(0, ++i);
    if (i % 4 === 0) SFX.scratch();
    if (i >= text.length) { clearInterval(t); done && done(); }
  }, speed);
}

function showEnding() {
  if (END.shown) return;
  END.shown = true;
  const nm = shownName();
  const d = new Date();
  const y = d.getFullYear(), m = d.getMonth() + 1, day = d.getDate();
  const full = allClues();

  const el = document.createElement('div');
  el.className = 'end';
  el.id = 'endLayer';
  el.innerHTML = `
  <div class="end-in">
    <div class="brand">
      <h2>长 明</h2>
      <p>永不打烊 · 永不空座</p>
    </div>

    <div class="contract">
      <h3>座 位 使 用 协 议</h3>
      <div class="row"><b>甲　　方</b><span>沈玉兰（长明自习室 · 管理员）</span></div>
      <div class="row"><b>乙　　方</b><span class="big">${esc(nm)}</span></div>
      <div class="row"><b>座　　位</b><span>B 区 17 号（靠窗 · 单人隔间）</span></div>
      <div class="row"><b>期　　限</b><span class="big">自 ${y}年${m}月${day}日 起　至　无 期</span></div>
      <div class="row"><b>费　　用</b><span>9.9 元／夜　不再收取</span></div>
      <div class="row"><b>门 禁 码</b><span>0417</span></div>
      <div class="clause">
        <b>特别约定：</b><br>
        一、不得搬离；<br>
        二、不得关闭座位台灯；<br>
        三、须在每晚 23:00 前入座，<b>不得离座</b>；<br>
        四、须陪伴上一位自习者，<b>直到下一位自习者到来</b>。
        ${full ? `<span class="c5" id="endC5"><br>${CLAUSE5}</span>` : ''}
      </div>
      ${full ? `<div class="hand" id="endHand"><span id="endHandTxt"></span><i>—— 陈默</i></div>` : ''}
      <div class="seal"><b>长明</b>自习室<br>专用章<br>0417</div>
    </div>

    <div class="portraits">
      <div class="portrait">
        <div class="ph"><span class="q">?</span></div>
        <div class="nm">管理员 · 沈玉兰</div>
        <div class="yr">1971 — 2025</div>
      </div>
      <div class="portrait">
        <div class="ph"><img src="${THUMB('missing')}" alt="" decoding="async"></div>
        <div class="nm">上一位自习者 · 陈默</div>
        <div class="yr">2001 — 2025</div>
      </div>
      <div class="portrait">
        <div class="ph"><span class="q">?</span></div>
        <div class="nm">下一位自习者 · ${esc(nm)}</div>
        <div class="yr">？ — 照片待上传</div>
      </div>
    </div>

    <div class="welcome" id="endWelcome"></div>

    <div class="actions" id="endActs">
      <button data-share>🔗<span>给他留个座位<span class="sub">把链接发给下一个人，他坐下，你才能起来</span></span></button>
      <button data-contract>🪪<span>保存我的座位协议<span class="sub">留一份副本。你以后会需要它</span></span></button>
      <button data-tip>🕯️<span>请管理员喝杯热茶<span class="sub">微信 / 支付宝 ¥5</span></span></button>
      <button data-other>📁<span>同系列自习室<span class="sub">青槐新村 · 已停业</span></span></button>
    </div>

    <div class="others" id="endOthers">
      <div class="h">同 系 列</div>
      <div class="orec here">
        <b>长明自习室 · 老城三号店</b>
        <p>你现在的位置。<br>灯光：常亮　余位：0　管理员：在</p>
      </div>
      <div class="orec">
        <b>青槐新村 · 404</b>
        <p>同一位作者的另一处房子。她说那里也一直留着灯。<br><a href="https://qinghuai-community.pages.dev" target="_blank" rel="noopener noreferrer">前往 →</a></p>
      </div>
      <div class="orec">
        <b>安家租房 · 幸福里 404</b>
        <p>月租 444，房东急租，家具全送。<br><a href="https://anjia-zufang.pages.dev" target="_blank" rel="noopener noreferrer">前往 →</a></p>
      </div>
    </div>

    <div class="footleave" id="endLeave"></div>
  </div>`;

  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('on'));
  SFX.droneOn();

  typeWriter($('#endWelcome'), `欢迎入座，${nm}。`, 130, () => {
    $('#endActs').classList.add('on');
    $('#endOthers').classList.add('on');
    startLeaveSequence();
  });

  if (full) {
    setTimeout(() => {
      const c5 = $('#endC5');
      if (c5) c5.classList.add('on');
      SFX.heartbeat(1);
    }, 3200);
    setTimeout(() => {
      const h = $('#endHand');
      if (!h) return;
      h.classList.add('on');
      handWrite($('#endHandTxt'), HAND5, 170);
    }, 4800);
  }

  el.querySelector('[data-share]').onclick = shareModal;
  el.querySelector('[data-contract]').onclick = contractModal;
  el.querySelector('[data-tip]').onclick = tipModal;

  document.title = '长明 · 你的座位永不熄灯';
}

function typeWriter(el, text, speed, done) {
  if (!el) return done && done();
  let i = 0;
  el.innerHTML = '<span id="tw"></span><span class="caret"></span>';
  const tw = $('#tw');
  const t = setInterval(() => {
    tw.textContent = text.slice(0, ++i);
    if (i % 3 === 0) SFX.tap();
    if (i >= text.length) {
      clearInterval(t);
      setTimeout(() => {
        const c = el.querySelector('.caret');
        if (c) c.remove();
        done && done();
      }, 600);
    }
  }, speed);
}

/* 三次挣扎才能离开 */
function startLeaveSequence() {
  const box = $('#endLeave');
  let n = 0;
  const lines = [
    '（门锁住了。）',
    '（再试一次？）'
  ];
  const draw = () => {
    if (!box) return;
    box.innerHTML = n < lines.length
      ? `<span style="cursor:pointer;border-bottom:1px dotted #4f463a;padding-bottom:2px">${lines[n]}</span>`
      : '';
    if (n < lines.length) {
      box.firstElementChild.onclick = () => {
        SFX.lock();
        n++;
        draw();
        if (n >= lines.length) {
          setTimeout(() => {
            $('#endLayer').style.transition = 'opacity 2.2s';
            $('#endLayer').style.opacity = '0';
            setTimeout(finishEnding, 2400);
          }, 900);
        }
      };
    }
  };
  draw();
}

function finishEnding() {
  const el = $('#endLayer');
  if (el) el.remove();
  SFX.droneOff();
  END.shown = false;

  S.ended = true;
  S.lv = 0;
  S.lvAt = Date.now();
  S.start = Date.now();
  S.actsAt = 0;
  S.acts = 0;
  S.clues = [];
  S.chat = 0;
  S.forced = false;
  S.dialogs = 0;
  S.booked = false;
  S.seat = '';
  /* 又走完一次结局 → 第二天重新开始 */
  S.day2 = false;
  S.day2Choice = '';
  if (typeof D2 !== 'undefined') D2.stage = 0;
  save();

  document.title = DATA.titleNormal;
  document.body.classList.remove('bad');
  /* 实景阶段进的全屏，体验结束就还给玩家 */
  try {
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    else if (document.webkitFullscreenElement && document.webkitExitFullscreen) document.webkitExitFullscreen();
  } catch (e) {}
  const atHome = (location.hash || '#/') === '#/';
  location.hash = '#/';
  if (atHome) route();   /* 地址变了会由 hashchange 触发渲染，没变才需要手动渲染 */
  setTimeout(() => toast('欢迎回来！为您推荐：长明自习室 9.9 元通宵'), 900);
}

/* ---------- 分享 ---------- */
const SHARE_LINES = [
  '这家自习室真的绝了，9块9通宵，你陪我去看看？',
  '帮我看看这个座位是不是我上次坐的那个',
  '你晚上有空吗，帮我占个位子，我先走了',
  '我在 17 号给你留了盏灯，你过来坐',
  '这家店挺好的，就是人有点多，你来了就知道了'
];

/* 对外分享的链接指向 s/ —— 一个中性入口页：
   它的链接预览是一家普通自习室（不剧透），打开后立刻跳转到游戏本体，?from= 等参数原样带过去。
   （主页的预览文案是给“展示作品”用的，会剧透，所以不能拿来当传播链接。） */
function shareBase() {
  const dir = location.href.split(/[?#]/)[0].replace(/[^/]*$/, '');
  return dir + (/^https?:$/.test(location.protocol) ? 's/' : 's/index.html');
}

function shareModal() {
  const base = shareBase();
  const opts = SHARE_LINES.map((s, i) =>
    `<button class="opt" data-line="${i}">${s}</button>`).join('');
  openModal(`
    ${modalCloseBtn()}
    <h4>🔗 给他留个座位</h4>
    <p style="font-size:12px">把链接发出去。他坐下，你才能起来。<br>他打开时，看到的是一家完全正常的自习室。<br>连链接预览，也只是一家普通的自习室。</p>
    <input class="name" id="shareName" placeholder="留给对方看到的称呼（留空则不带名字）" maxlength="8" value="" autocomplete="off" aria-label="称呼">
    <div class="opts" id="shareOpts">${opts}
      <button class="opt" data-line="-1">（不带话，只复制链接）</button>
    </div>
    <div class="sharelink" id="sharePrev">${base}</div>
    <div class="mbtns"><button class="mbtn primary" id="shareCopy">复制链接</button></div>
  `);
  const inp = $('#shareName'), prev = $('#sharePrev');
  let chosen = -1;
  const build = () => {
    const n = cleanName(inp.value);
    const u = new URL(base);
    if (n) u.searchParams.set('from', n);
    return u.toString();
  };
  const refresh = () => { prev.textContent = build(); };
  inp.oninput = refresh;

  $$('#shareOpts .opt').forEach(b => b.onclick = () => {
    $$('#shareOpts .opt').forEach(x => x.classList.remove('sel'));
    b.classList.add('sel');
    chosen = +b.dataset.line;
  });

  $('#shareCopy').onclick = () => {
    const n = cleanName(inp.value);
    let url = build();
    const text = chosen >= 0 ? SHARE_LINES[chosen] + ' ' + url : url;
    copy(text, () => {
      closeModal();
      toast('链接已复制 · 发给他吧');
      SFX.tap();
    });
  };
}

function copy(text, cb) {
  const done = () => cb && cb();
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(() => fallback());
  } else fallback();
  function fallback() {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    ta.remove();
    done();
  }
}

/* ---------- 座位使用协议：生成一张可保存 / 可转发的图 ----------
   结局页上的协议写着玩家自己的名字和日期；做成图片，既是“纪念”，也是最适合发到朋友圈 / 小红书的东西。
   全部在本机用 canvas 画，不上传任何数据。 */
function buildContractCanvas() {
  const full = allClues();
  const W = 1080, H = full ? 1930 : 1760;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  const SERIF = '"Songti SC","STSong","Noto Serif CJK SC","Source Han Serif SC","SimSun",serif';
  const nm = shownName();
  const d = new Date();

  /* 逐字排布（带字距，居中）。不用 ctx.letterSpacing：旧版 Safari / Firefox 不支持 */
  const spaced = (text, cx, y, size, color, gap) => {
    c.font = `${size}px ${SERIF}`;
    c.fillStyle = color;
    c.textAlign = 'left';
    const chars = Array.from(text);
    const ws = chars.map(ch => c.measureText(ch).width);
    const total = ws.reduce((a, b) => a + b, 0) + gap * (chars.length - 1);
    let x = cx - total / 2;
    chars.forEach((ch, i) => { c.fillText(ch, x, y); x += ws[i] + gap; });
  };
  /* 文字过长时自动缩小字号，保证不出框 */
  const fit = (text, maxW, size, minSize) => {
    c.font = `${size}px ${SERIF}`;
    while (c.measureText(text).width > maxW && size > minSize) { size -= 2; c.font = `${size}px ${SERIF}`; }
    return size;
  };
  /* 中文按字折行 */
  const wrap = (text, x, y, maxW, lh, size, color) => {
    c.font = `${size}px ${SERIF}`;
    c.fillStyle = color;
    c.textAlign = 'left';
    let line = '';
    Array.from(text).forEach(ch => {
      if (c.measureText(line + ch).width > maxW) { c.fillText(line, x, y); y += lh; line = ch; }
      else line += ch;
    });
    if (line) { c.fillText(line, x, y); y += lh; }
    return y;
  };

  /* 底色 + 一点昏黄的光晕 + 双层边框 */
  c.fillStyle = '#0b0907';
  c.fillRect(0, 0, W, H);
  const glow = c.createRadialGradient(W / 2, H * 0.36, 80, W / 2, H * 0.42, H * 0.75);
  glow.addColorStop(0, 'rgba(140,108,58,.17)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = glow;
  c.fillRect(0, 0, W, H);
  c.strokeStyle = '#3a332a'; c.lineWidth = 2; c.strokeRect(54, 54, W - 108, H - 108);
  c.strokeStyle = '#241f19'; c.strokeRect(72, 72, W - 144, H - 144);

  /* 抬头 */
  spaced('长　明', W / 2, 196, 78, '#d9cdb6', 30);
  spaced('永不打烊 · 永不空座', W / 2, 252, 26, '#7d6f5c', 10);
  spaced('座 位 使 用 协 议', W / 2, 372, 44, '#bdad92', 18);

  /* 条款表 */
  const rows = [
    ['甲　　方', '沈玉兰（长明自习室 · 管理员）', false],
    ['乙　　方', nm, true],
    ['座　　位', 'B 区 17 号（靠窗 · 单人隔间）', false],
    ['期　　限', `自 ${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日 起 至 无期`, true],
    ['费　　用', '9.9 元／夜　不再收取', false],
    ['门 禁 码', '0417', false]
  ];
  let y = 480;
  rows.forEach(([k, v, big]) => {
    c.textAlign = 'left';
    c.font = `32px ${SERIF}`; c.fillStyle = '#6f6455'; c.fillText(k, 150, y);
    const fs = fit(v, W - 150 - 360, big ? 42 : 34, 24);
    c.font = `${fs}px ${SERIF}`; c.fillStyle = big ? '#cdbfa6' : '#a2957f'; c.fillText(v, 360, y);
    c.strokeStyle = '#3a332a'; c.lineWidth = 2; c.setLineDash([3, 7]);
    c.beginPath(); c.moveTo(350, y + 18); c.lineTo(W - 150, y + 18); c.stroke();
    c.setLineDash([]);
    y += 84;
  });

  /* 特别约定 */
  y += 30;
  c.strokeStyle = '#2a251e'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(150, y - 36); c.lineTo(W - 150, y - 36); c.stroke();
  c.font = `34px ${SERIF}`; c.fillStyle = '#bfae91'; c.textAlign = 'left';
  c.fillText('特别约定：', 150, y + 14);
  y += 70;
  ['一、不得搬离；', '二、不得关闭座位台灯；', '三、须在每晚 23:00 前入座，不得离座；', '四、须陪伴上一位自习者，直到下一位自习者到来。']
    .forEach(t => { y = wrap(t, 150, y, W - 300, 56, 33, '#a2957f'); });

  /* 集齐全部线索：第五条 + 页边手写批注（笔压重、略歪、偏红褐） */
  if (full) {
    y += 6;
    y = wrap(CLAUSE5, 150, y, W - 300, 56, 33, '#bfae91');
    c.save();
    c.translate(190, y + 26);
    c.rotate(-1.6 * Math.PI / 180);
    c.font = `bold 40px "KaiTi","Kaiti SC","STKaiti","楷体",${SERIF}`;
    c.fillStyle = '#b0805a';
    c.textAlign = 'left';
    c.fillText(HAND5, 0, 0);
    c.font = `28px "KaiTi","Kaiti SC","STKaiti","楷体",${SERIF}`;
    c.fillStyle = '#8c6644';
    c.fillText('—— 陈默', 330, 52);
    c.restore();
    y += 88;
  }

  /* 公章 */
  c.save();
  c.translate(W - 280, y + 84);
  c.rotate(-8 * Math.PI / 180);
  c.globalAlpha = 0.8;
  c.strokeStyle = '#7a2b22'; c.fillStyle = '#8a3a2e'; c.lineWidth = 5;
  c.beginPath(); c.arc(0, 0, 104, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.arc(0, 0, 94, 0, Math.PI * 2); c.lineWidth = 2; c.stroke();
  c.textAlign = 'center';
  c.font = `bold 44px ${SERIF}`; c.fillText('长明', 0, -14);
  c.font = `24px ${SERIF}`; c.fillText('自习室', 0, 20); c.fillText('专用章', 0, 50);
  c.restore();

  /* 落款 */
  c.textAlign = 'left';
  c.font = `30px ${SERIF}`; c.fillStyle = '#6f6455'; c.fillText('乙方签字', 150, y + 76);
  c.font = `${fit(nm, 300, 44, 28)}px ${SERIF}`; c.fillStyle = '#cdbfa6'; c.fillText(nm, 150, y + 132);
  c.strokeStyle = '#3a332a'; c.lineWidth = 2; c.beginPath(); c.moveTo(150, y + 148); c.lineTo(470, y + 148); c.stroke();
  c.font = `24px ${SERIF}`; c.fillStyle = '#5a4f40';
  c.fillText(`编号 CM-0417　·　签署于 ${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${hhmm(d)}`, 150, H - 150);
  if (/^https?:$/.test(location.protocol)) {
    c.fillStyle = '#4f463a';
    c.fillText(`来坐坐：${location.host}${location.pathname.replace(/index\.html$/, '')}`, 150, H - 108);
  }
  return cv;
}

function contractModal() {
  let cv;
  try { cv = buildContractCanvas(); } catch (e) { toast('生成失败了，请稍后再试'); return; }
  SFX.card();
  cv.toBlob(blob => {
    if (!blob) { toast('生成失败了，请稍后再试'); return; }
    const url = URL.createObjectURL(blob);
    openModal(`
      ${modalCloseBtn()}
      <h4>🪪 座位使用协议</h4>
      <p style="font-size:12px">长按图片即可保存。图只在你本机生成，不会上传。</p>
      <img class="contract-img" src="${url}" alt="${esc(shownName())} 的座位使用协议">
      <div class="mbtns"><a class="mbtn primary" href="${url}" download="长明-座位使用协议.png">保存图片</a></div>
    `);
  }, 'image/png');
}

/* ---------- 打赏 ---------- */
function tipModal() {
  openModal(`
    ${modalCloseBtn()}
    <h4>🕯️ 请管理员喝杯热茶</h4>
    <p style="font-size:12px">本店 24 小时免费开放，长明灯的电费由管理员自己出。<br>如果你坐得安心，可以请她喝杯热的。</p>
    <div class="payrow">
      <div class="p"><b>微信</b>¥5</div>
      <div class="p"><b>支付宝</b>¥5</div>
    </div>
    <div class="sharelink" style="text-align:center">
      收款人：沈玉兰<br>
      <span style="font-size:11px">二维码已失效 · 收款人已停止服务</span>
    </div>
    <p style="font-size:11.5px;color:var(--ink3);text-align:center">（本作品为虚构互动叙事，无任何真实收款）</p>
    <div class="mbtns"><button class="mbtn" data-close>关闭</button></div>
  `);
}