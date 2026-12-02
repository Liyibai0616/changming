/* 长明自习室 · 陈默的笔记本（支线）
   - 从 17 号座 / 我的页面进入
   - 10 页，翻到最后一页（另一个人写的）才收全线索
*/

const NB = { page: 0 };

function viewNotebook() {
  const d = DATA.notebook;
  const total = d.pages.length;
  const i = Math.max(0, Math.min(total - 1, NB.page));
  const p = d.pages[i];
  const isLast = i === total - 1;

  return `
  <div class="nbwrap">
    <div class="nbhead">
      <b>陈默的笔记本</b>
      <span>${d.found}</span>
    </div>

    <div class="nbcover">
      <img src="${IMG('notebook')}" alt="" decoding="async">
      <div class="nbstamp">17 号<br>在座</div>
      <div class="nbseal">字迹用力很重 · 纸面反复折过</div>
    </div>

    <div class="nb" style="margin-top:14px">
      <div class="nb-d">${p.d}</div>
      <div class="nb-t${p.other ? ' other' : ''}">${esc(p.t)}</div>
      <div class="nb-no">${i + 1} / ${total}</div>
    </div>

    <div class="nbbar">
      ${d.pages.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}
    </div>

    <div class="nbnav">
      <button id="nbPrev" ${i === 0 ? 'disabled' : ''}>‹ 上一页</button>
      <div class="pg">${i + 1} / ${total}</div>
      <button id="nbNext" ${isLast ? 'disabled' : ''}>下一页 ›</button>
    </div>

    <div class="in" style="font-size:12px;color:var(--ink3);line-height:1.9;padding:14px 2px 0">
      ${isLast
        ? '这一页不是你写的。可笔迹和你一模一样。<br>本子是从这张桌子底下摸出来的——在你之前，它属于陈默。'
        : '本子是从 17 号桌板夹层里摸出来的。<br>前面的页数被撕掉了，只剩这十页。'}
    </div>

    <div class="dock" style="position:static;margin-top:16px">
      <a class="btn ghost" href="#/seats">回到 17 号</a>
      <a class="btn" href="#/">回到首页</a>
    </div>
  </div>`;
}

function bindNotebook() {
  const d = DATA.notebook;
  const total = d.pages.length;
  const pv = $('#nbPrev'), nx = $('#nbNext');
  if (pv) pv.onclick = () => {
    if (NB.page <= 0) return;
    NB.page--;
    SFX.tap();
    route();
  };
  if (nx) nx.onclick = () => {
    if (NB.page >= total - 1) return;
    NB.page++;
    S.notebook = Math.max(S.notebook || 0, NB.page + 1);
    save();
    SFX.tap();
    route();
    if (NB.page === total - 1) {
      setTimeout(() => {
        SFX.whisper();
        if (addClue('notebook')) toast('获得线索：笔记本');
        checkLv();
      }, 420);
    }
  };
  window.scrollTo(0, 0);
}
