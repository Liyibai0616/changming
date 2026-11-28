/* 长明自习室 · VR 实景（lv4） */

const VR = {
  idx: 0,
  on: false,
  torchHold: 0,
  revealed: false,
  locked: false,
  raf: 0
};

const VR_SCENES = [
  {
    img: 'street',
    cap: '文昌路 44 号。三楼的灯还亮着。',
    hot: '拉开卷帘门',
    delay: 3200
  },
  {
    img: 'corridor',
    cap: '走廊尽头有人在翻书。',
    hot: '上到三楼',
    delay: 3000
  },
  {
    img: 'hall_night',
    alt: 'hall_sitting',
    op: '68% 50%',
    cap: '屋里很暗。只有一张桌子上还亮着灯。',
    hot: '',
    torch: true,
    /* 图内坐标（0~1）：那个人坐的位置 */
    px: 0.718,
    py: 0.367
  },
  {
    img: 'booth',
    cap: '17 号座。灯还亮着。',
    hot: '坐下',
    delay: 3400
  }
];

function enterVR() {
  const v = $('#vr');
  v.innerHTML = '';
  v.classList.add('on');
  closeModal();
  document.documentElement.style.overflow = 'hidden';
  document.body.style.overflow = 'hidden';
  VR.on = true;
  VR.idx = 0;
  VR.revealed = false;
  VR.locked = true;
  SFX.droneOn();
  showVRLoading();
}

function exitVR() {
  VR.on = false;
  document.documentElement.style.overflow = '';
  document.body.style.overflow = '';
  $('#vr').classList.remove('on', 'leave');
  $('#vr').innerHTML = '';
  SFX.droneOff();
}

function showVRLoading() {
  const v = $('#vr');
  v.innerHTML = `
    <div class="vr-load">
      <div>正在进入：长明自习室 · 老城三号店</div>
      <div class="bar"><i id="vrBar"></i></div>
      <div class="sub" id="vrSub">正在连接门禁系统…</div>
      <div class="enter" id="vrEnter">进 入</div>
    </div>`;
  const bar = $('#vrBar'), sub = $('#vrSub'), ent = $('#vrEnter');
  let p = 0;
  const steps = ['正在连接门禁系统…', '正在读取座位状态…', '正在同步监控…', 'B 区 17 号 · 有人'];
  const t = setInterval(() => {
    p += Math.random() * 16 + 6;
    if (p >= 99) {
      p = 99;
      clearInterval(t);
      bar.style.width = '99%';
      sub.textContent = '……他已经坐下了。';
      sub.style.color = '#a39680';
      ent.classList.add('on');
      SFX.heartbeat(2);
      ent.onclick = () => {
        SFX.tap();
        if (document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(() => {});
        }
        v.innerHTML = '';
        renderVRScene(0);
      };
      return;
    }
    bar.style.width = p + '%';
    sub.textContent = steps[Math.min(3, Math.floor(p / 28))];
  }, 320);
}

function renderVRScene(i) {
  VR.idx = i;
  const sc = VR_SCENES[i];
  const v = $('#vr');
  const op = sc.op ? ` style="object-position:${sc.op}"` : '';
  v.innerHTML = `
    <div class="vr-scene on" id="sc${i}">
      <img src="img/${sc.img}.jpg" alt=""${op}>
      ${sc.alt ? `<img class="alt" id="vrAlt" src="img/${sc.alt}.jpg" alt=""${op}>` : ''}
      <div class="vr-vig"></div>
      ${sc.torch ? '<div class="vr-torch" id="vrTorch"></div>' : ''}
      <div class="vr-cap" id="vrCap">${sc.cap}</div>
      ${sc.hot ? `<button class="vr-hot" id="vrHot">${sc.hot}</button>` : ''}
    </div>`;

  setTimeout(() => {
    const cap = $('#vrCap');
    if (cap) cap.classList.add('on');
  }, 500);

  if (sc.torch) bindTorch();
  else setTimeout(() => {
    const hot = $('#vrHot');
    if (hot) hot.classList.add('on');
    SFX.step();
  }, sc.delay || 3000);

  if (sc.hot) {
    const hot = $('#vrHot');
    if (hot) setTimeout(() => {
      hot.onclick = () => {
        SFX.tap();
        if (VR.idx === 0) { SFX.lock(); }
        if (VR.idx === 1) { SFX.step(); setTimeout(SFX.step, 380); }
        nextVRScene();
      };
    }, 10);
  }
}

function nextVRScene() {
  const next = VR.idx + 1;
  if (next >= VR_SCENES.length) return;
  const cur = $('.vr-scene');
  if (cur) cur.classList.remove('on');
  setTimeout(() => {
    if (next === 3) {
      renderVRScene(3);
      setTimeout(finalScene, 4600);
    } else {
      renderVRScene(next);
    }
  }, 700);
}

/* 手电筒：鼠标移动，光斑跟随；对准那个座位并停留会显形 */
function bindTorch() {
  const torch = $('#vrTorch');
  const imgEl = $('#vr .vr-scene img');
  if (!torch || !imgEl) return;
  let tx = 50, ty = 50, cx = 50, cy = 50, holdSince = 0;
  const sc = VR_SCENES[VR.idx];
  const opParts = String(sc.op || '50% 50%').trim().split(/\s+/);
  sc.opX = (parseFloat(opParts[0]) || 50) / 100;
  sc.opY = (parseFloat(opParts[1]) || 50) / 100;
  const TOL = 15;      /* 百分比容差 */
  const HOLD = 900;    /* 停留毫秒 */

  /* 把图内坐标换算成屏幕百分比（object-fit:cover 会裁切） */
  const hotspot = () => {
    const W = window.innerWidth, H = window.innerHeight;
    const w = imgEl.naturalWidth || W, h = imgEl.naturalHeight || H;
    const s = Math.max(W / w, H / h);
    const dw = w * s, dh = h * s;
    const ox = (W - dw) * sc.opX, oy = (H - dh) * sc.opY;
    return {
      x: ((ox + sc.px * dw) / W) * 100,
      y: ((oy + sc.py * dh) / H) * 100
    };
  };
  let HOT = hotspot();
  VR.hotPt = HOT;

  const move = e => {
    const p = e.touches && e.touches[0] ? e.touches[0] : e;
    if (p.clientX == null) return;
    tx = (p.clientX / window.innerWidth) * 100;
    ty = (p.clientY / window.innerHeight) * 100;
  };
  window.addEventListener('mousemove', move);
  window.addEventListener('touchmove', move, { passive: true });
  window.addEventListener('pointermove', move);

  if (VR.torchTimer) clearInterval(VR.torchTimer);
  VR.torchTimer = setInterval(() => {
    if (!VR.on || VR.idx !== 2) { clearInterval(VR.torchTimer); VR.torchTimer = 0; return; }
    cx += (tx - cx) * 0.25;
    cy += (ty - cy) * 0.25;
    torch.style.background =
      `radial-gradient(circle 230px at ${cx.toFixed(1)}% ${cy.toFixed(1)}%, rgba(255,252,242,0) 0%, rgba(255,252,242,0) 14%, rgba(4,6,5,.40) 40%, rgba(2,3,2,.88) 66%, rgba(0,0,0,.99) 92%)`;

    const d = Math.hypot(cx - HOT.x, cy - HOT.y);
    if (d < TOL) {
      if (!holdSince) holdSince = Date.now();
      if (Date.now() - holdSince > HOLD && !VR.revealed) {
        VR.revealed = true;
        const alt = $('#vrAlt');
        if (alt) alt.classList.add('on');
        const cap = $('#vrCap');
        if (cap) {
          cap.textContent = '……刚才那里，是不是坐着一个人？';
          cap.classList.add('on');
        }
        SFX.whisper();
        setTimeout(() => SFX.heartbeat(2), 900);
        setTimeout(() => {
          if ($('#vrHot')) return;
          const hot = document.createElement('button');
          hot.className = 'vr-hot';
          hot.id = 'vrHot';
          hot.textContent = '走过去';
          hot.onclick = () => { SFX.step(); nextVRScene(); };
          const sc = $('#vr .vr-scene');
          if (sc) sc.appendChild(hot);
          requestAnimationFrame(() => hot.classList.add('on'));
        }, 2400);
      }
    } else {
      holdSince = 0;
    }
  }, 40);
}

/* 终幕：熄灯闪烁 → 死寂 → 跳吓 */
function finalScene() {
  if (VR.locked === false) return;
  VR.locked = false;
  const sc = $('#sc3');
  if (!sc) return;

  const cap = $('#vrCap');
  if (cap) {
    cap.textContent = `${shownName()}，你终于来了。`;
    cap.classList.add('on');
    cap.style.fontSize = '17px';
    cap.style.letterSpacing = '3px';
  }
  SFX.speak(`${shownName()}，你终于来了。`);

  let n = 0;
  const flick = () => {
    n++;
    const scEl = $('#sc3');
    if (!scEl) return;
    scEl.style.transition = 'opacity .07s';
    scEl.style.opacity = '0';
    SFX.lampOff();
    setTimeout(() => {
      scEl.style.opacity = '1';
      SFX.lampOn();
    }, 60 + Math.random() * 90);
    if (n < 7) setTimeout(flick, 420 + Math.random() * 300);
    else setTimeout(deadQuiet, 700);
  };
  setTimeout(flick, 1400);
}

function deadQuiet() {
  /* 2.6 秒死寂 */
  const v = $('#vr');
  const sc = $('#sc3');
  if (sc) { sc.style.transition = 'opacity .5s'; sc.style.opacity = '0'; }
  SFX.droneOff();
  setTimeout(jumpscare, 2600);
}

function jumpscare() {
  const v = $('#vr');
  v.innerHTML = `
    <div class="vr-shot on" id="shot">
      <img src="img/face.jpg" alt="">
    </div>`;
  SFX.scream();
  flashScreen(0.9, '#fff');
  document.body.classList.add('shake');
  setTimeout(() => flashScreen(0.5, '#7a0d05'), 120);
  setTimeout(() => document.body.classList.remove('shake'), 900);
  setTimeout(() => {
    const shot = $('#shot');
    if (shot) shot.style.transition = 'opacity 2.4s', shot.style.opacity = '0';
  }, 1400);
  setTimeout(() => {
    exitVR();
    setLv(5);
    showEnding();
  }, 3200);
}
