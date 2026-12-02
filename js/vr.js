/* 长明自习室 · VR 实景（lv4） */

const VR = {
  idx: 0,
  on: false,
  revealed: false,
  locked: false,
  busy: false,
  raf: 0,
  cleanup: null,
  ready: null
};

/* 实景 + 跳吓要用到的全部图片：进入前真实加载完，保证吓人的那一帧不会“慢半拍” */
const VR_IMAGES = ['street', 'corridor', 'hall_night', 'hall_sitting', 'booth', 'face'];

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
  VR.busy = false;
  VR.ready = preload(VR_IMAGES);
  SFX.droneOn();
  showVRLoading();
}

function exitVR() {
  stopTorch();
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
      <button class="enter" id="vrEnter" type="button">进 入</button>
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
      /* 进度条停在 99%，直到图片真的全部就位（网络太慢最多等 8 秒） */
      Promise.race([VR.ready, sleep(8000)]).then(() => {
        if (!VR.on) return;
        sub.textContent = '……他已经坐下了。';
        sub.style.color = '#a39680';
        ent.classList.add('on');
        SFX.heartbeat(2);
        ent.onclick = () => {
          SFX.tap();
          const de = document.documentElement;
          const fs = de.requestFullscreen || de.webkitRequestFullscreen;
          if (fs) { try { const r = fs.call(de); if (r && r.catch) r.catch(() => {}); } catch (e) {} }
          v.innerHTML = '';
          renderVRScene(0);
        };
      });
      return;
    }
    bar.style.width = p + '%';
    sub.textContent = steps[Math.min(3, Math.floor(p / 28))];
  }, 320);
}

function renderVRScene(i) {
  VR.idx = i;
  VR.busy = false;
  const sc = VR_SCENES[i];
  const v = $('#vr');
  const op = sc.op ? ` style="object-position:${sc.op}"` : '';
  v.innerHTML = `
    <div class="vr-scene on" id="sc${i}">
      <img src="${IMG(sc.img)}" alt=""${op} decoding="async">
      ${sc.alt ? `<img class="alt" id="vrAlt" src="${IMG(sc.alt)}" alt=""${op} decoding="async">` : ''}
      <div class="vr-vig"></div>
      ${sc.torch ? '<div class="vr-torch" id="vrTorch"></div>' : ''}
      <div class="vr-cap" id="vrCap">${sc.cap}</div>
      ${sc.hot ? `<button class="vr-hot" id="vrHot" type="button">${sc.hot}</button>` : ''}
    </div>`;

  setTimeout(() => {
    const cap = $('#vrCap');
    if (cap) cap.classList.add('on');
  }, 500);

  /* 走廊那一幕的字幕写着“走廊尽头有人在翻书”——这回真的有声音，而且在右边很远的地方 */
  if (i === 1) {
    [1700, 5600].forEach(ms => setTimeout(() => { if (VR.on && VR.idx === 1) SFX.pageTurn(0.85); }, ms));
  }

  if (sc.torch) bindTorch();
  else setTimeout(() => {
    const hot = $('#vrHot');
    if (hot) hot.classList.add('on');
    SFX.step();
  }, sc.delay || 3000);

  const hot = $('#vrHot');
  if (hot) hot.onclick = () => {
    if (VR.busy) return;
    SFX.tap();
    if (VR.idx === 0) { SFX.lock(); }
    if (VR.idx === 1) { SFX.step(); setTimeout(SFX.step, 380); }
    nextVRScene();
  };
}

function nextVRScene() {
  if (VR.busy) return;                 /* 连点两下不会触发两次转场 */
  const next = VR.idx + 1;
  if (next >= VR_SCENES.length) return;
  VR.busy = true;
  stopTorch();
  const cur = $('.vr-scene');
  if (cur) cur.classList.remove('on');
  setTimeout(() => {
    if (!VR.on) return;
    if (next === 3) {
      renderVRScene(3);
      setTimeout(finalScene, 4600);
    } else {
      renderVRScene(next);
    }
  }, 700);
}

/* ---------- 手电筒 ----------
   鼠标/手指移动，光斑跟随；对准那个座位并停留一会儿就会显形。
   实现上：用 rAF + CSS 变量驱动（渐变写在样式表里，只更新坐标），
   不再每 40ms 重拼一整串渐变字符串；离开场景时撤掉所有监听。 */
function stopTorch() {
  if (VR.raf) { cancelAnimationFrame(VR.raf); VR.raf = 0; }
  if (VR.cleanup) { VR.cleanup(); VR.cleanup = null; }
}

function bindTorch() {
  stopTorch();
  const torch = $('#vrTorch');
  const imgEl = $('#vr .vr-scene img');
  if (!torch || !imgEl) return;

  const sc = VR_SCENES[VR.idx];
  let tx = 50, ty = 50, cx = 50, cy = 50, holdSince = 0;
  const t0 = performance.now();
  let lastT = t0, hinted = false, guided = false;
  const opParts = String(sc.op || '50% 50%').trim().split(/\s+/);
  const opX = (parseFloat(opParts[0]) || 50) / 100;
  const opY = (parseFloat(opParts[1]) || 50) / 100;
  const TOL = 15;      /* 百分比容差 */
  const HOLD = 900;    /* 停留毫秒 */

  /* 把图内坐标换算成屏幕百分比（object-fit:cover 会裁切）。
     图片没加载完 / 窗口尺寸变了（旋转手机）时会重新算，不再只算一次。 */
  const hotspot = () => {
    const W = window.innerWidth, H = window.innerHeight;
    const w = imgEl.naturalWidth || W, h = imgEl.naturalHeight || H;
    const s = Math.max(W / w, H / h);
    const dw = w * s, dh = h * s;
    const ox = (W - dw) * opX, oy = (H - dh) * opY;
    return {
      x: ((ox + sc.px * dw) / W) * 100,
      y: ((oy + sc.py * dh) / H) * 100
    };
  };
  let HOT = hotspot();
  const recalc = () => { HOT = hotspot(); };
  imgEl.addEventListener('load', recalc);
  window.addEventListener('resize', recalc);

  const move = e => {
    const p = e.touches && e.touches[0] ? e.touches[0] : e;
    if (p.clientX == null) return;
    tx = (p.clientX / window.innerWidth) * 100;
    ty = (p.clientY / window.innerHeight) * 100;
  };
  window.addEventListener('pointermove', move, { passive: true });
  window.addEventListener('touchmove', move, { passive: true });

  VR.cleanup = () => {
    imgEl.removeEventListener('load', recalc);
    window.removeEventListener('resize', recalc);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('touchmove', move);
  };

  const reveal = () => {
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
      if (!VR.on || $('#vrHot')) return;
      const hot = document.createElement('button');
      hot.className = 'vr-hot';
      hot.id = 'vrHot';
      hot.type = 'button';
      hot.textContent = '走过去';
      hot.onclick = () => { if (VR.busy) return; SFX.step(); nextVRScene(); };
      const scEl = $('#vr .vr-scene');
      if (scEl) scEl.appendChild(hot);
      requestAnimationFrame(() => hot.classList.add('on'));
    }, 2400);
  };

  const tick = now => {
    if (!VR.on || VR.idx !== 2) { stopTorch(); return; }
    const dt = Math.min(100, now - lastT);
    lastT = now;

    /* 兜底：手机上不拖动 / 找不到那个位置的人不会被永远卡住 */
    const elapsed = now - t0;
    if (!VR.revealed) {
      if (!hinted && elapsed > 20000) {
        hinted = true;
        const cap = $('#vrCap');
        if (cap) { cap.textContent = '有一处地方，比别处亮。'; cap.classList.add('on'); }
      }
      if (!guided && elapsed > 40000) {
        guided = true;
        const cap = $('#vrCap');
        if (cap) { cap.textContent = '光，自己动了。'; cap.classList.add('on'); }
      }
      if (guided) { tx = HOT.x; ty = HOT.y; }
    }

    /* 平滑跟随（与帧率无关，手感同原先 40ms/0.25 的设定） */
    const k = 1 - Math.pow(0.75, dt / 40);
    cx += (tx - cx) * k;
    cy += (ty - cy) * k;
    torch.style.setProperty('--tx', cx.toFixed(1) + '%');
    torch.style.setProperty('--ty', cy.toFixed(1) + '%');

    if (!VR.revealed) {
      if (Math.hypot(cx - HOT.x, cy - HOT.y) < TOL) {
        if (!holdSince) holdSince = now;
        if (now - holdSince > HOLD) reveal();
      } else {
        holdSince = 0;
      }
    }
    VR.raf = requestAnimationFrame(tick);
  };
  VR.raf = requestAnimationFrame(tick);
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
  const sc = $('#sc3');
  if (sc) { sc.style.transition = 'opacity .5s'; sc.style.opacity = '0'; }
  SFX.droneOff();
  setTimeout(jumpscare, 2600);
}

function jumpscare() {
  const v = $('#vr');
  v.innerHTML = `
    <div class="vr-shot on" id="shot">
      <img src="${IMG('face')}" alt="" decoding="sync">
    </div>`;
  SFX.scream();
  flashScreen(0.9, '#fff');
  if (!REDUCED) document.body.classList.add('shake');
  setTimeout(() => flashScreen(0.5, '#7a0d05'), 120);
  setTimeout(() => document.body.classList.remove('shake'), 900);
  setTimeout(() => {
    const shot = $('#shot');
    if (shot) { shot.style.transition = 'opacity 2.4s'; shot.style.opacity = '0'; }
  }, 1400);
  setTimeout(() => {
    exitVR();
    setLv(5);
    showEnding();
  }, 3200);
}
