/* 长明自习室 · 结局（lv5） */
const END = { shown: false };

function showEnding() {
  if (END.shown) return;
  END.shown = true;
  const nm = shownName();
  const d = new Date();
  const y = d.getFullYear(), m = d.getMonth() + 1, day = d.getDate();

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
      </div>
      <div class="seal"><b>长明</b>自习室<br>专用章<br>0417</div>
    </div>

    <div class="portraits">
      <div class="portrait">
        <div class="ph"><span class="q">?</span></div>
        <div class="nm">管理员 · 沈玉兰</div>
        <div class="yr">1971 — 2025</div>
      </div>
      <div class="portrait">
        <div class="ph"><img src="img/missing.jpg" alt=""></div>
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
        <p>同一位作者的另一处房子。她说那里也一直留着灯。<br><a href="https://qinghuai-community.pages.dev" target="_blank" rel="noopener">前往 →</a></p>
      </div>
      <div class="orec">
        <b>安家租房 · 幸福里 404</b>
        <p>月租 444，房东急租，家具全送。<br><a href="https://anjia-zufang.pages.dev" target="_blank" rel="noopener">前往 →</a></p>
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

  el.querySelector('[data-share]').onclick = shareModal;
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
  location.hash = '#/';
  route();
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

function shareModal() {
  const base = location.origin + location.pathname;
  const opts = SHARE_LINES.map((s, i) =>
    `<button class="opt" data-line="${i}">${s}</button>`).join('');
  openModal(`
    ${modalCloseBtn()}
    <h4>🔗 给他留个座位</h4>
    <p style="font-size:12px">把链接发出去。他坐下，你才能起来。<br>他打开时，看到的是一家完全正常的自习室。</p>
    <input class="name" id="shareName" placeholder="留给对方看到的称呼（留空则不带名字）" maxlength="8" value="">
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