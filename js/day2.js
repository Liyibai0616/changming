/* 长明自习室 · 第二天（结局后的续章）
   路由 #/day2，三段：醒来 → 桌上的本子 → 关灯 / 不关灯
*/

const D2 = { stage: 0 };

function d2Stage() {
  if (S.day2) return 3;
  return D2.stage;
}

function viewDay2() {
  const st = d2Stage();
  const d = DATA.day2;

  if (st === 0) {
    return `
    <div class="d2">
      <div class="d2-cover"><img src="${IMG('morning')}" alt="" decoding="async"><div class="d2-tag">${d.time}</div></div>
      <div class="d2-in">
        <div class="d2-kicker">第 二 天</div>
        <h1>你昨晚坐在 17 号。</h1>
        <p class="d2-l" style="--i:0">你是被冷醒的。空调还在响，台灯还亮着。</p>
        <p class="d2-l" style="--i:1">${d.morning}</p>
        <p class="d2-l" style="--i:2">你摸出手机：<b>06:41</b>。三个未接来电，号码都是你自己。</p>
        <div class="d2-act"><button class="btn" id="d2Next">看看桌上</button></div>
      </div>
    </div>`;
  }

  if (st === 1) {
    return `
    <div class="d2">
      <div class="d2-cover"><img src="${IMG('notebook')}" alt="" decoding="async"><div class="d2-tag">桌上</div></div>
      <div class="d2-in">
        <div class="d2-kicker">陈默的笔记本</div>
        <h1>本子摊开着。</h1>
        <p class="d2-l" style="--i:0">你昨天没有动过它。现在它自己摊在最后一页。</p>
        <p class="d2-l" style="--i:1">${d.ink}</p>
        <div class="d2-quote" style="--i:2">${d.mine.replace(/\n/g, '<br>')}</div>
        <p class="d2-l" style="--i:3">你明明一整晚都没有拿过笔。</p>
        <div class="d2-act"><button class="btn" id="d2Next">合上本子</button></div>
      </div>
    </div>`;
  }

  if (st === 2) {
    return `
    <div class="d2">
      <div class="d2-cover slim"><img src="${IMG('morning')}" alt="" decoding="async"><div class="d2-tag">06:52</div></div>
      <div class="d2-in" style="padding-top:14px">
        <div class="d2-kicker">天 亮 了</div>
        <h1>走廊里有人在拖地。</h1>
        <p class="d2-l" style="--i:0">很规律，一下，一下，一直拖到你门口就停了。</p>
        <p class="d2-l" style="--i:1">你可以现在就下楼。走之前，只剩一件事。</p>
        <div class="d2-ask">${d.choose}</div>
        <div class="d2-choice">
          <button class="d2-btn off" data-d2="off"><b>关掉它</b><span>天亮了，用不着灯了</span></button>
          <button class="d2-btn on" data-d2="on"><b>让它亮着</b><span>你想起那句话：灯别关</span></button>
        </div>
      </div>
    </div>`;
  }

  const off = S.day2Choice === 'off';
  const head = off ? d.offTitle : d.onTitle;
  const body = (off ? d.off : d.on).split('\n').filter(x => x.trim() !== '');

  return `
  <div class="d2">
    <div class="d2-cover"><img src="${IMG(off ? 'desk' : 'booth')}" alt="" decoding="async"><div class="d2-tag">${off ? '07:03' : '23:00'}</div></div>
    <div class="d2-in">
      <div class="d2-kicker">${off ? '离 开' : '留 下'}</div>
      <h1>${head}</h1>
      ${body.map((x, i) => `<p class="d2-l" style="--i:${i}">${x}</p>`).join('')}
      <div class="d2-quote" style="--i:${body.length}">${off ? '灯一灭，位子就空了。<br>空了，就得有人来补上。' : '你只数灯。<br>不数人。'}</div>
      <div class="d2-act">
        <a class="btn ghost" href="#/" style="margin-bottom:9px">回到首页</a>
        <button class="btn" id="d2Again">再走一遍第二天</button>
      </div>
    </div>
  </div>`;
}

function bindDay2() {
  preload(['notebook', 'morning', 'desk', 'booth']);
  const nx = $('#d2Next');
  if (nx) nx.onclick = () => {
    SFX.tap();
    D2.stage = Math.min(2, d2Stage() + 1);
    route();
  };

  Array.from(document.querySelectorAll('#view [data-d2]')).forEach(b => {
    b.onclick = () => {
      const c = b.dataset.d2;
      S.day2 = true;
      S.day2Choice = c;
      save();
      if (c === 'off') { SFX.lampOff(); setTimeout(() => SFX.whisper(), 1000); }
      else { SFX.lampOn(); setTimeout(() => { SFX.musicBox(); }, 900); }
      route();
    };
  });

  const ag = $('#d2Again');
  if (ag) ag.onclick = () => {
    S.day2 = false;
    S.day2Choice = '';
    save();
    D2.stage = 0;
    route();
  };

  window.scrollTo(0, 0);
}

/* 首页入口卡：只有结局之后才出现 */
function day2EntryHTML() {
  if (!S.ended) return '';
  if (!S.day2) {
    return `
    <a class="d2entry" href="#/day2">
      <div class="d2e-l"><b>你昨晚坐过的那个位子</b><span>06:41 · 灯还亮着，人已经走了</span></div>
      <div class="d2e-r">第二天 ›</div>
    </a>`;
  }
  const on = S.day2Choice === 'on';
  return `
  <a class="d2entry done" href="#/day2">
    <div class="d2e-l"><b>${on ? '你现在是这家店的管理员' : '你已经离开了这家店'}</b>
    <span>${on ? '每晚 23:00 巡场 · 只数灯，不数人' : '三天后，城西的 17 号座又亮起了灯'}</span></div>
    <div class="d2e-r">${on ? '巡查表 ›' : '离开后 ›'}</div>
  </a>`;
}
